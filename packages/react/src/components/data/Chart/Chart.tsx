/**
 * @module Chart
 *
 * The design-system Chart (#63): a bar, line, area, donut or heatmap chart in
 * a Card, rendering the `.apui-card.apui-chart` markup contract styled by
 * `@artisanpack-ui/css`. The geometry comes from the behavior package's
 * `chartGeometry`, the same one Blade and Vue draw: no chart library. The
 * behavior package's `attachChartTooltip` opens the tooltip on hover and
 * keyboard focus of each mark, and dispatches the select events. The plot
 * stays LTR (D-004).
 *
 * The 1.1 additions draw from the same geometry: a comparison series,
 * annotations, gaps, a still-processing tail, unusual days and their usual
 * range, ranked horizontal bars with an Other row, the heatmap (#164 to
 * #168), and a histogram's threshold and band, pattern fills, direct labels
 * and click to filter (#169, #170).
 *
 * @packageDocumentation
 */

import {
  attachChartTooltip,
  CHART_HEIGHT,
  CHART_TYPES,
  CHART_WIDTH,
  chartGeometry,
  type ChartAnnotationInput,
  type ChartAnomalyInput,
  type ChartAt,
  type ChartBandInput,
  type ChartGeometry,
  type ChartNotation,
  type ChartOrientation,
  type ChartRangeInput,
  type ChartSeriesInput,
  type ChartStrings,
  type ChartThresholdInput,
  type ChartTooltipRow,
  type ChartType,
} from '@artisanpack-ui/behavior';
import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';

import { type TranslateFunction, useTranslator } from '../../../i18n/translator';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

export type {
  ChartAnnotationInput,
  ChartAnomalyInput,
  ChartAt,
  ChartBandInput,
  ChartNotation,
  ChartOrientation,
  ChartRangeInput,
  ChartStrings,
  ChartThresholdInput,
  ChartType,
};

/** One named series; `data` lines up with `labels`. `comparison: true` draws it dashed, as the previous period. */
export type ChartSeries = ChartSeriesInput;

/** The parts a {@link Chart} accepts extra classes for. */
export type ChartPart =
  | 'root'
  | 'header'
  | 'title'
  | 'description'
  | 'actions'
  | 'legend'
  | 'swatch'
  | 'body'
  | 'plot'
  | 'grid'
  | 'axis'
  | 'mark'
  | 'line'
  | 'area'
  | 'point'
  | 'crosshair'
  | 'dot'
  | 'value'
  | 'comparison'
  | 'tail'
  | 'hatch'
  | 'gap'
  | 'processing'
  | 'range'
  | 'annotationLine'
  | 'annotation'
  | 'expected'
  | 'anomaly'
  | 'hit'
  | 'ring'
  | 'rows'
  | 'row'
  | 'rowLabel'
  | 'track'
  | 'bar'
  | 'scale'
  | 'scaleStep'
  | 'pattern'
  | 'patternFill'
  | 'directLabel'
  | 'threshold'
  | 'thresholdLabel'
  | 'band'
  | 'tooltip'
  | 'table';

/** The usual range per category, shaded behind the series. */
export interface ChartExpected {
  low?: readonly (number | null)[];
  high?: readonly (number | null)[];
}

/** `onAnnotationSelect`'s payload: the chosen marker's ids (a cluster's, in date order). */
export interface ChartAnnotationSelect {
  ids: string[];
}

/** `onAnomalySelect`'s payload: the chosen unusual day, and every id a cluster of them holds. */
export interface ChartAnomalySelect {
  id: string;
  ids: string[];
  index: number;
}

/** `onMarkSelect`'s payload: the category to filter by. */
export interface ChartMarkSelect {
  dimension: string;
  value: string;
  index: number;
  series: number;
}

/** Props for the {@link Chart} component. Native `<div>` attributes go to the root. */
export interface ChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Bars (the first series), lines, lines with a fill, a donut, or a heatmap. @defaultValue `'bar'` */
  type?: ChartType;
  /**
   * `[{ name, data }]`, or a plain array of values for one series named by
   * `title`. A series with `comparison: true` (and its own `labels`) draws
   * dashed, as the period it's compared with.
   */
  series: readonly ChartSeries[] | readonly (number | null)[];
  /** The categories: x-axis labels, or the donut's slices. */
  labels?: readonly string[];
  /** The heading; it names the plot and the table. */
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Controls at the end of the header, such as Tabs. */
  actions?: ReactNode;
  /** Shows the data table under the plot (the spec's `showTable`). @defaultValue `false` */
  tabular?: boolean;
  /** Printed before every value, such as `$`. */
  prefix?: string;
  /** Printed after every value, such as `%`. */
  suffix?: string;
  /** `standard` (12,500) or `compact` ($12.5k). @defaultValue `'standard'` */
  notation?: ChartNotation;
  /** BCP 47 locale for numbers and dates. */
  locale?: string;
  /**
   * Line, area and vertical bars: label every nth category on the x axis,
   * such as 7 for weekly labels on a daily axis. The first and last are
   * always labeled. Unset, the axis keeps every label that fits its width
   * (D-087). Tooltips and the table keep every category either way.
   */
  labelEvery?: number;
  /** The plot's viewBox width. @defaultValue `520` */
  width?: number;
  /** The plot's viewBox height. @defaultValue `220` */
  height?: number;
  /** Bars only: `horizontal` draws ranked rows. Emitted as `data-orientation`. @defaultValue `'vertical'` */
  orientation?: ChartOrientation;
  /** Horizontal bars: the most rows shown; the rest are summed into an Other row. */
  limit?: number;
  /** Horizontal bars: the last category is an Other bucket you grouped yourself. @defaultValue `false` */
  other?: boolean;
  /** Markers on the category axis: `[{ id, at, end, title, kind }]`, a range when `end` is set. */
  annotations?: readonly ChartAnnotationInput[];
  /** Runs of missing data: `[{ start, end }]`, hatched, with the line broken across them. */
  gaps?: readonly ChartRangeInput[];
  /** Where still-processing data starts: an index or a category label. */
  processing?: ChartAt;
  /** Unusual days: `[{ id, at, end, label }]`, a diamond above the day with a ring on each point. */
  anomalies?: readonly ChartAnomalyInput[];
  /** The usual range per category, `{ low, high }`. */
  expected?: ChartExpected;
  /** Fills series 2 to 6 of bars, areas and donut slices with a pattern. @defaultValue `false` */
  patterns?: boolean;
  /** Labels each series in place of the legend. @defaultValue `false` */
  directLabels?: boolean;
  /** What the categories are, such as `Browser`: bars, slices and rows become filter buttons. */
  dimension?: string;
  /** The categories already filtered on: a label, or an index. */
  selected?: readonly ChartAt[];
  /** Vertical bars: `{ at, label, below, above }`, a line at the start of category `at`. */
  threshold?: ChartThresholdInput;
  /** Vertical bars: `{ start, end, label }`, an outline over those categories. */
  band?: ChartBandInput;
  /** Replacement strings, by name; translated defaults otherwise. */
  strings?: ChartStrings;
  /** An annotation marker was clicked or chosen with Enter or Space. */
  onAnnotationSelect?: (detail: ChartAnnotationSelect) => void;
  /** An unusual-day marker was clicked or chosen with Enter or Space. */
  onAnomalySelect?: (detail: ChartAnomalySelect) => void;
  /** A mark of a chart with a `dimension` was clicked or chosen with Enter or Space. */
  onMarkSelect?: (detail: ChartMarkSelect) => void;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<ChartPart>;
}

/** Chart's built-in strings, translated. The missing-value dash isn't text. */
export function chartStrings(t: TranslateFunction): ChartStrings {
  return {
    change: t('Change'),
    comparisonDate: t('Compared with'),
    new: t('New'),
    other: t('Other ({count})'),
    position: t('{position} of {count}'),
    annotation: t('Annotation {number}, {date}: {title}'),
    annotations: t('{count} annotations, {date}: {title}'),
    annotationsColumn: t('Annotations'),
    anomaly: t('Unusual: {value} on {date}.'),
    anomalyRange: t('Unusual: {value} on {date}. The usual range is {low} to {high}.'),
    unusual: t('Unusual'),
    fewer: t('Fewer'),
    more: t('More'),
    selectHint: t('Press Enter to filter by {dimension}.'),
  };
}

/** A series pattern's tile (#170): what fills its 6×6 cell, in the pattern ink. */
function patternTile(pattern: number): ReactNode {
  if (pattern === 3) return <circle cx="3" cy="3" r="1.2" />;
  if (pattern === 4) return <line x1="0" y1="0" x2="6" y2="0" />;
  return <line x1="0" y1="0" x2="0" y2="6" />;
}

const PATTERN_TURN: Readonly<Record<number, string>> = { 2: 'rotate(45)', 5: 'rotate(-45)' };

/** The attributes the chart controller reads to fill and place the tooltip. */
function tooltipAttributes(source: {
  title: string;
  body: string;
  rows?: ChartTooltipRow[];
  anchorX?: string;
  anchorY?: string;
}): Record<string, string | undefined> {
  return {
    'data-tooltip-title': source.title,
    'data-tooltip-body': source.body,
    'data-tooltip-rows': source.rows ? JSON.stringify(source.rows) : undefined,
    'data-anchor-x': source.anchorX,
    'data-anchor-y': source.anchorY,
  };
}

/** An interactive mark's or row's attributes: a button with its category, or an image. */
function markRole(
  item: { category?: string; pressed?: boolean; tabIndex?: 0 | -1 },
  fallback: 0 | -1,
): Record<string, unknown> {
  if (item.category === undefined) return { role: 'img', tabIndex: item.tabIndex ?? fallback };
  return {
    role: 'button',
    'data-category': item.category,
    'aria-pressed': item.pressed ? 'true' : 'false',
    tabIndex: item.tabIndex ?? 0,
  };
}

/** The id an SVG `url(#…)` can name: `useId`'s output without its punctuation. */
function svgId(id: string): string {
  return `apui-chart-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

type Geometry = ChartGeometry;

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

/** The elements under `root` that match `selector` and belong to this chart, not a nested one. */
function ownParts(root: HTMLElement, selector: string): Element[] {
  return Array.from(root.querySelectorAll(selector)).filter(
    (each) => each.closest('.apui-chart') === root,
  );
}

/**
 * A bar, line, area, donut or heatmap chart. The ref points at the root `<div>`.
 *
 * @example
 * ```tsx
 * <Chart
 *   type="bar"
 *   title="Weekly revenue"
 *   labels={['W1', 'W2', 'W3']}
 *   series={[{ name: 'Revenue', data: [4100, 6000, 8200] }]}
 *   prefix="$"
 *   notation="compact"
 * />
 * ```
 */
export const Chart = forwardRef<HTMLDivElement, ChartProps>(
  (
    {
      type = 'bar',
      series,
      labels,
      title,
      description,
      actions,
      tabular = false,
      prefix,
      suffix,
      notation = 'standard',
      locale,
      labelEvery,
      width = CHART_WIDTH,
      height = CHART_HEIGHT,
      orientation = 'vertical',
      limit,
      other = false,
      annotations,
      gaps,
      processing,
      anomalies,
      expected,
      patterns = false,
      directLabels = false,
      dimension,
      selected,
      threshold,
      band,
      strings,
      onAnnotationSelect,
      onAnomalySelect,
      onMarkSelect,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: providerLocale } = useTranslator();
    const shown: ChartType = CHART_TYPES.includes(type) ? type : 'bar';
    const translated = useMemo(() => ({ ...chartStrings(t), ...strings }), [t, strings]);
    const geometry = useMemo(
      () =>
        chartGeometry(series, {
          type: shown,
          labels,
          width,
          height,
          title,
          prefix,
          suffix,
          notation: notation === 'compact' ? 'compact' : 'standard',
          locale: locale ?? providerLocale,
          labelEvery,
          orientation,
          limit,
          other,
          annotations,
          gaps,
          processing,
          anomalies,
          expected,
          patterns,
          directLabels,
          dimension,
          selected,
          threshold,
          band,
          strings: translated,
        }),
      [
        series,
        shown,
        labels,
        width,
        height,
        title,
        prefix,
        suffix,
        notation,
        locale,
        providerLocale,
        labelEvery,
        orientation,
        limit,
        other,
        annotations,
        gaps,
        processing,
        anomalies,
        expected,
        patterns,
        directLabels,
        dimension,
        selected,
        threshold,
        band,
        translated,
      ],
    );

    const id = svgId(useId());
    const root = useRef<HTMLDivElement | null>(null);
    const setRoot = useCallback(
      (element: HTMLDivElement | null) => {
        root.current = element;
        assignRef(ref, element);
      },
      [ref],
    );
    useEffect(() => (root.current ? attachChartTooltip(root.current) : undefined), []);

    // The controller dispatches the select events from the root; the latest
    // callbacks are read through a ref, so the listeners attach once.
    const handlers = useRef({ onAnnotationSelect, onAnomalySelect, onMarkSelect });
    useEffect(() => {
      handlers.current = { onAnnotationSelect, onAnomalySelect, onMarkSelect };
    });
    // A Chart inside another (in its actions, say) must not fire the outer
    // chart's callbacks. Its own events come from its own root, and the outer
    // controller's events for a click or key inside the inner chart are
    // ignored: the capture listener sees the input first and marks it foreign,
    // and a bubble listener added after the controller's clears the mark once
    // the controller has handled that same event. Tying the mark to the event
    // (not to a microtask, which a browser runs between listeners) keeps it
    // through the controller's listener. If something stops the event before
    // it bubbles back to the root, a timer clears the mark by the next task.
    const foreign = useRef(false);
    useEffect(() => {
      const element = root.current;
      if (!element) return undefined;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const release = () => {
        clearTimeout(timer);
        timer = undefined;
        foreign.current = false;
      };
      const capture = (event: Event) => {
        const owner = event.target instanceof Element ? event.target.closest('.apui-chart') : null;
        release();
        foreign.current = owner !== null && owner !== element;
        if (foreign.current) timer = setTimeout(release, 0);
      };
      const own = (event: Event) => event.target === element && !foreign.current;
      const detailOf = <T,>(event: Event) => (event as CustomEvent<T>).detail;
      const annotation = (event: Event) => {
        if (own(event))
          handlers.current.onAnnotationSelect?.(detailOf<ChartAnnotationSelect>(event));
      };
      const anomaly = (event: Event) => {
        if (own(event)) handlers.current.onAnomalySelect?.(detailOf<ChartAnomalySelect>(event));
      };
      const mark = (event: Event) => {
        if (own(event)) handlers.current.onMarkSelect?.(detailOf<ChartMarkSelect>(event));
      };
      element.addEventListener('click', capture, true);
      element.addEventListener('keydown', capture, true);
      element.addEventListener('annotation-select', annotation);
      element.addEventListener('anomaly-select', anomaly);
      element.addEventListener('mark-select', mark);
      element.addEventListener('click', release);
      element.addEventListener('keydown', release);
      return () => {
        release();
        element.removeEventListener('click', capture, true);
        element.removeEventListener('keydown', capture, true);
        element.removeEventListener('click', release);
        element.removeEventListener('keydown', release);
        element.removeEventListener('annotation-select', annotation);
        element.removeEventListener('anomaly-select', anomaly);
        element.removeEventListener('mark-select', mark);
      };
    }, []);

    // The controller moves the tab stop in the DOM, which React doesn't see.
    // When the stops the geometry asks for change (a new `selected`), set them
    // on every mark at once so only one is tabbable; otherwise leave the
    // controller's roving stop alone.
    const heatmap = shown === 'heatmap';
    const stops = (
      geometry.orientation === 'horizontal'
        ? (geometry.rows ?? []).map((row) => row.tabIndex ?? 0)
        : geometry.marks.map(
            (item, position) => item.tabIndex ?? (heatmap && position > 0 ? -1 : 0),
          )
    ).join(',');
    const appliedStops = useRef(stops);
    useEffect(() => {
      const element = root.current;
      if (!element || appliedStops.current === stops) return;
      appliedStops.current = stops;
      const values = stops.split(',');
      // Index the chart's own marks only: a chart nested in this one's
      // actions comes first in the DOM and would shift the positions.
      ownParts(element, '[data-scope="chart"][data-part="mark"]').forEach((each, position) => {
        const value = values[position];
        if (value !== undefined) each.setAttribute('tabindex', value);
      });
    }, [stops]);

    // The controller copies a mark's tooltip when it opens it. When the data
    // behind the marks changes while one is open, close it, so it never shows
    // a stale value; hovering or focusing again shows the new one. The Escape
    // goes to the root alone, not to a dialog around the chart.
    const tips = useMemo(
      () =>
        JSON.stringify([
          geometry.marks.map((item) => [item.title, item.body, item.rows]),
          (geometry.rows ?? []).map((row) => [row.title, row.body, row.rows]),
        ]),
      [geometry],
    );
    const shownTips = useRef(tips);
    useEffect(() => {
      const element = root.current;
      if (!element || shownTips.current === tips) return;
      shownTips.current = tips;
      if (ownParts(element, '[data-scope="chart"][data-state="active"]').length > 0) {
        element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: false }));
      }
    }, [tips]);

    const donut = shown === 'donut';
    const horizontal = geometry.orientation === 'horizontal';
    const named = title ? title : undefined;
    const legend = (
      <ul className={classes.legend} data-scope="chart" data-part="legend">
        {geometry.legend.map((item, index) => (
          <li key={index}>
            <span
              className={classes.swatch}
              data-scope="chart"
              data-part="swatch"
              data-series={item.comparison || item.band ? undefined : item.series}
              data-comparison={item.comparison ? '' : undefined}
              data-band={item.band ? '' : undefined}
              data-pattern={item.pattern}
              aria-hidden="true"
            />
            {item.name}
            {item.value !== null ? (
              <span className={classes.value} data-scope="chart" data-part="value">
                {item.value}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    );

    return (
      <div
        {...rest}
        ref={setRoot}
        className={cx('apui-card apui-chart', classes.root, className)}
        data-scope="chart"
        data-part="root"
        data-type={shown}
        data-orientation={horizontal ? 'horizontal' : 'vertical'}
        data-dimension={geometry.dimension}
      >
        <div className={classes.header} data-scope="chart" data-part="header">
          <div>
            {title ? (
              <h3 className={classes.title} data-scope="chart" data-part="title">
                {title}
              </h3>
            ) : null}
            {description ? (
              <p className={classes.description} data-scope="chart" data-part="description">
                {description}
              </p>
            ) : null}
          </div>
          {!donut && geometry.legend.length > 0 ? legend : null}
          {hasContent(actions) ? (
            <div className={classes.actions} data-scope="chart" data-part="actions">
              {actions}
            </div>
          ) : null}
        </div>
        <div className={classes.body} data-scope="chart" data-part="body">
          {horizontal ? (
            <ChartRows geometry={geometry} classes={classes} />
          ) : (
            <ChartPlot geometry={geometry} id={id} named={named} donut={donut} classes={classes} />
          )}
          {donut ? legend : null}
          <div
            className={classes.tooltip}
            data-scope="chart"
            data-part="tooltip"
            aria-hidden="true"
            hidden
          />
        </div>
        {geometry.scale ? (
          <div className={classes.scale} data-scope="chart" data-part="scale" aria-hidden="true">
            <span>{geometry.scale.low}</span>
            {geometry.scale.steps.map((step) => (
              <span
                key={step.step}
                className={classes.scaleStep}
                data-scope="chart"
                data-part="scaleStep"
                data-step={step.step}
                title={`${step.from} – ${step.to}`}
              />
            ))}
            <span>{geometry.scale.high}</span>
          </div>
        ) : null}
        {tabular ? (
          <table className={classes.table} data-scope="chart" data-part="table" aria-label={named}>
            <thead>
              <tr>
                {geometry.table.columns.map((column, index) =>
                  index === 0 ? (
                    <td key={index} />
                  ) : (
                    <th key={index} scope="col">
                      {column}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {geometry.table.rows.map((row, index) => (
                <tr key={index}>
                  <th scope="row">{row.label}</th>
                  {row.cells.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <bdi>{cell}</bdi>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    );
  },
);

Chart.displayName = 'Chart';

interface PartProps {
  geometry: Geometry;
  classes: PartClasses<ChartPart>;
}

/** Horizontal bars (#166): ranked rows in HTML, each mark the whole track. */
function ChartRows({ geometry, classes }: PartProps) {
  return (
    <ul className={classes.rows} data-scope="chart" data-part="rows">
      {(geometry.rows ?? []).map((row) => (
        <li
          key={row.index}
          className={classes.row}
          data-scope="chart"
          data-part="row"
          data-other={row.other ? '' : undefined}
        >
          <span className={classes.rowLabel} data-scope="chart" data-part="rowLabel" dir="auto">
            {row.title}
          </span>
          <span className={classes.track} data-scope="chart" data-part="track">
            <span
              className={classes.mark}
              data-scope="chart"
              data-part="mark"
              data-index={row.index}
              data-series={row.series}
              {...markRole(row, 0)}
              aria-label={row.label}
              {...tooltipAttributes(row)}
            >
              <span
                className={classes.bar}
                data-scope="chart"
                data-part="bar"
                style={{ '--apui-_size': `${row.size}%` } as CSSProperties}
                aria-hidden="true"
              />
            </span>
            {row.comparisonSize !== undefined ? (
              <span
                className={classes.comparison}
                data-scope="chart"
                data-part="comparison"
                style={{ '--apui-_size': `${row.comparisonSize}%` } as CSSProperties}
                aria-hidden="true"
              />
            ) : null}
          </span>
          <span className={classes.value} data-scope="chart" data-part="value" aria-hidden="true">
            {row.value}
          </span>
        </li>
      ))}
    </ul>
  );
}

interface PlotProps extends PartProps {
  id: string;
  named: string | undefined;
  donut: boolean;
}

/** The SVG plot: every layer the geometry has, in the reference renderer's order. */
function ChartPlot({ geometry, id, named, donut, classes }: PlotProps) {
  const hatch = `${id}-hatch`;
  const patternId = (pattern: number) => `${id}-pattern-${pattern}`;
  const heatmap = geometry.type === 'heatmap';
  const part = (name: ChartPart) => ({
    className: classes[name],
    'data-scope': 'chart',
    'data-part': name,
  });
  const overlay = (d: string, pattern: number | undefined, key: string) =>
    pattern === undefined ? null : (
      <path
        key={key}
        {...part('patternFill')}
        data-pattern={pattern}
        d={d}
        fill={`url(#${patternId(pattern)})`}
        aria-hidden="true"
      />
    );
  const rect = (
    name: ChartPart,
    box: { x: string; y: string; width: string; height: string },
    key: string,
    fill?: string,
  ) => (
    <rect
      key={key}
      {...part(name)}
      x={box.x}
      y={box.y}
      width={box.width}
      height={box.height}
      fill={fill}
      aria-hidden="true"
    />
  );

  return (
    <svg
      {...part('plot')}
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      width={geometry.width}
      height={geometry.height}
      style={{ '--apui-_plot-width': geometry.width } as CSSProperties}
      role="group"
      aria-label={named}
    >
      <defs>
        <pattern
          id={hatch}
          {...part('hatch')}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="6" />
        </pattern>
        {(geometry.patterns ?? []).map((pattern) => (
          <pattern
            key={pattern}
            id={patternId(pattern)}
            {...part('pattern')}
            data-pattern={pattern}
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform={PATTERN_TURN[pattern]}
          >
            {patternTile(pattern)}
          </pattern>
        ))}
      </defs>
      {!donut ? (
        <g aria-hidden="true">
          {geometry.ticks.map((tick, index) => (
            <Fragment key={`tick-${index}`}>
              <line
                {...part('grid')}
                x1={geometry.left}
                x2={geometry.right}
                y1={tick.y}
                y2={tick.y}
              />
              <text {...part('axis')} x={geometry.tickX} y={tick.textY} textAnchor="end">
                {tick.label}
              </text>
            </Fragment>
          ))}
          {(geometry.rowLabels ?? []).map((row, index) => (
            <text
              key={`row-${index}`}
              {...part('axis')}
              x={geometry.tickX}
              y={row.y}
              textAnchor="end"
            >
              {row.label}
            </text>
          ))}
        </g>
      ) : null}
      {(geometry.annotations?.ranges ?? []).map((range, index) =>
        rect('range', range, `range-${index}`),
      )}
      {geometry.band ? rect('band', geometry.band, 'band') : null}
      {(geometry.gaps ?? []).map((gap, index) =>
        rect('gap', gap, `gap-${index}`, `url(#${hatch})`),
      )}
      {geometry.processing
        ? rect('processing', geometry.processing.band, 'processing', `url(#${hatch})`)
        : null}
      {geometry.expected ? (
        <path {...part('expected')} d={geometry.expected} aria-hidden="true" />
      ) : null}
      {geometry.areas.map((area, index) => (
        <Fragment key={`area-${index}`}>
          <path {...part('area')} data-series={area.series} d={area.d} aria-hidden="true" />
          {overlay(area.d, area.pattern, `area-pattern-${index}`)}
        </Fragment>
      ))}
      {geometry.comparison?.line ? (
        <path {...part('comparison')} d={geometry.comparison.line} aria-hidden="true" />
      ) : null}
      {geometry.lines.map((line, index) => (
        <path
          key={`line-${index}`}
          {...part('line')}
          data-series={line.series}
          d={line.d}
          aria-hidden="true"
        />
      ))}
      {(geometry.processing?.tails ?? []).map((tail, index) => (
        <path
          key={`tail-${index}`}
          {...part('tail')}
          data-series={tail.series}
          d={tail.d}
          aria-hidden="true"
        />
      ))}
      {!donut ? (
        <g aria-hidden="true">
          {geometry.categories.map((category, index) => (
            <text
              key={`category-${index}`}
              {...part('axis')}
              x={category.x}
              y={geometry.labelY}
              textAnchor="middle"
            >
              {category.label}
            </text>
          ))}
        </g>
      ) : null}
      {geometry.marks.map((mark, position) => {
        // A heatmap has one tab stop, the first cell; the controller moves it.
        const fallback: 0 | -1 = heatmap && position > 0 ? -1 : 0;
        const shared = {
          ...part('mark'),
          'data-index': mark.index,
          'data-series': mark.series,
          'data-pattern': mark.pattern,
          ...markRole(mark, fallback),
          'aria-label': mark.label,
          ...tooltipAttributes(mark),
          'data-empty': mark.empty ? '' : undefined,
          'data-row': mark.step !== undefined ? mark.row : undefined,
          'data-step': mark.step,
        };
        return mark.shape === 'rect' ? (
          <rect
            key={`mark-${position}`}
            {...shared}
            x={mark.x}
            y={mark.y}
            width={mark.width}
            height={mark.height}
          />
        ) : (
          <Fragment key={`mark-${position}`}>
            <path {...shared} d={mark.d} />
            {/* Over the mark, and transparent to the pointer, so the mark keeps its events. */}
            {overlay(mark.d, mark.pattern, `mark-pattern-${position}`)}
          </Fragment>
        );
      })}
      {geometry.threshold ? (
        <>
          <line
            {...part('threshold')}
            x1={geometry.threshold.x}
            x2={geometry.threshold.x}
            y1={geometry.threshold.top}
            y2={geometry.threshold.bottom}
            aria-hidden="true"
          />
          {geometry.threshold.label ? (
            <text
              {...part('thresholdLabel')}
              x={geometry.threshold.x}
              y={geometry.threshold.labelY}
              aria-hidden="true"
            >
              {geometry.threshold.label}
            </text>
          ) : null}
        </>
      ) : null}
      {/* Over the bars, so a lower previous value's top edge still shows. */}
      {(geometry.comparison?.bars ?? []).map((bar) => (
        <rect
          key={`comparison-${bar.index}`}
          {...part('comparison')}
          data-index={bar.index}
          x={bar.x}
          y={bar.y}
          width={bar.width}
          height={bar.height}
          aria-hidden="true"
        />
      ))}
      {(geometry.annotations?.lines ?? []).map((line, index) => (
        <line
          key={`annotation-line-${index}`}
          {...part('annotationLine')}
          x1={line.x}
          x2={line.x}
          y1={line.top}
          y2={line.bottom}
          aria-hidden="true"
        />
      ))}
      {geometry.points.length > 0 ? (
        <g aria-hidden="true">
          {geometry.points.map((point) => (
            <g key={point.index} {...part('point')} data-index={point.index} visibility="hidden">
              <line
                {...part('crosshair')}
                x1={point.x}
                x2={point.x}
                y1={point.top}
                y2={point.bottom}
              />
              {point.dots.map((dot, dotIndex) => (
                <circle
                  key={dotIndex}
                  {...part('dot')}
                  data-series={dot.comparison ? undefined : dot.series}
                  data-comparison={dot.comparison ? '' : undefined}
                  cx={dot.cx}
                  cy={dot.cy}
                  r="5"
                />
              ))}
            </g>
          ))}
        </g>
      ) : null}
      {geometry.value !== null ? (
        <text
          {...part('value')}
          x={geometry.value.x}
          y={geometry.value.y}
          textAnchor="middle"
          aria-hidden="true"
        >
          {geometry.value.text}
        </text>
      ) : null}
      {(geometry.directLabels ?? []).map((label, index) => (
        <text
          key={`direct-${index}`}
          {...part('directLabel')}
          data-series={label.series}
          x={label.x}
          y={label.y}
          textAnchor={label.anchor}
          aria-hidden="true"
        >
          {label.text}
        </text>
      ))}
      {(geometry.anomalies ?? []).flatMap((anomaly, index) =>
        anomaly.rings.map((ring, ringIndex) => (
          <circle
            key={`ring-${index}-${ringIndex}`}
            {...part('ring')}
            cx={ring.cx}
            cy={ring.cy}
            r="8"
            aria-hidden="true"
          />
        )),
      )}
      {(geometry.annotations?.markers ?? []).map((marker, index) => (
        <g
          key={`annotation-${index}`}
          {...part('annotation')}
          role="button"
          tabIndex={0}
          aria-label={marker.label}
          data-ids={JSON.stringify(marker.ids)}
          data-kind={marker.kind ?? undefined}
          data-cluster={marker.cluster ? '' : undefined}
          {...tooltipAttributes(marker)}
        >
          <circle {...part('hit')} cx={marker.cx} cy={marker.cy} r="12" />
          <circle cx={marker.cx} cy={marker.cy} r="9" />
          <text x={marker.cx} y={Number(marker.cy) + 4}>
            {marker.text}
          </text>
        </g>
      ))}
      {(geometry.anomalies ?? []).map((anomaly, index) => {
        const cx = Number(anomaly.cx);
        const cy = Number(anomaly.cy);
        return (
          <g
            key={`anomaly-${index}`}
            {...part('anomaly')}
            role="button"
            tabIndex={0}
            aria-label={anomaly.label}
            data-id={anomaly.id}
            data-ids={anomaly.cluster ? JSON.stringify(anomaly.ids) : undefined}
            data-cluster={anomaly.cluster ? '' : undefined}
            data-index={anomaly.index}
            {...tooltipAttributes(anomaly)}
          >
            <circle {...part('hit')} cx={cx} cy={cy} r="12" />
            <path d={`M${cx} ${cy - 9} l9 9 l-9 9 l-9 -9 Z`} />
            <text x={cx} y={cy + 4}>
              !
            </text>
          </g>
        );
      })}
    </svg>
  );
}
