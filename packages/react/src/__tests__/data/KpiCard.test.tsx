import { createRef } from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { TranslationProvider } from '../../i18n/translator';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { KpiCard, type KpiCardProps } from '../../components/data/KpiCard/KpiCard';

const declaredProps: (keyof KpiCardProps)[] = [
  'stat',
  'sparkline',
  'sparklineLabel',
  'target',
  'targetLabel',
  'period',
  'classes',
];

const stat = {
  label: 'Profit',
  value: '$15,708.98',
  icon: 'trending-up',
  color: 'success' as const,
  change: 8.1,
  description: 'vs last month',
};

describe('KpiCard', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(KpiCard, 'KpiCard', {
      declared: { props: declaredProps, events: [] },
    });
  });

  it('renders a card with the stat parts in the kpi-card scope', () => {
    const { container } = render(<KpiCard stat={stat} />);
    const root = container.firstElementChild!;
    expect(root.className).toBe('apui-card apui-kpi-card');
    expect(root.getAttribute('data-color')).toBe('success');
    expect(root.querySelector('[data-scope="kpi-card"][data-part="label"]')).toHaveTextContent(
      'Profit',
    );
    expect(root.querySelector('[data-part="icon"][aria-hidden="true"] > svg')).not.toBeNull();
    expect(
      root.querySelector('[data-part="row"] > [data-part="summary"] > [data-part="value"]'),
    ).toHaveTextContent('$15,708.98');
    expect(root.querySelector('[data-part="delta"]')!.textContent).toBe('Increase 8.1%');
    expect(root.querySelector('svg[data-part="sparkline"]')).toBeNull();
    expect(root.querySelector('[data-part="target"]')).toBeNull();
  });

  it('passes sentiment and its hidden label through to the delta', () => {
    const { container } = render(
      <KpiCard
        stat={{
          ...stat,
          trend: 'down',
          delta: '2.6 pp',
          sentiment: 'positive',
          positiveLabel: 'Good',
        }}
      />,
    );
    const delta = container.querySelector('[data-scope="kpi-card"][data-part="delta"]')!;
    expect(delta.getAttribute('data-trend')).toBe('down');
    expect(delta.getAttribute('data-sentiment')).toBe('positive');
    expect(delta.textContent).toBe('Decrease, Good 2.6 pp');
  });

  it('passes the New and missing states through, with their labels', () => {
    const { container } = render(
      <>
        <KpiCard stat={{ ...stat, deltaState: 'new', newLabel: 'Nuevo' }} />
        <KpiCard stat={{ label: 'Scroll depth', value: '62%', deltaState: 'missing' }} />
      </>,
    );
    const [fresh, missing] = Array.from(
      container.querySelectorAll('[data-scope="kpi-card"][data-part="delta"]'),
    );
    expect(fresh!.getAttribute('data-state')).toBe('new');
    expect(fresh!.querySelector('svg')).toBeNull();
    expect(fresh!.textContent).toBe('Nuevo');
    expect(missing!.getAttribute('data-state')).toBe('missing');
    expect(missing!.querySelector('[aria-hidden="true"]')!.textContent).toBe('—');
    expect(missing!.querySelector('.apui-sr-only')!.textContent).toBe('No data to compare');
  });

  describe('live', () => {
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    it('marks the value live and crossfades a new one, instantly under reduced motion', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      let reduce = false;
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
          matches: reduce && query.includes('prefers-reduced-motion'),
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      );
      const { container, rerender } = render(<KpiCard stat={{ ...stat, live: true }} />);
      const value = container.querySelector<HTMLElement>(
        '[data-scope="kpi-card"][data-part="value"]',
      )!;
      expect(value.hasAttribute('data-live')).toBe(true);

      rerender(<KpiCard stat={{ ...stat, value: '$16,000.00', live: true }} />);
      await act(() => Promise.resolve());
      const ghost = value.querySelector('[data-part="valueGhost"]')!;
      expect(ghost.getAttribute('data-scope')).toBe('kpi-card');
      expect(ghost.getAttribute('aria-hidden')).toBe('true');
      expect(ghost.textContent).toBe('$15,708.98');
      act(() => {
        vi.advanceTimersByTime(150);
      });
      expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();

      reduce = true;
      rerender(<KpiCard stat={{ ...stat, value: '$17,000.00', live: true }} />);
      await act(() => Promise.resolve());
      expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();
      expect(value.hasAttribute('data-changing')).toBe(false);
    });

    it('releases the value when live turns off mid-crossfade', async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({ matches: false, media: query })),
      );
      const { container, rerender } = render(<KpiCard stat={{ ...stat, live: true }} />);
      const value = container.querySelector<HTMLElement>(
        '[data-scope="kpi-card"][data-part="value"]',
      )!;
      rerender(<KpiCard stat={{ ...stat, value: '$16,000.00', live: true }} />);
      await act(() => Promise.resolve());
      value.style.minInlineSize = '80px';
      expect(value.querySelector('[data-part="valueGhost"]')).not.toBeNull();

      rerender(<KpiCard stat={{ ...stat, value: '$16,000.00' }} />);
      rerender(<KpiCard stat={{ ...stat, value: '$17,000.00' }} />);
      await act(() => Promise.resolve());
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(value.querySelector('[data-part="valueGhost"]')).toBeNull();
      expect(value.hasAttribute('data-changing')).toBe(false);
      expect(value.style.minInlineSize).toBe('');
      expect(value.textContent).toBe('$17,000.00');
    });

    it("runs a callback ref's returned cleanup on unmount", () => {
      const cleanup = vi.fn();
      const fn = vi.fn((_: HTMLDivElement | null) => cleanup);
      const { unmount } = render(<KpiCard ref={fn} stat={{ ...stat, live: true }} />);
      unmount();
      expect(cleanup).toHaveBeenCalledTimes(1);
      expect(fn).not.toHaveBeenCalledWith(null);
    });

    it('is not live by default', () => {
      const { container } = render(<KpiCard stat={stat} />);
      expect(container.querySelector('[data-part="value"]')!.hasAttribute('data-live')).toBe(false);
    });
  });

  it('draws the trend as an area sparkline beside the value', () => {
    const { container } = render(<KpiCard stat={stat} sparkline={[2, 4, 8]} />);
    const svg = container.querySelector('[data-part="row"] > svg')!;
    expect(svg.getAttribute('class')).toBe('apui-sparkline');
    expect(svg.getAttribute('data-scope')).toBe('kpi-card');
    expect(svg.getAttribute('data-part')).toBe('sparkline');
    expect(svg.getAttribute('data-variant')).toBe('area');
    expect(svg.getAttribute('viewBox')).toBe('0 0 96 36');
    expect(svg.getAttribute('aria-label')).toBe('Trend from 2 to 8');
  });

  it('shows progress toward a target, with translated text', () => {
    const { container, getByRole } = render(
      <KpiCard
        stat={stat}
        target={{ value: 15708.98, max: 25000, label: 'Goal $25,000' }}
        targetLabel="{percent} % del objetivo"
      />,
    );
    const spans = container.querySelectorAll('[data-part="targetText"] > span');
    expect(spans).toHaveLength(2);
    expect(spans[0]).toHaveTextContent('Goal $25,000');
    expect(spans[1]).toHaveTextContent('63 % del objetivo');
    expect(getByRole('progressbar', { name: 'Goal $25,000' }).getAttribute('data-size')).toBe('sm');
  });

  it('puts the period control in the label row, and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <KpiCard ref={ref} stat={stat} period={<select aria-label="Period" />} />,
    );
    expect(
      container.querySelector('[data-part="top"] > [data-part="period"] > select'),
    ).not.toBeNull();
    expect(ref.current).toBe(container.firstElementChild);
  });
});

describe('KpiCard translations', () => {
  it('translates the sparkline label and delta text, keeping explicit ones', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{ 'Trend from {first} to {latest}': 'Tendencia de {first} a {latest}' }}
      >
        <KpiCard stat={stat} sparkline={[2, 4, 8]} />
        <KpiCard stat={stat} sparkline={[1, 3]} sparklineLabel="From {first} to {latest}" />
      </TranslationProvider>,
    );
    expect(container.querySelector('[aria-label="Tendencia de 2 a 8"]')).not.toBeNull();
    expect(container.querySelector('[aria-label="From 1 to 3"]')).not.toBeNull();
  });
});
