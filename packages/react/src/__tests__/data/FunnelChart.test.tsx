import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import { FunnelChart, type FunnelChartProps } from '../../components/data/FunnelChart/FunnelChart';

const declaredProps: (keyof FunnelChartProps)[] = [
  'steps',
  'layout',
  'groups',
  'title',
  'description',
  'actions',
  'tabular',
  'prefix',
  'suffix',
  'notation',
  'locale',
  'strings',
  'classes',
];

const declaredEvents: (keyof FunnelChartProps)[] = [
  'onDropOffSelect',
  'onCoverageSelect',
  'onGroupSelect',
];

const steps = [
  { label: 'Viewed pricing', value: 4820, description: 'Page view', time: '4 min' },
  {
    label: 'Started signup',
    value: 1930,
    description: 'Event',
    time: '18 min',
    coverage: '62%',
    coverageLabel: 'Steps on different days count only for full-consent visitors.',
  },
  { label: 'Verified email', value: 1210, description: 'Event', time: '1 d 2 h' },
  { label: 'Signup', value: 604, description: 'Event' },
];

const groups = [
  { name: 'Desktop', values: [2650, 1190, 790, 430] },
  { name: 'Mobile', values: [1960, 660, 370, 150] },
];

const q = (container: HTMLElement, part: string) => [
  ...container.querySelectorAll<HTMLElement>(`[data-scope="funnel-chart"][data-part="${part}"]`),
];

describe('FunnelChart', () => {
  it('matches the design-system manifest', async () => {
    // The gate's strings sample names no string; the tests below cover it.
    await expectReactParity(FunnelChart, 'FunnelChart', {
      declared: { props: declaredProps, events: declaredEvents },
      ignoreEffects: ['strings'],
    });
  });

  it('renders step rows as a table named by the title', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <FunnelChart
        ref={ref}
        title="Signup funnel"
        description="Within 7 days"
        steps={steps}
        actions={<button type="button">Export</button>}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(ref.current).toBe(root);
    expect(root.className).toBe('apui-card apui-funnel-chart');
    expect(root.getAttribute('data-scope')).toBe('funnel-chart');
    expect(root.getAttribute('data-part')).toBe('root');
    expect(root.getAttribute('data-layout')).toBe('rows');
    expect(root.hasAttribute('data-groups')).toBe(false);
    const table = screen.getByRole('table', { name: 'Signup funnel' });
    expect(table.getAttribute('data-part')).toBe('rows');
    expect([...table.querySelectorAll('thead th')].map((th) => th.textContent)).toEqual([
      'Step',
      '',
      'Count',
      'From previous',
      'From start',
      'Dropped',
      'Median to next',
    ]);
    const firstRow = table.querySelector('tbody tr')!;
    expect(firstRow.querySelector('[data-part="number"]')!.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(firstRow.querySelector('[data-part="name"]')!.textContent).toBe('Viewed pricing');
    expect(firstRow.querySelector('[data-part="description"]')!.textContent).toBe('Page view');
    const continued = firstRow.querySelector<HTMLElement>('[data-part="continued"]')!;
    expect(continued.getAttribute('aria-hidden')).toBe('true');
    expect(continued.style.getPropertyValue('--apui-_size')).toMatch(/%$/);
    expect(q(container, 'actions')[0]!.textContent).toBe('Export');
    const cells = q(container, 'cell');
    expect(cells.every((cell) => cell.hasAttribute('data-label'))).toBe(true);
    expect(cells.every((cell) => cell.querySelector('bdi'))).toBe(true);
    expect(cells[0]!.getAttribute('data-label')).toBe('Count');
  });

  it('makes each drop-off a named button, except the last step', () => {
    const onDropOffSelect = vi.fn();
    const { container } = render(
      <FunnelChart title="Signup funnel" steps={steps} onDropOffSelect={onDropOffSelect} />,
    );
    const dropoffs = q(container, 'dropoff');
    expect(dropoffs).toHaveLength(3);
    expect(dropoffs.every((dropoff) => dropoff.tagName.toLowerCase() === 'button')).toBe(true);
    expect(dropoffs[0]!.getAttribute('aria-label')).toMatch(
      /dropped off after step 1, Viewed pricing$/,
    );
    fireEvent.click(dropoffs[1]!);
    expect(onDropOffSelect).toHaveBeenCalledWith({ index: 1 });
  });

  it('draws a span when nobody dropped off', () => {
    const { container } = render(
      <FunnelChart
        title="T"
        steps={[
          { label: 'A', value: 10 },
          { label: 'B', value: 10 },
        ]}
      />,
    );
    const dropoffs = q(container, 'dropoff');
    expect(dropoffs.map((dropoff) => dropoff.tagName.toLowerCase())).toEqual(['span']);
  });

  it('fires onCoverageSelect from the coverage badge', () => {
    const onCoverageSelect = vi.fn();
    const { container } = render(
      <FunnelChart title="T" steps={steps} onCoverageSelect={onCoverageSelect} />,
    );
    const coverage = q(container, 'coverage');
    expect(coverage).toHaveLength(1);
    expect(coverage[0]!.className).toBe('apui-badge');
    expect(coverage[0]!.textContent).toBe('62%');
    expect(coverage[0]!.getAttribute('aria-label')).toMatch(/^Steps on different days/);
    fireEvent.click(coverage[0]!);
    expect(onCoverageSelect).toHaveBeenCalledWith({ index: 1 });
  });

  it('leaves the time column out when no step has one', () => {
    render(<FunnelChart title="T" steps={steps.map(({ time: _time, ...step }) => step)} />);
    expect(screen.queryByText('Median to next')).toBeNull();
  });

  it('renders stepped bars with a table view', () => {
    const { container } = render(
      <FunnelChart layout="bars" title="Signup funnel" steps={steps} tabular />,
    );
    expect(container.firstElementChild!.getAttribute('data-layout')).toBe('bars');
    const stepItems = q(container, 'step');
    expect(stepItems).toHaveLength(4);
    const column = stepItems[1]!.querySelector('[data-part="column"]')!;
    expect(column.getAttribute('role')).toBe('img');
    expect(column.getAttribute('aria-label')).toMatch(/^Started signup: 1,930, /);
    expect([...column.children].map((child) => child.getAttribute('data-part'))).toEqual([
      'lost',
      'bar',
    ]);
    expect(stepItems[0]!.querySelector('[data-part="conversion"]')!.textContent).toBe('Start');
    expect(stepItems[0]!.querySelector('[data-part="name"]')!.textContent).toBe(
      '1 · Viewed pricing',
    );
    const table = q(container, 'table')[0]!;
    expect(table.getAttribute('aria-label')).toBe('Signup funnel');
    expect(table.querySelector('tbody td bdi')).not.toBeNull();
  });

  it('renders small multiples by group with filter buttons', () => {
    const onGroupSelect = vi.fn();
    const { container } = render(
      <FunnelChart title="By device" steps={steps} groups={groups} onGroupSelect={onGroupSelect} />,
    );
    const root = container.firstElementChild!;
    expect(root.getAttribute('data-layout')).toBe('rows');
    expect(root.hasAttribute('data-groups')).toBe(true);
    expect(screen.getByRole('table', { name: 'By device' }).getAttribute('data-part')).toBe(
      'groups',
    );
    const headers = q(container, 'group');
    expect(headers.map((header) => header.getAttribute('aria-label'))).toEqual([
      'Filter by Desktop',
      'Filter by Mobile',
    ]);
    expect(headers[0]!.getAttribute('dir')).toBe('auto');
    expect(q(container, 'summary')[0]!.querySelector('bdi')).not.toBeNull();
    expect(q(container, 'track')[0]!.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(headers[1]!);
    expect(onGroupSelect).toHaveBeenCalledWith({ name: 'Mobile', index: 1 });
  });

  it('renders drop-offs, coverage and group names as text without a handler', () => {
    const { container } = render(<FunnelChart title="T" steps={steps} />);
    expect(container.querySelectorAll('button')).toHaveLength(0);
    expect(q(container, 'dropoff')).toHaveLength(3);
    expect(q(container, 'coverage')[0]!.tagName.toLowerCase()).toBe('span');
    const coverage = q(container, 'coverage')[0]!;
    expect(coverage.textContent).toContain(steps[1]!.coverageLabel);
    expect(coverage.getAttribute('title')).toBe(steps[1]!.coverageLabel);
    expect(coverage.querySelector('[aria-hidden="true"]')!.textContent).toBe('62%');
    expect(coverage.querySelector('.apui-sr-only')!.textContent).toBe(steps[1]!.coverageLabel);
    const { container: unlabeled } = render(
      <FunnelChart
        title="T"
        steps={steps.map((step) => ({ ...step, coverageLabel: undefined }))}
      />,
    );
    const bare = q(unlabeled, 'coverage')[0]!;
    expect(bare.textContent).toBe('62%');
    expect(bare.hasAttribute('title')).toBe(false);
    const { container: grouped } = render(<FunnelChart title="T" steps={steps} groups={groups} />);
    expect(grouped.querySelectorAll('button')).toHaveLength(0);
    expect(q(grouped, 'group').map((group) => group.textContent)).toEqual(['Desktop', 'Mobile']);
  });

  it('uses the stepName template in the bars captions', () => {
    const { container } = render(
      <FunnelChart
        layout="bars"
        title="T"
        steps={steps}
        strings={{ stepName: '{label} (stage {number})' }}
      />,
    );
    expect(q(container, 'step')[0]!.querySelector('[data-part="name"]')!.textContent).toBe(
      'Viewed pricing (stage 1)',
    );
  });

  it('prints strings.missing for a step without a time', () => {
    const { container } = render(
      <FunnelChart title="T" steps={steps} strings={{ missing: 'Not available' }} />,
    );
    const times = q(container, 'cell').filter(
      (cell) => cell.getAttribute('data-label') === 'Median to next',
    );
    expect(times.at(-1)!.textContent).toBe('Not available');
  });

  it('draws the Continued and Dropped off legend', () => {
    const { container } = render(<FunnelChart title="T" steps={steps} />);
    const legend = q(container, 'legend')[0]!;
    expect(legend.textContent).toBe('ContinuedDropped off');
    const swatches = q(container, 'swatch');
    expect(swatches.map((swatch) => swatch.hasAttribute('data-dropped'))).toEqual([false, true]);
    expect(swatches.every((swatch) => swatch.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('takes translated strings and per-part classes', () => {
    const { container } = render(
      <FunnelChart
        title="T"
        steps={steps}
        strings={{ value: 'Visitors', continued: 'Siguieron' }}
        classes={{ rows: 'r', track: 't' }}
      />,
    );
    expect(screen.getByRole('columnheader', { name: 'Visitors' })).toBeTruthy();
    expect(q(container, 'legend')[0]!.textContent).toContain('Siguieron');
    expect(q(container, 'rows')[0]!.className).toBe('r');
    expect(q(container, 'track')[0]!.className).toBe('t');
  });

  it('keeps the stacked labels and bdi values readable in RTL', () => {
    const { container } = render(
      <div dir="rtl">
        <FunnelChart title="T" steps={steps} prefix="-" />
      </div>,
    );
    const cell = q(container, 'cell')[0]!;
    expect(cell.getAttribute('data-label')).toBe('Count');
    expect(cell.querySelector('bdi')!.textContent).toBe('-4,820');
  });
});

describe('FunnelChart locale', () => {
  it('prints counts in the given locale', () => {
    const { container } = render(<FunnelChart title="T" steps={steps} locale="de" />);
    expect(q(container, 'cell')[0]!.querySelector('bdi')!.textContent).toBe('4.820');
  });
});
