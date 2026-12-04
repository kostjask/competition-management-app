const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { rmSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');

function webBuildCacheInfo() {
  const output = execFileSync(process.execPath, [
    require.resolve('turbo/bin/turbo'), 'run', 'build', '--filter=web', '--dry=json',
  ], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, TURBO_TELEMETRY_DISABLED: '1' },
  });
  const { globalCacheInputs, tasks } = JSON.parse(output);
  return { globalFiles: globalCacheInputs.files, task: tasks.find(({ taskId }) => taskId === 'web#build') };
}

test('web build cache tracks ignored Vite mode files and the shared TypeScript config', (t) => {
  const filename = `.env.turbo-cache-${randomUUID()}.local`;
  const fixture = path.join(root, 'apps', 'web', filename);
  const before = webBuildCacheInfo();
  writeFileSync(fixture, 'VITE_API_URL=/api/cache-test-one\n', { flag: 'wx' });
  t.after(() => rmSync(fixture));
  const first = webBuildCacheInfo();
  writeFileSync(fixture, 'VITE_API_URL=/api/cache-test-two\n');
  const second = webBuildCacheInfo();

  assert.ok(Object.hasOwn(first.task.inputs, filename), 'Vite mode file must be a build input');
  assert.notEqual(first.task.hash, before.task.hash);
  assert.notEqual(second.task.hash, first.task.hash);
  assert.ok(Object.hasOwn(second.globalFiles, 'tsconfig.base.json'), 'shared compiler settings must be a global input');
});
