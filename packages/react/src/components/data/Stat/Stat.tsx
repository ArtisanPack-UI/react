/**
 * @module Stat
 *
 * The design-system Stat (#61): a headline number with its label, change and
 * context, rendering the `.apui-stat` markup contract styled by
 * `@artisanpack-ui/css`. The change is an arrow and text, never color alone.
 * Since design-system 1.1 (D-068) the change has a sentiment apart from its
 * direction, a New or missing state, and the value can update live.
 *
 * @packageDocumentation
 */

import { attachStatLive } from '@artisanpack-ui/behavior';
import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';

import { useTranslator } from '../../../i18n/translator';
import { IconPart, IconSvg } from '../../../internal/icon';
import { cx, flag, hasContent, type PartClasses } from '../../../internal/parts';

/** A Stat's size: the value's type style. Emitted as `data-size`. */
export type StatSize = 'sm' | 'md' | 'lg';

/** A Stat's color: tints the icon tile and the emphasis fill. Emitted as `data-color`. */
export type StatColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** The change's direction. Emitted as `data-trend` on the delta. */
export type StatTrend = 'up' | 'down' | 'flat';

/**
 * Whether the change is good, bad or neither, apart from its direction
 * (D-068). Emitted as `data-sentiment` on the delta.
 */
export type StatSentiment = 'positive' | 'negative' | 'neutral';

/**
 * The delta's state: a value, "New" (a percent change from 0), or nothing to
 * compare. Emitted as `data-state` on the delta when not `value`.
 */
export type StatDeltaState = 'value' | 'new' | 'missing';

/** The parts a {@link Stat} accepts extra classes for. */
export type StatPart =
  | 'root'
  | 'top'
  | 'label'
  | 'icon'
  | 'value'
  | 'unit'
  | 'foot'
  | 'delta'
  | 'description';

/** Props for the {@link Stat} component. Native `<div>` attributes go to the root. */
export interface StatProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /** What the number measures. */
  label?: ReactNode;
  /** The number, already formatted. `children` replace it. */
  value?: ReactNode;
  /** A unit after the value, smaller and muted. */
  unit?: ReactNode;
  /** The icon tile at the end of the label row: a registry name or a node. Decorative. */
  icon?: string | ReactNode;
  /** The change as text; takes precedence over `change`. */
  delta?: ReactNode;
  /** The change as a percentage, shown with one decimal; sets `trend` from its sign. */
  change?: number;
  /** The change's direction: an arrow and hidden text. */
  trend?: StatTrend;
  /** Context after the delta, such as "vs last month". */
  description?: ReactNode;
  /** The value's type style. @defaultValue `'md'` */
  size?: StatSize;
  /** Tints the icon tile and the emphasis fill. @defaultValue `'neutral'` */
  color?: StatColor;
  /** A soft fill in `color`, for the one stat that matters in a row. @defaultValue `false` */
  emphasis?: boolean;
  /** No container, for a stat inside a Card. @defaultValue `false` */
  bare?: boolean;
  /** Hidden text before an up delta; translate it. @defaultValue `'Increase'` */
  upLabel?: string;
  /** Hidden text before a down delta; translate it. @defaultValue `'Decrease'` */
  downLabel?: string;
  /** Hidden text before a flat delta; translate it. @defaultValue `'No change'` */
  flatLabel?: string;
  /**
   * Whether the change is good, bad or neither, apart from its direction:
   * bounce rate going down is positive. Unset, the color follows `trend`.
   */
  sentiment?: StatSentiment;
  /**
   * `new`: a neutral pill (a percent change from 0 to a nonzero value).
   * `missing`: a muted dash with nothing to compare. @defaultValue `'value'`
   */
  deltaState?: StatDeltaState;
  /** The pill's text when `deltaState` is `new`; translate it. @defaultValue `'New'` */
  newLabel?: string;
  /** Hidden text for the dash when `deltaState` is `missing`; translate it. @defaultValue `'No data to compare'` */
  missingLabel?: string;
  /** Hidden text after the direction when `sentiment` is positive; translate it. @defaultValue `'Better'` */
  positiveLabel?: string;
  /** Hidden text after the direction when `sentiment` is negative; translate it. @defaultValue `'Worse'` */
  negativeLabel?: string;
  /**
   * The value changes in place (G25): it keeps its widest width and
   * crossfades a new number in 150 ms, instantly under reduced motion. No
   * live region. @defaultValue `false`
   */
  live?: boolean;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<StatPart>;
}

const TRENDS: readonly StatTrend[] = ['up', 'down', 'flat'];

/** The trend's arrow: it shows the direction, not only the color. */
export const TREND_ICONS: Record<StatTrend, string> = {
  up: 'arrow-up-right',
  down: 'arrow-down-right',
  flat: 'minus',
};

/** The delta's text: `delta`, or `change` as a percentage with one decimal. @internal */
export function statDelta(delta: ReactNode, change: number | undefined): ReactNode {
  if (hasContent(delta)) return delta;
  return typeof change === 'number' && Number.isFinite(change)
    ? `${Math.abs(change).toFixed(1)}%`
    : null;
}

/** The trend: `trend`, or the sign of `change`. @internal */
export function statTrend(
  trend: StatTrend | undefined,
  change: number | undefined,
): StatTrend | undefined {
  if (trend !== undefined && TRENDS.includes(trend)) return trend;
  if (typeof change !== 'number' || !Number.isFinite(change)) return undefined;
  return change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
}

const SENTIMENTS: readonly StatSentiment[] = ['positive', 'negative', 'neutral'];
const DELTA_STATES: readonly StatDeltaState[] = ['value', 'new', 'missing'];

/** The sentiment, or undefined when unset or not valid. @internal */
export function statSentiment(sentiment: StatSentiment | undefined): StatSentiment | undefined {
  return sentiment !== undefined && SENTIMENTS.includes(sentiment) ? sentiment : undefined;
}

/** The delta state, `value` when unset or not valid. @internal */
export function statDeltaState(state: StatDeltaState | undefined): StatDeltaState {
  return state !== undefined && DELTA_STATES.includes(state) ? state : 'value';
}

/** The delta's hidden and visible texts. @internal */
export interface StatDeltaLabels extends Record<StatTrend, string> {
  positive: string;
  negative: string;
  new: string;
  missing: string;
}

interface StatDeltaProps {
  scope: string;
  delta: ReactNode;
  trend: StatTrend | undefined;
  sentiment?: StatSentiment;
  state?: StatDeltaState;
  labels: StatDeltaLabels;
  className?: string;
}

/**
 * Whether the delta part shows: a change to show, or a New or missing state.
 * @internal
 */
export function hasStatDelta(delta: ReactNode, state: StatDeltaState): boolean {
  return state !== 'value' || hasContent(delta);
}

/**
 * The delta part, shared with KpiCard: hidden direction (and sentiment) text,
 * an arrow and the change; or a New pill; or a dash with nothing to compare.
 * @internal
 */
export function StatDeltaPart({
  scope,
  delta,
  trend,
  sentiment,
  state = 'value',
  labels,
  className,
}: StatDeltaProps) {
  if (state === 'new') {
    return (
      <span className={className} data-scope={scope} data-part="delta" data-state="new">
        {labels.new}
      </span>
    );
  }
  if (state === 'missing') {
    return (
      <span className={className} data-scope={scope} data-part="delta" data-state="missing">
        <span aria-hidden="true">—</span>
        <span className="apui-sr-only">{labels.missing}</span>
      </span>
    );
  }
  const hidden = [
    trend !== undefined ? labels[trend] : null,
    sentiment === 'positive' ? labels.positive : sentiment === 'negative' ? labels.negative : null,
  ].filter((text): text is string => typeof text === 'string' && text !== '');
  return (
    <span
      className={className}
      data-scope={scope}
      data-part="delta"
      data-trend={trend}
      data-sentiment={sentiment}
    >
      {hidden.length > 0 ? <span className="apui-sr-only">{`${hidden.join(', ')} `}</span> : null}
      {trend !== undefined ? <IconSvg name={TREND_ICONS[trend]} /> : null}
      {delta}
    </span>
  );
}

/** The delta's translated default labels, with any explicit ones kept. @internal */
export function useStatDeltaLabels(
  own: Partial<Record<keyof StatDeltaLabels, string | undefined>>,
): StatDeltaLabels {
  const { t } = useTranslator();
  return {
    up: own.up ?? t('Increase'),
    down: own.down ?? t('Decrease'),
    flat: own.flat ?? t('No change'),
    positive: own.positive ?? t('Better'),
    negative: own.negative ?? t('Worse'),
    new: own.new ?? t('New'),
    missing: own.missing ?? t('No data to compare'),
  };
}

/**
 * Sets a forwarded ref and returns its cleanup: a React 19 callback ref's own
 * cleanup when it returns one, otherwise one that clears the ref.
 */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null): () => void {
  if (typeof ref === 'function') {
    const cleanup = ref(value);
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  if (ref) (ref as { current: T | null }).current = value;
  return () => {
    if (ref) (ref as { current: T | null }).current = null;
  };
}

/** A Stat's or KpiCard's value parts, live or not. */
const STAT_VALUES = ':is([data-scope="stat"], [data-scope="kpi-card"])[data-part="value"]';

/**
 * Releases what the live controller leaves on a value: its ghost, the
 * `data-changing` mark and the width lock. The controller's own cleanup only
 * reaches values still marked `data-live`, and React removes the mark before
 * the effect's cleanup runs when `live` turns off.
 */
function releaseValue(value: HTMLElement): void {
  for (const ghost of Array.from(value.querySelectorAll('[data-part="valueGhost"]'))) {
    ghost.remove();
  }
  value.removeAttribute('data-changing');
  value.style.minInlineSize = '';
}

/**
 * Attaches the live-value controller (`attachStatLive`) to the root while
 * `live` is set, and returns the root's ref callback, which also sets `ref`
 * and keeps its cleanup.
 * @internal
 */
export function useStatLive<T extends HTMLElement>(ref: Ref<T> | undefined, live: boolean) {
  const root = useRef<T | null>(null);
  const setRoot = useCallback(
    (element: T | null) => {
      root.current = element;
      // React 18 calls a callback ref with null on unmount instead of its cleanup.
      if (element === null) {
        assignRef(ref, null);
        return undefined;
      }
      const cleanup = assignRef(ref, element);
      return () => {
        root.current = null;
        cleanup();
      };
    },
    [ref],
  );
  useEffect(() => {
    const element = root.current;
    if (!live || !element) return undefined;
    const managed = new Set(element.querySelectorAll<HTMLElement>(STAT_VALUES));
    const detach = attachStatLive(element);
    return () => {
      detach();
      for (const value of element.querySelectorAll<HTMLElement>(STAT_VALUES)) managed.add(value);
      managed.forEach(releaseValue);
    };
  }, [live]);
  return setRoot;
}

/**
 * A single headline number with its label, change and context. The ref
 * points at the root `<div>`.
 *
 * @example
 * ```tsx
 * <Stat label="Total revenue" value="7,415,644" icon="wallet" change={-5.4} description="vs last month" />
 * ```
 */
export const Stat = forwardRef<HTMLDivElement, StatProps>(
  (
    {
      label,
      value,
      unit,
      icon,
      delta,
      change,
      trend,
      description,
      size = 'md',
      color = 'neutral',
      emphasis = false,
      bare = false,
      upLabel: upLabelProp,
      downLabel: downLabelProp,
      flatLabel: flatLabelProp,
      sentiment,
      deltaState,
      newLabel,
      missingLabel,
      positiveLabel,
      negativeLabel,
      live = false,
      classes = {},
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const labels = useStatDeltaLabels({
      up: upLabelProp,
      down: downLabelProp,
      flat: flatLabelProp,
      positive: positiveLabel,
      negative: negativeLabel,
      new: newLabel,
      missing: missingLabel,
    });
    const setRoot = useStatLive(ref, live);
    const state = statDeltaState(deltaState);
    const shownDelta = statDelta(delta, change);
    const shownTrend = statTrend(trend, change);
    const showDelta = hasStatDelta(shownDelta, state);
    const iconName = typeof icon === 'string' ? icon : undefined;
    const iconNode = typeof icon === 'string' ? undefined : icon;
    const hasIcon = iconName !== undefined || hasContent(iconNode);

    return (
      <div
        {...rest}
        ref={setRoot}
        className={cx('apui-stat', classes.root, className)}
        data-size={size}
        data-color={color}
        data-emphasis={flag(emphasis)}
        data-bare={flag(bare)}
      >
        {hasContent(label) || hasIcon ? (
          <div className={classes.top} data-scope="stat" data-part="top">
            {hasContent(label) ? (
              <span className={classes.label} data-scope="stat" data-part="label">
                {label}
              </span>
            ) : null}
            <IconPart
              scope="stat"
              part="icon"
              name={iconName}
              node={iconNode}
              className={classes.icon}
            />
          </div>
        ) : null}
        <span className={classes.value} data-scope="stat" data-part="value" data-live={flag(live)}>
          {hasContent(children) ? children : value}
          {hasContent(unit) ? (
            <span className={classes.unit} data-scope="stat" data-part="unit">
              {unit}
            </span>
          ) : null}
        </span>
        {showDelta || hasContent(description) ? (
          <span className={classes.foot} data-scope="stat" data-part="foot">
            {showDelta ? (
              <StatDeltaPart
                scope="stat"
                delta={shownDelta}
                trend={shownTrend}
                sentiment={statSentiment(sentiment)}
                state={state}
                labels={labels}
                className={classes.delta}
              />
            ) : null}
            {hasContent(description) ? (
              <span className={classes.description} data-scope="stat" data-part="description">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>
    );
  },
);

Stat.displayName = 'Stat';
