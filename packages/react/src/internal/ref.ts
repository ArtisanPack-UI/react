/**
 * Forwarded-ref helpers.
 *
 * @internal
 * @packageDocumentation
 */

import { version, type Ref } from 'react';

/**
 * Whether React runs a callback ref's returned cleanup (React 19+). React 18
 * logs an error when a callback ref returns a function, and calls the ref with
 * null on unmount instead.
 */
const REF_CLEANUP = Number.parseInt(version, 10) >= 19;

/**
 * Sets a forwarded ref and returns its cleanup: a React 19 callback ref's own
 * cleanup when it returns one, otherwise one that clears the ref.
 */
export function assignRef<T>(ref: Ref<T> | undefined, value: T | null): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) (ref as { current: T | null }).current = value;
  return () => {
    if (ref) (ref as { current: T | null }).current = null;
  };
}

/**
 * A callback ref that gives the element to `own` and to the forwarded ref,
 * keeping a React 19 callback ref's cleanup. On React 18 it returns nothing
 * (React 18 reports a returned function as an error) and React calls it with
 * null on unmount instead, which clears both.
 */
export function attachRefs<T>(
  element: T | null,
  own: (element: T | null) => void,
  forwarded: Ref<T> | undefined,
): (() => void) | undefined {
  own(element);
  if (element === null) {
    assignRef(forwarded, null);
    return undefined;
  }
  const cleanup = assignRef(forwarded, element);
  if (!REF_CLEANUP) return undefined;
  return () => {
    own(null);
    cleanup();
  };
}
