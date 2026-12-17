/**
 * @module FunnelChart
 *
 * The design-system FunnelChart (#167, D-065): where people drop off between
 * the steps of a flow, in a Card, rendering the `.apui-card.apui-funnel-chart`
 * markup contract styled by `@artisanpack-ui/css`. The numbers, names and
 * sizes come from the behavior package's `funnelGeometry`, the same one
 * Blade and Vue draw. Three layouts: step rows (a real table, the default),
 * stepped bars, or small multiples by group.
 *
 * @packageDocumentation
 */

import {
  funnelGeometry,
  type FunnelChartStrings,
  type FunnelGeometry,
  type FunnelGroupInput,
  type FunnelLayout,
  type FunnelStep,
  type FunnelStepInput,
} from '@artisanpack-ui/behavior';
import {
  forwardRef,
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { useTranslator, type TranslateFunction } from '../../../i18n/translator';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

export type { FunnelChartStrings, FunnelGroupInput, FunnelLayout, FunnelStepInput };

/** The parts a {@link FunnelChart} accepts extra classes for. */
export type FunnelChartPart =
  | 'root'
  | 'header'
  | 'title'
  | 'description'
  | 'actions'
  | 'legend'
  | 'swatch'
  | 'body'
  | 'steps'
  | 'step'
  | 'column'
  | 'lost'
  | 'bar'
  | 'name'
  | 'value'
  | 'conversion'
  | 'rows'
  | 'number'
  | 'track'
  | 'continued'
  | 'dropoff'
  | 'cell'
  | 'coverage'
  | 'groups'
  | 'group'
  | 'summary'
  | 'table';

/** `onDropOffSelect`'s and `onCoverageSelect`'s payload: the step's index. */
export interface FunnelStepSelect {
  index: number;
}

/** `onGroupSelect`'s payload: the group to filter by. */
export interface FunnelGroupSelect {
  name: string;
  index: number;
}

/** Props for the {@link FunnelChart} component. Native `<div>` attributes go to the root. */
export interface FunnelChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The steps in order: `[{ label, value, description, coverage, coverageLabel, time }]`. */
  steps: readonly FunnelStepInput[];
  /** `rows` (a row per step, the default) or `bars` (a column per step). Emitted as `data-layout`. @defaultValue `'rows'` */
  layout?: FunnelLayout;
  /** Small multiples: `[{ name, values }]`, a column per group against its own step 1. */
  groups?: readonly FunnelGroupInput[];
  /** The heading; it names the rows and the table. */
  title: string;
  /** Supporting text under the title. */
  description?: string;
  /** Controls at the end of the header, such as Tabs. */
  actions?: ReactNode;
  /** Bars: shows the data table under the chart. Rows are already a table. @defaultValue `false` */
  tabular?: boolean;
  /** Printed before every count, such as `$`. */
  prefix?: string;
  /** Printed after every count. */
  suffix?: string;
  /** `standard` (12,500) or `compact` (12.5k). @defaultValue `'standard'` */
  notation?: 'standard' | 'compact';
  /** The locale counts and percentages print in (Laravel's `pt_BR` form is accepted). Defaults to the translator's. */
  locale?: string;
  /** Replacement strings, by name; `value` names the count column, such as `Visitors`. Translated defaults otherwise. */
  strings?: FunnelChartStrings;
  /** A step's drop-off was chosen: open where those people went instead. */
  onDropOffSelect?: (detail: FunnelStepSelect) => void;
  /** A step's coverage marker was chosen: show what it means. */
  onCoverageSelect?: (detail: FunnelStepSelect) => void;
  /** A group's header was chosen: filter the page by it. */
  onGroupSelect?: (detail: FunnelGroupSelect) => void;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<FunnelChartPart>;
}

/** FunnelChart's built-in strings, translated. The missing-value dash isn't text. */
export function funnelChartStrings(t: TranslateFunction): FunnelChartStrings {
  return {
    start: t('Start'),
    fromPreviousStep: t('{percent} of previous step'),
    continued: t('Continued'),
    droppedOff: t('Dropped off'),
    step: t('Step'),
    value: t('Count'),
    fromPrevious: t('From previous'),
    fromStart: t('From start'),
    dropped: t('Dropped'),
    time: t('Median to next'),
    stepName: t('{number} · {label}'),
    stepLabel: t('{label}: {value}, {percent} of step 1'),
    dropOff: t('{count} dropped off after step {number}, {label}'),
    group: t('Filter by {name}'),
    groupSummary: t('{percent} · {value}'),
    groupCell: t('{percent} · {value}'),
  };
}

const size = (percent: string | null): CSSProperties =>
  ({ '--apui-_size': `${percent}%` }) as CSSProperties;

/**
 * Where people drop off between the steps of a flow. The ref points at the
 * root `<div>`.
 *
 * @example
 * ```tsx
 * <FunnelChart
 *   title="Signup funnel"
 *   steps={[
 *     { label: 'Viewed pricing', value: 4820 },
 *     { label: 'Signup', value: 604 },
 *   ]}
 *   onDropOffSelect={({ index }) => openPanel(index)}
 * />
 * ```
 */
export const FunnelChart = forwardRef<HTMLDivElement, FunnelChartProps>(
  (
    {
      steps,
      layout = 'rows',
      groups,
      title,
      description,
      actions,
      tabular = false,
      prefix,
      suffix,
      notation = 'standard',
      locale,
      strings: stringsProp,
      onDropOffSelect,
      onCoverageSelect,
      onGroupSelect,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: providerLocale } = useTranslator();
    const strings = useMemo(() => ({ ...funnelChartStrings(t), ...stringsProp }), [t, stringsProp]);
    const geometry = useMemo(
      () =>
        funnelGeometry(steps, {
          groups,
          prefix,
          suffix,
          notation: notation === 'compact' ? 'compact' : 'standard',
          locale: locale ?? providerLocale,
          strings,
        }),
      [steps, groups, prefix, suffix, notation, locale, providerLocale, strings],
    );
    const grouped = (groups?.length ?? 0) > 0;
    const shown: FunnelLayout | 'groups' = grouped ? 'groups' : layout === 'bars' ? 'bars' : 'rows';
    const named = title ? title : undefined;
    const part = (name: FunnelChartPart) => ({
      className: classes[name],
      'data-scope': 'funnel-chart',
      'data-part': name,
    });

    const stepName = (step: FunnelStep) => (
      <>
        <span {...part('number')} aria-hidden="true">
          {step.number}
        </span>
        <span {...part('name')}>{step.name}</span>
      </>
    );

    let body: ReactNode;
    if (shown === 'bars') {
      body = (
        <ol {...part('steps')}>
          {geometry.steps.map((step) => (
            <li key={step.index} {...part('step')}>
              <div {...part('column')} role="img" aria-label={step.label}>
                <span {...part('lost')} style={size(step.lost)} />
                <span {...part('bar')} style={size(step.size)} />
              </div>
              {/* The same name the table rows use, so a custom stepName template applies to both. */}
              <span {...part('name')}>
                {geometry.table.rows[step.index]?.label ?? `${step.number} · ${step.name}`}
              </span>
              <span {...part('value')}>{step.value}</span>
              <span {...part('conversion')}>{step.conversion}</span>
            </li>
          ))}
        </ol>
      );
    } else if (shown === 'groups') {
      body = (
        <FunnelGroups
          geometry={geometry}
          named={named}
          part={part}
          stepName={stepName}
          onGroupSelect={onGroupSelect}
        />
      );
    } else {
      body = (
        <FunnelRows
          geometry={geometry}
          named={named}
          part={part}
          stepName={stepName}
          missing={strings.missing ?? '—'}
          onDropOffSelect={onDropOffSelect}
          onCoverageSelect={onCoverageSelect}
        />
      );
    }

    return (
      <div
        {...rest}
        ref={ref}
        className={cx('apui-card apui-funnel-chart', classes.root, className)}
        data-scope="funnel-chart"
        data-part="root"
        data-layout={shown === 'groups' ? 'rows' : shown}
        data-groups={grouped ? '' : undefined}
      >
        <div {...part('header')}>
          <div>
            {title ? <h3 {...part('title')}>{title}</h3> : null}
            {description ? <p {...part('description')}>{description}</p> : null}
          </div>
          {hasContent(actions) ? <div {...part('actions')}>{actions}</div> : null}
        </div>
        <ul {...part('legend')}>
          <li>
            <span {...part('swatch')} aria-hidden="true" />
            {geometry.legend.continued}
          </li>
          <li>
            <span {...part('swatch')} data-dropped="" aria-hidden="true" />
            {geometry.legend.droppedOff}
          </li>
        </ul>
        <div {...part('body')}>{body}</div>
        {tabular && shown === 'bars' ? (
          <table {...part('table')} aria-label={named}>
            <thead>
              <tr>
                {geometry.table.columns.map((column, index) => (
                  <th key={index} scope="col">
                    {column}
                  </th>
                ))}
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

FunnelChart.displayName = 'FunnelChart';

type PartFn = (name: FunnelChartPart) => Record<string, string | undefined>;

interface LayoutProps {
  geometry: FunnelGeometry;
  named: string | undefined;
  part: PartFn;
  stepName: (step: FunnelStep) => ReactNode;
}

/** Rows (G48): a row per step, against step 1. */
function FunnelRows({
  geometry,
  named,
  part,
  stepName,
  missing,
  onDropOffSelect,
  onCoverageSelect,
}: LayoutProps &
  Pick<FunnelChartProps, 'onDropOffSelect' | 'onCoverageSelect'> & { missing: string }) {
  const h = geometry.headers;
  const heads = [
    h.step,
    '',
    h.value,
    h.fromPrevious,
    h.fromStart,
    h.dropped,
    ...(geometry.hasTime ? [h.time] : []),
  ];
  // The coverage marker's own label, when it says more than the marker text.
  const coverageNote = (step: (typeof geometry.steps)[number]) =>
    step.coverageLabel && step.coverageLabel !== step.coverage ? step.coverageLabel : null;
  const cell = (label: string, value: string) => (
    <td {...part('cell')} data-label={label}>
      <bdi>{value}</bdi>
    </td>
  );
  return (
    <table {...part('rows')} aria-label={named}>
      <thead>
        <tr>
          {heads.map((head, index) => (
            <th key={index} scope="col">
              {head}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {geometry.steps.map((step) => (
          <tr key={step.index}>
            <th scope="row">
              {stepName(step)}
              {step.description ? <span {...part('description')}>{step.description}</span> : null}
            </th>
            <td>
              <span {...part('track')}>
                <span {...part('continued')} aria-hidden="true" style={size(step.continued)} />
                {step.dropoff !== null ? (
                  step.dropLabel && onDropOffSelect ? (
                    <button
                      type="button"
                      {...part('dropoff')}
                      data-index={step.index}
                      aria-label={step.dropLabel}
                      style={size(step.dropoff)}
                      onClick={() => onDropOffSelect({ index: step.index })}
                    />
                  ) : (
                    <span {...part('dropoff')} style={size(step.dropoff)} />
                  )
                ) : null}
              </span>
            </td>
            <td {...part('cell')} data-label={h.value}>
              {step.coverage && onCoverageSelect ? (
                <button
                  type="button"
                  className={cx('apui-badge', part('coverage').className)}
                  data-variant="outline"
                  data-color="info"
                  data-size="sm"
                  data-scope="funnel-chart"
                  data-part="coverage"
                  data-index={step.index}
                  aria-label={step.coverageLabel ?? undefined}
                  onClick={() => onCoverageSelect({ index: step.index })}
                >
                  {step.coverage}
                </button>
              ) : step.coverage ? (
                // Without a handler the marker is text: a button would do nothing.
                // Its label, when given, is read in place of the short marker
                // text, so its meaning still reaches assistive technology.
                <span
                  className={cx('apui-badge', part('coverage').className)}
                  data-variant="outline"
                  data-color="info"
                  data-size="sm"
                  data-scope="funnel-chart"
                  data-part="coverage"
                  title={coverageNote(step) ?? undefined}
                >
                  {coverageNote(step) ? (
                    <>
                      <span aria-hidden="true">{step.coverage}</span>
                      <span className="apui-sr-only">{coverageNote(step)}</span>
                    </>
                  ) : (
                    step.coverage
                  )}
                </span>
              ) : null}
              <bdi>{step.value}</bdi>
            </td>
            {cell(h.fromPrevious, step.fromPrevious)}
            {cell(h.fromStart, step.fromStart)}
            {cell(h.dropped, step.dropped)}
            {geometry.hasTime ? cell(h.time, step.time ?? missing) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Groups (G51): small multiples, a column per group against its own step 1. */
function FunnelGroups({
  geometry,
  named,
  part,
  stepName,
  onGroupSelect,
}: LayoutProps & Pick<FunnelChartProps, 'onGroupSelect'>) {
  return (
    <table {...part('groups')} aria-label={named}>
      <thead>
        <tr>
          <th scope="col">{geometry.headers.step}</th>
          {geometry.groups.map((group) => (
            <th key={group.index} scope="col">
              {onGroupSelect ? (
                <button
                  type="button"
                  {...part('group')}
                  data-index={group.index}
                  aria-label={group.label}
                  dir="auto"
                  onClick={() => onGroupSelect({ name: group.name, index: group.index })}
                >
                  {group.name}
                </button>
              ) : (
                <span {...part('group')} data-index={group.index} dir="auto">
                  {group.name}
                </span>
              )}
              <span {...part('summary')}>
                <bdi>{group.summary}</bdi>
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {geometry.steps.map((step) => (
          <tr key={step.index}>
            <th scope="row">{stepName(step)}</th>
            {geometry.groups.map((group) => {
              const groupCell = group.cells[step.index]!;
              return (
                <td key={group.index}>
                  <span {...part('track')} aria-hidden="true">
                    <span {...part('continued')} style={size(groupCell.continued)} />
                    {groupCell.dropoff !== null ? (
                      <span {...part('dropoff')} style={size(groupCell.dropoff)} />
                    ) : null}
                  </span>
                  <span {...part('cell')}>
                    <bdi>{groupCell.text}</bdi>
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
