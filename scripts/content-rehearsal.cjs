const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { existsSync } = require('node:fs');
const { createServer } = require('node:http');
const path = require('node:path');
const { createInterface } = require('node:readline');

const workspace = path.resolve(__dirname, '../apps/web/dist');
const festivalSlug = 'director-rehearsal';
const editionSlug = '2027';
const authored = (et, en, ru) => ({ sourceLocale: 'et', sourceText: et, translations: { en, ru } });

async function seedContent(client, origin, token) {
  const { CmsIndexSchema, CmsDocumentSchema, CmsPreviewSchema, CmsReceiptSchema, emptyCmsPayload } = require('../packages/schemas/dist');

  async function request(resource, body) {
    const response = await fetch(`${origin}/api/v1/content/${resource}`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body && { method: 'POST', body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`Rehearsal CMS ${resource} returned HTTP ${response.status}`);
    return response.json();
  }

  async function command(resource, expectedVersion, fields) {
    return CmsReceiptSchema.parse(await request(resource, { operationId: randomUUID(), expectedVersion, ...fields }));
  }

  const payload = (kind, title) => ({
    ...emptyCmsPayload(kind), title, metadata: title,
    introduction: authored('Näidissisu avaldamise harjutamiseks.', 'Sample content for the publication rehearsal.', 'Пример текста для репетиции публикации.'),
    contact: { email: 'rehearsal@example.invalid', phone: null, address: null, links: [] },
  });

  async function publish(documentId, version, content) {
    const resource = `documents/${documentId}`;
    const saved = await command(`${resource}/revisions`, version, { payload: content });
    assert.ok(saved.revisionId, 'Rehearsal save must return a revision');
    const preview = CmsPreviewSchema.parse(await request(`${resource}/preview?revisionId=${saved.revisionId}&locale=et`));
    assert.equal(preview.issues.length, 0, 'Rehearsal revision must be ready to publish');
    await command(`${resource}/publish`, saved.version, { revisionId: saved.revisionId, policyDigest: preview.policyDigest, reviewed: true });
  }

  const studio = await command('documents', 0, { kind: 'STUDIO_SITE' });
  await publish(studio.documentId, studio.version, payload('STUDIO_SITE', authored('Proovistuudio', 'Rehearsal Studio', 'Репетиционная студия')));

  const portal = await command('documents', 0, { kind: 'FESTIVAL_PORTAL' });
  const festivalName = 'Rehearsal Festival';
  const created = await command('festivals', portal.version, { slug: festivalSlug, name: festivalName });
  const listing = CmsIndexSchema.parse(await request('documents'));
  const festival = listing.festivals.find(row => row.slug === festivalSlug);
  assert.ok(festival, 'Rehearsal festival must appear in the CMS');
  await command('editions', created.version, { festivalId: festival.id, slug: editionSlug, copyDocumentId: null, sections: [] });
  const ready = CmsIndexSchema.parse(await request('documents'));
  const edition = ready.documents.find(row => row.festivalSlug === festivalSlug && row.slug === editionSlug);
  assert.ok(edition?.editionId, 'Rehearsal edition must appear in the CMS');

  const event = await client.event.create({ data: {
    name: festivalName, venue: 'Rehearsal Hall', timeZone: 'Europe/Tallinn',
    startsAt: new Date('2027-06-05T07:00:00Z'), endsAt: new Date('2027-06-06T15:00:00Z'),
  } });
  const linked = await command(`editions/${edition.editionId}/link`, edition.version, { eventId: event.id, migrationReviewed: false });
  await publish(edition.id, linked.version, payload('FESTIVAL_EDITION', authored('Proovifestival 2027', 'Rehearsal Festival 2027', 'Репетиционный фестиваль 2027')));

  const currentPortal = CmsDocumentSchema.parse(await request(`documents/${portal.documentId}`));
  await publish(portal.documentId, currentPortal.version, payload('FESTIVAL_PORTAL', authored('Proovifestivalid', 'Rehearsal Festivals', 'Репетиционные фестивали')));
  return edition.editionId;
}

module.exports = async function contentRehearsal({ client, serverEnv, login, signal }) {
  if (!['index.html', 'identity-link.js'].every(file => existsSync(path.join(workspace, file)))) {
    throw new Error('Build the workspace with VITE_API_URL=/api/v1 before starting the rehearsal.');
  }
  const studio = createServer();
  const festival = createServer();

  try {
    for (const server of [studio, festival]) {
      server.listen(0, '127.0.0.1');
      await once(server, 'listening');
    }
    const origins = { studio: `http://127.0.0.1:${studio.address().port}`, festival: `http://127.0.0.1:${festival.address().port}` };
    // Load the app after pinning the fixture database and exact browser origin.
    Object.assign(process.env, serverEnv, { WEB_ORIGIN: origins.festival, CORS_ORIGIN: origins.festival, STORAGE_TYPE: 'local' });
    const { createPublicApp } = require('../apps/api/dist/publicApp');
    studio.on('request', createPublicApp(client, { surface: 'studio', origins }));
    festival.on('request', createPublicApp(client, { surface: 'festival', origins }, workspace));

    const token = await login(origins.festival, 'admin@test.com');
    const editionId = await seedContent(client, origins.festival, token);
    if (signal.aborted) return;
    const terminal = createInterface({ input: process.stdin, terminal: false });
    const stop = () => terminal.close();
    signal.addEventListener('abort', stop, { once: true });
    terminal.once('line', () => terminal.close());
    console.log(`Studio editor: ${origins.festival}/app/content/studio`);
    console.log(`Edition editor: ${origins.festival}/app/content/editions/${editionId}`);
    console.log(`Public studio: ${origins.studio}/en`);
    console.log(`Public edition: ${origins.festival}/en/festivals/${festivalSlug}/${editionSlug}`);
    console.log('Use the seeded administrator sign-in. Press Enter to stop and discard the rehearsal.');
    await once(terminal, 'close');
    signal.removeEventListener('abort', stop);
  } finally {
    await Promise.all([studio, festival].filter(server => server.listening).map(server => new Promise(resolve => {
      server.close(resolve);
      server.closeAllConnections();
    })));
  }
};
