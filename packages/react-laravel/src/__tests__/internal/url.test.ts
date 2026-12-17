import { mergeDataIntoQueryString } from '@inertiajs/core';
import { describe, expect, it } from 'vitest';
import { isSafeHref, isSafeInertiaHref, safeHref } from '../../internal/url';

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
];

const SAFE = [
  '',
  '/users',
  '/a/../javascript:x',
  './javascript:x',
  '../javascript:x',
  'users/12',
  'https://example.com',
  'mailto:a@example.com',
  'tel:+1555',
  'sms:+1555',
  '#top',
  '?page=2',
  '//cdn.example.com',
  '%6aavascript:x',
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

  // The check mirrors Inertia's own rewrite: whatever it keeps renders, as
  // Inertia's Link would from the site root, as an allowed href.
  it.each([...UNSAFE, ...SAFE])('agrees with how Inertia renders %j', (href) => {
    window.history.replaceState(null, '', '/');
    const [rendered] = mergeDataIntoQueryString('get', href, {});
    if (isSafeInertiaHref(href)) expect(isSafeHref(rendered)).toBe(true);
  });
});
