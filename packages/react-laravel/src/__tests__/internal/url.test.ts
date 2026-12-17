import { mergeDataIntoQueryString } from '@inertiajs/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPlainHref, isSafeHref, isSafeInertiaHref, safeHref } from '../../internal/url';

const UNSAFE = [
  'javascript:alert(1)',
  ' JaVa\tScRiPt:alert(1)',
  'data:text/html,x',
  'vbscript:x',
  // Inertia resolves a bare relative path and drops its leading slash.
  'foo/../javascript:alert(1)',
  'a/b/../../javascript:alert(1)',
  'a/../../../javascript:alert(1)',
  '..\\javascript:alert(1)',
  'foo/..\\javascript:alert(1)',
  ' foo/../javascript:alert(1)',
  'foo/%2e%2e/javascript:alert(1)',
  // An http(s) URL without `//host` is resolved against the page too, so
  // Inertia can render it without its first character, or throws.
  'https:/javascript:alert(1)',
  'http:/javascript:alert(1)',
  'HTTPS:/javascript:alert(1)',
  'https:javascript:alert(1)',
  'http:javascript:alert(1)',
  'https:foo/../javascript:alert(1)',
  'https:\\x/javascript:alert(1)',
  'https:\\\\x/javascript:alert(1)',
  'https:\\javascript:alert(1)',
  'https:/\tjavascript:alert(1)',
  'https:/%6aavascript:alert(1)',
  ' https://evil.com/javascript:alert(1)',
  '\nhttps://evil.com/javascript:alert(1)',
  'ht\ttps://evil.com/javascript:alert(1)',
  '\\\\evil.com/javascript:alert(1)',
  '.\\javascript:alert(1)',
  // Inertia before 2.0.15 drops the leading slash of a `./` or `../` path too.
  './javascript:alert(1)',
  '../javascript:alert(1)',
  '../../javascript:alert(1)',
  './a/../javascript:alert(1)',
  // Inertia before 2.0.9 keeps the host only of a lowercase `http://` or
  // `https://`, so it treats this as a relative path.
  'HTTPS://evil.com/javascript:alert(1)',
  'Http://evil.com/javascript:alert(1)',
  // Inertia renders these paths as the off-site `//evil.com`.
  '/.//evil.com',
  './/evil.com',
  '..//evil.com',
  'a/..///evil.com',
  '/%2e%2e//evil.com',
  './//evil.com',
  // Inertia before late 2.3 keeps the host of `scheme://host` only, so it
  // renders this as the path `//other.com`.
  '//evil.com//other.com',
  // Malformed: Inertia's Link throws during render.
  'https://exa mple.com',
  'http://[bad',
  '//[bad',
];

const SAFE = [
  '',
  '/users',
  '/a/../javascript:x',
  './users',
  '../users',
  '../../users/12?tab=1#top',
  'users/12',
  'https://example.com',
  'mailto:a@example.com',
  'tel:+1555',
  'sms:+1555',
  '#top',
  '?page=2',
  '//cdn.example.com',
  '%6aavascript:x',
  'HTTPS://example.com/a?b#c',
  'https://example.com//evil.com',
  '//example.com',
  '/\\/evil.com',
  '.',
  '..',
  'x?javascript:y',
  '#?javascript:y',
  'mailto:a@example.com?subject=Hi',
  ' tel:+1555',
  '\u0000tel:xjavascript:alert(1)',
  '%74el:xjavascript:alert(1)',
];

/**
 * Inertia renders an opaque path as a relative one, without its first
 * character (`tel:xjavascript:x` as `javascript:x`), so mailto, tel and sms
 * hrefs never go through it: the wrappers render them as written, a plain
 * anchor the browser opens as a mailto, tel or sms URL.
 */
const PLAIN_REWRITTEN_BY_INERTIA = [
  'tel:xjavascript:alert(1)',
  'mailto:xjavascript:alert(1)',
  'sms:xjavascript:alert(1)',
  'TEL:Xjavascript:alert(1)',
  'tel:xdata:text/html,x',
  '\ntel:xjavascript:alert(1)',
  'mailto:a@example.com',
];

/** Pages the agreement test renders from: Inertia resolves hrefs against the current URL. */
const BASES = [
  'http://localhost/',
  'https://localhost/',
  'https://app.test/admin/users',
  'http://app.test/a/b/',
  'https://app.test/a/b/c/d',
];

describe('isSafeInertiaHref', () => {
  it.each(UNSAFE)('drops %j', (href) => {
    expect(isSafeInertiaHref(href)).toBe(false);
    expect(safeHref(href)).toBeUndefined();
  });

  it.each(SAFE)('keeps %j', (href) => {
    expect(isSafeInertiaHref(href)).toBe(true);
    expect(safeHref(href)).toBe(href);
  });

  it.each([...PLAIN_REWRITTEN_BY_INERTIA, 'tel:+1555', 'SMS:+1555', ' tel:+1555'])(
    'renders %j without Inertia',
    (href) => {
      expect(isPlainHref(href)).toBe(true);
      expect(isSafeInertiaHref(href)).toBe(true);
    },
  );

  it.each(['/users', 'https://example.com', 'javascript:alert(1)', ''])(
    'renders %j through Inertia (when allowed)',
    (href) => {
      expect(isPlainHref(href)).toBe(false);
    },
  );
});

/** What an Inertia `<Link>` renders for an href, from a page. */
type InertiaRendering = (href: string, page: string) => string;

/**
 * `mergeDataIntoQueryString` from past `@inertiajs/core` 2.x releases, for a
 * GET visit without data (all the wrappers' `href` check depends on).
 * Copied from the published source of the releases named in
 * `INERTIA_RENDERINGS`; the installed version is tested as is.
 */
function legacyMergeDataIntoQueryString(options: {
  hasHost: RegExp;
  keepsDotPrefixSlash: boolean;
  resolvesAgainstPage: boolean;
}): InertiaRendering {
  return (href, page) => {
    const hasHost = options.hasHost.test(href);
    const hasAbsolutePath = hasHost || href.startsWith('/');
    const hasRelativePath = !hasAbsolutePath && !href.startsWith('#') && !href.startsWith('?');
    const hasRelativePathWithDotPrefix = /^[.]{1,2}([/]|$)/.test(href);
    const url = new URL(href, options.resolvesAgainstPage ? page : 'http://localhost');
    return [
      hasHost ? `${url.protocol}//${url.host}` : '',
      hasAbsolutePath ? url.pathname : '',
      hasRelativePath
        ? url.pathname.substring(
            options.keepsDotPrefixSlash && hasRelativePathWithDotPrefix ? 0 : 1,
          )
        : '',
      href.includes('?') ? url.search : '',
      href.includes('#') ? url.hash : '',
    ].join('');
  };
}

/** How each Inertia release in the `^2.0.0 || ^3.0.0` peer range renders an href. */
const INERTIA_RENDERINGS: Array<[string, InertiaRendering]> = [
  [
    '@inertiajs/core 2.0.0 to 2.0.8',
    legacyMergeDataIntoQueryString({
      hasHost: /^https?:\/\//,
      keepsDotPrefixSlash: false,
      resolvesAgainstPage: false,
    }),
  ],
  [
    '@inertiajs/core 2.0.9 to 2.0.14',
    legacyMergeDataIntoQueryString({
      hasHost: /^[a-z][a-z0-9+.-]*:\/\//i,
      keepsDotPrefixSlash: false,
      resolvesAgainstPage: false,
    }),
  ],
  [
    '@inertiajs/core 2.0.15 to early 2.3.x',
    legacyMergeDataIntoQueryString({
      hasHost: /^[a-z][a-z0-9+.-]*:\/\//i,
      keepsDotPrefixSlash: true,
      resolvesAgainstPage: true,
    }),
  ],
  [
    'the installed @inertiajs/core',
    (href, page) => {
      vi.stubGlobal('window', { location: { toString: () => page } });
      return mergeDataIntoQueryString('get', href, {})[0];
    },
  ],
];

/**
 * Whether a rendered href goes to a host other than the page's own and the
 * one the written href points at (Inertia 2.x renders `//cdn.example.com` as
 * the on-site `/`, which is safe).
 */
function leavesHost(rendered: string, href: string, page: string): boolean {
  const host = new URL(rendered, page).host;
  return host !== new URL(page).host && host !== new URL(href, page).host;
}

// The check mirrors Inertia's own rewrite, in every release of the peer
// range: every href the wrappers hand to Inertia parses and renders as an
// allowed href on its own host, from any page.
describe.each(INERTIA_RENDERINGS)('agrees with how %s renders', (_release, renderLink) => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(BASES.flatMap((base) => [...UNSAFE, ...SAFE].map((href) => [href, base])))(
    '%j from %s',
    (href, base) => {
      if (!isSafeInertiaHref(href) || isPlainHref(href)) return;
      const rendered = renderLink(href, base);
      expect(isSafeHref(rendered)).toBe(true);
      expect(leavesHost(rendered, href, base)).toBe(false);
    },
  );
});

// Guards the lists above: in at least one release, from at least one page,
// Inertia really rewrites each case into a script or off-site href, or
// throws; and it rewrites each plain href (mailto, tel, sms) into something
// else, which is why those skip it.
describe('the rewrite cases', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each([...UNSAFE.filter((href) => isSafeHref(href)), ...PLAIN_REWRITTEN_BY_INERTIA])(
    '%j is unsafe or broken from some page',
    (href) => {
      const unsafe = INERTIA_RENDERINGS.some(([, renderLink]) =>
        BASES.some((base) => {
          try {
            const rendered = renderLink(href, base);
            if (isPlainHref(href)) return rendered !== href;
            return !isSafeHref(rendered) || leavesHost(rendered, href, base);
          } catch {
            return true;
          }
        }),
      );
      expect(unsafe).toBe(true);
    },
  );
});
