// @vitest-environment node
import type * as ReactModule from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// React 18's server renderer logs an error for every useLayoutEffect it meets,
// so Markdown uses its layout effect only in the browser.
const layoutEffect = vi.hoisted(() => vi.fn());
vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof ReactModule>();
  return {
    ...actual,
    useLayoutEffect: (...args: Parameters<typeof actual.useLayoutEffect>) => {
      layoutEffect();
      return actual.useLayoutEffect(...args);
    },
  };
});

describe('Markdown on the server', () => {
  it.each(['preview', 'write', 'split'] as const)(
    'renders %s without a layout effect',
    async (mode) => {
      const { Markdown } = await import('../../components/utility/Markdown/Markdown');
      const html = renderToString(<Markdown source="# a" mode={mode} />);
      expect(html).toContain('apui-markdown');
      expect(layoutEffect).not.toHaveBeenCalled();
    },
  );
});
