import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { ESLint } from 'eslint';
import { reactConfig } from '../eslint.config.base.js';

const cwd = fileURLToPath(new URL('./fixtures', import.meta.url));

const eslint = new ESLint({
  cwd,
  overrideConfigFile: true,
  overrideConfig: reactConfig({ tsconfigRootDir: cwd }),
});

async function rulesBrokenBy(file) {
  const [result] = await eslint.lintFiles([file]);
  return result.messages.map((message) => message.ruleId);
}

test('accepts a feature that respects the rules', async () => {
  assert.deepEqual(await rulesBrokenBy('src/features/alpha/index.ts'), []);
});

test('rejects any', async () => {
  const rules = await rulesBrokenBy('src/features/alpha/usesAny.ts');
  assert.ok(rules.includes('@typescript-eslint/no-explicit-any'));
});

test('rejects imports of the internal files of another feature', async () => {
  assert.deepEqual(await rulesBrokenBy('src/features/beta/deepImport.ts'), [
    'no-restricted-imports',
  ]);
});

test('rejects click handlers that a keyboard cannot reach', async () => {
  const rules = await rulesBrokenBy('src/features/beta/ClickableDiv.tsx');
  assert.ok(rules.includes('jsx-a11y/click-events-have-key-events'));
});
