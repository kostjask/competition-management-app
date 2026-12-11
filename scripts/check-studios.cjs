const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { createRequire } = require('node:module');
const path = require('node:path');
const { EntrySettingsSchema, StudioSchema, StudiosSchema, StudioRepresentativeSchema } = createRequire(path.resolve(__dirname, '../apps/api/package.json'))('@dance/schemas');

// Only invoked against the disposable database owned by test-baseline.cjs.
module.exports = async function checkStudios({ client, baseUrl, adminToken, login }) {
  const template = await client.user.findUniqueOrThrow({ where: { email: 'admin@test.com' } });
  const makeUser = (name) => client.user.create({ data: {
    email: `studio-profile-${name}@example.invalid`, name, emailVerified: true, password: template.password,
  } });
  const owner = await makeUser('owner'); const outsider = await makeUser('outsider');
  const makeEvent = (name) => client.event.create({ data: {
    name, startsAt: new Date('2026-11-01'), endsAt: new Date('2026-11-02'), stage: 'PRE_REGISTRATION',
  } });
  const event = await makeEvent('Studio profile integration'); const otherEvent = await makeEvent('Other studio profile event');
  const settings = EntrySettingsSchema.parse({
    basic: { enabled: true, deadline: null }, final: { enabled: true, deadline: null },
    allowYounger: true, olderPercent: 20, requireTeacher: true, requireAuthor: true, nominations: [],
  });
  await client.entryConfiguration.createMany({ data: [event, otherEvent].map(row => ({ eventId: row.id, settings })) });
  const makeStudio = (eventId, name, user, city) => client.studio.create({ data: {
    name, eventId, country: 'EE', city, logoPath: 'private-logo-path', directorName: 'Original',
    invoiceDetails: { original: true },
    representatives: { create: { userId: user.id, name: user.name, email: user.email } },
    registrations: { create: { eventId, status: 'PENDING' } },
  }, include: { representatives: true, registrations: true } });
  const studio = await makeStudio(event.id, 'Profile studio', owner, 'Tallinn');
  const sibling = await makeStudio(event.id, 'Collision', outsider, 'Tartu');
  const otherStudio = await makeStudio(otherEvent.id, 'Other profile studio', owner, 'Tallinn');
  const ownerToken = await login(baseUrl, owner.email); const outsiderToken = await login(baseUrl, outsider.email);
  const item = `/studios/${studio.id}`;
  const repItem = `${item}/representatives/${studio.representatives[0].id}`;
  const request = async (route, token = ownerToken, method = 'GET', body) => {
    if (['PATCH', 'DELETE'].includes(method) && /^\/studios\/[^/]+(?:\/approval)?$/.test(route)) {
      const studio = await client.studio.findUniqueOrThrow({ where: { id: route.split('/')[2] } });
      body = { operationId: randomUUID(), expectedRevision: studio.revision, ...body };
    }
    if (method === 'PATCH' && /^\/events\/[^/]+\/studio-registrations\/[^/]+$/.test(route)) {
      const studio = await client.studio.findUniqueOrThrow({ where: { id: route.split('/')[4] } });
      body = { studioRevision: studio.revision, ...body };
    }
    const response = await fetch(`${baseUrl}/api/v1${route}`, {
      method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body !== undefined && { body: JSON.stringify(body) }), signal: AbortSignal.timeout(5000),
    });
    return { status: response.status, body: response.status === 204 ? null : await response.json() };
  };
  const initial = await request(item);
  assert.equal(initial.status, 200, 'Roleless applicants can read their organization');
  const profile = StudioSchema.parse(initial.body);
  assert.equal(profile.approvalStatus, 'PENDING'); assert.equal(profile.directorPhone, null);
  assert.equal(profile.registrations[0].status, 'PENDING');
  assert.equal(profile.registrations[0].eventId, event.id);
  for (const key of ['createdAt', 'updatedAt', 'logoPath', 'event', 'eventId', 'dancers', 'deletedBy']) assert.equal(key in profile, false);
  for (const key of ['password', 'verificationToken', 'user', 'deactivatedBy']) assert.equal(key in profile.representatives[0], false);
  const ownProfiles = StudiosSchema.parse((await request('/studios')).body);
  assert.deepEqual(new Set(ownProfiles.map((s) => s.id)), new Set([studio.id, otherStudio.id]));
  assert.equal((await request(item, outsiderToken)).status, 403);
  assert.equal((await request(item, ownerToken, 'PATCH', { directorName: 'Corrected' })).status, 200);
  const role = await client.role.findUniqueOrThrow({ where: { key: 'representative' } });
  await client.userRole.create({ data: { userId: owner.id, roleId: role.id, eventId: event.id } });
  await client.userRole.create({ data: { userId: outsider.id, roleId: role.id, eventId: event.id } });
  assert.equal((await request(item, outsiderToken, 'PATCH', { name: 'Blocked' })).status, 403);
  assert.equal((await request(`/studios/${otherStudio.id}`, ownerToken, 'PATCH', { directorName: 'Corrected other' })).status, 200);
  const changed = await request(item, ownerToken, 'PATCH', {
    directorName: ' Changed ', directorPhone: ' 123 ', invoiceDetails: { nested: { rate: 1 }, lines: [null, true] },
  });
  assert.equal(changed.status, 200);
  const updated = (await request(item)).body;
  assert.equal(updated.directorName, 'Changed'); assert.equal(updated.country, 'EE'); assert.equal(updated.name, 'Profile studio');
  const cleared = await request(item, ownerToken, 'PATCH', { directorName: null, directorPhone: null, invoiceDetails: null });
  assert.equal(cleared.status, 200);
  const stored = await client.studio.findUniqueOrThrow({ where: { id: studio.id } });
  assert.equal(stored.invoiceDetails, null); assert.equal(stored.directorName, null); assert.equal(stored.directorPhone, null);
  // Clearing uses SQL NULL, while JSON null inside an object is preserved.
  const nulls = await client.$queryRaw`SELECT "invoiceDetails" IS NULL AS cleared FROM "Studio" WHERE id = ${studio.id}`;
  assert.equal(nulls[0].cleared, true);
  const beforeSibling = await client.studio.findUniqueOrThrow({ where: { id: sibling.id } });
  const sharedName = await request(item, ownerToken, 'PATCH', { name: ' Collision ', city: 'Tartu' });
  assert.equal(sharedName.status, 200);
  assert.equal(sharedName.body.studioId, studio.id);
  assert.equal((await request(item)).body.name, sibling.name);
  assert.deepEqual(await client.studio.findUniqueOrThrow({ where: { id: sibling.id } }), beforeSibling);
  assert.equal((await request(`/studios/${sibling.id}`, ownerToken)).status, 403);
  assert.equal((await request(item, ownerToken, 'PATCH', { name: ' Renamed profile ' })).status, 200);
  assert.equal((await request(item, ownerToken, 'PATCH', { city: 'Tartu' })).status, 200);
  const renamed = await client.studio.findUniqueOrThrow({ where: { id: studio.id } });
  assert.equal(renamed.name, 'Renamed profile'); assert.equal(renamed.city, 'Tartu');
  assert.equal((await request(item, ownerToken, 'PATCH', { country: null, city: null })).status, 200);
  assert.equal((await request(item)).body.country, null);
  for (const body of [{}, { name: ' ' }, { name: null }, { eventId: otherEvent.id }, { approvalStatus: 'APPROVED' },
    { logoUrl: 'spoof' }, { deletedAt: null }, { invoiceDetails: [] }]) {
    const bad = await request(item, ownerToken, 'PATCH', body);
    assert.equal(bad.status, 400); assert.equal(bad.body.code, 'VALIDATION_ERROR');
  }
  await client.userRole.create({ data: { userId: owner.id, roleId: role.id, eventId: null } });
  assert.equal((await request(`/studios/${otherStudio.id}`, ownerToken, 'PATCH', { name: 'Global permission edit' })).status, 200);
  const competing = await Promise.all([sibling, otherStudio].map((s) => request(`/studios/${s.id}`, adminToken, 'PATCH', { name: 'Concurrent profile name' })));
  assert.deepEqual(competing.map((r) => r.status).sort(), [200, 200]);
  const matches = await client.studio.findMany({ where: { name: 'Concurrent profile name', deletedAt: null }, select: { id: true } });
  assert.deepEqual(new Set(matches.map(row => row.id)), new Set([sibling.id, otherStudio.id]));
  const repResult = await request(repItem, ownerToken, 'PATCH', { name: ' Updated contact ', email: 'contact@example.invalid' });
  assert.equal(repResult.status, 200); assert.equal(StudioRepresentativeSchema.parse(repResult.body).name, 'Updated contact');
  const unchangedAccount = await client.user.findUniqueOrThrow({ where: { id: owner.id } });
  assert.equal(unchangedAccount.email, owner.email, 'Changing representative contact never changes login identity');
  const colleague = await client.studioRepresentative.create({ data: { studioId: studio.id, userId: outsider.id, name: outsider.name, email: outsider.email } });
  assert.equal((await request(`${item}/representatives/${colleague.id}`, ownerToken, 'PATCH', { name: 'Blocked' })).status, 403);
  assert.equal((await request(`${item}/representatives/${sibling.representatives[0].id}`, adminToken, 'PATCH', { name: 'Blocked' })).status, 404);
  await client.studioRepresentative.update({ where: { id: colleague.id }, data: { active: false } });
  assert.equal((await request(`${item}/representatives/${colleague.id}`, adminToken, 'PATCH', { name: 'Blocked' })).status, 404);
  assert.equal((await request(item)).body.representatives.some((r) => r.id === colleague.id), false);
  assert.equal((await request(item, outsiderToken)).status, 403);
  assert.equal((await request(`${item}/approval`, ownerToken, 'PATCH', { status: 'APPROVED' })).status, 403);
  assert.equal((await request(`${item}/approval`, adminToken, 'PATCH', { status: 'APPROVED' })).status, 200);
  assert.equal((await client.studioEventRegistration.findUniqueOrThrow({ where: { id: studio.registrations[0].id } })).status, 'PENDING');
  const otherRegistration = await client.studioEventRegistration.create({ data: { studioId: studio.id, eventId: otherEvent.id, status: 'LOCKED', canEditDuringReview: true } });
  assert.deepEqual((await request(item)).body.registrations.map((r) => r.eventId), [event.id], 'Contradictory legacy registrations are not exposed as current event membership');

  await client.studioEventRegistration.update({ where: { id: studio.registrations[0].id }, data: { canEditDuringReview: true } });
  await client.event.update({ where: { id: otherEvent.id }, data: { stage: 'DATA_REVIEW' } });
  for (const stage of ['DATA_REVIEW', 'FINALIZED', 'ENDED', 'CANCELLED']) {
    await client.event.update({ where: { id: event.id }, data: { stage } });
    assert.equal((await request(item)).status, 200);
    assert.equal((await request(item, ownerToken, 'PATCH', { name: 'Blocked' })).status, 403);
    assert.equal((await request(repItem, ownerToken, 'PATCH', { name: 'Blocked' })).status, 403);
    assert.equal((await request(item, adminToken, 'PATCH', { directorName: 'Admin' })).status, 200);
  }
  await client.event.update({ where: { id: event.id }, data: { stage: 'REGISTRATION_OPEN' } });
  await client.event.update({ where: { id: otherEvent.id }, data: { stage: 'SCHEDULED' } });
  assert.equal((await request(item, adminToken, 'PATCH', { name: 'Frozen' })).status, 403);
  assert.equal((await request(item, adminToken, 'PATCH', { city: 'Frozen access' })).status, 403);
  assert.equal((await request(item + '/approval', adminToken, 'PATCH', { status: 'REJECTED', reason: 'CAPACITY' })).status, 403);
  assert.equal((await request(item, adminToken, 'DELETE')).status, 403);
  await client.event.update({ where: { id: otherEvent.id }, data: { stage: 'REGISTRATION_OPEN', registrationDeadline: new Date(0) } });
  assert.equal((await request(item, ownerToken, 'PATCH', { directorName: 'Outside shared window' })).status, 403);
  await client.event.update({ where: { id: otherEvent.id }, data: { registrationDeadline: null } });

  const primaryCheckpoints = () => client.entryCheckpoint.findMany({
    where: { registrationId: studio.registrations[0].id }, orderBy: { kind: 'asc' },
  });
  await client.entryCheckpoint.create({ data: { registrationId: otherRegistration.id, kind: 'FINAL', earlyLocked: true } });
  const checkpointsBefore = await primaryCheckpoints();
  assert.equal((await request(item, adminToken, 'PATCH', { name: 'Locked by another event' })).status, 403);
  assert.deepEqual(await primaryCheckpoints(), checkpointsBefore, 'Shared lock failure rolls back every checkpoint');
  await client.entryCheckpoint.update({ where: { registrationId_kind: { registrationId: otherRegistration.id, kind: 'FINAL' } }, data: { earlyLocked: false } });
  assert.equal((await request(item, adminToken, 'PATCH', { name: 'Shared rename' })).status, 200);
  const checkpoints = await client.entryCheckpoint.findMany({ where: { registrationId: { in: [studio.registrations[0].id, otherRegistration.id] } } });
  assert.equal(checkpoints.length, 4);
  assert.equal(checkpoints.find(row => row.registrationId === otherRegistration.id && row.kind === 'FINAL').revision, 2);
  assert.deepEqual(await client.studioEventRegistration.findUniqueOrThrow({ where: { id: otherRegistration.id } }), otherRegistration);
  // Organization approval now derives access from both approvals; prepare the
  // archive fixture through the canonical operations rather than a manual role.
  assert.equal((await request(item + '/approval', adminToken, 'PATCH', { status: 'APPROVED' })).status, 200);
  const archiveRegistration = await client.studioEventRegistration.findUniqueOrThrow({ where: { id: studio.registrations[0].id } });
  assert.equal((await request('/events/' + event.id + '/studio-registrations/' + studio.id, adminToken, 'PATCH', { status: 'APPROVED', revision: archiveRegistration.revision })).status, 200);
  const secondStudio = await makeStudio(event.id, 'Second archive studio', owner, 'Tallinn');
  for (const [target, eventId] of [[secondStudio, event.id], [otherStudio, otherEvent.id]]) {
    assert.equal((await request(`/studios/${target.id}/approval`, adminToken, 'PATCH', { status: 'APPROVED' })).status, 200);
    const registration = await client.studioEventRegistration.findUniqueOrThrow({ where: { id: target.registrations[0].id } });
    assert.equal((await request(`/events/${eventId}/studio-registrations/${target.id}`, adminToken, 'PATCH', { status: 'APPROVED', revision: registration.revision })).status, 200);
  }
  const assignment = await client.userRole.findUniqueOrThrow({ where: { userId_roleId_eventId: { userId: owner.id, roleId: role.id, eventId: event.id } } });
  const otherAssignment = await client.userRole.findUniqueOrThrow({ where: { userId_roleId_eventId: { userId: owner.id, roleId: role.id, eventId: otherEvent.id } } });
  const dancer = await client.dancer.create({ data: { studioId: studio.id, firstName: 'Kept', lastName: 'Dancer', birthDate: new Date('2012-02-29') } });
  const archiveCommand = { operationId: randomUUID(), expectedRevision: (await request(item)).body.revision };
  const archive = await request(item, ownerToken, 'DELETE', archiveCommand);
  assert.equal(archive.status, 200); assert.equal(archive.body.archived, true);
  assert.deepEqual((await request(item, ownerToken, 'DELETE', archiveCommand)).body, archive.body);
  assert.equal((await request(item, outsiderToken, 'DELETE', archiveCommand)).status, 403);
  await assert.rejects(client.studioOperation.delete({ where: { operationId: archiveCommand.operationId } }));
  const archived = await client.studio.findUniqueOrThrow({ where: { id: studio.id } });
  assert.equal(archived.deletedBy, owner.id); assert.ok(archived.deletedAt instanceof Date);
  assert.equal((await client.userRole.findUniqueOrThrow({ where: { id: assignment.id } })).removedAt, null, 'A second qualifying studio keeps event access');
  const audit = await client.auditLog.findFirstOrThrow({ where: { action: 'STUDIO_ARCHIVED', targetId: studio.id } });
  assert.equal(audit.actorId, owner.id);
  assert.equal(audit.eventId, null);
  assert.equal(audit.studioId, studio.id);
  assert.deepEqual(audit.metadata, { revision: archive.body.revision, operationId: archiveCommand.operationId });
  assert.ok((await request(item + '/review')).body.history.some(row => row.action === 'STUDIO_ARCHIVED'));
  assert.equal((await request(`/events/${event.id}/studios/${studio.id}/entry-context`, ownerToken)).status, 404);
  assert.equal((await request(`/events/${event.id}/studios/${secondStudio.id}/entry-context`, ownerToken)).status, 200);
  const secondItem = `/studios/${secondStudio.id}`;
  await client.$executeRaw`CREATE FUNCTION refuse_studio_archive() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.action = 'STUDIO_ARCHIVED' THEN RAISE EXCEPTION 'synthetic archive audit failure'; END IF; RETURN NEW; END $$`;
  await client.$executeRaw`CREATE TRIGGER refuse_studio_archive BEFORE INSERT ON "AuditLog" FOR EACH ROW EXECUTE FUNCTION refuse_studio_archive()`;
  try {
    assert.equal((await request(secondItem, ownerToken, 'DELETE')).status, 500);
  } finally {
    await client.$executeRaw`DROP TRIGGER refuse_studio_archive ON "AuditLog"`;
    await client.$executeRaw`DROP FUNCTION refuse_studio_archive()`;
  }
  assert.equal((await client.studio.findUniqueOrThrow({ where: { id: secondStudio.id } })).deletedAt, null);
  assert.equal((await client.userRole.findUniqueOrThrow({ where: { id: assignment.id } })).removedAt, null);
  assert.equal((await request(secondItem, ownerToken, 'DELETE')).status, 200);
  assert.ok((await client.userRole.findUniqueOrThrow({ where: { id: assignment.id } })).removedAt instanceof Date, 'Archiving the last qualifying studio removes the derived event role');
  assert.deepEqual(await client.userRole.findUniqueOrThrow({ where: { id: otherAssignment.id } }), otherAssignment);
  assert.ok(await client.dancer.findUnique({ where: { id: dancer.id } }));
  assert.equal(await client.studioEventRegistration.count({ where: { studioId: studio.id } }), 2);
  assert.equal(await client.studioRepresentative.count({ where: { studioId: studio.id } }), 2);
  for (const method of ['GET', 'PATCH', 'DELETE']) {
    assert.equal((await request(item, adminToken, method, method === 'PATCH' ? { name: 'Restore' } : undefined)).status, 404);
  }
  assert.equal((await request(repItem, adminToken, 'PATCH', { name: 'Blocked' })).status, 404);
  assert.equal((await request(`${item}/approval`, adminToken, 'PATCH', { status: 'APPROVED' })).status, 404);
  assert.equal((await request('/studios', adminToken)).body.some((s) => s.id === studio.id), false);
  const unmatched = await makeStudio(event.id, 'Contact scope rehearsal', owner, 'Tallinn');
  const retained = unmatched.registrations[0];
  await client.studioEventRegistration.update({ where: { id: retained.id }, data: { eventId: otherEvent.id } });
  const contactRoute = `/studios/${unmatched.id}/representatives/${unmatched.representatives[0].id}`;
  assert.deepEqual((await request(`/studios/${unmatched.id}`)).body.registrations, []);
  assert.equal((await request(contactRoute, ownerToken, 'PATCH', { name: 'Blocked' })).status, 404);
  assert.deepEqual(await client.studioRepresentative.findUniqueOrThrow({ where: { id: unmatched.representatives[0].id } }), unmatched.representatives[0]);
  assert.equal((await request(contactRoute, adminToken, 'PATCH', { name: 'Admin correction' })).status, 200);
  console.log('PASS: studio profile DTOs, roleless/member reads, scoped writes, nullable/JSON PATCH, identity conflicts, representative self/parent checks, approval isolation, stages and audited archive preservation.');
};
