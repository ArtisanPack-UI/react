/**
 * @module internal/url
 *
 * The link-href allowlist the Inertia wrappers apply before rendering a URL,
 * matching `@artisanpack-ui/react`'s own (Breadcrumbs, Link, Menu): relative
 * and scheme-less URLs, and http, https, mailto, tel and sms. React 18 only
 * warns about a `javascript:` href, so it's dropped here.
 *
 * Inertia's `<Link>` doesn't render its `href` as written. Its
 * `mergeDataIntoQueryString` keeps only an href with a host
 * (`scheme://host` or `//host`), an absolute path, a query or a hash; any
 * other href is resolved against the page and rendered as a path without its
 * leading slash. That rewrite can turn an allowed href into a different one:
 * `foo/../javascript:x` and `tel:xjavascript:x` (an opaque path, `xjavascript:x`)
 * both become `javascript:x`, `https:/javascript:x` does on an https page,
 * `a/..///evil.com` becomes the off-site `//evil.com`, and a malformed URL
 * makes Inertia throw during render. So:
 *
 * - mailto, tel and sms hrefs never go through Inertia (it can't visit them):
 *   the wrappers render them as a plain `<a>` ({@link isPlainHref});
 * - http and https hrefs go through Inertia only in the `scheme://host` form
 *   it keeps whole;
 * - every other href is checked as Inertia renders it.
 *
 * @internal
 */

/** Schemes a link `href` may use. Relative and scheme-less URLs are always allowed. */
const HREF_SCHEMES = new Set(['http', 'https', 'mailto', 'tel', 'sms']);

/** Schemes Inertia can't visit; the wrappers render these hrefs as a plain `<a>`. */
const PLAIN_SCHEMES = new Set(['mailto', 'tel', 'sms']);

/**
 * Inertia's own test for a URL with a host (`urlHasProtocol` in
 * `@inertiajs/core`), run on the href exactly as written: a leading space or
 * an inner tab means Inertia treats it as a relative path.
 */
const INERTIA_HAS_HOST = /^([a-z][a-z0-9+.-]*:)?\/\/[^/]/i;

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

/**
 * Whether an allowed href must skip Inertia's `<Link>` and render as a plain
 * anchor: mailto, tel and sms, which Inertia would rewrite into a relative
 * path and visit over XHR.
 */
export function isPlainHref(href: string): boolean {
  return PLAIN_SCHEMES.has(schemeOf(href));
}

/**
 * The start of what Inertia's `<Link>` renders for a scheme-less href without
 * a host, up to its query: the resolved path for an absolute path or a dot
 * prefix, nothing for a bare query or hash, and the resolved path without its
 * leading slash for any other (relative) href. `undefined` when the href
 * doesn't parse, where Inertia throws.
 *
 * Resolving from the site root is the worst case: `..` stops there, and a
 * deeper page only adds its own segments in front.
 */
function inertiaRenderedPath(href: string): string | undefined {
  let url: URL;
  try {
    url = new URL(href, 'http://localhost/');
  } catch {
    return undefined;
  }
  if (href === '' || href.startsWith('/')) return url.pathname;
  if (href.startsWith('?') || href.startsWith('#')) return '';
  return url.pathname.substring(/^[.]{1,2}([/]|$)/.test(href) ? 0 : 1);
}

/** Whether the URL parser accepts the href (Inertia's `<Link>` throws during render when it doesn't). */
function parses(href: string): boolean {
  try {
    new URL(href, 'http://localhost/');
    return true;
  } catch {
    return false;
  }
}

/**
 * Whether an href is allowed both as written and as the Inertia wrappers
 * render it: relative, or http, https, mailto, tel or sms. A mailto, tel or
 * sms href renders as a plain anchor ({@link isPlainHref}); any other must
 * also keep an allowed scheme, and its own host, once Inertia's `<Link>` has
 * rewritten it, and must parse.
 */
export function isSafeInertiaHref(href: string): boolean {
  if (!isSafeHref(href)) return false;
  if (isPlainHref(href)) return true;
  // `https://host` and `//host`: Inertia keeps the scheme and host.
  if (INERTIA_HAS_HOST.test(href)) return parses(href);
  // http(s) in any other form (`https:/x`, `http:x`, ` https://x`) is
  // resolved against the page, so it can lose its scheme, or throws.
  if (schemeOf(href) !== '') return false;
  const rendered = inertiaRenderedPath(href);
  // A path Inertia renders as `//host` would leave the site.
  return rendered !== undefined && isSafeHref(rendered) && !rendered.startsWith('//');
}

/** The href when the Inertia wrappers may render it, otherwise `undefined`. */
export function safeHref(href: string | undefined): string | undefined {
  return href !== undefined && isSafeInertiaHref(href) ? href : undefined;
}
