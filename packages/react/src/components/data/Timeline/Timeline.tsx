/**
 * @module Timeline
 *
 * The design-system Timeline (#61): events in order, rendering the
 * `ol.apui-timeline` markup contract styled by `@artisanpack-ui/css`.
 * Compose it from {@link TimelineItem} children, or pass the same events as
 * `items` (D-023).
 *
 * `variant="sessions"` (#180, G26, D-080) renders one person's sessions
 * from `days` instead: day headings, a rail per device that mirrors in RTL,
 * a small card per session (time, badge, source, landing page and counts),
 * its events nested under it, and a dashed, labeled card for a session from
 * before sign-in that was linked to the person. Build `days` with
 * `groupTimelineSessions` from `@artisanpack-ui/behavior` (re-exported
 * here). Every value is rendered as text.
 *
 * @packageDocumentation
 */

import {
  createContext,
  forwardRef,
  useContext,
  type LiHTMLAttributes,
  type OlHTMLAttributes,
  type ReactNode,
} from 'react';
import type { TimelineDay, TimelineDevice, TimelineSession } from '@artisanpack-ui/behavior';

import { Badge, type BadgeColor } from '../Badge/Badge';
import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, hasContent, type PartClasses } from '../../../internal/parts';

export { groupTimelineSessions } from '@artisanpack-ui/behavior';
export type {
  TimelineDay,
  TimelineDevice,
  TimelineSession,
  TimelineSessionEvent,
  TimelineSessionInput,
  TimelineSessionOptions,
} from '@artisanpack-ui/behavior';

/**
 * A Timeline's markers, or `sessions` for one person's sessions grouped by
 * day and device. Emitted as `data-variant`.
 */
export type TimelineVariant = 'icon' | 'dot' | 'sessions';

/** The heading level of each day in the sessions variant. */
export type TimelineHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** A marker's color. Emitted as `data-color` on the marker. */
export type TimelineColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** The parts a {@link Timeline} accepts extra classes for, its items' included. */
export type TimelinePart =
  | 'root'
  | 'item'
  | 'marker'
  | 'head'
  | 'time'
  | 'body'
  | 'card'
  | 'day'
  | 'dayHead'
  | 'deviceList'
  | 'device'
  | 'rail'
  | 'deviceLabel'
  | 'sessionList'
  | 'session'
  | 'sessionHead'
  | 'sessionTime'
  | 'sessionBadge'
  | 'linked'
  | 'sessionMeta'
  | 'metaItem'
  | 'eventList'
  | 'event'
  | 'eventTime'
  | 'eventIcon'
  | 'eventTitle';

/** One event in {@link TimelineProps.items}. */
export interface TimelineItemData {
  /** What happened: the head. */
  title?: ReactNode;
  /** When, as shown ("2h ago"). */
  time?: ReactNode;
  /** When, machine-readable (ISO 8601), for the `<time>` element. */
  datetime?: string;
  /** A registry icon name for the marker. */
  icon?: string;
  /** Tints the marker. */
  color?: TimelineColor;
  /** Muted detail under the head. */
  description?: ReactNode;
  /** A sunken box under the head, such as a comment. */
  card?: ReactNode;
}

/** Props for the {@link Timeline} component. Native `<ol>` attributes go to the root. */
export interface TimelineProps extends OlHTMLAttributes<HTMLOListElement> {
  /** The events as data, rendering the same children as composition. Rendered before `children`. */
  items?: TimelineItemData[];
  /**
   * Icon markers, small dots for a compact history, or `sessions`, which
   * renders `days` in place of `items` and `children`. @defaultValue `'icon'`
   */
  variant?: TimelineVariant;
  /**
   * With `variant="sessions"`, the days to show, newest first. Build them with
   * `groupTimelineSessions` from `@artisanpack-ui/behavior`. Every value is text.
   */
  days?: ReadonlyArray<TimelineDay>;
  /** With `variant="sessions"`, the heading level of each day, 2 to 6. @defaultValue `3` */
  headingLevel?: TimelineHeadingLevel;
  /**
   * With `variant="sessions"`, the label on a session from before sign-in
   * that was linked to the person. @defaultValue translated `'Before sign-in · linked'`
   */
  linkedLabel?: string;
  /** The list's accessible name. */
  label?: string;
  /** Extra classes per part, its items' included; `classes.root` merges with `className`. */
  classes?: PartClasses<TimelinePart>;
}

/** Props for a {@link TimelineItem}. Native `<li>` attributes go to the item. */
export interface TimelineItemProps
  extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title' | 'color'>, TimelineItemData {}

const COLORS: readonly TimelineColor[] = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'success',
  'warning',
  'error',
  'info',
];

const TimelineContext = createContext<PartClasses<TimelinePart>>({});

/**
 * Events in order. The ref points at the `<ol>`.
 *
 * @example
 * ```tsx
 * <Timeline label="Activity">
 *   <TimelineItem icon="circle-check" color="success" time="2h ago" title="Offer accepted" />
 * </Timeline>
 * ```
 */
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  (
    {
      items,
      variant = 'icon',
      days,
      headingLevel = 3,
      linkedLabel,
      label,
      classes = {},
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const sessions = variant === 'sessions';
    return (
      <TimelineContext.Provider value={classes}>
        <ol
          {...rest}
          ref={ref}
          className={cx('apui-timeline', classes.root, className)}
          data-variant={sessions ? 'sessions' : variant === 'dot' ? 'dot' : 'icon'}
          aria-label={label}
        >
          {sessions ? (
            <TimelineDays days={days} headingLevel={headingLevel} linkedLabel={linkedLabel} />
          ) : (
            <>
              {(items ?? []).map((item, index) => (
                <TimelineItem key={`apui-timeline-${index}`} {...item} />
              ))}
              {children}
            </>
          )}
        </ol>
      </TimelineContext.Provider>
    );
  },
);

Timeline.displayName = 'Timeline';

/**
 * One event of a {@link Timeline}: the marker, the head (`children` or
 * `title`, then the time), the body and the card. The ref points at the `<li>`.
 */
export const TimelineItem = forwardRef<HTMLLIElement, TimelineItemProps>(
  (
    { title, time, datetime, icon, color, description, card, className, children, ...rest },
    ref,
  ) => {
    const classes = useContext(TimelineContext);
    const markerColor = color !== undefined && COLORS.includes(color) ? color : undefined;

    return (
      <li
        {...rest}
        ref={ref}
        className={cx(classes.item, className)}
        data-scope="timeline"
        data-part="item"
      >
        <span
          className={classes.marker}
          data-scope="timeline"
          data-part="marker"
          data-color={markerColor}
          aria-hidden="true"
        >
          {icon ? <IconSvg name={icon} /> : null}
        </span>
        <div className={classes.head} data-scope="timeline" data-part="head">
          {hasContent(children) ? children : title}
          {hasContent(time) ? (
            <time
              className={classes.time}
              data-scope="timeline"
              data-part="time"
              dateTime={datetime || undefined}
            >
              {time}
            </time>
          ) : null}
        </div>
        {hasContent(description) ? (
          <div className={classes.body} data-scope="timeline" data-part="body">
            {description}
          </div>
        ) : null}
        {hasContent(card) ? (
          <div className={classes.card} data-scope="timeline" data-part="card">
            {card}
          </div>
        ) : null}
      </li>
    );
  },
);

TimelineItem.displayName = 'TimelineItem';

const BADGE_COLORS: readonly BadgeColor[] = [
  'primary',
  'secondary',
  'accent',
  'neutral',
  'success',
  'warning',
  'error',
  'info',
];

const LEVELS: readonly TimelineHeadingLevel[] = [2, 3, 4, 5, 6];

/** A part's data attributes and its extra classes. */
function usePart(name: TimelinePart) {
  const classes = useContext(TimelineContext);
  return { className: classes[name], 'data-scope': 'timeline', 'data-part': name } as const;
}

/** The sessions variant's days, each a heading and its devices. */
function TimelineDays({
  days,
  headingLevel,
  linkedLabel,
}: {
  days: ReadonlyArray<TimelineDay> | undefined;
  headingLevel: number;
  linkedLabel: string | undefined;
}) {
  const { t } = useTranslator();
  const linked = linkedLabel ?? t('Before sign-in · linked');
  const level = LEVELS.includes(headingLevel as TimelineHeadingLevel) ? headingLevel : 3;
  const Heading = `h${level}` as 'h3';
  const dayPart = usePart('day');
  const dayHeadPart = usePart('dayHead');
  const deviceListPart = usePart('deviceList');

  return (
    <>
      {(days ?? []).map((day, dayIndex) => (
        <li key={day.key ?? dayIndex} {...dayPart}>
          <Heading {...dayHeadPart}>
            <time dateTime={day.key || undefined}>{day.label}</time>
          </Heading>
          <ul {...deviceListPart}>
            {(Array.isArray(day.devices) ? day.devices : []).map((device, deviceIndex) => (
              <TimelineDeviceRow
                key={device.key ?? deviceIndex}
                device={device}
                linkedLabel={linked}
              />
            ))}
          </ul>
        </li>
      ))}
    </>
  );
}

function TimelineDeviceRow({
  device,
  linkedLabel,
}: {
  device: TimelineDevice;
  linkedLabel: string;
}) {
  const devicePart = usePart('device');
  const railPart = usePart('rail');
  const labelPart = usePart('deviceLabel');
  const listPart = usePart('sessionList');
  return (
    <li {...devicePart}>
      <span {...railPart} aria-hidden="true">
        {device.icon ? <IconSvg name={device.icon} /> : null}
      </span>
      <p {...labelPart}>{device.label}</p>
      <ol {...listPart}>
        {(Array.isArray(device.sessions) ? device.sessions : []).map((session, index) => (
          <TimelineSessionCard
            key={session.id ?? index}
            session={session}
            linkedLabel={linkedLabel}
          />
        ))}
      </ol>
    </li>
  );
}

function TimelineSessionCard({
  session,
  linkedLabel,
}: {
  session: TimelineSession;
  linkedLabel: string;
}) {
  const sessionPart = usePart('session');
  const headPart = usePart('sessionHead');
  const timePart = usePart('sessionTime');
  const badgePart = usePart('sessionBadge');
  const linkedPart = usePart('linked');
  const metaPart = usePart('sessionMeta');
  const metaItemPart = usePart('metaItem');
  const eventListPart = usePart('eventList');
  const eventPart = usePart('event');
  const eventTimePart = usePart('eventTime');
  const eventIconPart = usePart('eventIcon');
  const eventTitlePart = usePart('eventTitle');
  const badge = session.badge;
  const meta = Array.isArray(session.meta) ? session.meta : [];
  const events = Array.isArray(session.events) ? session.events : [];

  return (
    <li {...sessionPart} data-linked={session.linked ? '' : undefined}>
      <div {...headPart}>
        <time {...timePart} dateTime={session.datetime || undefined}>
          {session.time}
        </time>
        {badge?.label ? (
          <>
            {' '}
            <Badge
              {...badgePart}
              variant="soft"
              color={
                BADGE_COLORS.includes(badge.color as BadgeColor)
                  ? (badge.color as BadgeColor)
                  : 'neutral'
              }
              size="sm"
              leadingIcon={badge.icon}
            >
              {badge.label}
            </Badge>
          </>
        ) : null}
        {session.linked ? (
          <>
            {' '}
            <Badge {...linkedPart} variant="outline" color="neutral" size="sm" leadingIcon="link">
              {linkedLabel}
            </Badge>
          </>
        ) : null}
      </div>
      {meta.length > 0 ? (
        <ul {...metaPart}>
          {meta.map((fact, index) => (
            <li key={index} {...metaItemPart}>
              {fact.label ? (
                <>
                  {fact.label} <bdi>{fact.value}</bdi>
                </>
              ) : (
                fact.value
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {events.length > 0 ? (
        <ol {...eventListPart}>
          {events.map((event, index) => (
            <li key={event.id ?? index} {...eventPart}>
              <time {...eventTimePart} dateTime={event.datetime || undefined}>
                {event.time}
              </time>
              <span {...eventIconPart} aria-hidden="true">
                {event.icon ? <IconSvg name={event.icon} /> : null}
              </span>
              <span {...eventTitlePart}>{event.title}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </li>
  );
}
