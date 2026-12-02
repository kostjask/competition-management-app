const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer, request } = require('node:http');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');

Object.assign(process.env, {
  NODE_ENV: 'test', DEV_AUTH: 'false', EMAIL_PROVIDER: 'fake', EMAIL_FROM: 'telemetry@example.invalid',
  DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:1/unused', JWT_SECRET: randomBytes(32).toString('hex'),
  CORS_ORIGIN: 'https://app.example.invalid', LOG_LEVEL: 'info', RATE_LIMIT_MAX_REQUESTS: '1',
});

const { createApp } = require('../dist/app');
const { createPublicApp } = require('../dist/publicApp');
const { observeHttp } = require('../dist/observability/http');
const { errorHandler } = require('../dist/errors/handler');
const origins = { studio: 'https://studio.example.invalid', festival: 'https://festival.example.invalid' };

async function listen(t, createListener) {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }));
  const origin = `http://127.0.0.1:${server.address().port}`;
  server.on('request', createListener(origin));
  return origin;
}

function captureLogs(t, onLog = () => {}) {
  const entries = [];
  for (const method of ['log', 'error']) {
    t.mock.method(console, method, line => {
      entries.push(JSON.parse(line));
      onLog(entries.at(-1));
    });
  }
  return entries;
}

test('HTTP correlation IDs and operational records exclude request and exception data', async t => {
  const entries = captureLogs(t);
  const base = await listen(t, () => createApp({ user: { findUnique: async () => { throw new Error('PRIVATE-exception'); } } }));
  const failed = await fetch(`${base}/api/v1/auth/login?token=PRIVATE-query`, {
    method: 'POST', headers: {
      'Content-Type': 'application/json', 'X-Request-ID': 'PRIVATE-foreign-id', Origin: 'https://app.example.invalid',
      Authorization: 'Bearer PRIVATE-bearer', Cookie: 'passive=PRIVATE-cookie', Referer: 'https://example.invalid/PRIVATE-reference',
    }, body: JSON.stringify({ email: 'PRIVATE-contact@example.invalid', password: 'PRIVATE-password' }),
  });
  assert.equal(failed.status, 500);
  assert.match(failed.headers.get('access-control-expose-headers'), /x-request-id/i);
  assert.match(failed.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
  assert.equal((await failed.json()).reason, 'unexpected');
  const missing = await fetch(`${base}/api/v1/PRIVATE-account/PRIVATE-identity`);
  assert.equal(missing.status, 404);
  assert.notEqual(missing.headers.get('x-request-id'), failed.headers.get('x-request-id'));
  assert.equal(entries.length, 2);
  assert.deepEqual(entries.map(({ event, group, outcome, statusCode, level, failure }) => ({ event, group, outcome, statusCode, level, failure })), [
    { event: 'http_request', group: 'auth', outcome: 'completed', statusCode: 500, level: 'error', failure: 'unexpected' },
    { event: 'http_request', group: 'other', outcome: 'completed', statusCode: 404, level: 'info', failure: undefined },
  ]);
  assert.equal(entries[0].requestId, failed.headers.get('x-request-id'));
  assert.deepEqual(Object.keys(entries[0]).sort(), [
    'durationMs', 'event', 'failure', 'group', 'level', 'method', 'outcome', 'requestId', 'statusCode', 'surface', 'timestamp',
  ]);
  assert.ok(entries.every(entry => entry.durationMs >= 0 && !Number.isNaN(Date.parse(entry.timestamp))));
  assert.doesNotMatch(JSON.stringify(entries), /PRIVATE|example\.invalid/);
});

test('public and cohosted requests share the same record across middleware', async t => {
  const entries = captureLogs(t);
  const prisma = { $queryRaw: async () => { throw new Error('PRIVATE-db-url'); }, $transaction: async () => { throw new Error('PRIVATE-published-read'); } };
  const studio = await listen(t, origin => createPublicApp(prisma, { surface: 'studio', origins: { ...origins, studio: origin } }));
  const workspace = await listen(t, origin => createPublicApp(prisma, { surface: 'festival', origins: { ...origins, festival: origin } }, 'fixture-workspace'));
  const health = await fetch(`${studio}/health`);
  assert.equal(health.status, 503);
  assert.deepEqual(await health.json(), { status: 'error' });
  const page = await fetch(`${studio}/en`);
  assert.equal(page.status, 503);
  const api = await fetch(`${workspace}/api/v1/auth/profile`);
  assert.equal(api.status, 401);
  assert.deepEqual(entries.map(entry => [entry.surface, entry.group, entry.failure]), [
    ['studio', 'health', 'database_unavailable'], ['studio', 'public-site', 'public_read_unavailable'], ['workspace', 'auth', undefined],
  ]);
  assert.equal(entries[2].requestId, api.headers.get('x-request-id'));
  assert.doesNotMatch(JSON.stringify(entries), /PRIVATE/);
});

test('health bounds a slow probe, shares the result until settlement and recovers', { timeout: 10000 }, async t => {
  const entries = captureLogs(t);
  const slow = Promise.withResolvers();
  let probes = 0;
  const base = await listen(t, () => createApp({ $queryRaw: () => (++probes === 1 ? slow.promise : Promise.resolve([])) }));
  const results = await Promise.all([fetch(`${base}/health`), fetch(`${base}/health`)]);
  assert.deepEqual(results.map(response => response.status), [500, 500]);
  assert.equal(probes, 1);
  assert.equal((await fetch(`${base}/health`)).status, 500);
  assert.equal(probes, 1);
  slow.resolve([]);
  assert.equal((await fetch(`${base}/health`)).status, 200);
  assert.equal(probes, 2);
  assert.deepEqual(entries.map(entry => entry.failure), ['database_unavailable', 'database_unavailable', 'database_unavailable', undefined]);
});

test('disconnecting before the health response produces one aborted record', { timeout: 10000 }, async t => {
  const started = Promise.withResolvers();
  const slow = Promise.withResolvers();
  const aborted = Promise.withResolvers();
  const entries = captureLogs(t, entry => { if (entry.outcome === 'aborted') aborted.resolve(entry); });
  const base = await listen(t, () => createApp({ $queryRaw: () => { started.resolve(); return slow.promise; } }));
  const client = request(`${base}/health?token=PRIVATE`);
  client.on('error', () => {});
  client.end();
  await started.promise;
  client.destroy();
  const record = await aborted.promise;
  slow.resolve([]);
  assert.equal(record.level, 'warn');
  assert.equal(record.statusCode, null);
  assert.equal(entries.length, 1);
  assert.doesNotMatch(JSON.stringify(record), /PRIVATE/);
});

test('a late response failure closes the connection and retains a private error signal', { timeout: 10000 }, async t => {
  const abort = Promise.withResolvers();
  const entries = captureLogs(t, entry => { if (entry.outcome === 'aborted') abort.resolve(entry); });
  const base = await listen(t, () => {
    const app = require('express')();
    app.use(observeHttp('api'));
    app.get('/partial', (_req, res, next) => {
      res.write('partial');
      next(new Error('PRIVATE-stream-error'));
    });
    app.use(errorHandler);
    return app;
  });
  const client = request(`${base}/partial`);
  client.on('response', res => { res.on('error', () => {}); res.resume(); });
  client.on('error', () => {});
  client.end();
  const record = await abort.promise;
  assert.equal(record.level, 'error');
  assert.equal(record.statusCode, 200);
  assert.equal(record.failure, 'unexpected');
  assert.equal(entries.length, 1);
  assert.doesNotMatch(JSON.stringify(record), /PRIVATE/);
});

test('LOG_LEVEL filters operational events by severity', () => {
  const command = `const {writeLog}=require('./dist/observability/log');
    writeLog('info',{event:'server_listening',surface:'api',port:4000});
    writeLog('warn',{event:'email_retry_scheduled'});
    writeLog('error',{event:'runtime_failure',component:'email_worker'});`;
  const result = spawnSync(process.execPath, ['-e', command], { cwd: __dirname + '/..', env: { ...process.env, LOG_LEVEL: 'warn' }, encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
  assert.deepEqual(result.stderr.trim().split(/\r?\n/).map(line => JSON.parse(line).event), ['email_retry_scheduled', 'runtime_failure']);
});
