import type * as ReactModule from 'react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** Loads `internal/ref` against React reporting the given version. */
async function loadRef(version?: string) {
  vi.resetModules();
  if (version !== undefined) {
    vi.doMock('react', async (importOriginal) => ({
      ...(await importOriginal<typeof ReactModule>()),
      version,
    }));
  }
  return import('../../internal/ref');
}

afterEach(() => {
  vi.doUnmock('react');
  vi.resetModules();
});

describe('attachRefs', () => {
  it('returns no cleanup on React 18, and its null call clears both refs', async () => {
    const { attachRefs } = await loadRef('18.3.1');
    const element = document.createElement('div');
    const own = vi.fn();
    const forwarded = createRef<HTMLDivElement>();

    expect(attachRefs(element, own, forwarded)).toBeUndefined();
    expect(own).toHaveBeenLastCalledWith(element);
    expect(forwarded.current).toBe(element);

    expect(attachRefs(null, own, forwarded)).toBeUndefined();
    expect(own).toHaveBeenLastCalledWith(null);
    expect(forwarded.current).toBeNull();
  });

  it('returns no cleanup on React 18 for a callback ref either', async () => {
    const { attachRefs } = await loadRef('18.3.1');
    const element = document.createElement('div');
    const forwarded = vi.fn();
    expect(attachRefs(element, vi.fn(), forwarded)).toBeUndefined();
    attachRefs(null, vi.fn(), forwarded);
    expect(forwarded.mock.calls).toEqual([[element], [null]]);
  });

  it("returns a cleanup on React 19 that clears both refs and runs the forwarded ref's own", async () => {
    const { attachRefs } = await loadRef();
    const element = document.createElement('div');
    const own = vi.fn();
    const object = createRef<HTMLDivElement>();

    const cleanup = attachRefs(element, own, object);
    expect(cleanup).toBeTypeOf('function');
    expect(object.current).toBe(element);
    cleanup!();
    expect(own).toHaveBeenLastCalledWith(null);
    expect(object.current).toBeNull();

    const forwardedCleanup = vi.fn();
    const callback = vi.fn(() => forwardedCleanup);
    attachRefs(element, vi.fn(), callback)!();
    expect(forwardedCleanup).toHaveBeenCalledTimes(1);
    expect(callback).not.toHaveBeenCalledWith(null);
  });
});
