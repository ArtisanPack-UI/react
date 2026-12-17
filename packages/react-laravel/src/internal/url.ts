/**
 * @module internal/url
 *
 * The link-href allowlist the Inertia wrappers apply before rendering a URL,
 * matching `@artisanpack-ui/react`'s own (Breadcrumbs, Link, Menu): relative
 * and scheme-less URLs, and http, https, mailto, tel and sms. React 18 only
 * warns about a `javascript:` href, so it's dropped here.
 *
 * Inertia's `<Link>` doesn't render its `href` as written. Its
 * `mergeDataIntoQueryString` keeps only an href with a host (`scheme://host`,
 * and `//host` in Inertia 3), an absolute path, a query or a hash; any other
 * href is resolved against the page and rendered as a path without its
 * leading slash (Inertia 2.0.15 and later keep the slash for a `./` or `../`
 * prefix). That rewrite can turn an allowed href into a different one:
 * `foo/../javascript:x` and `tel:xjavascript:x` (an opaque path, `xjavascript:x`)
 * both become `javascript:x`, as does `../javascript:x` before Inertia
 * 2.0.15 and `HTTPS://host/javascript:x` (an uppercase scheme) before 2.0.9;
 * `https:/javascript:x` does on an https page, `a/..///evil.com` becomes the
 * off-site `//evil.com`, and a malformed URL makes Inertia throw during
 * render. So:
 *
 * - mailto, tel and sms hrefs never go through Inertia (it can't visit them):
 *   the wrappers render them as a plain `<a>` ({@link isPlainHref});
 * - http and https hrefs go through Inertia only in the `scheme://host` form
 *   it keeps whole;
 * - every other href is checked as each Inertia release in the peer range
 *   (`@inertiajs/react` 2.x and 3.x) renders it.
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
 * How Inertia's `mergeDataIntoQueryString` decides an href keeps its host
 * (`hasHost`), and whether it keeps the leading slash of a path with a `./`
 * or `../` prefix, across the peer range.
 */
const INERTIA_RENDERINGS: ReadonlyArray<{ hasHost: RegExp; keepsDotPrefixSlash: boolean }> = [
  // @inertiajs/core 2.0.0 to 2.0.8.
  { hasHost: /^https?:\/\//, keepsDotPrefixSlash: false },
  // 2.0.9 to 2.0.14.
  { hasHost: /^[a-z][a-z0-9+.-]*:\/\//i, keepsDotPrefixSlash: false },
  // 2.0.15 to early 2.3.x.
  { hasHost: /^[a-z][a-z0-9+.-]*:\/\//i, keepsDotPrefixSlash: true },
  // Later 2.3.x and 3.x (`urlHasProtocol`).
  { hasHost: INERTIA_HAS_HOST, keepsDotPrefixSlash: true },
];

/**
 * The start of what each Inertia release renders for an href it doesn't keep
 * a host for, up to its query: the resolved path for an absolute path,
 * nothing for a bare query or hash, and the resolved path without its leading
 * slash for any other (relative) href, unless that release keeps the slash
 * of a `./` or `../` prefix. A release that keeps the href's scheme and host
 * adds nothing. `undefined` when the href doesn't parse, where Inertia
 * throws.
 *
 * Resolving from the site root is the worst case: `..` stops there, and a
 * deeper page only adds its own segments in front.
 */
function inertiaRenderedPaths(href: string): string[] | undefined {
  let url: URL;
  try {
    url = new URL(href, 'http://localhost/');
  } catch {
    return undefined;
  }
  const hasDotPrefix = /^[.]{1,2}([/]|$)/.test(href);
  const paths: string[] = [];
  for (const { hasHost, keepsDotPrefixSlash } of INERTIA_RENDERINGS) {
    if (hasHost.test(href)) continue;
    if (href === '' || href.startsWith('/')) paths.push(url.pathname);
    else if (href.startsWith('?') || href.startsWith('#')) paths.push('');
    else paths.push(url.pathname.substring(hasDotPrefix && keepsDotPrefixSlash ? 0 : 1));
  }
  return paths;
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
 * parse, and must also keep an allowed scheme, and its own host, once any
 * Inertia release in the peer range has rewritten it.
 */
export function isSafeInertiaHref(href: string): boolean {
  if (!isSafeHref(href)) return false;
  if (isPlainHref(href)) return true;
  // http(s) without `//host` (`https:/x`, `http:x`, ` https://x`) is
  // resolved against the page, so it can lose its scheme, or throws.
  if (schemeOf(href) !== '' && !INERTIA_HAS_HOST.test(href)) return false;
  if (!parses(href)) return false;
  const rendered = inertiaRenderedPaths(href);
  // A path rendered as `//host` would leave the site.
  return (
    rendered !== undefined && rendered.every((path) => isSafeHref(path) && !path.startsWith('//'))
  );
}

/** The href when the Inertia wrappers may render it, otherwise `undefined`. */
export function safeHref(href: string | undefined): string | undefined {
  return href !== undefined && isSafeInertiaHref(href) ? href : undefined;
}
