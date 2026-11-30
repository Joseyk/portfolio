import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSubmissionId } from './createSubmissionId.js';

test('uses randomUUID when supported', () => {
  const cryptoApi = { randomUUID() { assert.equal(this, cryptoApi); return '12345678-1234-4321-8765-123456789012'; } };
  assert.equal(createSubmissionId(cryptoApi), '12345678-1234-4321-8765-123456789012');
});

test('works without randomUUID using getRandomValues', () => {
  const key = createSubmissionId({ getRandomValues(bytes) { return bytes.fill(15); } });
  assert.equal(key, '0f'.repeat(16));
  assert.match(key, /^[a-zA-Z0-9_-]{16,128}$/);
});

test('works without any crypto API and produces distinct valid retry references', () => {
  const keys = new Set(Array.from({ length: 100 }, () => createSubmissionId(null)));
  assert.equal(keys.size, 100);
  for (const key of keys) assert.match(key, /^[a-zA-Z0-9_-]{16,128}$/);
});
