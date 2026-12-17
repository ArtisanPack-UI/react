import type * as ReactModule from 'react';
import { createRef } from 'react';
import { act, render, renderHook, screen } from '@testing-library/react';
import { formatDelta } from '@artisanpack-ui/behavior';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { TranslationProvider } from '../../i18n/translator';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { Stat, type StatProps } from '../../components/data/Stat/Stat';

const declaredProps: (keyof StatProps)[] = [
  'label',
  'value',
  'unit',
  'icon',
  'delta',
  'change',
  'trend',
  'description',
  'size',
  'color',
  'emphasis',
  'bare',
  'upLabel',
  'downLabel',
  'flatLabel',
  'sentiment',
  'deltaState',
  'newLabel',
  'missingLabel',
  'positiveLabel',
  'negativeLabel',
  'live',
  'classes',
];

/** Makes `prefers-reduced-motion: reduce` match, or not. */
function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduce && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

/** Lets the MutationObserver deliver its records. */
const flush = () => act(() => Promise.resolve());

describe('Stat', () => {
  it('matches the design-system manifest', async () => {
    // Only the down label shows: the fixture's change is negative.
    await expectReactParity(Stat, 'Stat', {
      declared: { props: declaredProps, events: [] },
      ignoreEffects: ['upLabel', 'flatLabel'],
    });
  });

  it('renders the root with its defaults', () => {
    const { container } = render(<Stat label="Profit" value="$15,708.98" />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('apui-stat');
    expect(root.getAttribute('data-size')).toBe('md');
    expect(root.getAttribute('data-color')).toBe('neutral');
    expect(root.hasAttribute('data-emphasis')).toBe(false);
    expect(root.querySelector('[data-part="top"] > [data-part="label"]')).toHaveTextContent(
      'Profit',
    );
  });

  it.each([
    [10.94, 'up', 'Increase 10.9%'],
    [-5.4, 'down', 'Decrease 5.4%'],
    [0, 'flat', 'No change 0.0%'],
  ])('formats change %s as the delta, with hidden text and an arrow', (change, trend, text) => {
    const { container } = render(<Stat value="1" change={change} description="vs last month" />);
    const delta = container.querySelector('[data-part="foot"] > [data-part="delta"]')!;
    expect(delta.getAttribute('data-trend')).toBe(trend);
    expect(delta.querySelector('svg')).not.toBeNull();
    expect(delta.textContent).toBe(text);
    expect(container.querySelector('[data-part="description"]')).toHaveTextContent('vs last month');
  });

  it('prefers delta and trend over change, and translates labels', () => {
    const { container } = render(
      <Stat value="34.6" delta="6.2 hrs" trend="up" change={-1} upLabel="Sube" />,
    );
    const delta = container.querySelector('[data-part="delta"]')!;
    expect(delta.getAttribute('data-trend')).toBe('up');
    expect(delta.textContent).toBe('Sube 6.2 hrs');
  });

  it('renders the unit, an icon node and children as the value', () => {
    const { container } = render(
      <Stat label="Latency" unit="ms" icon={<svg data-custom="" />}>
        <strong>182</strong>
      </Stat>,
    );
    expect(container.querySelector('[data-part="value"] > strong')).toHaveTextContent('182');
    expect(container.querySelector('[data-part="value"] > [data-part="unit"]')).toHaveTextContent(
      'ms',
    );
    expect(
      container.querySelector('[data-part="icon"][aria-hidden="true"] > svg[data-custom]'),
    ).not.toBeNull();
  });

  it('a delta without a trend has no arrow or hidden text', () => {
    const { container } = render(<Stat value="7" delta="days in a row" />);
    const delta = container.querySelector('[data-part="delta"]')!;
    expect(delta.hasAttribute('data-trend')).toBe(false);
    expect(delta.querySelector('svg')).toBeNull();
    expect(delta.textContent).toBe('days in a row');
  });

  it('emphasis, bare, size, color, classes and the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <Stat
        ref={ref}
        value="1"
        emphasis
        bare
        size="lg"
        color="primary"
        className="extra"
        classes={{ root: 'r', value: 'v' }}
      />,
    );
    const root = container.firstElementChild!;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-stat r extra');
    expect(root.hasAttribute('data-emphasis')).toBe(true);
    expect(root.hasAttribute('data-bare')).toBe(true);
    expect(root.getAttribute('data-size')).toBe('lg');
    expect(root.getAttribute('data-color')).toBe('primary');
    expect(container.querySelector('[data-part="value"]')!.className).toBe('v');
  });
});

describe('Stat sentiment and delta states', () => {
  it('colors by sentiment apart from the trend, with hidden Better text after the direction', () => {
    const { container } = render(
      <Stat value="41.3%" delta="2.6 pp" trend="down" sentiment="positive" />,
    );
    const delta = container.querySelector('[data-part="delta"]')!;
    expect(delta.getAttribute('data-trend')).toBe('down');
    expect(delta.getAttribute('data-sentiment')).toBe('positive');
    expect(delta.hasAttribute('data-state')).toBe(false);
    expect(delta.querySelector('.apui-sr-only')!.textContent).toBe('Decrease, Better ');
    expect(delta.textContent).toBe('Decrease, Better 2.6 pp');
  });

  it('reads Worse for a negative sentiment, and nothing extra for neutral', () => {
    const { container } = render(
      <>
        <Stat value="1" change={12} sentiment="negative" negativeLabel="Peor" />
        <Stat value="2" change={9} sentiment="neutral" />
      </>,
    );
    const [negative, neutral] = Array.from(container.querySelectorAll('[data-part="delta"]'));
    expect(negative!.getAttribute('data-sentiment')).toBe('negative');
    expect(negative!.textContent).toBe('Increase, Peor 12.0%');
    expect(neutral!.getAttribute('data-sentiment')).toBe('neutral');
    expect(neutral!.textContent).toBe('Increase 9.0%');
  });

  it('ignores a sentiment that is not valid', () => {
    const { container } = render(
      <Stat value="1" change={1} sentiment={'great' as unknown as 'positive'} />,
    );
    expect(container.querySelector('[data-part="delta"]')!.hasAttribute('data-sentiment')).toBe(
      false,
    );
  });

  it('takes a formatDelta result directly', () => {
    const bounce = formatDelta(0.413, 0.439, { kind: 'points', goodWhen: 'down' });
    const { container } = render(
      <Stat
        value="41.3%"
        delta={bounce.text}
        trend={bounce.trend ?? undefined}
        sentiment={bounce.sentiment}
        deltaState={bounce.state}
      />,
    );
    const delta = container.querySelector('[data-part="delta"]')!;
    expect(delta.getAttribute('data-trend')).toBe('down');
    expect(delta.getAttribute('data-sentiment')).toBe('positive');
    expect(delta.textContent).toContain(bounce.text);
  });

  it('shows New as a pill with no arrow, even without a delta', () => {
    const { container } = render(
      <Stat value="312" deltaState="new" change={5} sentiment="positive" description="vs prior" />,
    );
    const delta = container.querySelector('[data-part="foot"] > [data-part="delta"]')!;
    expect(delta.getAttribute('data-state')).toBe('new');
    expect(delta.hasAttribute('data-trend')).toBe(false);
    expect(delta.hasAttribute('data-sentiment')).toBe(false);
    expect(delta.querySelector('svg')).toBeNull();
    expect(delta.textContent).toBe('New');
  });

  it('shows missing as a hidden-from-AT dash with hidden No data to compare text', () => {
    const { container } = render(
      <Stat value="62%" deltaState="missing" missingLabel="Sin datos" />,
    );
    const delta = container.querySelector('[data-part="delta"]')!;
    expect(delta.getAttribute('data-state')).toBe('missing');
    expect(delta.querySelector('svg')).toBeNull();
    expect(delta.querySelector('[aria-hidden="true"]')!.textContent).toBe('—');
    expect(delta.querySelector('.apui-sr-only')!.textContent).toBe('Sin datos');
  });

  it('falls back to a value delta for an unknown state', () => {
    const { container } = render(<Stat value="1" deltaState={'odd' as unknown as 'new'} />);
    expect(container.querySelector('[data-part="delta"]')).toBeNull();
  });
});

describe('Stat live', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('is not live by default', () => {
    const { container } = render(<Stat value="37" />);
    expect(container.querySelector('[data-part="value"]')!.hasAttribute('data-live')).toBe(false);
  });

  it('crossfades a new value through a hidden valueGhost', async () => {
    mockReducedMotion(false);
    const { container, rerender } = render(<Stat label="Visitors right now" value="37" live />);
    const value = container.querySelector<HTMLElement>('[data-part="value"]')!;
    expect(value.hasAttribute('data-live')).toBe(true);
    expect(container.querySelector('[aria-live]')).toBeNull();

    rerender(<Stat label="Visitors right now" value="41" live />);
    await flush();
    const ghost = value.querySelector('[data-part="valueGhost"]')!;
    expect(ghost).not.toBeNull();
    expect(ghost.getAttribute('data-scope')).toBe('stat');
    expect(ghost.getAttribute('aria-hidden')).toBe('true');
    expect(ghost.textContent).toBe('37');
    expect(value.hasAttribute('data-changing')).toBe(true);

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();
    expect(value.hasAttribute('data-changing')).toBe(false);
    expect(value.textContent).toBe('41');
  });

  it('keeps the unit part in the ghost', async () => {
    mockReducedMotion(false);
    const { container, rerender } = render(<Stat value="37" unit="ms" live />);
    rerender(<Stat value="41" unit="ms" live />);
    await flush();
    const ghost = container.querySelector('[data-part="valueGhost"]')!;
    expect(ghost.firstChild!.textContent).toBe('37');
    expect(ghost.querySelector('[data-part="unit"]')!.textContent).toBe('ms');
  });

  it('swaps instantly under reduced motion', async () => {
    mockReducedMotion(true);
    const { container, rerender } = render(<Stat value="37" live />);
    rerender(<Stat value="41" live />);
    await flush();
    const value = container.querySelector('[data-part="value"]')!;
    expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();
    expect(value.hasAttribute('data-changing')).toBe(false);
    expect(value.textContent).toBe('41');
  });

  it('does not crossfade without live, and detaches when live turns off', async () => {
    mockReducedMotion(false);
    const { container, rerender } = render(<Stat value="37" />);
    rerender(<Stat value="41" />);
    await flush();
    expect(container.querySelector('[data-part="valueGhost"]')).toBeNull();

    rerender(<Stat value="41" live />);
    await flush();
    rerender(<Stat value="42" />);
    await flush();
    expect(container.querySelector('[data-part="value"]')!.textContent).toBe('42');
    expect(container.querySelector('[data-part="valueGhost"]')).toBeNull();
  });

  it('still sets a function ref when live', () => {
    const fn = vi.fn();
    render(<Stat ref={fn} value="1" live />);
    expect(fn).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });

  it.each([false, true])("runs a callback ref's returned cleanup on unmount (live %s)", (live) => {
    const cleanup = vi.fn();
    const fn = vi.fn((_: HTMLDivElement | null) => cleanup);
    const { unmount } = render(<Stat ref={fn} value="1" live={live} />);
    expect(fn).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(fn).not.toHaveBeenCalledWith(null);
  });

  it('calls a callback ref without a cleanup with null, and clears an object ref', () => {
    const fn = vi.fn();
    const object = createRef<HTMLDivElement>();
    const first = render(<Stat ref={fn} value="1" />);
    const second = render(<Stat ref={object} value="2" />);
    expect(object.current).toBeInstanceOf(HTMLDivElement);
    first.unmount();
    second.unmount();
    expect(fn).toHaveBeenLastCalledWith(null);
    expect(object.current).toBeNull();
  });

  it('releases the ghost, data-changing and the width lock when live turns off mid-crossfade', async () => {
    mockReducedMotion(false);
    const { container, rerender } = render(<Stat value="37" unit="ms" live />);
    const value = container.querySelector<HTMLElement>('[data-part="value"]')!;
    rerender(<Stat value="41" unit="ms" live />);
    await flush();
    // The controller locked the width (jsdom measures 0, so lock it by hand).
    value.style.minInlineSize = '40px';
    expect(value.querySelector('[data-part="valueGhost"]')).not.toBeNull();
    expect(value.hasAttribute('data-changing')).toBe(true);

    rerender(<Stat value="41" unit="ms" />);
    const released = () => {
      expect(value.hasAttribute('data-live')).toBe(false);
      expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();
      expect(value.hasAttribute('data-changing')).toBe(false);
      expect(value.style.minInlineSize).toBe('');
    };
    released();

    rerender(<Stat value="45" unit="ms" />);
    await flush();
    act(() => {
      vi.advanceTimersByTime(300);
    });
    released();
    expect(value.textContent).toBe('45ms');
  });
});

describe('Stat translations', () => {
  it('translates the hidden delta text and keeps an explicit one', () => {
    render(
      <TranslationProvider locale="es" messages={{ Increase: 'Aumento', Decrease: 'Disminución' }}>
        <Stat value="1" change={5} />
        <Stat value="2" change={-5} downLabel="Drop" />
      </TranslationProvider>,
    );
    expect(screen.getByText('Aumento')).toBeInTheDocument();
    expect(screen.getByText('Drop')).toBeInTheDocument();
  });

  it('translates Better, Worse, New and No data to compare', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{
          Increase: 'Aumento',
          Better: 'Mejor',
          Worse: 'Peor',
          New: 'Nuevo',
          'No data to compare': 'Sin datos para comparar',
        }}
      >
        <Stat value="1" change={5} sentiment="positive" />
        <Stat value="2" change={5} sentiment="negative" />
        <Stat value="3" deltaState="new" />
        <Stat value="4" deltaState="missing" />
      </TranslationProvider>,
    );
    const deltas = Array.from(container.querySelectorAll('[data-part="delta"]')).map(
      (delta) => delta.textContent,
    );
    expect(deltas).toEqual([
      'Aumento, Mejor 5.0%',
      'Aumento, Peor 5.0%',
      'Nuevo',
      '—Sin datos para comparar',
    ]);
  });
});

describe('Stat root ref on React 18', () => {
  afterEach(() => {
    vi.doUnmock('react');
    vi.resetModules();
  });

  // React 18 reports a callback ref that returns a function as an error, so
  // the root's ref (shared by Stat and KpiCard) returns nothing there.
  it.each([false, true])('returns no cleanup from the root ref (live %s)', async (live) => {
    vi.resetModules();
    vi.doMock('react', async (importOriginal) => ({
      ...(await importOriginal<typeof ReactModule>()),
      version: '18.3.1',
    }));
    const { useStatLive } = await import('../../components/data/Stat/Stat');
    const forwarded = createRef<HTMLDivElement>();
    const { result } = renderHook(() => useStatLive<HTMLDivElement>(forwarded, live));
    const element = document.createElement('div');
    expect(result.current(element)).toBeUndefined();
    expect(forwarded.current).toBe(element);
    expect(result.current(null)).toBeUndefined();
    expect(forwarded.current).toBeNull();
  });
});
