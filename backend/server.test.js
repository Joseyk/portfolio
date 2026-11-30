const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('./server');

const env = { RESEND_API_KEY: 'test-key-not-real', CONTACT_FROM_EMAIL: 'Portfolio <contact@yosephkiros.com>' };
const valid = { name: 'Test Visitor', email: 'visitor@example.com', message: 'An example project enquiry.' };
const key = '12345678-1234-4321-8765-123456789012';
const logger = { error() {} };

async function api(t, options = {}) {
  const server = createApp({ env, logger, ...options }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    get: path => fetch(base + path),
    post: (data = valid, headers = {}) => fetch(base + '/send', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://yosephkiros.com', ...headers }, body: JSON.stringify(data) }),
    options: origin => fetch(base + '/send', { method: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type,idempotency-key' } }),
  };
}

test('accepts a message only after Resend acceptance, fixes recipient and forwards reply-to and retry key', async t => {
  let captured;
  const client = await api(t, { fetchImpl: async (url, options) => {
    captured = { url, ...options };
    return Response.json({ id: 'email-123' });
  } });
  const response = await client.post({ ...valid, to: 'attacker@example.com' }, { 'Idempotency-Key': key });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).success, true);
  assert.equal(captured.url, 'https://api.resend.com/emails');
  assert.equal(captured.headers['Idempotency-Key'], key);
  const email = JSON.parse(captured.body);
  assert.deepEqual(email.to, ['yosephkiros@outlook.com']);
  assert.equal(email.from, env.CONTACT_FROM_EMAIL);
  assert.equal(email.reply_to, valid.email);
  assert.ok(email.text.includes(valid.message));
});

test('allows preflight from custom domain, www, hosted frontend, and local preview', async t => {
  const client = await api(t);
  for (const origin of ['https://yosephkiros.com', 'https://www.yosephkiros.com', 'https://portfolio-frontend-mxqp.onrender.com', 'http://127.0.0.1:5174', 'http://172.16.104.223:5173', 'http://172.16.104.223:5174']) {
    const response = await client.options(origin);
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
    assert.match(response.headers.get('Access-Control-Allow-Headers'), /Idempotency-Key/i);
  }
});

test('rejects unapproved browser origins without contacting Resend', async t => {
  const client = await api(t, { fetchImpl: () => assert.fail('must not send') });
  assert.equal((await client.post(valid, { Origin: 'https://unapproved.example' })).status, 403);
});

test('validates missing fields, whitespace, invalid email, types, lengths, and header injection', async t => {
  const client = await api(t, { fetchImpl: () => assert.fail('must not send') });
  for (const invalid of [{}, { ...valid, name: ' ' }, { ...valid, message: ' ' }, { ...valid, email: 'invalid' }, { ...valid, email: ['bad'] }, { ...valid, name: 'name\r\nBcc: bad@example.com' }, { ...valid, message: 'a'.repeat(5001) }]) {
    assert.equal((await client.post(invalid)).status, 400);
  }
});

test('missing environment settings return actionable unconfigured status without a false success', async t => {
  const client = await api(t, { env: {}, fetchImpl: () => assert.fail('must not send') });
  assert.equal((await client.get('/')).status, 200);
  assert.equal((await client.get('/health')).status, 503);
  const response = await client.post();
  assert.equal(response.status, 503);
  assert.equal((await response.json()).code, 'EMAIL_NOT_CONFIGURED');
});

test('Resend rejection or missing provider id never returns success or leaks provider details', async t => {
  for (const result of [Response.json({ name: 'validation_error', message: 'private provider details' }, { status: 403 }), Response.json({})]) {
    const client = await api(t, { fetchImpl: async () => result });
    const response = await client.post();
    assert.equal(response.status, 502);
    const body = await response.json();
    assert.equal(body.success, false);
    assert.equal(body.code, 'DELIVERY_FAILED');
    assert.ok(!JSON.stringify(body).includes('private provider details'));
  }
});

test('network failure returns an unconfirmed-delivery error for safe retry', async t => {
  const client = await api(t, { fetchImpl: async () => { throw new DOMException('Timeout', 'TimeoutError'); } });
  const response = await client.post();
  assert.equal(response.status, 502);
  assert.equal((await response.json()).code, 'DELIVERY_UNCONFIRMED');
});

test('logs the provider rejection reason with API keys redacted while keeping the browser response generic', async t => {
  let diagnostic;
  const client = await api(t, {
    logger: { error(label, details) { diagnostic = details; } },
    fetchImpl: async () => Response.json({ name: 'validation_error', message: `The yosephkiros.com domain is not verified. ${env.RESEND_API_KEY}` }, { status: 403 }),
  });
  const response = await client.post();
  assert.equal(response.status, 502);
  assert.match(diagnostic.message, /domain is not verified/);
  assert.ok(!JSON.stringify(diagnostic).includes(env.RESEND_API_KEY));
  assert.ok(!(await response.text()).includes('domain is not verified'));
});

test('limits repeated attempts and supplies a retry time', async t => {
  const client = await api(t, { fetchImpl: async () => Response.json({ id: 'email' }) });
  for (let count = 0; count < 5; count++) assert.equal((await client.post()).status, 200);
  const response = await client.post();
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get('Retry-After')) > 0);
});
