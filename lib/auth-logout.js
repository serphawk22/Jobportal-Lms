const LEGACY_AUTH_COOKIE_NAMES = ['token', 'user'];

export function buildLogoutCookieClears() {
  return LEGACY_AUTH_COOKIE_NAMES.map((name) => ({
    name,
    options: { path: '/', maxAge: 0 },
  }));
}

export function clearClientAuthStorage() {
  if (typeof window === 'undefined') return;

  for (const key of ['token', 'user']) {
    localStorage.removeItem(key);
  }

  for (const cookieName of LEGACY_AUTH_COOKIE_NAMES) {
    document.cookie = `${cookieName}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}
