/**
 * @module internal/url
 *
 * The link-href allowlist the Inertia wrappers apply before handing a URL to
 * Inertia's `<Link>`, matching `@artisanpack-ui/react`'s own (Breadcrumbs,
 * Link, Menu): relative and scheme-less URLs, and http, https, mailto, tel and
 * sms. React 18 only warns about a `javascript:` href, so it's dropped here.
 * The check runs on the href as Inertia renders it: Inertia resolves a
 * relative path and drops its leading slash, so `foo/../javascript:x` would
 * become `javascript:x`.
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

/**
 * The path Inertia's `<Link>` renders for a relative href (one that doesn't
 * start with `/`, `?`, `#`, `./` or `../`): resolved and without its leading
 * slash. Resolving from the site root is the worst case, since `..` stops
 * there; a deeper page only adds its own segments in front.
 */
function inertiaRelativePath(href: string): string | undefined {
  try {
    return new URL(href, 'http://localhost/').pathname.substring(1);
  } catch {
    return undefined;
  }
}

/**
 * Whether an href is allowed both as written and as Inertia's `<Link>`
 * renders it: relative, or http, https, mailto, tel or sms.
 */
export function isSafeInertiaHref(href: string): boolean {
  if (!isSafeHref(href)) return false;
  // A scheme, an absolute path, a query, a hash or a dot prefix keeps its form
  // (Inertia's mergeDataIntoQueryString); only a bare relative path is rewritten.
  if (href === '' || schemeOf(href) !== '' || /^([/?#]|[.]{1,2}([/]|$))/.test(href)) return true;
  const rendered = inertiaRelativePath(href);
  return rendered !== undefined && isSafeHref(rendered);
}

/** The href when Inertia may render it, otherwise `undefined`. */
export function safeHref(href: string | undefined): string | undefined {
  return href !== undefined && isSafeInertiaHref(href) ? href : undefined;
}
