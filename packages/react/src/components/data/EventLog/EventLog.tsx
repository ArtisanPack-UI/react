/**
 * @module EventLog
 *
 * The design-system EventLog (#180, G23, D-079): a capped, newest-first log
 * of live events, such as page views and goals as they happen. Renders the
 * `.apui-event-log` markup contract styled by `@artisanpack-ui/css`; parts
 * are scoped `event-log`.
 *
 * React renders the shell and the first rows, exactly as `eventLogRows`
 * gives them; then `useEventLog` from `@artisanpack-ui/behavior/react`
 * attaches the controller, which takes those rows over by `data-id` and owns
 * the list from then on. React never renders rows after that, so a
 * re-render never fights the controller. Pass the whole latest `entries`
 * list on each render: ids already taken in are skipped.
 *
 * New rows arrive at most once per `interval`, newest first, capped at
 * `cap`; above `groupAbove` events a minute, repeats become one group row.
 * Hovering the list (or the "N new events · Show" button), focus inside it
 * or the Pause button holds new rows back; Show lets them in and moves focus
 * to Pause. The list is a plain ordered list, never a live region: new rows
 * are never announced (D-073). Every value is set as text.
 *
 * @packageDocumentation
 */

import {
  Fragment,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import {
  eventLogClock,
  eventLogRows,
  eventLogSpan,
  eventLogStatus,
  eventLogString,
  type EventLogEntry,
  type EventLogStrings,
} from '@artisanpack-ui/behavior';
import { useEventLog } from '@artisanpack-ui/behavior/react';

import { useTranslator, type TranslateFunction } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, flag, type PartClasses } from '../../../internal/parts';

export type { EventLogEntry, EventLogStrings } from '@artisanpack-ui/behavior';

/**
 * The parts an {@link EventLog} accepts extra classes for: the shell React
 * renders. The rows (`item`, `time`, `icon`, `what`, `label`, `target`,
 * `meta`) are written by the controller; style them with
 * `[data-scope="event-log"][data-part="item"]` and the like.
 */
export type EventLogPart =
  | 'root'
  | 'toolbar'
  | 'status'
  | 'pauseTrigger'
  | 'pauseIcon'
  | 'resumeIcon'
  | 'pauseLabel'
  | 'newTrigger'
  | 'newLabel'
  | 'list'
  | 'empty';

/** Props for the {@link EventLog} component. Native `<div>` attributes go to the root. */
export interface EventLogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * The events: `{ id, time, type, label, pluralLabel, target, meta, icon, key }`.
   * Pass the whole latest list on every render: ids already taken in are
   * skipped. Rows hold no visitor ids, IP addresses or user agents.
   */
  entries?: ReadonlyArray<EventLogEntry>;
  /** Rows kept. While paused, at most this many wait. @defaultValue `50` */
  cap?: number;
  /** The least ms between two inserts. @defaultValue `1000` */
  interval?: number;
  /** Events a minute over which repeats are grouped. @defaultValue `60` */
  groupAbove?: number;
  /** How far apart repeats can be, in ms, and still group. @defaultValue `10000` */
  groupWindow?: number;
  /** How long a new row is marked new (`data-new`), in ms. @defaultValue `1000` */
  highlight?: number;
  /**
   * The user's pause, controlled: pair it with `onPausedChange`. Hovering
   * the list also holds rows back without changing it. Leave it unset for
   * the log to keep its own pause.
   */
  paused?: boolean;
  /** The user's pause to start with, when `paused` is unset. @defaultValue `false` */
  defaultPaused?: boolean;
  /** Called when the Pause button or Show changes the user's pause. Setting `paused` doesn't call it. */
  onPausedChange?: (paused: boolean) => void;
  /** BCP 47 locale for times, counts and plurals. Defaults to the TranslationProvider's, then the browser's. */
  locale?: string;
  /** The IANA time zone row times are in. @defaultValue the browser's */
  timeZone?: string;
  /**
   * Replacement strings, by name (`label`, `pause`, `resume`, `rate`,
   * `waiting`, `grouping`, `paused`, `pausedNew`, `reading`, `readingNew`,
   * `showNew`, `group`, `groupSpan`, `empty`). Counted ones also take a
   * plural form per category (`rateOne`, `rateFew`, …). Translated defaults
   * otherwise.
   */
  strings?: EventLogStrings;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<EventLogPart>;
}

/**
 * EventLog's built-in strings, translated. The counted ones carry their
 * plural forms separated by `|`, which the controller picks by the locale's
 * plural rules, so a translation can give as many forms as its language has.
 */
export function eventLogStrings(t: TranslateFunction): EventLogStrings {
  return {
    label: t('Recent events, newest first'),
    pause: t('Pause updates'),
    resume: t('Resume'),
    rate: t('About {count} event a minute|About {count} events a minute'),
    waiting: t('Waiting for events'),
    grouping: t('{status} · grouping repeats'),
    paused: t('Paused'),
    pausedNew: t('Paused · {count} new'),
    reading: t('Paused while you read'),
    readingNew: t('Paused while you read · {count} new'),
    showNew: t('{count} new event · Show|{count} new events · Show'),
    group: t('+{count} {label}'),
    groupSpan: t('last {duration}'),
    empty: t('No events yet. New ones appear here as they happen.'),
  };
}

/**
 * A live log of events, newest first. The ref points at the root.
 *
 * @example
 * ```tsx
 * const [paused, setPaused] = useState(false);
 *
 * <EventLog entries={events} paused={paused} onPausedChange={setPaused} />
 * ```
 */
export const EventLog = forwardRef<HTMLDivElement, EventLogProps>(
  (
    {
      entries,
      cap,
      interval,
      groupAbove,
      groupWindow,
      highlight,
      paused,
      defaultPaused = false,
      onPausedChange,
      locale: localeProp,
      timeZone,
      strings: stringsProp,
      classes = {},
      className,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: providerLocale } = useTranslator();
    const locale = localeProp ?? providerLocale;
    const strings = useMemo(() => ({ ...eventLogStrings(t), ...stringsProp }), [t, stringsProp]);

    const rootRef = useRef<HTMLDivElement | null>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    // Uncontrolled, the first pause stays the option: the controller keeps its own from then on.
    const [initialPaused] = useState(() => paused ?? defaultPaused);

    // Bumped by each user pause change while controlled, so the effect below
    // runs after the parent's render even when it keeps `paused` unchanged.
    const [pauseChanges, setPauseChanges] = useState(0);

    const log = useEventLog(rootRef, {
      entries,
      cap,
      interval,
      groupAbove,
      groupWindow,
      highlight,
      paused: paused ?? initialPaused,
      locale,
      timeZone,
      strings,
      onPausedChange: (next) => {
        onPausedChange?.(next);
        if (paused !== undefined) setPauseChanges((count) => count + 1);
      },
    });

    // Controlled, the prop wins: the controller pauses on the click itself, so
    // put it back to `paused` when the parent declines the change.
    useEffect(() => {
      if (paused !== undefined) log.current?.setPaused(paused);
    }, [log, paused, pauseChanges]);

    // The first render's shell and rows, kept as they are: from then on the
    // controller writes the texts and owns the rows, so React must not touch
    // them again (an unchanged element is never reconciled).
    const [shell] = useState(() => {
      const rows = eventLogRows(entries ?? [], { cap, locale, strings });
      const state = {
        paused: initialPaused,
        pausedBy: initialPaused ? ['user' as const] : [],
        pending: 0,
        rate: 0,
        grouping: false,
      };
      return {
        status: eventLogStatus(state, strings, locale),
        pauseLabel: eventLogString(strings, initialPaused ? 'resume' : 'pause'),
        empty: rows.length > 0,
        rows: rows.map((row) => (
          <li
            key={row.id}
            data-scope="event-log"
            data-part="item"
            data-id={row.id}
            data-kind={row.kind}
            data-type={row.type}
          >
            <time
              data-scope="event-log"
              data-part="time"
              dateTime={new Date(row.time).toISOString()}
              // The browser's time zone can differ from the server's.
              suppressHydrationWarning
            >
              {eventLogClock(row.time, locale, timeZone)}
            </time>
            <span data-scope="event-log" data-part="icon" aria-hidden="true">
              {row.icon ? <IconSvg name={row.icon} /> : null}
            </span>
            <span data-scope="event-log" data-part="what">
              <strong data-scope="event-log" data-part="label">
                {row.label}
              </strong>
              {row.target ? (
                <>
                  {' '}
                  <bdi data-scope="event-log" data-part="target">
                    {row.target}
                  </bdi>
                </>
              ) : null}
            </span>
            <span data-scope="event-log" data-part="meta">
              {(row.kind === 'group' ? [eventLogSpan(row, strings, locale)] : row.meta).map(
                (fact, index) => (
                  <Fragment key={index}>
                    {index > 0 ? ' · ' : null}
                    <bdi>{fact}</bdi>
                  </Fragment>
                ),
              )}
            </span>
          </li>
        )),
      };
    });

    return (
      <div
        {...rest}
        ref={rootRef}
        className={cx('apui-event-log', classes.root, className)}
        data-scope="event-log"
        data-part="root"
        data-paused={flag(initialPaused)}
      >
        <div className={classes.toolbar} data-scope="event-log" data-part="toolbar">
          <p className={classes.status} data-scope="event-log" data-part="status">
            {shell.status}
          </p>
          <button
            type="button"
            className={cx('apui-button', classes.pauseTrigger)}
            data-variant="outline"
            data-color="neutral"
            data-size="xs"
            data-scope="event-log"
            data-part="pauseTrigger"
            data-paused={flag(initialPaused)}
          >
            <span
              className={classes.pauseIcon}
              data-scope="event-log"
              data-part="pauseIcon"
              aria-hidden="true"
            >
              <IconSvg name="pause" />
            </span>
            <span
              className={classes.resumeIcon}
              data-scope="event-log"
              data-part="resumeIcon"
              aria-hidden="true"
            >
              <IconSvg name="play" />
            </span>
            <span className={classes.pauseLabel} data-scope="event-log" data-part="pauseLabel">
              {shell.pauseLabel}
            </span>
          </button>
        </div>
        <button
          type="button"
          className={cx('apui-button', classes.newTrigger)}
          data-variant="soft"
          data-color="primary"
          data-size="xs"
          data-scope="event-log"
          data-part="newTrigger"
          hidden
        >
          <IconSvg name="arrow-up" />
          <span className={classes.newLabel} data-scope="event-log" data-part="newLabel" />
        </button>
        <ol
          className={classes.list}
          data-scope="event-log"
          data-part="list"
          aria-label={strings.label}
        >
          {shell.rows}
        </ol>
        <p className={classes.empty} data-scope="event-log" data-part="empty" hidden={shell.empty}>
          {strings.empty}
        </p>
      </div>
    );
  },
);

EventLog.displayName = 'EventLog';
