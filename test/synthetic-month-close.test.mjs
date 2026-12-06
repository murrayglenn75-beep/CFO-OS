import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const identity = '22222222-2222-4222-8222-222222222222';
const organization = '11111111-1111-4111-8111-111111111111';
const fixtureSession = 'cfo-local-fixture-session';
const loopback = '127.0.0.1';

async function start(server) {
  server.listen(0, loopback);
  await once(server, 'listening');
  return server.address().port;
}

async function stop(server) {
  await new Promise((resolve) => server.close(resolve));
}

test('built CFO OS uses its open close exceptions to block board-pack qualification', { timeout: 15_000 }, async () => {
  const mock = createServer((request, response) => {
    const url = new URL(request.url, 'http://127.0.0.1');
    const json = (status, data) => {
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(data));
    };
    if (request.headers.authorization !== 'Bearer ' + fixtureSession) {
      return json(401, { message: 'Fixture session required' });
    }
    if (url.pathname === '/auth/v1/user') {
      return json(200, {
        id: identity, aud: 'authenticated', app_metadata: {}, user_metadata: {},
      });
    }
    if (url.pathname === '/rest/v1/organization_members'
        && url.searchParams.get('user_id') === 'eq.' + identity) {
      return json(200, [{ organization_id: organization, role: 'controller' }]);
    }
    return json(404, { message: 'Unexpected fixture route' });
  });
  const mockPort = await start(mock);
  let child;
  try {
    const reserver = createServer();
    const port = await start(reserver);
    await stop(reserver);
    const base = 'http://' + loopback + ':' + port;
    child = spawn(process.execPath, ['dist/server.cjs'], {
      env: {
        NODE_ENV: 'production',
        HOST: loopback,
        PORT: String(port),
        ANTHROPIC_API_KEY: '',
        SUPABASE_URL: 'http://' + loopback + ':' + mockPort,
        SUPABASE_PUBLISHABLE_KEY: 'local-synthetic-fixture',
        DOTENV_CONFIG_PATH: '/dev/null',
      },
      stdio: 'ignore',
    });
    let ready = false;
    for (let retries = 0; retries < 40 && child.exitCode === null; retries += 1) {
      try {
        const response = await fetch(base + '/api/health', { signal: AbortSignal.timeout(250) });
        if (response.ok && (await response.json()).aiProvider === 'deterministic-fallback') {
          ready = true;
          break;
        }
      } catch {
        // Allow the isolated server to finish starting.
      }
      await delay(100);
    }
    assert.ok(ready, 'Production build did not reach isolated health readiness');
    const request = async (path, body) => {
      const response = await fetch(base + path, {
        method: body ? 'POST' : 'GET',
        headers: {
          authorization: 'Bearer ' + fixtureSession,
          ...(body ? { 'content-type': 'application/json' } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(2_000),
      });
      assert.equal(response.status, 200);
      return response.json();
    };
    const entry = await fetch(base, { signal: AbortSignal.timeout(2_000) });
    assert.equal(entry.status, 200);
    assert.match(await entry.text(), /script type="module"/);
    const anonymous = await fetch(base + '/api/audit', { signal: AbortSignal.timeout(2_000) });
    assert.equal(anonymous.status, 401);
    const close = await request('/api/copilot/chat', {
      messages: [{ role: 'user', content: 'What reconciliation exceptions are open in the May close?' }],
    });
    assert.match(close.text, /tax IDs/i);
    assert.match(close.text, /unmatched Brex/i);
    assert.equal(close.trust.status, 'REVIEW_REQUIRED');
    assert.equal(close.trust.unresolvedExceptions, 2);
    const evidence = { evidenceQuality: 94, sourceAgreement: 86 };
    const qualification = await request('/api/actions/qualify', {
      ...evidence, action: 'PUBLISH_BOARD_PACK', unresolvedExceptions: 0,
    });
    assert.equal(qualification.qualified, false);
    assert.equal(qualification.status, 'BLOCKED');
    assert.match(qualification.reason, /unresolved close exceptions/i);
    const reconciliation = await request('/api/actions/qualify', {
      ...evidence, action: 'APPROVE_RECONCILIATION',
    });
    assert.equal(reconciliation.status, 'QUALIFIED');
    const audit = await request('/api/audit');
    assert.ok(audit.events.some(({ outcome }) => outcome === 'PUBLISH_BOARD_PACK:BLOCKED'));
    assert.ok(audit.events.some(({ outcome }) => outcome === 'APPROVE_RECONCILIATION:QUALIFIED'));
  } finally {
    child?.kill();
    await stop(mock);
  }
});
