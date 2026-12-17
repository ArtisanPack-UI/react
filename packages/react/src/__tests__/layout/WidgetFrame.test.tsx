import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  WidgetFrame,
  type WidgetFrameProps,
  type WidgetFrameState,
} from '../../components/layout/WidgetFrame/WidgetFrame';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof WidgetFrameProps)[] = [
  'title',
  'headingLevel',
  'description',
  'scope',
  'reportHref',
  'reportLabel',
  'filters',
  'filtersLabel',
  'size',
  'state',
  'refreshingLabel',
  'loadingLabel',
  'staleLabel',
  'emptyText',
  'error',
  'actions',
  'footer',
  'loadingState',
  'emptyState',
  'errorState',
  'classes',
];

const q = (container: HTMLElement, part: string) =>
  container.querySelector<HTMLElement>(`[data-scope="widget-frame"][data-part="${part}"]`);

const rootOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.apui-widget-frame')!;

describe('WidgetFrame', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(WidgetFrame, 'WidgetFrame', {
      declared: { props: declaredProps, events: [] },
      // Each of these only shows with another prop: the report link's label
      // with reportHref, the filter list's name with filters, and each state's
      // text or content with its state. The tests below cover each.
      ignoreEffects: [
        'reportLabel',
        'filtersLabel',
        'refreshingLabel',
        'loadingLabel',
        'staleLabel',
        'emptyText',
        'error',
        'loadingState',
        'emptyState',
        'errorState',
      ],
    });
  });

  it('renders a ready frame named by its heading, with the defaults', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <WidgetFrame ref={ref} title="Top pages" className="extra" classes={{ body: 'b' }}>
        10,584 sessions
      </WidgetFrame>,
    );
    const root = rootOf(container);
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-widget-frame extra');
    expect(root.getAttribute('data-size')).toBe('full');
    expect(root.getAttribute('data-state')).toBe('ready');
    expect(root.hasAttribute('aria-busy')).toBe(false);
    const title = q(container, 'title')!;
    expect(title.tagName).toBe('H3');
    expect(root.getAttribute('aria-labelledby')).toBe(title.id);
    expect(screen.getByRole('generic', { name: 'Top pages' })).toBe(root);
    expect(q(container, 'body')!.textContent).toBe('10,584 sessions');
    expect(q(container, 'body')!.className).toBe('b');
    for (const part of [
      'description',
      'scope',
      'filters',
      'status',
      'actions',
      'progress',
      'footer',
    ]) {
      expect(q(container, part)).toBeNull();
    }
  });

  it.each([
    [2, 'H2'],
    [6, 'H6'],
    [1, 'H2'],
    [9, 'H6'],
  ])('puts the title at headingLevel %s', (level, tag) => {
    const { container } = render(<WidgetFrame title="Visitors" headingLevel={level} />);
    expect(q(container, 'title')!.tagName).toBe(tag);
  });

  it.each(['compact', 'full'] as const)('emits size %s', (size) => {
    const { container } = render(<WidgetFrame title="Visitors" size={size} />);
    expect(rootOf(container).getAttribute('data-size')).toBe(size);
  });

  it('renders the description, the scope line with the report link, and the filters', () => {
    const { container } = render(
      <WidgetFrame
        title="Top pages"
        description="Sessions by page"
        scope="acme.com · Last 28 days vs previous 28"
        reportHref="/analytics/pages?f=country:is:US"
        reportLabel="Open in Analytics"
        filters={['Country is United States', 'Device is Mobile']}
        actions={<button type="button">More</button>}
        footer="Updated 2 minutes ago"
      />,
    );
    expect(q(container, 'description')!.textContent).toBe('Sessions by page');
    expect(q(container, 'scopeText')!.textContent).toBe('acme.com · Last 28 days vs previous 28');
    const link = q(container, 'reportLink')!;
    expect(link.tagName).toBe('A');
    expect(link.classList.contains('apui-link')).toBe(true);
    expect(link.getAttribute('href')).toBe('/analytics/pages?f=country:is:US');
    expect(link.textContent).toBe('Open in Analytics');
    expect(q(container, 'scope')!.contains(link)).toBe(true);
    expect(q(container, 'filterIcon')!.getAttribute('aria-hidden')).toBe('true');
    expect(q(container, 'filterIcon')!.querySelector('svg')).not.toBeNull();
    const list = screen.getByRole('list', { name: 'Filters' });
    expect(list).toBe(q(container, 'filterList'));
    expect(
      [...list.querySelectorAll('[data-part="filter"]')].map((item) => item.textContent),
    ).toEqual(['Country is United States', 'Device is Mobile']);
    expect(q(container, 'actions')!.textContent).toBe('More');
    expect(q(container, 'footer')!.textContent).toBe('Updated 2 minutes ago');
  });

  it('renders a scope line with only the report link, and leaves empty filters out', () => {
    const { container } = render(
      <WidgetFrame
        title="Top pages"
        reportHref="/report"
        filters={[]}
        filtersLabel="Narrowed by"
      />,
    );
    expect(q(container, 'scopeText')).toBeNull();
    expect(q(container, 'reportLink')!.textContent).toBe('Open report');
    expect(q(container, 'filters')).toBeNull();
  });

  it('names the filter list with filtersLabel', () => {
    render(
      <WidgetFrame title="Top pages" filters={['Device is Mobile']} filtersLabel="Narrowed by" />,
    );
    expect(screen.getByRole('list', { name: 'Narrowed by' })).toBeTruthy();
  });

  it('shows three skeleton lines and hidden text while loading, and is busy', () => {
    const { container } = render(
      <WidgetFrame title="Visitors" state="loading">
        content
      </WidgetFrame>,
    );
    const root = rootOf(container);
    expect(root.getAttribute('data-state')).toBe('loading');
    expect(root.getAttribute('aria-busy')).toBe('true');
    const state = q(container, 'state')!;
    expect(state.getAttribute('data-state')).toBe('loading');
    const skeletons = state.querySelectorAll('.apui-skeleton');
    expect(skeletons).toHaveLength(3);
    skeletons.forEach((skeleton) => expect(skeleton.getAttribute('aria-hidden')).toBe('true'));
    expect(state.querySelector('.apui-sr-only')!.textContent).toBe('Loading');
    expect(q(container, 'body')!.textContent).not.toContain('content');
  });

  it('uses loadingState and loadingLabel while loading', () => {
    const { container } = render(
      <WidgetFrame
        title="Visitors"
        state="loading"
        loadingLabel="Fetching"
        loadingState={<span className="mine" aria-hidden="true" />}
      />,
    );
    const state = q(container, 'state')!;
    expect(state.querySelector('.mine')).not.toBeNull();
    expect(state.querySelectorAll('.apui-skeleton')).toHaveLength(0);
    expect(state.querySelector('.apui-sr-only')!.textContent).toBe('Fetching');
  });

  it('keeps the content under a progress line and "Updating" while refreshing', () => {
    const { container } = render(
      <WidgetFrame title="Pageviews" state="refreshing" refreshingLabel="Refreshing">
        41,208
      </WidgetFrame>,
    );
    const root = rootOf(container);
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(q(container, 'body')!.textContent).toBe('41,208');
    expect(q(container, 'progress')!.getAttribute('aria-hidden')).toBe('true');
    const status = q(container, 'status')!;
    expect(status.textContent).toBe('Refreshing');
    expect(status.querySelector('.apui-loading')!.getAttribute('aria-hidden')).toBe('true');
    // Never a live region: the page's Announcer speaks.
    expect(root.querySelector('[role="status"], [aria-live]')).toBeNull();
  });

  it('shows the stale badge and keeps the content at full strength', () => {
    const { container } = render(
      <WidgetFrame title="Visitors today" state="stale" footer="Last hour still counting">
        1,204
      </WidgetFrame>,
    );
    const root = rootOf(container);
    expect(root.hasAttribute('aria-busy')).toBe(false);
    expect(q(container, 'progress')).toBeNull();
    const badge = q(container, 'status')!.querySelector('.apui-badge')!;
    expect(badge.getAttribute('data-variant')).toBe('soft');
    expect(badge.getAttribute('data-color')).toBe('info');
    expect(badge.textContent).toBe('Processing');
    expect(q(container, 'body')!.textContent).toBe('1,204');
  });

  it('uses staleLabel', () => {
    const { container } = render(
      <WidgetFrame title="Visitors" state="stale" staleLabel="Out of date" />,
    );
    expect(q(container, 'status')!.textContent).toBe('Out of date');
  });

  it('replaces the content with the empty text or emptyState', () => {
    const { container, rerender } = render(
      <WidgetFrame title="Goals" state="empty">
        content
      </WidgetFrame>,
    );
    expect(q(container, 'state')!.getAttribute('data-state')).toBe('empty');
    expect(q(container, 'body')!.textContent).toBe('No data for this period.');
    rerender(<WidgetFrame title="Goals" state="empty" emptyText="No goal completions." />);
    expect(q(container, 'body')!.textContent).toBe('No goal completions.');
    rerender(
      <WidgetFrame
        title="Goals"
        state="empty"
        emptyText="Unused"
        emptyState={<b>Nothing yet</b>}
      />,
    );
    expect(q(container, 'body')!.textContent).toBe('Nothing yet');
  });

  it('replaces the content with the error message or errorState', () => {
    const { container, rerender } = render(
      <WidgetFrame title="Top sources" state="error" error="Couldn't load top sources.">
        content
      </WidgetFrame>,
    );
    const state = q(container, 'state')!;
    expect(state.getAttribute('data-state')).toBe('error');
    expect(state.textContent).toBe("Couldn't load top sources.");
    expect(state.querySelector('svg')).not.toBeNull();
    expect(rootOf(container).hasAttribute('aria-busy')).toBe(false);
    rerender(
      <WidgetFrame
        title="Top sources"
        state="error"
        error="Unused"
        errorState={<button type="button">Try again</button>}
      />,
    );
    expect(q(container, 'state')!.textContent).toBe('Try again');
  });

  it.each<[WidgetFrameState, boolean]>([
    ['ready', false],
    ['loading', true],
    ['refreshing', true],
    ['stale', false],
    ['empty', false],
    ['error', false],
  ])('emits state %s, busy %s', (state, busy) => {
    const { container } = render(<WidgetFrame title="Visitors" state={state} />);
    const root = rootOf(container);
    expect(root.getAttribute('data-state')).toBe(state);
    expect(root.getAttribute('aria-busy')).toBe(busy ? 'true' : null);
  });

  it('translates the built-in labels', () => {
    const { container } = render(
      <TranslationProvider
        locale="es"
        messages={{ 'Open report': 'Abrir informe', Filters: 'Filtros', Updating: 'Actualizando' }}
      >
        <WidgetFrame
          title="Páginas"
          reportHref="/r"
          filters={['País es España']}
          state="refreshing"
        />
      </TranslationProvider>,
    );
    expect(q(container, 'reportLink')!.textContent).toBe('Abrir informe');
    expect(q(container, 'filterList')!.getAttribute('aria-label')).toBe('Filtros');
    expect(q(container, 'status')!.textContent).toBe('Actualizando');
  });
});
