import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Chart } from '../../components/data/Chart/Chart';

const quarters = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8'];
const sales = [600, 1800, 2600, 3200, 3600, 4400, 6100, 7400];

const q = (container: HTMLElement, part: string) => [
  ...container.querySelectorAll<HTMLElement>(`[data-scope="chart"][data-part="${part}"]`),
];

type Listener = {
  target: EventTarget;
  type: string;
  listener: EventListenerOrEventListenerObject;
  capture: boolean;
};

/**
 * Records every listener added from here on, so `replay` can call them in a
 * browser's order. Restore it with `stop()`.
 */
function recordListeners() {
  const listeners: Listener[] = [];
  const add = EventTarget.prototype.addEventListener;
  const remove = EventTarget.prototype.removeEventListener;
  const captureOf = (options?: boolean | AddEventListenerOptions | EventListenerOptions) =>
    typeof options === 'boolean' ? options : Boolean(options?.capture);
  const adding = vi.spyOn(EventTarget.prototype, 'addEventListener').mockImplementation(function (
    this: EventTarget,
    type,
    listener,
    options,
  ) {
    if (listener) listeners.push({ target: this, type, listener, capture: captureOf(options) });
    add.call(this, type, listener, options);
  });
  const removing = vi
    .spyOn(EventTarget.prototype, 'removeEventListener')
    .mockImplementation(function (this: EventTarget, type, listener, options) {
      const at = listeners.findIndex(
        (each) =>
          each.target === this &&
          each.type === type &&
          each.listener === listener &&
          each.capture === captureOf(options),
      );
      if (at >= 0) listeners.splice(at, 1);
      remove.call(this, type, listener, options);
    });
  return {
    listeners,
    stop: () => {
      adding.mockRestore();
      removing.mockRestore();
    },
  };
}

/**
 * Dispatches `event` at `target` the way a browser does for real input: it
 * calls the recorded listeners from `scope` down to the target and back up,
 * and runs a microtask checkpoint after each one. `fireEvent` runs no
 * microtasks between listeners, which hides bugs that depend on them.
 */
async function replay(listeners: Listener[], scope: Element, target: Element, event: Event) {
  Object.defineProperty(event, 'target', { value: target });
  const path: Element[] = [];
  for (let node: Element | null = target; node && scope.contains(node); node = node.parentElement) {
    path.push(node);
  }
  const ancestors = path.slice(1);
  const order: [Element, boolean][] = [
    ...[...ancestors].reverse().map((node): [Element, boolean] => [node, true]),
    [target, true],
    [target, false],
    ...ancestors.map((node): [Element, boolean] => [node, false]),
  ];
  for (const [node, capture] of order) {
    const due = listeners.filter(
      (each) => each.target === node && each.type === event.type && each.capture === capture,
    );
    for (const each of due) {
      Object.defineProperty(event, 'currentTarget', { value: node, configurable: true });
      if (typeof each.listener === 'function') each.listener.call(node, event);
      else each.listener.handleEvent(event);
      await Promise.resolve();
    }
  }
}

describe('Chart comparison (#164)', () => {
  const series = [
    { name: 'This period', data: [10, 20, 30, 40] },
    {
      name: 'Last period',
      data: [8, 25, 20, 35],
      comparison: true,
      labels: ['P1', 'P2', 'P3', 'P4'],
    },
  ];

  it('draws a dashed comparison line, hollow dots, a dashed key and tooltip rows', () => {
    const { container } = render(
      <Chart type="line" title="Visitors" labels={['A', 'B', 'C', 'D']} series={series} tabular />,
    );
    expect(q(container, 'comparison')).toHaveLength(1);
    expect(q(container, 'comparison')[0]!.tagName.toLowerCase()).toBe('path');
    const dots = q(container, 'point')[0]!.querySelectorAll('[data-part="dot"]');
    expect([...dots].some((dot) => dot.hasAttribute('data-comparison'))).toBe(true);
    const swatches = q(container, 'swatch');
    expect(swatches.some((swatch) => swatch.hasAttribute('data-comparison'))).toBe(true);
    const rows = JSON.parse(q(container, 'mark')[0]!.getAttribute('data-tooltip-rows')!);
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.some((row: { comparison?: boolean }) => row.comparison)).toBe(true);
    const headers = [...container.querySelectorAll('table thead th')].map((th) => th.textContent);
    expect(headers).toContain('Compared with');
    expect(headers).toContain('Change');
  });

  it('outlines comparison bars after the marks, and leaves a category with only a comparison empty', () => {
    const { container } = render(
      <Chart
        title="Orders"
        labels={['A', 'B']}
        series={[
          { name: 'Now', data: [5, null] },
          { name: 'Before', data: [3, 4], comparison: true },
        ]}
      />,
    );
    const bars = q(container, 'comparison');
    expect(bars.map((bar) => bar.tagName.toLowerCase())).toEqual(['rect', 'rect']);
    const marks = q(container, 'mark');
    const lastMark = marks[marks.length - 1]!;
    expect(
      lastMark.compareDocumentPosition(bars[0]!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(marks.filter((mark) => mark.hasAttribute('data-empty'))).toHaveLength(1);
  });

  it('wraps each table value in bdi, so signs read right in RTL', () => {
    const { container } = render(
      <Chart
        type="line"
        title="Visitors"
        labels={['A', 'B', 'C', 'D']}
        series={series}
        suffix="%"
        tabular
      />,
    );
    const cells = [...container.querySelectorAll('table tbody td')];
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.every((cell) => cell.firstElementChild?.tagName.toLowerCase() === 'bdi')).toBe(
      true,
    );
  });
});

describe('Chart annotations, gaps, processing and unusual days (#165)', () => {
  const props = {
    type: 'area' as const,
    title: 'Analytic',
    labels: quarters,
    series: [{ name: 'Sales', data: sales }],
    annotations: [
      { id: 'a', at: 1, end: 2, title: 'Campaign', kind: 'campaign' },
      { id: 'b', at: 5, title: 'Deploy', kind: 'deploy' },
    ],
    gaps: [{ start: 3 }],
    processing: 'Q8',
    anomalies: [{ id: 'spike', at: 6 }],
    expected: {
      low: [400, 1300, 2000, 2700, 3000, 3700, 4800, 5600],
      high: [900, 2000, 2900, 3600, 4000, 4900, 5900, 7000],
    },
  };

  it('draws each layer from the geometry', () => {
    const { container } = render(<Chart {...props} />);
    for (const part of [
      'range',
      'annotationLine',
      'annotation',
      'gap',
      'processing',
      'tail',
      'expected',
      'anomaly',
      'ring',
      'hatch',
    ]) {
      expect(q(container, part).length, part).toBeGreaterThan(0);
    }
    const hatch = q(container, 'hatch')[0]!;
    expect(hatch.tagName.toLowerCase()).toBe('pattern');
    expect(q(container, 'gap')[0]!.getAttribute('fill')).toBe(`url(#${hatch.id})`);
    expect(q(container, 'processing')[0]!.getAttribute('fill')).toBe(`url(#${hatch.id})`);
  });

  it('makes annotation and unusual-day markers named buttons with a hit circle first', () => {
    const { container } = render(<Chart {...props} />);
    const marker = q(container, 'annotation')[0]!;
    expect(marker.getAttribute('role')).toBe('button');
    expect(marker.getAttribute('tabindex')).toBe('0');
    expect(marker.getAttribute('aria-label')).toBeTruthy();
    expect(JSON.parse(marker.getAttribute('data-ids')!)).toEqual(['a']);
    expect(marker.getAttribute('data-kind')).toBe('campaign');
    expect(marker.firstElementChild!.getAttribute('data-part')).toBe('hit');
    expect(marker.firstElementChild!.getAttribute('r')).toBe('12');
    expect(marker.getAttribute('data-tooltip-title')).toBeTruthy();

    const anomaly = q(container, 'anomaly')[0]!;
    expect(anomaly.getAttribute('role')).toBe('button');
    expect(anomaly.getAttribute('data-id')).toBe('spike');
    expect(anomaly.getAttribute('data-index')).toBe('6');
    expect(anomaly.getAttribute('aria-label')).toMatch(/^Unusual: /);
    expect(anomaly.firstElementChild!.getAttribute('data-part')).toBe('hit');
  });

  it('calls onAnnotationSelect and onAnomalySelect on click, Enter and Space', () => {
    const onAnnotationSelect = vi.fn();
    const onAnomalySelect = vi.fn();
    const { container } = render(
      <Chart
        {...props}
        onAnnotationSelect={onAnnotationSelect}
        onAnomalySelect={onAnomalySelect}
      />,
    );
    const marker = q(container, 'annotation')[1]!;
    fireEvent.click(marker);
    fireEvent.keyDown(marker, { key: 'Enter' });
    expect(onAnnotationSelect).toHaveBeenCalledTimes(2);
    expect(onAnnotationSelect).toHaveBeenLastCalledWith({ ids: ['b'] });
    const anomaly = q(container, 'anomaly')[0]!;
    fireEvent.keyDown(anomaly, { key: ' ' });
    expect(onAnomalySelect).toHaveBeenCalledWith({ id: 'spike', ids: ['spike'], index: 6 });
  });

  it('uses the latest callback without reattaching', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { container, rerender } = render(<Chart {...props} onAnnotationSelect={first} />);
    rerender(<Chart {...props} onAnnotationSelect={second} />);
    fireEvent.click(q(container, 'annotation')[0]!);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith({ ids: ['a'] });
  });

  it('gives each chart its own hatch id', () => {
    const { container } = render(
      <>
        <Chart {...props} />
        <Chart {...props} />
      </>,
    );
    const ids = q(container, 'hatch').map((pattern) => pattern.id);
    expect(new Set(ids).size).toBe(2);
  });
});

describe('Chart horizontal bars (#166)', () => {
  const sources = ['google.com', 'Direct', 'newsletter', 'linkedin.com', 'github.com'];
  const visitors = [{ name: 'Visitors', data: [6912, 4105, 2388, 1640, 1204] }];

  it('renders ranked rows in HTML with an Other row past the limit', () => {
    const { container } = render(
      <Chart
        title="Top sources"
        orientation="horizontal"
        labels={sources}
        series={visitors}
        limit={3}
      />,
    );
    const root = container.firstElementChild!;
    expect(root.getAttribute('data-orientation')).toBe('horizontal');
    expect(q(container, 'plot')).toHaveLength(0);
    const rows = q(container, 'row');
    expect(rows).toHaveLength(4);
    expect(rows[3]!.hasAttribute('data-other')).toBe(true);
    expect(rows[3]!.querySelector('[data-part="rowLabel"]')!.textContent).toBe('Other (2)');
    const label = rows[0]!.querySelector('[data-part="rowLabel"]')!;
    expect(label.getAttribute('dir')).toBe('auto');
    expect(label.textContent).toBe('google.com');
    const mark = rows[0]!.querySelector('[data-part="track"] > [data-part="mark"]')!;
    expect(mark.getAttribute('role')).toBe('img');
    expect(mark.getAttribute('tabindex')).toBe('0');
    expect(mark.getAttribute('aria-label')).toBeTruthy();
    const bar = mark.querySelector<HTMLElement>('[data-part="bar"]')!;
    expect(bar.style.getPropertyValue('--apui-_size')).toBe('100.0%');
    expect(rows[0]!.querySelector('[data-part="value"]')!.textContent).toBe('6,912');
  });

  it('marks a grouped Other bucket and takes translated strings', () => {
    const { container } = render(
      <Chart
        title="Top sources"
        orientation="horizontal"
        labels={sources}
        series={visitors}
        limit={2}
        strings={{ other: 'Otros ({count})' }}
      />,
    );
    const rows = q(container, 'row');
    expect(rows.at(-1)!.querySelector('[data-part="rowLabel"]')!.textContent).toBe('Otros (3)');
    const { container: grouped } = render(
      <Chart title="T" orientation="horizontal" labels={sources} series={visitors} other />,
    );
    expect(q(grouped, 'row').at(-1)!.hasAttribute('data-other')).toBe(true);
  });

  it('keeps the rows readable in RTL: labels pick their own direction', () => {
    const { container } = render(
      <div dir="rtl">
        <Chart title="T" orientation="horizontal" labels={['גוגל', 'Direct']} series={[5, 3]} />
      </div>,
    );
    const labels = q(container, 'rowLabel');
    expect(labels.map((label) => label.getAttribute('dir'))).toEqual(['auto', 'auto']);
    expect(labels[0]!.textContent).toBe('גוגל');
  });

  it('closes an open tooltip when the data behind it changes', () => {
    const props = { title: 'T', orientation: 'horizontal' as const, labels: ['A', 'B'] };
    const { container, rerender } = render(<Chart {...props} series={[5, 3]} />);
    const tooltip = q(container, 'tooltip')[0]!;
    fireEvent.mouseOver(q(container, 'mark')[0]!);
    expect(tooltip.hidden).toBe(false);
    expect(tooltip.textContent).toContain('5');
    rerender(<Chart {...props} series={[5, 3]} description="Same data" />);
    expect(tooltip.hidden).toBe(false);
    rerender(<Chart {...props} series={[9, 3]} />);
    expect(tooltip.hidden).toBe(true);
    fireEvent.mouseOver(q(container, 'mark')[0]!);
    expect(tooltip.textContent).toContain('9');
  });

  it('defaults to vertical bars', () => {
    const { container } = render(<Chart title="T" labels={['A']} series={[1]} />);
    expect(container.firstElementChild!.getAttribute('data-orientation')).toBe('vertical');
  });
});

describe('Chart heatmap (#168)', () => {
  const series = [
    { name: 'Mon', data: [1, 5, 9] },
    { name: 'Tue', data: [2, 6, 3] },
  ];

  it('draws cells with one tab stop, row labels and the scale', () => {
    const { container } = render(
      <Chart
        type="heatmap"
        title="When visitors arrive"
        labels={['0h', '1h', '2h']}
        series={series}
      />,
    );
    const cells = q(container, 'mark');
    expect(cells).toHaveLength(6);
    expect(cells.map((cell) => cell.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
      '-1',
      '-1',
      '-1',
    ]);
    expect(
      cells.every((cell) => cell.hasAttribute('data-row') && cell.hasAttribute('data-step')),
    ).toBe(true);
    const axis = q(container, 'axis').map((text) => text.textContent);
    expect(axis).toEqual(expect.arrayContaining(['Mon', 'Tue', '0h', '1h', '2h']));
    expect(q(container, 'scale')).toHaveLength(1);
    expect(q(container, 'scaleStep').length).toBeGreaterThan(0);
    expect(q(container, 'scaleStep')[0]!.hasAttribute('data-step')).toBe(true);
    expect(q(container, 'scale')[0]!.textContent).toMatch(/^Fewer.*More$/);
  });

  it('moves the tab stop with the arrow keys through the controller', () => {
    const { container } = render(
      <Chart type="heatmap" title="T" labels={['0h', '1h', '2h']} series={series} />,
    );
    const cells = q(container, 'mark');
    cells[0]!.focus();
    fireEvent.keyDown(cells[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(cells[1]);
    expect(cells[1]!.getAttribute('tabindex')).toBe('0');
    expect(cells[0]!.getAttribute('tabindex')).toBe('-1');
    fireEvent.keyDown(cells[1]!, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cells[4]);
  });
});

describe('Chart threshold and band (#169)', () => {
  const histogram = {
    title: 'Engagement time',
    labels: [
      '0–9',
      '10–19',
      '20–29',
      '30–39',
      '40–49',
      '50–59',
      '60–69',
      '70–79',
      '80–89',
      '90–99',
    ],
    series: [
      { name: 'Sessions', data: [14200, 4100, 2300, 1500, 1100, 900, 412, 1310, 2900, 5660] },
    ],
    threshold: {
      at: '70–79',
      label: 'Threshold 70',
      below: 'Counted as human',
      above: 'Counted as bot',
    },
    band: { start: '60–69', label: 'Borderline 60–69' },
  };

  it('draws the threshold line and label, the band and their legend keys', () => {
    const { container } = render(<Chart {...histogram} />);
    expect(q(container, 'threshold')).toHaveLength(1);
    const label = q(container, 'thresholdLabel')[0]!;
    expect(label.textContent).toBe('Threshold 70');
    expect(q(container, 'band')).toHaveLength(1);
    const legend = q(container, 'legend')[0]!.textContent;
    expect(legend).toContain('Counted as human');
    expect(legend).toContain('Counted as bot');
    expect(legend).toContain('Borderline 60–69');
    expect(q(container, 'swatch').some((swatch) => swatch.hasAttribute('data-band'))).toBe(true);
    const series = new Set(q(container, 'mark').map((mark) => mark.getAttribute('data-series')));
    expect(series).toEqual(new Set(['1', '2']));
  });

  it("leaves the label unanchored, so the stylesheet moves it to the line's other side in RTL", () => {
    const { container } = render(
      <div dir="rtl">
        <Chart {...histogram} />
      </div>,
    );
    const label = q(container, 'thresholdLabel')[0]!;
    expect(label.hasAttribute('text-anchor')).toBe(false);
    expect(label.hasAttribute('transform')).toBe(false);
    expect(label.getAttribute('x')).toBe(q(container, 'threshold')[0]!.getAttribute('x1'));
  });

  it('ignores the threshold on lines', () => {
    const { container } = render(<Chart {...histogram} type="line" />);
    expect(q(container, 'threshold')).toHaveLength(0);
  });
});

describe('Chart patterns and direct labels (#170)', () => {
  const devices = { labels: ['Desktop', 'Mobile', 'Tablet'], series: [13257, 10006, 1352] };

  it('fills series 2 on with a pattern overlay that has its own id per chart', () => {
    const { container } = render(
      <>
        <Chart type="donut" title="Devices" patterns {...devices} />
        <Chart type="donut" title="Devices" patterns {...devices} />
      </>,
    );
    const [first, second] = [...container.querySelectorAll<HTMLElement>('.apui-chart')];
    const patterns = q(first!, 'pattern');
    expect(patterns.map((pattern) => pattern.getAttribute('data-pattern'))).toEqual(['2', '3']);
    const fills = q(first!, 'patternFill');
    expect(fills).toHaveLength(2);
    expect(fills[0]!.getAttribute('fill')).toBe(`url(#${patterns[0]!.id})`);
    expect(fills[0]!.getAttribute('aria-hidden')).toBe('true');
    expect(q(first!, 'swatch').map((swatch) => swatch.getAttribute('data-pattern'))).toEqual([
      null,
      '2',
      '3',
    ]);
    const otherIds = q(second!, 'pattern').map((pattern) => pattern.id);
    expect(otherIds).not.toContain(patterns[0]!.id);
  });

  it('labels each line at its end in place of the value label', () => {
    const { container } = render(
      <Chart
        type="line"
        title="Visitors"
        labels={['A', 'B', 'C']}
        series={[
          { name: 'Web', data: [1, 2, 3] },
          { name: 'App', data: [3, 2, 1] },
        ]}
        directLabels
      />,
    );
    const labels = q(container, 'directLabel');
    expect(labels).toHaveLength(2);
    expect(labels[0]!.getAttribute('data-series')).toBe('1');
    expect(labels[0]!.getAttribute('text-anchor')).toBeTruthy();
    expect(container.querySelector('text[data-part="value"]')).toBeNull();
  });
});

describe('Chart click to filter (#170)', () => {
  const browsers = {
    title: 'Browsers',
    labels: ['Chrome', 'Safari', 'Firefox'],
    series: [{ name: 'Visitors', data: [500, 300, 100] }],
    dimension: 'Browser',
  };

  it('makes bars pressable buttons with one tab stop on the selected one', () => {
    const { container } = render(<Chart {...browsers} selected={['Safari']} />);
    expect(container.firstElementChild!.getAttribute('data-dimension')).toBe('Browser');
    const marks = q(container, 'mark');
    expect(marks.map((mark) => mark.getAttribute('role'))).toEqual(['button', 'button', 'button']);
    expect(marks.map((mark) => mark.getAttribute('data-category'))).toEqual([
      'Chrome',
      'Safari',
      'Firefox',
    ]);
    expect(marks.map((mark) => mark.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(marks.map((mark) => mark.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    expect(marks[0]!.getAttribute('aria-label')).toMatch(/Press Enter to filter by Browser\.$/);
  });

  it('selects by index too', () => {
    const { container } = render(<Chart {...browsers} selected={[2]} />);
    expect(q(container, 'mark')[2]!.getAttribute('aria-pressed')).toBe('true');
  });

  it('calls onMarkSelect on click, Enter and Space, but not with modifiers or held keys', () => {
    const onMarkSelect = vi.fn();
    const { container } = render(<Chart {...browsers} onMarkSelect={onMarkSelect} />);
    const marks = q(container, 'mark');
    fireEvent.click(marks[1]!);
    expect(onMarkSelect).toHaveBeenLastCalledWith({
      dimension: 'Browser',
      value: 'Safari',
      index: 1,
      series: 1,
    });
    fireEvent.keyDown(marks[0]!, { key: 'Enter' });
    fireEvent.keyDown(marks[2]!, { key: ' ' });
    expect(onMarkSelect).toHaveBeenCalledTimes(3);
    fireEvent.keyDown(marks[0]!, { key: 'Enter', ctrlKey: true });
    fireEvent.keyDown(marks[0]!, { key: 'Enter', repeat: true });
    expect(onMarkSelect).toHaveBeenCalledTimes(3);
  });

  it('moves the roving tab stop with the arrows, Home and End', () => {
    const { container } = render(<Chart {...browsers} />);
    const marks = q(container, 'mark');
    marks[0]!.focus();
    fireEvent.keyDown(marks[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(marks[1]);
    expect(marks.map((mark) => mark.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    fireEvent.keyDown(marks[1]!, { key: 'End' });
    expect(document.activeElement).toBe(marks[2]);
    fireEvent.keyDown(marks[2]!, { key: 'Home' });
    expect(document.activeElement).toBe(marks[0]);
  });

  it('makes horizontal rows buttons, except the Other row', () => {
    const onMarkSelect = vi.fn();
    const { container } = render(
      <Chart {...browsers} orientation="horizontal" limit={2} onMarkSelect={onMarkSelect} />,
    );
    const marks = q(container, 'mark');
    expect(marks.map((mark) => mark.getAttribute('role'))).toEqual(['button', 'button', 'img']);
    fireEvent.click(marks[2]!);
    expect(onMarkSelect).not.toHaveBeenCalled();
    fireEvent.click(marks[0]!);
    expect(onMarkSelect).toHaveBeenCalledWith(expect.objectContaining({ value: 'Chrome' }));
  });

  it('keeps one tab stop when the parent changes selected after the stop moved', () => {
    const { container, rerender } = render(<Chart {...browsers} selected={['Chrome']} />);
    const marks = q(container, 'mark');
    marks[0]!.focus();
    fireEvent.keyDown(marks[0]!, { key: 'ArrowRight' });
    expect(marks.map((mark) => mark.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    rerender(<Chart {...browsers} selected={['Firefox']} />);
    expect(q(container, 'mark').map((mark) => mark.getAttribute('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
    ]);
  });

  it('keeps the moved tab stop when a re-render leaves selected alone', () => {
    const { container, rerender } = render(<Chart {...browsers} selected={['Chrome']} />);
    const marks = q(container, 'mark');
    marks[0]!.focus();
    fireEvent.keyDown(marks[0]!, { key: 'ArrowRight' });
    rerender(<Chart {...browsers} selected={['Chrome']} description="Updated" />);
    expect(q(container, 'mark').map((mark) => mark.getAttribute('tabindex'))).toEqual([
      '-1',
      '0',
      '-1',
    ]);
  });

  it("fires only the inner chart's callback for a chart nested in another's actions", () => {
    const outer = vi.fn();
    const inner = vi.fn();
    const { container } = render(
      <Chart
        {...browsers}
        onMarkSelect={outer}
        actions={<Chart {...browsers} title="Inner" onMarkSelect={inner} />}
      />,
    );
    const innerRoot = container.querySelectorAll('.apui-chart')[1] as HTMLElement;
    fireEvent.click(q(innerRoot, 'mark')[1]!);
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    const outerMark = [...q(container, 'mark')].find(
      (mark) => mark.closest('.apui-chart') !== innerRoot,
    )!;
    fireEvent.click(outerMark);
    expect(outer).toHaveBeenCalledTimes(1);
  });

  it('ignores an inner click or key in the outer chart even when microtasks run between listeners', async () => {
    const recording = recordListeners();
    const outer = vi.fn();
    const inner = vi.fn();
    const outerAnnotation = vi.fn();
    const innerAnnotation = vi.fn();
    const annotations = [{ id: 'x', at: 1, title: 'Deploy' }];
    let container: HTMLElement;
    try {
      ({ container } = render(
        <Chart
          {...browsers}
          annotations={annotations}
          onMarkSelect={outer}
          onAnnotationSelect={outerAnnotation}
          actions={
            <Chart
              {...browsers}
              title="Inner"
              annotations={annotations}
              onMarkSelect={inner}
              onAnnotationSelect={innerAnnotation}
            />
          }
        />,
      ));
    } finally {
      recording.stop();
    }
    const [outerRoot, innerRoot] = [...container.querySelectorAll<HTMLElement>('.apui-chart')];
    const own = (root: HTMLElement, part: string) =>
      q(root, part).filter((each) => each.closest('.apui-chart') === root);

    await replay(
      recording.listeners,
      outerRoot!,
      own(innerRoot!, 'mark')[1]!,
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();

    await replay(
      recording.listeners,
      outerRoot!,
      own(innerRoot!, 'annotation')[0]!,
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    expect(innerAnnotation).toHaveBeenCalledWith({ ids: ['x'] });
    expect(outerAnnotation).not.toHaveBeenCalled();

    // The mark ends with the event, so the outer chart's own input in the
    // same task still counts.
    fireEvent.click(own(outerRoot!, 'mark')[0]!);
    expect(outer).toHaveBeenCalledTimes(1);
    expect(outer).toHaveBeenCalledWith(expect.objectContaining({ value: 'Chrome' }));
  });

  it('clears the foreign mark by the next task when the inner event never reaches the outer root', async () => {
    const outer = vi.fn();
    const { container } = render(
      <Chart {...browsers} onMarkSelect={outer} actions={<Chart {...browsers} title="Inner" />} />,
    );
    const [outerRoot, innerRoot] = [...container.querySelectorAll<HTMLElement>('.apui-chart')];
    innerRoot!.addEventListener('click', (event) => event.stopPropagation());
    fireEvent.click(q(innerRoot!, 'mark')[0]!);
    const select = () =>
      outerRoot!.dispatchEvent(
        new CustomEvent('mark-select', {
          detail: { dimension: 'Browser', value: 'Chrome', index: 0, series: 0 },
        }),
      );
    select();
    expect(outer).not.toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 0));
    select();
    expect(outer).toHaveBeenCalledTimes(1);
  });

  it("resets only the outer chart's own tab stops when a nested chart comes first", () => {
    const inner = <Chart {...browsers} title="Inner" />;
    const { container, rerender } = render(
      <Chart {...browsers} selected={['Chrome']} actions={inner} />,
    );
    const outerRoot = container.firstElementChild as HTMLElement;
    const own = () =>
      q(outerRoot, 'mark').filter((mark) => mark.closest('.apui-chart') === outerRoot);
    own()[0]!.focus();
    fireEvent.keyDown(own()[0]!, { key: 'ArrowRight' });
    expect(own().map((mark) => mark.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    rerender(<Chart {...browsers} selected={['Firefox']} actions={inner} />);
    expect(own().map((mark) => mark.getAttribute('tabindex'))).toEqual(['-1', '-1', '0']);
  });

  it("doesn't close tooltips when only a nested chart's tooltip is open", () => {
    const inner = <Chart {...browsers} title="Inner" />;
    const { container, rerender } = render(<Chart {...browsers} actions={inner} />);
    const [outerRoot, innerRoot] = [...container.querySelectorAll<HTMLElement>('.apui-chart')];
    const escapes = vi.fn();
    outerRoot!.addEventListener('keydown', (event) => {
      if (event.target === outerRoot && event.key === 'Escape') escapes();
    });
    q(innerRoot!, 'mark')[0]!.setAttribute('data-state', 'active');
    rerender(
      <Chart {...browsers} series={[{ name: 'Visitors', data: [9, 8, 7] }]} actions={inner} />,
    );
    expect(escapes).not.toHaveBeenCalled();
  });

  it('ignores the dimension on line charts', () => {
    const { container } = render(<Chart {...browsers} type="line" />);
    expect(q(container, 'mark').every((mark) => mark.getAttribute('role') === 'img')).toBe(true);
  });

  it('makes donut slices buttons', () => {
    render(<Chart {...browsers} type="donut" />);
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });
});

describe('Chart plot sizing and clustered unusual days', () => {
  it('sets the plot width for the stylesheet', () => {
    const { container } = render(<Chart title="T" labels={['A']} series={[1]} width={640} />);
    const plot = q(container, 'plot')[0]!;
    expect(plot.style.getPropertyValue('--apui-_plot-width')).toBe('640');
  });

  it('lists every id of a real cluster of unusual days, and none for a single day', () => {
    // Crowded markers that would overflow the plot's edge are clustered by
    // the geometry; the far one stays single.
    const days = Array.from({ length: 60 }, (_, index) => `d${index}`);
    const onAnomalySelect = vi.fn();
    const { container } = render(
      <Chart
        type="line"
        title="T"
        labels={days}
        series={[{ name: 'S', data: days.map((_, index) => index) }]}
        anomalies={[
          ...Array.from({ length: 20 }, (_, index) => ({ id: `a${index}`, at: index })),
          { id: 'far', at: 55 },
        ]}
        onAnomalySelect={onAnomalySelect}
      />,
    );
    const markers = q(container, 'anomaly');
    const cluster = markers.find((marker) => marker.hasAttribute('data-cluster'))!;
    const ids = JSON.parse(cluster.getAttribute('data-ids')!) as string[];
    expect(ids.length).toBeGreaterThan(1);
    fireEvent.click(cluster);
    expect(onAnomalySelect).toHaveBeenCalledWith(expect.objectContaining({ ids }));
    const single = markers.find((marker) => marker.getAttribute('data-id') === 'far')!;
    expect(single.hasAttribute('data-cluster')).toBe(false);
    expect(single.hasAttribute('data-ids')).toBe(false);
  });
});
