import test from 'node:test';
import assert from 'node:assert/strict';

import { buildLogoutCookieClears } from '../lib/auth-logout.js';

test('buildLogoutCookieClears returns cookie removal directives for legacy auth cookies', () => {
  const cookies = buildLogoutCookieClears();

  assert.deepEqual(cookies, [
    { name: 'token', options: { path: '/', maxAge: 0 } },
    { name: 'user', options: { path: '/', maxAge: 0 } },
  ]);
});
