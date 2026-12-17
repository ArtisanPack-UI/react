import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  clearReportFilters,
  parseReportState,
  pushReportState,
  type ReportDimension,
  type ReportState,
} from '@artisanpack-ui/behavior';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TranslationProvider } from '../../i18n/translator';
import ar from '../../../lang/ar.json';
import {
  GlobalBar,
  type GlobalBarProps,
  type ReportChange,
} from '../../components/navigation/GlobalBar/GlobalBar';

const declaredProps: (keyof GlobalBarProps)[] = [
  'value',
  'defaultValue',
  'dimensions',
  'ranges',
  'comparisons',
  'today',
  'locale',
  'timeZoneLabel',
  'copyLink',
  'mode',
  'label',
  'strings',
  'classes',
];

/** The gates render overlays in place, and the scope slot shows the extra part. */
function InPlace(props: GlobalBarProps) {
  return <GlobalBar portal={false} scope={<span>Segment: All visitors</span>} {...props} />;
}

const dimensions: ReportDimension[] = [
  {
    key: 'country',
    label: 'Country',
    group: 'Audience',
    values: [
      { value: 'US', label: 'United States' },
      { value: 'DE', label: 'Germany' },
    ],
  },
  {
    key: 'device',
    label: 'Device',
    group: 'Audience',
    values: [{ value: 'mobile', label: 'Mobile' }],
  },
  { key: 'page', label: 'Page', group: 'Content', type: 'url' },
];

const state = (overrides: Partial<ReportState> = {}): ReportState => ({
  site: 'acme-com',
  range: { preset: '28d' },
  timeZone: 'America/Chicago',
  comparison: 'previous',
  filters: [
    { dimension: 'country', operator: 'is', values: ['US'] },
    { dimension: 'device', operator: 'is', values: ['mobile'] },
  ],
  view: {},
  params: [],
  ...overrides,
});

const base: GlobalBarProps = {
  dimensions,
  today: '2026-12-14',
  locale: 'en-US',
  timeZoneLabel: 'America/Chicago · UTC−06:00',
  portal: false,
};

const part = (name: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-scope="global-bar"][data-part="${name}"]`);
const parts = (name: string, root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>(`[data-scope="global-bar"][data-part="${name}"]`),
];
const rowChips = () => parts('filter').filter((item) => item.parentElement === part('filterList'));
/** The sheet's chips: in place, inside the bar, they keep the part but not the scope. */
const sheetChips = () => [
  ...(part('sheet')?.querySelectorAll<HTMLElement>('[data-part="filter"]') ?? []),
];
const chipTrigger = (item: HTMLElement) =>
  item.querySelector<HTMLElement>('[data-scope="filter-chip"][data-part="trigger"]')!;
const chipClear = (item: HTMLElement) =>
  item.querySelector<HTMLElement>('[data-scope="filter-chip"][data-part="clear"]')!;

/** Fires an event and lets the machines and the controller settle. */
const interact = (fire: () => void) =>
  act(async () => {
    fire();
  });

/** Waits for the controller's next animation frame. */
const frame = () =>
  act(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      }),
  );

/** A controlled bar that keeps the state and records every change. */
function Controlled({
  initial = state(),
  onChange,
  ...props
}: GlobalBarProps & { initial?: ReportState; onChange?: (change: ReportChange) => void }) {
  const [report, setReport] = useState(initial);
  return (
    <GlobalBar
      {...base}
      {...props}
      value={report}
      onValueChange={(change) => {
        onChange?.(change);
        setReport(change.state);
      }}
    />
  );
}

let announced: { message: string; politeness: string }[] = [];
const onAnnounce = (event: Event) => announced.push((event as CustomEvent).detail);

beforeEach(() => {
  announced = [];
  document.addEventListener('announce', onAnnounce);
  window.history.replaceState(null, '', '/reports');
});

afterEach(() => {
  document.removeEventListener('announce', onAnnounce);
  vi.restoreAllMocks();
});

describe('GlobalBar', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(InPlace, 'GlobalBar', {
      declared: { props: declaredProps, events: ['onValueChange', 'onModeExit', 'onLinkCopy'] },
      // A sample object isn't a string table the bar reads; the translation tests cover it.
      ignoreEffects: ['defaultValue', 'strings'],
    });
  });

  it('renders the scope row, the filters row and the sheet', () => {
    render(
      <GlobalBar
        {...base}
        value={state()}
        scope={<button type="button">Segment</button>}
        site={<button type="button">acme.com</button>}
      />,
    );
    expect(screen.getByRole('region', { name: 'Report scope and filters' })).toBe(part('bar'));
    expect(part('root')).toHaveClass('apui-global-bar');
    expect(part('site')).toContainElement(screen.getByRole('button', { name: 'acme.com' }));
    expect(part('extra')).toContainElement(screen.getByRole('button', { name: 'Segment' }));
    const [range, comparison] = parts('triggerDates');
    expect(range).toHaveTextContent('Nov 17 – Dec 14, 2026');
    expect(part('range')).toHaveTextContent('Last 28 days');
    expect(comparison).toHaveTextContent('Oct 20 – Nov 16, 2026');
    expect(part('comparison')).toHaveTextContent('Compare with: Previous period');
    expect(part('timeZoneText')).toHaveTextContent('America/Chicago · UTC−06:00');
    expect(part('copyLabel')).toHaveTextContent('Copy link');
    expect(part('linkPanel')).toHaveAttribute('hidden');
    expect(part('linkInput')).toHaveAccessibleName('Link to this view');

    expect(screen.getByRole('group', { name: 'Filters, 2 active' })).toBe(part('filters'));
    expect(part('filtersLabel')).toHaveAttribute('aria-hidden', 'true');
    const chips = rowChips();
    expect(chips.map((chip) => chip.dataset.key)).toEqual(['country:is', 'device:is']);
    expect(chipTrigger(chips[0]!)).toHaveTextContent('Country is United States');
    expect(part('filterDimension', chips[0])).toHaveTextContent('Country');
    expect(part('filterOperator', chips[0])).toHaveTextContent('is');
    expect(part('filterValue', chips[0])).toHaveTextContent('United States');
    expect(chipClear(chips[0]!)).toHaveAccessibleName('Remove filter: Country is United States');
    expect(part('addFilter')).toHaveTextContent('Add filter');
    expect(part('clearAll', part('filters')!)).toHaveTextContent('Clear all');

    // The more chip and its overflow items wait, hidden, for the controller.
    expect(part('more')).toHaveAttribute('hidden');
    expect(part('moreTrigger')).toBeInTheDocument();
    expect(part('moreLabel')).toBeInTheDocument();
    expect(parts('overflowItem', part('overflowList')!)).toHaveLength(2);
    for (const item of parts('overflowItem')) expect(item).toHaveAttribute('hidden');

    expect(part('sheetTrigger')).toHaveTextContent('Filters (2)');
    expect(part('sheet')).toBeInTheDocument();
    expect(parts('sheetHeading').map((h) => h.textContent)).toEqual([
      'Date range',
      'Compare with',
      'Filters (2)',
    ]);
    expect(part('mode')).toBeNull();
  });

  it('shows the site as text without a site slot, and leaves out what the state lacks', () => {
    render(
      <GlobalBar
        {...base}
        copyLink={false}
        value={state({ filters: [], timeZone: null, comparison: 'off' })}
      />,
    );
    expect(part('site')).toHaveTextContent('Site: acme-com');
    expect(part('timeZone')).toBeNull();
    expect(part('copyLink')).toBeNull();
    expect(part('extra')).toBeNull();
    expect(part('clearAll')).toBeNull();
    expect(screen.getByRole('group', { name: 'Filters, 0 active' })).toBeInTheDocument();
    expect(parts('triggerDates')).toHaveLength(1);
    expect(part('comparison')).toHaveTextContent('Compare with: Off');
  });

  it('cuts long values at 24 characters and keeps the full value in the name and a Tooltip', () => {
    const long = '/docs/getting-started/installation';
    render(
      <GlobalBar
        {...base}
        value={state({ filters: [{ dimension: 'page', operator: 'contains', values: [long] }] })}
      />,
    );
    const [chip] = rowChips();
    const value = part('filterValue', chip)!;
    expect(Array.from(value.textContent!)).toHaveLength(24);
    expect(value.textContent!.endsWith('…')).toBe(true);
    expect(value).toHaveAttribute('dir', 'ltr');
    expect(chipTrigger(chip!)).toHaveAccessibleName(`Page contains ${long}`);
    expect(chip!.querySelector('.apui-tooltip')).toHaveTextContent(long);
  });

  it('reads several values as "is any of"', () => {
    render(
      <GlobalBar
        {...base}
        value={state({ filters: [{ dimension: 'country', operator: 'is', values: ['US', 'DE'] }] })}
      />,
    );
    expect(chipTrigger(rowChips()[0]!)).toHaveTextContent(
      'Country is any of United States, Germany',
    );
  });
});

describe('GlobalBar changes and history', () => {
  it('removes a filter, pushes one history entry and announces it', async () => {
    const onChange = vi.fn();
    const push = vi.spyOn(window.history, 'pushState');
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(chipClear(rowChips()[0]!)));
    expect(onChange).toHaveBeenCalledWith({
      state: expect.objectContaining({
        filters: [{ dimension: 'device', operator: 'is', values: ['mobile'] }],
      }),
      reason: 'filter-remove',
      filter: { dimension: 'country', operator: 'is', values: ['US'] },
    });
    expect(push).toHaveBeenCalledTimes(1);
    expect(window.location.search).toBe(
      '?site=acme-com&range=28d&tz=America%2FChicago&cmp=previous&f=device:is:mobile',
    );
    expect(announced).toContainEqual({
      message: 'Filter removed: Country is United States. Report updating.',
      politeness: 'polite',
    });
    expect(screen.getByRole('group', { name: 'Filters, 1 active' })).toBeInTheDocument();
  });

  it('clears every filter', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(part('clearAll', part('filters')!)!));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'filters-clear' }));
    expect(rowChips()).toHaveLength(0);
    expect(part('clearAll', part('filters')!)).toBeNull();
    expect(announced.map((a) => a.message)).toContain('All filters cleared. Report updating.');
  });

  it('picks a range preset and a comparison from their menus', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(within(part('range')!).getAllByRole('button')[0]!));
    await interact(() =>
      fireEvent.click(screen.getByRole('menuitemradio', { name: 'Last 7 days' })),
    );
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'range' }));
    expect(parts('triggerDates')[0]).toHaveTextContent('Dec 8 – 14, 2026');
    expect(new URLSearchParams(window.location.search).get('range')).toBe('7d');

    await interact(() => fireEvent.click(within(part('comparison')!).getAllByRole('button')[0]!));
    await interact(() =>
      fireEvent.click(screen.getByRole('menuitemradio', { name: /^Same period last year/ })),
    );
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: 'comparison' }));
    expect(new URLSearchParams(window.location.search).get('cmp')).toBe('year');
    expect(announced.map((a) => a.message)).toEqual(['Report updating.', 'Report updating.']);
  });

  it('picks a custom comparison on the DatePicker', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(within(part('comparison')!).getAllByRole('button')[0]!));
    await interact(() => fireEvent.click(screen.getByRole('menuitem', { name: 'Custom…' })));
    const grid = within(part('comparison')!).getByRole('grid');
    expect(grid).toHaveAttribute('data-selecting', 'comparison');
    const day = (iso: string) =>
      grid.querySelector<HTMLElement>(
        `[data-part="table-cell-trigger"][data-value="${iso}"]:not([data-outside-range])`,
      )!;
    await interact(() => fireEvent.click(day('2026-11-02')));
    expect(onChange).not.toHaveBeenCalled();
    await interact(() => fireEvent.click(day('2026-11-09')));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'comparison',
        state: expect.objectContaining({ comparison: { from: '2026-11-02', to: '2026-11-09' } }),
      }),
    );
    expect(part('comparison')).toHaveTextContent(/Custom…\s*Nov 2 – 9, 2026/);
    // The first pick is the picker's own news; the committed change is said once.
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(announced.map((a) => a.message)).toEqual([
      'Comparison range starts November 2, 2026',
      'Comparison range: November 2, 2026 to November 9, 2026. Report updating.',
    ]);
    expect(new URLSearchParams(window.location.search).get('cmp_from')).toBe('2026-11-02');
  });

  it('adds a filter from Add filter, rings it and focuses it', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} initial={state({ filters: [] })} />);
    await interact(() => fireEvent.click(part('addFilter')!));
    const panel = screen.getByRole('dialog', { name: 'Add filter' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Dimension'), { target: { value: 'device' } }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('checkbox', { name: 'Mobile' })));
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).toHaveBeenLastCalledWith({
      state: expect.objectContaining({
        filters: [{ dimension: 'device', operator: 'is', values: ['mobile'] }],
      }),
      reason: 'filter-add',
      filter: { dimension: 'device', operator: 'is', values: ['mobile'] },
    });
    expect(announced.map((a) => a.message)).toContain(
      'Filter added: Device is Mobile. Report updating.',
    );
    await waitFor(() => expect(rowChips()[0]).toHaveAttribute('data-added'));
    await waitFor(() => expect(chipTrigger(rowChips()[0]!)).toHaveFocus());
  });

  it('edits a filter from its chip', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(chipTrigger(rowChips()[0]!)));
    const panel = screen.getByRole('dialog', { name: 'Country is United States' });
    await interact(() => fireEvent.click(within(panel).getByRole('checkbox', { name: 'Germany' })));
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'filter-change',
        filter: { dimension: 'country', operator: 'is', values: ['US', 'DE'] },
      }),
    );
    expect(chipTrigger(rowChips()[0]!)).toHaveTextContent(
      'Country is any of United States, Germany',
    );
  });

  it('keeps an uncontrolled state of its own', async () => {
    render(<GlobalBar {...base} defaultValue={state()} />);
    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    expect(rowChips()).toHaveLength(1);
    expect(window.location.search).toContain('f=country:is:US');
  });
});

describe('GlobalBar focus', () => {
  const three = state({
    filters: [
      { dimension: 'country', operator: 'is', values: ['US'] },
      { dimension: 'device', operator: 'is', values: ['mobile'] },
      { dimension: 'page', operator: 'contains', values: ['/docs'] },
    ],
  });

  it('moves to the next chip, else the previous, else Add filter', async () => {
    render(<Controlled initial={three} />);
    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    await waitFor(() => expect(chipTrigger(rowChips()[1]!)).toHaveFocus());
    expect(document.activeElement).toHaveTextContent('Page contains /docs');

    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    await waitFor(() => expect(chipTrigger(rowChips()[0]!)).toHaveFocus());

    await interact(() => fireEvent.click(chipClear(rowChips()[0]!)));
    await waitFor(() => expect(part('addFilter')).toHaveFocus());
  });

  it('moves to Add filter after Clear all', async () => {
    render(<Controlled initial={three} />);
    await interact(() => fireEvent.click(part('clearAll', part('filters')!)!));
    await waitFor(() => expect(part('addFilter')).toHaveFocus());
  });
});

/** With a geometry, Floating UI also watches the panels move with an IntersectionObserver. */
function stubIntersectionObserver() {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
}

/**
 * jsdom has no layout: give the chips a geometry. The first `fit` chips
 * sit on row one; the rest wrap to row two until the controller hides them.
 */
function layout(fit: number) {
  const style = document.createElement('style');
  style.textContent = '.test-list { display: flex; }';
  document.head.append(style);
  const shown = (el: Element) => !el.closest('[hidden]');
  vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function (this: Element) {
    return (shown(this) ? [new DOMRect(0, 0, 10, 30)] : []) as unknown as DOMRectList;
  });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const index = rowChips().indexOf(this as HTMLElement);
    return new DOMRect(0, index >= fit ? 40 : 0, 100, 30);
  });
  return () => style.remove();
}

const eight = state({
  filters: ['country', 'device', 'page', 'source', 'browser', 'campaign', 'goal', 'entry'].map(
    (dimension) => ({ dimension, operator: 'is', values: [`${dimension}-value`] }),
  ),
});

describe('GlobalBar folding', () => {
  beforeEach(stubIntersectionObserver);

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('folds the chips that would wrap into "+N more", whose Popover lists them', async () => {
    const restore = layout(5);
    render(<Controlled initial={eight} classes={{ filterList: 'test-list' }} />);
    await frame();
    const more = part('more')!;
    expect(more).toHaveAttribute('data-count', '3');
    expect(more).not.toHaveAttribute('hidden');
    expect(part('moreLabel')).toHaveTextContent('+3 more');
    expect(part('moreTrigger')).toHaveAccessibleName('Show 3 more filters');
    const folded = rowChips().filter((chip) => chip.hasAttribute('data-overflow'));
    expect(folded.map((chip) => chip.dataset.key)).toEqual(['campaign:is', 'goal:is', 'entry:is']);
    for (const chip of folded) expect(chip).toHaveAttribute('hidden');
    const listed = parts('overflowItem').filter((item) => !item.hidden);
    expect(listed.map((item) => item.dataset.key)).toEqual(['campaign:is', 'goal:is', 'entry:is']);

    await interact(() => fireEvent.click(part('moreTrigger')!));
    const popover = screen.getByRole('dialog', { name: '3 more filters' });
    expect(within(popover).getByRole('button', { name: 'Clear all 8' })).toBeInTheDocument();
    expect(
      within(popover).getByRole('button', { name: 'Remove filter: campaign is campaign-value' }),
    ).toBeInTheDocument();
    restore();
  });

  it('removes a folded chip from the Popover and keeps focus on the more chip', async () => {
    const restore = layout(5);
    const onChange = vi.fn();
    render(
      <Controlled initial={eight} onChange={onChange} classes={{ filterList: 'test-list' }} />,
    );
    await frame();
    await interact(() => fireEvent.click(part('moreTrigger')!));
    // The Popover moves focus in on the next frame.
    await frame();
    const goal = parts('overflowItem').find((item) => item.dataset.key === 'goal:is')!;
    await interact(() => fireEvent.click(chipClear(goal)));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'filter-remove',
        filter: { dimension: 'goal', operator: 'is', values: ['goal-value'] },
      }),
    );
    await waitFor(() => expect(part('moreTrigger')).toHaveFocus());
    expect(part('more')).toHaveAttribute('data-count', '2');
    restore();
  });

  it('names the Popover in the singular for one folded chip', async () => {
    const restore = layout(7);
    render(<Controlled initial={eight} classes={{ filterList: 'test-list' }} />);
    await frame();
    expect(part('more')).toHaveAttribute('data-count', '1');
    await interact(() => fireEvent.click(part('moreTrigger')!));
    expect(screen.getByRole('dialog', { name: '1 more filter' })).toBeInTheDocument();
    restore();
  });

  it.each([
    [7, 'عامل تصفية واحد آخر'],
    [6, 'عاملا تصفية آخران'],
  ])(
    "picks the Popover title's form by the catalogue's plural rules, not locale's (%s shown)",
    async (fit, title) => {
      const restore = layout(fit);
      render(
        <TranslationProvider locale="ar" messages={ar}>
          <Controlled initial={eight} locale="en-US" classes={{ filterList: 'test-list' }} />
        </TranslationProvider>,
      );
      await frame();
      await interact(() => fireEvent.click(part('moreTrigger')!));
      expect(screen.getByRole('dialog', { name: title })).toBeInTheDocument();
      restore();
    },
  );

  it("picks a strings moreTitle's form by locale", async () => {
    const restore = layout(7);
    render(
      <TranslationProvider locale="ar" messages={ar}>
        <Controlled
          initial={eight}
          locale="en-US"
          strings={{ moreTitle: '{count} hidden filter|{count} hidden filters' }}
          classes={{ filterList: 'test-list' }}
        />
      </TranslationProvider>,
    );
    await frame();
    await interact(() => fireEvent.click(part('moreTrigger')!));
    expect(screen.getByRole('dialog', { name: '1 hidden filter' })).toBeInTheDocument();
    restore();
  });

  it('hands focus to the more chip when an added chip folds', async () => {
    const restore = layout(5);
    const five = state({ filters: eight.filters.slice(0, 5) });
    render(<Controlled initial={five} classes={{ filterList: 'test-list' }} />);
    await frame();
    expect(part('more')).not.toHaveAttribute('data-count');
    await interact(() => fireEvent.click(part('addFilter')!));
    const panel = screen.getByRole('dialog', { name: 'Add filter' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Dimension'), { target: { value: 'page' } }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), {
        target: { value: 'contains' },
      }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Value'), { target: { value: '/pricing' } }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    await waitFor(() => expect(part('moreTrigger')).toHaveFocus());
    expect(part('more')).toHaveAttribute('data-count', '1');
    restore();
  });
});

describe('GlobalBar portalled', () => {
  // The default: the more chip's Popover and the sheet render at the end of <body>.
  beforeEach(stubIntersectionObserver);

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('removes a folded chip from the teleported Popover and keeps focus on the more chip', async () => {
    const restore = layout(5);
    const onChange = vi.fn();
    render(
      <Controlled
        portal
        initial={eight}
        onChange={onChange}
        classes={{ filterList: 'test-list' }}
      />,
    );
    await frame();
    await interact(() => fireEvent.click(part('moreTrigger')!));
    await frame();
    const popover = screen.getByRole('dialog', { name: '3 more filters' });
    expect(part('root')).not.toContainElement(popover);
    const controls = part('moreTrigger')!.getAttribute('aria-controls');
    expect(controls).toBeTruthy();
    expect(document.getElementById(controls!)).toContainElement(part('overflowList', popover));
    const goal = parts('overflowItem', popover).find((item) => item.dataset.key === 'goal:is')!;
    await interact(() => fireEvent.click(chipClear(goal)));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'filter-remove',
        filter: { dimension: 'goal', operator: 'is', values: ['goal-value'] },
      }),
    );
    await waitFor(() => expect(part('moreTrigger')).toHaveFocus());
    expect(part('more')).toHaveAttribute('data-count', '2');
    restore();
  });

  it('moves focus within the portalled sheet after a chip is removed there', async () => {
    render(<Controlled portal />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    await frame();
    const sheet = screen.getByRole('dialog', { name: 'Report scope' });
    expect(part('root')).not.toContainElement(sheet);
    expect(sheetChips()).toHaveLength(2);
    await interact(() => fireEvent.click(chipClear(sheetChips()[0]!)));
    await waitFor(() => expect(chipTrigger(sheetChips()[0]!)).toHaveFocus());
    expect(document.activeElement).toHaveTextContent('Device is Mobile');
    await interact(() => fireEvent.click(chipClear(sheetChips()[0]!)));
    await waitFor(() =>
      expect(within(part('sheet')!).getByRole('button', { name: 'Add filter' })).toHaveFocus(),
    );
  });

  it("moves focus to the portalled sheet's Add filter after its Clear all", async () => {
    render(<Controlled portal />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    await frame();
    await interact(() =>
      fireEvent.click(within(part('sheet')!).getByRole('button', { name: 'Clear all 2' })),
    );
    await waitFor(() =>
      expect(within(part('sheet')!).getByRole('button', { name: 'Add filter' })).toHaveFocus(),
    );
  });
});

describe('GlobalBar narrow sheet', () => {
  it('opens the bottom Drawer from "Filters (N)" and closes it with Done', async () => {
    render(<Controlled />);
    const trigger = part('sheetTrigger')!;
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await interact(() => fireEvent.click(trigger));
    const sheet = screen.getByRole('dialog', { name: 'Report scope' });
    expect(sheet).toHaveAttribute('data-side', 'bottom');
    expect(sheet).toContainElement(part('sheet'));
    expect(within(part('sheet')!).getByRole('combobox', { name: 'Date range' })).toHaveValue('28d');
    expect(sheetChips()).toHaveLength(2);
    await interact(() => fireEvent.click(within(sheet).getByRole('button', { name: 'Done' })));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('applies a change made in the sheet as it is made', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    await interact(() =>
      fireEvent.change(within(part('sheet')!).getByRole('combobox', { name: 'Compare with' }), {
        target: { value: 'off' },
      }),
    );
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'comparison',
        state: expect.objectContaining({ comparison: 'off' }),
      }),
    );
  });

  it("moves focus to the sheet's Add filter after its Clear all", async () => {
    render(<Controlled />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    await frame();
    const sheet = part('sheet')!;
    await interact(() =>
      fireEvent.click(within(sheet).getByRole('button', { name: 'Clear all 2' })),
    );
    await waitFor(() =>
      expect(within(part('sheet')!).getByRole('button', { name: 'Add filter' })).toHaveFocus(),
    );
  });

  it('closes the sheet once the bar is 40rem or wider', async () => {
    const callbacks: ResizeObserverCallback[] = [];
    const Original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      render(<Controlled />);
      await interact(() => fireEvent.click(part('sheetTrigger')!));
      expect(part('sheetTrigger')).toHaveAttribute('aria-expanded', 'true');
      const root = part('root')!;
      vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 320, 100));
      await act(async () => callbacks.forEach((cb) => cb([], {} as ResizeObserver)));
      expect(part('sheetTrigger')).toHaveAttribute('aria-expanded', 'true');
      vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 100));
      await act(async () => callbacks.forEach((cb) => cb([], {} as ResizeObserver)));
      expect(part('sheetTrigger')).toHaveAttribute('aria-expanded', 'false');
    } finally {
      globalThis.ResizeObserver = Original;
    }
  });
});

describe('GlobalBar mode strip', () => {
  const bots = {
    label: 'Bots included.',
    description: '9,870 bot sessions are counted in every number on this page.',
    action: 'Exclude bots',
    icon: 'bot',
  };

  it('renders the strip with its icon, text and the way back', async () => {
    const onModeExit = vi.fn();
    render(<GlobalBar {...base} value={state()} mode={bots} onModeExit={onModeExit} />);
    const strip = part('mode')!;
    expect(strip.parentElement).toBe(part('root'));
    expect(strip).not.toHaveAttribute('aria-live');
    expect(strip).not.toHaveAttribute('role');
    expect(part('modeIcon')).toHaveAttribute('aria-hidden', 'true');
    expect(part('modeIcon')!.querySelector('svg')).not.toBeNull();
    expect(part('modeText')).toHaveTextContent(
      'Bots included. 9,870 bot sessions are counted in every number on this page.',
    );
    expect(within(strip).queryByRole('button', { name: /close|dismiss/i })).toBeNull();
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'Exclude bots' })));
    expect(onModeExit).toHaveBeenCalledTimes(1);
  });

  it('makes the action a link with href, and takes an element in place of the content', () => {
    const { unmount } = render(
      <GlobalBar {...base} value={state()} mode={{ ...bots, href: '/reports?bots=exclude' }} />,
    );
    expect(screen.getByRole('link', { name: 'Exclude bots' })).toHaveAttribute(
      'href',
      '/reports?bots=exclude',
    );
    unmount();
    render(<GlobalBar {...base} value={state()} mode={<em>Sampled data.</em>} />);
    expect(part('mode')).toHaveTextContent('Sampled data.');
    expect(part('modeText')).toBeNull();
  });

  it('announces the strip once when it appears, not on load', async () => {
    function Toggle() {
      const [on, setOn] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOn(!on)}>
            toggle
          </button>
          <GlobalBar {...base} value={state()} mode={on ? bots : undefined} />
        </>
      );
    }
    render(<Toggle />);
    await frame();
    expect(announced).toEqual([]);
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'toggle' })));
    await frame();
    expect(announced.map((a) => a.message)).toEqual([
      'Bots included. 9,870 bot sessions are counted in every number on this page.',
    ]);
  });
});

describe('GlobalBar Copy link', () => {
  afterEach(() => {
    Reflect.deleteProperty(window.navigator, 'clipboard');
  });

  it('copies the URL, reads Copied and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onLinkCopy = vi.fn();
    // The URL says 7d; the bar shows 28d. The link is the bar's state.
    window.history.replaceState(null, '', '/reports?range=7d#top');
    render(<GlobalBar {...base} value={state()} onLinkCopy={onLinkCopy} />);
    await interact(() => fireEvent.click(part('copyLink')!));
    const url = `${window.location.origin}/reports?site=acme-com&range=28d&tz=America%2FChicago&cmp=previous&f=country:is:US&f=device:is:mobile#top`;
    expect(writeText).toHaveBeenCalledWith(url);
    expect(window.location.search).toBe('?range=7d');
    expect(part('copyLink')).toHaveAttribute('data-copied');
    expect(part('copyLabel')).toHaveTextContent('Copied');
    expect(announced.map((a) => a.message)).toContain('Link to this view copied');
    expect(onLinkCopy).toHaveBeenCalledWith({ url, copied: true });
  });

  it('opens the link panel with the URL selected without the clipboard', async () => {
    Object.defineProperty(window.navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const onLinkCopy = vi.fn();
    render(<GlobalBar {...base} value={state()} onLinkCopy={onLinkCopy} />);
    const button = part('copyLink')!;
    await interact(() => fireEvent.click(button));
    const panel = part('linkPanel')!;
    expect(panel).toHaveAttribute('data-state', 'open');
    expect(panel).not.toHaveAttribute('hidden');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const input = part('linkInput') as HTMLInputElement;
    const url = `${window.location.origin}/reports?site=acme-com&range=28d&tz=America%2FChicago&cmp=previous&f=country:is:US&f=device:is:mobile`;
    expect(input.value).toBe(url);
    expect(input).toHaveFocus();
    expect(onLinkCopy).toHaveBeenCalledWith({ url, copied: false });
    await interact(() => fireEvent.keyDown(input, { key: 'Escape' }));
    expect(panel).toHaveAttribute('data-state', 'closed');
    expect(button).toHaveFocus();
  });
});

describe('GlobalBar translations', () => {
  it('translates every built-in label through the catalogue, and strings win', () => {
    const { unmount } = render(
      <TranslationProvider
        locale="de"
        messages={{
          'Add filter': 'Filter hinzufügen',
          'Report scope and filters': 'Berichtsumfang und Filter',
          'Filters, {count} active': 'Filter, {count} aktiv',
          'Remove filter: {filter}': 'Filter entfernen: {filter}',
          'Copy link': 'Link kopieren',
          'Last 28 days': 'Letzte 28 Tage',
        }}
      >
        <GlobalBar {...base} value={state()} />
      </TranslationProvider>,
    );
    expect(screen.getByRole('region', { name: 'Berichtsumfang und Filter' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Filter, 2 aktiv' })).toBeInTheDocument();
    expect(part('addFilter')).toHaveTextContent('Filter hinzufügen');
    expect(part('copyLabel')).toHaveTextContent('Link kopieren');
    expect(part('range')).toHaveTextContent('Letzte 28 Tage');
    expect(chipClear(rowChips()[0]!)).toHaveAccessibleName(
      'Filter entfernen: Country is United States',
    );
    unmount();
    render(
      <GlobalBar
        {...base}
        value={state()}
        label="Scope"
        strings={{ addFilter: 'New filter', operators: { is: 'equals' } }}
      />,
    );
    expect(screen.getByRole('region', { name: 'Scope' })).toBeInTheDocument();
    expect(part('addFilter')).toHaveTextContent('New filter');
    expect(chipTrigger(rowChips()[0]!)).toHaveTextContent('Country equals United States');
  });
});

describe('GlobalBar review fixes', () => {
  it('reads an uncontrolled state from the URL, keeps other parameters and follows Back', async () => {
    window.history.replaceState(null, '', '/reports?tab=traffic&view.chart=bar&f=country:is:US');
    render(<GlobalBar {...base} />);
    expect(rowChips().map((chip) => chip.dataset.key)).toEqual(['country:is']);
    await interact(() => fireEvent.click(chipClear(rowChips()[0]!)));
    expect(rowChips()).toHaveLength(0);
    const params = new URLSearchParams(window.location.search);
    expect(params.get('tab')).toBe('traffic');
    expect(params.get('view.chart')).toBe('bar');
    expect(params.getAll('f')).toEqual([]);
    await act(async () => {
      window.history.back();
      await new Promise((resolve) => window.addEventListener('popstate', resolve, { once: true }));
    });
    expect(rowChips().map((chip) => chip.dataset.key)).toEqual(['country:is']);
  });

  it('keeps several free-text values apart when a chip is edited', async () => {
    const onChange = vi.fn();
    render(
      <Controlled
        onChange={onChange}
        initial={state({
          filters: [{ dimension: 'page', operator: 'contains', values: ['/a', '/b'] }],
        })}
      />,
    );
    await interact(() => fireEvent.click(chipTrigger(rowChips()[0]!)));
    const panel = screen.getByRole('dialog', { name: 'Page contains /a, /b' });
    const input = within(panel).getByLabelText('Value');
    expect(input).toHaveAttribute('maxlength', '500');
    await interact(() => fireEvent.change(input, { target: { value: '/a, /b , /c,' } }));
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filter: { dimension: 'page', operator: 'contains', values: ['/a', '/b', '/c'] },
      }),
    );
  });

  it('keeps an untouched value with a comma as it was', async () => {
    const onChange = vi.fn();
    render(
      <Controlled
        onChange={onChange}
        initial={state({
          filters: [{ dimension: 'page', operator: 'contains', values: ['Washington, D.C.'] }],
        })}
      />,
    );
    await interact(() => fireEvent.click(chipTrigger(rowChips()[0]!)));
    const panel = screen.getByRole('dialog', { name: 'Page contains Washington, D.C.' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), { target: { value: 'is' } }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filter: { dimension: 'page', operator: 'is', values: ['Washington, D.C.'] },
      }),
    );
  });

  it('focuses the chip again after its operator changes', async () => {
    render(<Controlled />);
    await interact(() => fireEvent.click(chipTrigger(rowChips()[0]!)));
    const panel = screen.getByRole('dialog', { name: 'Country is United States' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), {
        target: { value: 'is_not' },
      }),
    );
    await interact(() =>
      fireEvent.click(within(panel).getByRole('checkbox', { name: 'United States' })),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('checkbox', { name: 'Germany' })));
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(rowChips()[0]).toHaveAttribute('data-key', 'country:is_not');
    await waitFor(() => expect(chipTrigger(rowChips()[0]!)).toHaveFocus());
  });

  it("merges a chip edited onto another chip's operator, and says so", async () => {
    const onChange = vi.fn();
    render(
      <Controlled
        onChange={onChange}
        initial={state({
          filters: [
            { dimension: 'country', operator: 'is', values: ['US'] },
            { dimension: 'country', operator: 'is_not', values: ['DE'] },
          ],
        })}
      />,
    );
    await interact(() => fireEvent.click(chipTrigger(rowChips()[1]!)));
    const panel = screen.getByRole('dialog', { name: 'Country is not Germany' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), { target: { value: 'is' } }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    const merged = { dimension: 'country', operator: 'is', values: ['US', 'DE'] };
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        filter: merged,
        state: expect.objectContaining({ filters: [merged] }),
      }),
    );
    expect(announced.map((a) => a.message)).toContain(
      'Filter changed: Country is any of United States, Germany. Report updating.',
    );
  });

  it('uses a button for a mode action whose href is not safe', async () => {
    const onModeExit = vi.fn();
    render(
      <GlobalBar
        {...base}
        value={state()}
        onModeExit={onModeExit}
        mode={{ label: 'Bots included.', action: 'Exclude bots', href: 'javascript:alert(1)' }}
      />,
    );
    expect(screen.queryByRole('link', { name: 'Exclude bots' })).toBeNull();
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'Exclude bots' })));
    expect(onModeExit).toHaveBeenCalledTimes(1);
  });

  it('moves focus after a chip is removed in the sheet', async () => {
    render(<Controlled />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    // The Drawer's focus trap activates on the next frame.
    await frame();
    await interact(() => fireEvent.click(chipClear(sheetChips()[0]!)));
    await waitFor(() => expect(chipTrigger(sheetChips()[0]!)).toHaveFocus());
    expect(document.activeElement).toHaveTextContent('Device is Mobile');
    await interact(() => fireEvent.click(chipClear(sheetChips()[0]!)));
    await waitFor(() =>
      expect(within(part('sheet')!).getByRole('button', { name: 'Add filter' })).toHaveFocus(),
    );
  });

  it('never moves focus out of an in-place sheet when a chip is removed there', async () => {
    render(<Controlled />);
    await interact(() => fireEvent.click(part('sheetTrigger')!));
    await frame();
    const dialog = screen.getByRole('dialog', { name: 'Report scope' });
    // A focusin listener can't see an escape once the trap is on: its capture
    // listener stops the event. Watch every focus call instead, noting where the
    // element is at the time (the removed chip's trigger leaves the sheet after).
    const escaped: HTMLElement[] = [];
    const focus = HTMLElement.prototype.focus;
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions,
    ) {
      if (!dialog.contains(this)) escaped.push(this);
      focus.call(this, options);
    });
    await interact(() => fireEvent.click(chipClear(sheetChips()[0]!)));
    await waitFor(() => expect(chipTrigger(sheetChips()[0]!)).toHaveFocus());
    await frame();
    expect(escaped).toEqual([]);
    expect(rowChips().map((chip) => chip.dataset.key)).toEqual(['device:is']);
  });

  it('keeps filters that share a dimension and operator apart', async () => {
    window.history.replaceState(null, '', '/reports?f=country:is:US&f=country:is:DE');
    const onChange = vi.fn();
    render(<GlobalBar {...base} onValueChange={onChange} />);
    expect(rowChips()).toHaveLength(2);
    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'filter-remove',
        filter: { dimension: 'country', operator: 'is', values: ['DE'] },
      }),
    );
    expect(new URLSearchParams(window.location.search).getAll('f')).toEqual(['country:is:US']);
  });

  it('edits one of two filters that share a dimension and operator', async () => {
    window.history.replaceState(null, '', '/reports?f=country:is:US&f=country:is:DE');
    const onChange = vi.fn();
    render(<GlobalBar {...base} onValueChange={onChange} />);
    await interact(() => fireEvent.click(chipTrigger(rowChips()[1]!)));
    const panel = screen.getByRole('dialog', { name: 'Country is Germany' });
    await interact(() =>
      fireEvent.click(within(panel).getByRole('checkbox', { name: 'United States' })),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        reason: 'filter-change',
        filter: { dimension: 'country', operator: 'is', values: ['US', 'DE'] },
      }),
    );
    expect(new URLSearchParams(window.location.search).getAll('f')).toEqual([
      'country:is:US',
      'country:is:US,DE',
    ]);
  });

  it('finds a chip whose filters were reordered outside', async () => {
    window.history.replaceState(null, '', '/reports?f=country:is:US&f=country:is:DE');
    const onChange = vi.fn();
    render(<GlobalBar {...base} onValueChange={onChange} />);
    window.history.replaceState(null, '', '/reports?f=country:is:DE&f=country:is:US');
    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ filter: { dimension: 'country', operator: 'is', values: ['DE'] } }),
    );
    expect(new URLSearchParams(window.location.search).getAll('f')).toEqual(['country:is:US']);
  });

  it("doesn't remove a twin when a chip sharing its key was removed outside", async () => {
    window.history.replaceState(null, '', '/reports?f=country:is:US&f=country:is:DE');
    const onChange = vi.fn();
    render(<GlobalBar {...base} onValueChange={onChange} />);
    window.history.replaceState(null, '', '/reports?f=country:is:US');
    await interact(() => fireEvent.click(chipClear(rowChips()[1]!)));
    expect(onChange).not.toHaveBeenCalled();
    expect(new URLSearchParams(window.location.search).getAll('f')).toEqual(['country:is:US']);
  });

  it('builds a URL-bound change on the URL, which something outside may have pushed to', async () => {
    window.history.replaceState(null, '', '/reports?site=a&f=country:is:US&f=device:is:mobile');
    render(<GlobalBar {...base} />);
    expect(screen.getByText('Site: a')).toBeInTheDocument();
    pushReportState({ ...parseReportState(window.location.search, { dimensions }), site: 'b' });
    await interact(() => fireEvent.click(chipClear(rowChips()[0]!)));
    let params = new URLSearchParams(window.location.search);
    expect(params.get('site')).toBe('b');
    expect(params.getAll('f')).toEqual(['device:is:mobile']);
    expect(screen.getByText('Site: b')).toBeInTheDocument();

    // Told with the event, the bar shows an outside change at once.
    pushReportState({ ...parseReportState(window.location.search, { dimensions }), site: 'c' });
    expect(screen.getByText('Site: b')).toBeInTheDocument();
    await act(async () => {
      window.dispatchEvent(new Event('apui:report-state'));
    });
    expect(screen.getByText('Site: c')).toBeInTheDocument();

    // A chip removed outside is gone once the bar renders again; removing it does nothing more.
    pushReportState(clearReportFilters(parseReportState(window.location.search, { dimensions })));
    const before = window.history.length;
    await interact(() => fireEvent.click(chipClear(rowChips()[0]!)));
    expect(window.history.length).toBe(before);
    expect(rowChips()).toHaveLength(0);
    params = new URLSearchParams(window.location.search);
    expect(params.get('site')).toBe('c');
  });

  it('refuses a custom range longer than the URL keeps', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await interact(() => fireEvent.click(within(part('range')!).getAllByRole('button')[0]!));
    await interact(() => fireEvent.click(screen.getByRole('menuitem', { name: 'Custom range' })));
    const [start] = within(part('range')!).getAllByRole('textbox');
    await interact(() => fireEvent.change(start!, { target: { value: '01/01/2010' } }));
    // Typing the start makes the range 2010-01-01 to 2026-12-14: past the limit.
    await interact(() => fireEvent.blur(start!));
    expect(onChange).not.toHaveBeenCalled();
    expect(announced.map((a) => a.message)).toContain('Pick a range of 3660 days or less.');
  });

  it('refuses a 21st filter and says why', async () => {
    const onChange = vi.fn();
    const twenty = state({
      filters: Array.from({ length: 20 }, (_, i) => ({
        dimension: 'page',
        operator: `op${i}`,
        values: ['/x'],
      })),
    });
    render(<Controlled onChange={onChange} initial={twenty} />);
    await interact(() => fireEvent.click(part('addFilter')!));
    const panel = screen.getByRole('dialog', { name: 'Add filter' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Dimension'), { target: { value: 'page' } }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Value'), { target: { value: '/pricing' } }),
    );
    const push = vi.spyOn(window.history, 'pushState');
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(announced.map((a) => a.message)).toContain('A report can have up to 20 filters.');
    // The editor stays open to change the filter.
    expect(screen.getByRole('dialog', { name: 'Add filter' })).toBeInTheDocument();
  });

  it('refuses a filter with more than 50 values, typed or merged', async () => {
    const onChange = vi.fn();
    const many = (from: number) => Array.from({ length: 30 }, (_, i) => `/p${from + i}`);
    render(
      <Controlled
        onChange={onChange}
        initial={state({
          filters: [
            { dimension: 'page', operator: 'is', values: many(0) },
            { dimension: 'page', operator: 'contains', values: many(100) },
          ],
        })}
      />,
    );
    // Merged: 30 + 30 values under one operator.
    await interact(() => fireEvent.click(chipTrigger(rowChips()[1]!)));
    let panel = screen.getAllByRole('dialog').find((d) => within(d).queryByLabelText('Condition'))!;
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), { target: { value: 'is' } }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).not.toHaveBeenCalled();
    expect(announced.map((a) => a.message)).toContain('A filter can have up to 50 values.');
    await interact(() => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }));

    // Typed: 51 values in one field.
    await interact(() => fireEvent.click(part('addFilter')!));
    panel = screen.getByRole('dialog', { name: 'Add filter' });
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Dimension'), { target: { value: 'device' } }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Dimension'), { target: { value: 'page' } }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Condition'), {
        target: { value: 'not_contains' },
      }),
    );
    await interact(() =>
      fireEvent.change(within(panel).getByLabelText('Value'), {
        target: { value: Array.from({ length: 51 }, (_, i) => `v${i}`).join(',') },
      }),
    );
    await interact(() => fireEvent.click(within(panel).getByRole('button', { name: 'Apply' })));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('returns focus to the menu that opened a custom range when it closes', async () => {
    render(<Controlled />);
    const menuTrigger = within(part('range')!).getAllByRole('button')[0]!;
    await interact(() => fireEvent.click(menuTrigger));
    await interact(() => fireEvent.click(screen.getByRole('menuitem', { name: 'Custom range' })));
    const [start] = within(part('range')!).getAllByRole('textbox');
    await interact(() => fireEvent.keyDown(start!, { key: 'Escape' }));
    expect(within(part('range')!).queryByRole('grid')).toBeNull();
    await waitFor(() => expect(within(part('range')!).getAllByRole('button')[0]).toHaveFocus());
  });

  it('returns focus to the comparison menu after a custom comparison is picked', async () => {
    render(<Controlled />);
    await interact(() => fireEvent.click(within(part('comparison')!).getAllByRole('button')[0]!));
    await interact(() => fireEvent.click(screen.getByRole('menuitem', { name: 'Custom…' })));
    const grid = within(part('comparison')!).getByRole('grid');
    const day = (iso: string) =>
      grid.querySelector<HTMLElement>(
        `[data-part="table-cell-trigger"][data-value="${iso}"]:not([data-outside-range])`,
      )!;
    await interact(() => fireEvent.click(day('2026-11-02')));
    await interact(() => fireEvent.click(day('2026-11-09')));
    await waitFor(() =>
      expect(within(part('comparison')!).getAllByRole('button')[0]).toHaveFocus(),
    );
  });
});
