/**
 * @module internal/url
 *
 * The link-href allowlist the Inertia wrappers apply before handing a URL to
 * Inertia's `<Link>`, matching `@artisanpack-ui/react`'s own (Breadcrumbs,
 * Link, Menu): relative and scheme-less URLs, and http, https, mailto, tel and
 * sms. React 18 only warns about a `javascript:` href, so it's dropped here.
 *
 * @internal
 */

/** Schemes a link `href` may use. Relative and scheme-less URLs are always allowed. */
const HREF_SCHEMES = new Set(['http', 'https', 'mailto', 'tel', 'sms']);

/** The URL's scheme, or `''` for a relative or scheme-less URL (`/`, `./`, `?`, `#`, `//host`). */
function schemeOf(url: string): string {
  // Browsers ignore control characters and whitespace inside a scheme (`java\tscript:`).
  // eslint-disable-next-line no-control-regex
  const compact = url.replace(/[\u0000-\u0020\u007f]/g, '').toLowerCase();
  const match = /^([a-z][a-z0-9+.-]*):/.exec(compact);
  return match ? match[1]! : '';
}

/** Whether a link `href` is allowed: relative, or http, https, mailto, tel or sms. */
export function isSafeHref(href: string): boolean {
  const scheme = schemeOf(href);
  return scheme === '' || HREF_SCHEMES.has(scheme);
}

/** The href when it's allowed, otherwise `undefined`. */
export function safeHref(href: string | undefined): string | undefined {
  return href !== undefined && isSafeHref(href) ? href : undefined;
}
