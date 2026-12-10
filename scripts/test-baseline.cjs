const assert = require('node:assert/strict');
const { execFile, spawn, spawnSync } = require('node:child_process');
const { randomUUID, randomBytes } = require('node:crypto');
const { once } = require('node:events');
const net = require('node:net');
const path = require('node:path');
const { isDeepStrictEqual, promisify } = require('node:util');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const root = path.resolve(__dirname, '..');
const execFileAsync = promisify(execFile);
const registrationOnly = process.argv.includes('--registration-only');
const eventSetupOnly = process.argv.includes('--event-setup-only');
const entryFoundationsOnly = process.argv.includes('--entry-foundations-only');
const contentOnly = process.argv.includes('--content-only');
const contentRehearsal = process.argv.includes('--content-rehearsal');
const modes = ['--registration-only', '--event-setup-only', '--entry-foundations-only', '--content-only', '--content-rehearsal'];
if (process.argv.length > 3 || process.argv.slice(2).some(arg => !modes.includes(arg))) throw new Error('Unsupported baseline option');
const focused = process.argv.length === 3;
const startedAt = performance.now();
const rehearsalStop = new AbortController();
const stopRehearsal = () => rehearsalStop.abort();

async function timed(name, run) {
  const start = performance.now();
  try { return await run(); }
  finally { console.log(`TIME ${name}: ${((performance.now() - start) / 1000).toFixed(2)}s`); }
}

async function check(name, context) {
  return timed(name, () => require(`./${name}.cjs`)(context));
}

async function checkHistoricalMigrations(database) {
  const suites = ['check-scope-upgrade', 'check-email-upgrade', 'check-token-upgrade', 'check-token-constraints'];
  // These suites each own their PostgreSQL schemas and use synchronous Docker calls.
  const results = await Promise.allSettled(suites.map(name => timed(name, async () => {
    const suitePath = path.join(__dirname, `${name}.cjs`);
    const { stdout } = await execFileAsync(process.execPath, [
      '-e', 'require(process.argv[1])(process.argv[2])', suitePath, database,
    ], { cwd: root });
    process.stdout.write(stdout);
  })));
  // Wait for every child before propagating failure to the shared database cleanup.
  const failed = suites.filter((_, index) => results[index].status === 'rejected');
  if (failed.length) throw new Error(`Historical migration checks failed: ${failed.join(', ')}`);
}

const database = `dance_baseline_${randomUUID().replaceAll('-', '')}`;
// Only the checked-in Compose fixture is used, never application .env credentials.
const env = {
  ...process.env,
  DATABASE_URL: `postgresql://dance_user:dance_pass@localhost:5432/${database}`,
  JWT_SECRET: randomBytes(32).toString('hex'),
  EMAIL_FROM: 'baseline@example.invalid',
  EMAIL_PROVIDER: 'fake',
  NODE_ENV: 'test', DEV_AUTH: 'false', HOST: '127.0.0.1',
  // This suite deliberately repeats logins and hostile writes from one socket IP.
  // Dedicated HTTP tests independently exercise configured limiter behavior.
  LOGIN_RATE_LIMIT_MAX_REQUESTS: '500', RATE_LIMIT_MAX_REQUESTS: '2000',
  CORS_ORIGIN: 'http://localhost:5173',
  STORAGE_PATH: path.join(root, 'apps/api/uploads', database),
  MUSIC_STORAGE_PATH: path.join(root, '.private-music', database),
};
let created = false;
let client;
let server;

async function stopServer() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return;
  const stopped = once(server, 'exit');
  server.kill();
  await stopped;
}

function psql(sql) {
  const result = spawnSync('docker', ['compose', '-f', 'docker/docker-compose.yml', 'exec', '-T', 'postgres',
    'psql', '-X', '-q', '-v', 'ON_ERROR_STOP=1', '-U', 'dance_user', '-d', 'postgres'],
  { cwd: root, input: sql, encoding: 'utf8', timeout: 30000 });
  if (result.error || result.status !== 0) throw new Error('Compose PostgreSQL command failed; check Docker access and startup.');
}

function pnpm(...args) {
  // Arguments are fixed script/task names; all environment values stay outside shell text.
  if (!args.every((arg) => /^[a-z:-]+$/.test(arg))) throw new Error('Invalid baseline task name');
  const command = process.platform === 'win32' ? (process.env.ComSpec || 'cmd.exe') : 'pnpm';
  const commandArgs = process.platform === 'win32' ? ['/d', '/s', '/c', `pnpm.cmd ${args.join(' ')}`] : args;
  const start = performance.now();
  const result = spawnSync(command, commandArgs, {
    cwd: root, env, encoding: 'utf8', timeout: 60000,
  });
  console.log(`TIME pnpm ${args.join(' ')}: ${((performance.now() - start) / 1000).toFixed(2)}s`);
  if (result.error || result.status !== 0) throw new Error(`pnpm ${args.join(' ')} failed; run this command against an isolated database for diagnostics.`);
}

async function snapshot() {
  const models = ['permission', 'role', 'rolePermission', 'user', 'userRole', 'event', 'danceCategory',
    'ageGroup', 'danceFormat', 'studio', 'studioRepresentative', 'studioEventRegistration'];
  const entries = await Promise.all(models.map(async (model) => [model, (await client[model].findMany()).map(JSON.stringify).sort()]));
  return Object.fromEntries(entries);
}

async function login(baseUrl, email) {
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'password123' }), signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, 200, 'Seeded login must work');
  const body = await response.json();
  assert.equal(typeof body.token, 'string');
  return body.token;
}

async function main() {
  try {
    psql(`CREATE DATABASE ${database};`);
    created = true;
    pnpm('db:migrate');
    if (!focused) await timed('historical migration checks', () => checkHistoricalMigrations(database));
    client = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });
    const migrations = await client.$queryRaw`SELECT count(*)::int AS count FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
    const { readdirSync } = require('node:fs');
    const expectedCount = readdirSync(path.join(root, 'apps/api/prisma/migrations'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).length;
    assert.equal(migrations[0].count, expectedCount, 'Every migration must be recorded as finished');
    pnpm('seed');
    if (contentRehearsal) {
      if (!rehearsalStop.signal.aborted) {
        await require('./content-rehearsal.cjs')({ client, serverEnv: env, login, signal: rehearsalStop.signal });
      }
      return;
    }
    assert.equal(await client.userRole.count({ where: { role: { key: 'judge' }, eventId: null } }), 0, 'Fresh seed must not create unsupported global judge access');
    assert.equal(await client.userRole.count({ where: { role: { key: 'judge' }, eventId: 'test-event-2026' } }), 1);
    // Exercise reruns after administrators have changed fixture configuration/state.
    await client.studio.updateMany({ data: { approvalStatus: 'APPROVED' } });
    await client.studioEventRegistration.updateMany({ data: { status: 'LOCKED', canEditDuringReview: true } });
    await client.ageGroup.updateMany({ where: { minAge: 6 }, data: { minAge: 7 } });
    if (!focused) {
      await client.studio.update({ where: { id: 'test-studio-2026' }, data: { name: 'Renamed demonstration studio' } });
      const first = await snapshot();
      // Counts alone would miss credential/status resets or replacements.
      pnpm('seed');
      assert.ok(isDeepStrictEqual(await snapshot(), first), 'Rerunning seed must preserve complete seeded records');
      assert.equal(first.ageGroup.length, 3);
      assert.equal(first.danceFormat.length, 3);
      assert.equal(first.studio.length, 1);
      env.NODE_ENV = 'production';
      try {
        assert.throws(() => pnpm('seed'), /failed/, 'Demonstration seed must refuse production');
      } finally {
        env.NODE_ENV = 'test';
      }
      assert.ok(isDeepStrictEqual(await snapshot(), first), 'Refused production seed must leave data unchanged');
      pnpm('db:migrate');
      assert.ok(isDeepStrictEqual(await snapshot(), first), 'Redeploying migrations must preserve data');
    }

    const listener = net.createServer();
    listener.listen(0, '127.0.0.1');
    await once(listener, 'listening');
    env.PORT = String(listener.address().port);
    await new Promise((resolve) => listener.close(resolve));
    server = spawn(process.execPath, ['dist/index.js'], { cwd: path.join(root, 'apps/api'), env, stdio: 'ignore' });
    const baseUrl = `http://127.0.0.1:${env.PORT}`;
    let healthy = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      if (server.exitCode !== null) throw new Error('Built API exited before becoming healthy.');
      try {
        const response = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(1000) });
        if (response.ok) { healthy = true; break; }
      } catch { /* Retry while Node starts. */ }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.ok(healthy, 'Built API must connect to migrated PostgreSQL');
    assert.equal((await fetch(`${baseUrl}/api/v1/events`)).status, 401);
    const token = await login(baseUrl, 'admin@test.com');
    const profile = await fetch(`${baseUrl}/api/v1/auth/profile`, { headers: { Authorization: `Bearer ${token}` } });
    assert.equal(profile.status, 200);
    assert.equal((await profile.json()).isAdmin, true);
    const judgeToken = await login(baseUrl, 'judge@test.com');
    const forbidden = await fetch(`${baseUrl}/api/v1/events`, {
      method: 'POST', headers: { Authorization: `Bearer ${judgeToken}`, 'Content-Type': 'application/json' }, body: '{}',
    });
    assert.equal(forbidden.status, 403);
    if (!focused || contentOnly) {
      await check('check-content', { client, baseUrl, adminToken: token, login, jwtSecret: env.JWT_SECRET });
      await check('check-public-pages', { serverEnv: env, baseUrl });
      await check('check-content-cleanup', { serverEnv: env });
    }
    if (contentOnly) { console.log('PASS: isolated content baseline (full gate still required).'); return; }
    if (!eventSetupOnly && !entryFoundationsOnly) {
      await check('check-studio-registrations', {
        client, baseUrl, adminToken: token, login, jwtSecret: env.JWT_SECRET,
      });
      await check('check-registration-lifecycle', { client, baseUrl, adminToken: token, login });
      await check('check-application-review', { client, baseUrl, adminToken: token, login });
      await check('check-studios', { client, baseUrl, adminToken: token, login });
      await check('check-application-estimates', { client, baseUrl, adminToken: token, login });
      await check('check-music-model', { client });
      await check('check-music-delivery', { client, baseUrl, adminToken: token, login, musicRoot: env.MUSIC_STORAGE_PATH });
    }
    if (!entryFoundationsOnly) await check('check-event-setup', { client, baseUrl, adminToken: token, login });
    if (focused && !entryFoundationsOnly) { console.log(`PASS: isolated ${eventSetupOnly ? 'event setup' : 'registration'} baseline (focused; full gate still required).`); return; }
    await check('check-dancers', { client, baseUrl, adminToken: token, login });
    await check('check-performances', { client, baseUrl, adminToken: token, login });
    await check('check-entry-workflow', { client, baseUrl, adminToken: token, login });
    await check('check-schedule', { client, baseUrl, adminToken: token, login });
    await check('check-scoring', { client, baseUrl, adminToken: token, login });
    await check('check-entry-recovery', { client, baseUrl, adminToken: token, login });
    if (entryFoundationsOnly) { console.log('PASS: isolated entry foundations baseline (focused; full gate still required).'); return; }
    await check('check-setup', { client, baseUrl, adminToken: token });
    await check('check-public-onboarding', { client, baseUrl, jwtSecret: env.JWT_SECRET });
    await check('check-staff-access', { client, baseUrl, adminToken: token, jwtSecret: env.JWT_SECRET });
    await check('check-account-preferences', { client, baseUrl, adminToken: token, jwtSecret: env.JWT_SECRET });
    await check('check-invitation-lifecycle', { client, baseUrl, adminToken: token });
    await check('check-invitations', { client, baseUrl, adminToken: token, jwtSecret: env.JWT_SECRET });
    await check('check-admin-scope', { client, baseUrl, adminToken: token, jwtSecret: env.JWT_SECRET });
    await check('check-scope-integrity', { client, baseUrl, adminToken: token });
    await check('check-categories', { client, baseUrl, adminToken: token, login });
    await check('check-judges', { client, baseUrl, adminToken: token, login });
    await check('check-events', { client, baseUrl, adminToken: token });
    await check('check-auth', { client, baseUrl, login });
    await check('check-browser-session', { client, baseUrl, login });
    await check('check-auth-eligibility', { client, baseUrl, login });
    await check('check-identity-tokens', { client, baseUrl });
    await check('check-dev-auth', { client, serverEnv: env });
    await check('check-auth-recovery', { serverEnv: env });
    await check('check-foundation', { serverEnv: env });
    // The standalone image fixture owns its storage root and cleanup sweeps.
    await stopServer();
    await check('check-image-boundaries', { serverEnv: env });
    console.log('PASS: empty-database Prisma deployment, full-record seed idempotency, migration redeployment, built API health/login/profile and authorization smoke checks.');
  } finally {
    await stopServer();
    if (client) await client.$disconnect();
    if (created) {
      if (!/^dance_baseline_[a-f0-9]{32}$/.test(database)) throw new Error('Invalid test database cleanup target');
      psql(`DROP DATABASE ${database};`);
    }
    const storageRoot = path.resolve(root, 'apps/api/uploads');
    const fixtureStorage = path.resolve(env.STORAGE_PATH);
    if (path.dirname(fixtureStorage) !== storageRoot || !/^dance_baseline_[a-f0-9]{32}$/.test(path.basename(fixtureStorage))) throw new Error('Invalid fixture storage cleanup target');
    require('node:fs').rmSync(fixtureStorage, { recursive: true, force: true });
    const musicStorage = path.resolve(env.MUSIC_STORAGE_PATH);
    if (path.dirname(musicStorage) !== path.resolve(root, '.private-music') || path.basename(musicStorage) !== database) throw new Error('Invalid private music fixture cleanup target');
    require('node:fs').rmSync(musicStorage, { recursive: true, force: true });
    console.log(`TIME baseline total: ${((performance.now() - startedAt) / 1000).toFixed(2)}s`);
  }
}

if (contentRehearsal) {
  process.on('SIGINT', stopRehearsal);
  process.on('SIGTERM', stopRehearsal);
}
main().catch((error) => {
  // Do not print snapshots, tokens, passwords, or application environment values.
  console.error(error.message);
  // Stack frames locate failed checks without printing assertion snapshots or env.
  if (error.stack) console.error(error.stack.split("\n").filter(line => /^\s+at /.test(line)).join("\n"));
  process.exitCode = 1;
}).finally(() => {
  if (contentRehearsal) {
    process.off('SIGINT', stopRehearsal);
    process.off('SIGTERM', stopRehearsal);
  }
});
