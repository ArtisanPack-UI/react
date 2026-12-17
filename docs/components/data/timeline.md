---
title: Timeline
menu_order: 200
meta_description: The React Timeline and TimelineItem components. Events in order with markers, times and cards, plus a sessions view grouped by day and device.
---

# Timeline

Shows events in order, such as an activity feed or an order history. It renders an ordered list, `<ol class="apui-timeline">`, with one `<li>` per event: a marker, a head (what happened and when), muted detail and an optional card. Pass events as data with `items`, compose them with `TimelineItem` children, or both. The `sessions` variant shows one person's sessions instead, grouped by day and device.

```ts
import { Timeline, TimelineItem, groupTimelineSessions } from '@artisanpack-ui/react/data';
// or
import { Timeline, TimelineItem, groupTimelineSessions } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Timeline, type TimelineItemData } from '@artisanpack-ui/react/data';

const events: TimelineItemData[] = [
  {
    title: 'Order placed',
    time: 'May 2, 9:14 AM',
    datetime: '2026-05-02T09:14',
    icon: 'shopping-cart',
  },
  {
    title: 'Payment captured',
    time: 'May 2, 9:15 AM',
    datetime: '2026-05-02T09:15',
    icon: 'credit-card',
    color: 'success',
  },
  {
    title: 'Shipped',
    time: 'May 3',
    datetime: '2026-05-03',
    icon: 'truck',
    color: 'info',
    description: 'UPS 1Z999AA10123456784',
  },
];

export function OrderHistory() {
  return <Timeline items={events} label="Order history" />;
}
```

`time` is shown as written. Pass `datetime` with the machine-readable value (ISO 8601) for the `<time>` element.

### Composition

`TimelineItem` children take the same props as an `items` entry. Its `children` replace `title` with markup, and `card` takes any node. Children render after any `items`.

```tsx
import { Timeline, TimelineItem } from '@artisanpack-ui/react/data';

export function Activity() {
  return (
    <Timeline label="Activity">
      <TimelineItem
        icon="message-circle"
        time="2h ago"
        datetime="2026-11-25T08:00"
        card="Looks great. Can we swap the hero image before launch?"
      >
        <strong>Olivia Rhye</strong> commented on <a href="/tasks/42">Homepage copy</a>
      </TimelineItem>
      <TimelineItem icon="check" color="success" title="Task completed" time="Yesterday" />
    </Timeline>
  );
}
```

### Dots and cards

`variant="dot"` swaps icon markers for small dots, for a compact history. `card` adds a sunken box under the head, such as a comment.

```tsx
import { Timeline } from '@artisanpack-ui/react/data';

export function DraftHistory() {
  return (
    <Timeline
      variant="dot"
      items={[
        { title: 'Draft saved', time: '10:02' },
        {
          title: 'Review requested',
          time: '10:30',
          color: 'warning',
          card: 'Please check the pricing table.',
        },
        { title: 'Published', time: '11:15', color: 'success' },
      ]}
    />
  );
}
```

### Sessions

`variant="sessions"` renders `days` in place of `items` and `children`: one person's sessions, newest first, with a heading per day, a rail per device, a small card per session (time, badge, facts) and its events nested under it. A session from before sign-in that was linked to the person is dashed and labeled "Before sign-in · linked". Build `days` with [`groupTimelineSessions`](#grouptimelinesessions). `headingLevel` sets the day headings' level, to fit the page's outline.

```tsx
import { Timeline, groupTimelineSessions } from '@artisanpack-ui/react/data';

const days = groupTimelineSessions(
  [
    {
      id: 's2',
      start: '2026-12-14T13:40:00Z',
      end: '2026-12-14T13:52:00Z',
      device: { key: 'desktop-chrome', label: 'Desktop · Chrome · macOS', icon: 'monitor' },
      badge: { label: 'Signup · $240', icon: 'circle-check', color: 'success' },
      meta: ['Organic search', { label: 'Landing page', value: '/pricing' }],
      events: [
        { time: '2026-12-14T13:41:00Z', title: 'Viewed pricing', icon: 'eye' },
        { time: '2026-12-14T13:50:00Z', title: 'Signed up', icon: 'user-plus' },
      ],
    },
    {
      id: 's1',
      start: '2026-12-13T09:05:00Z',
      device: { key: 'phone-safari', label: 'Phone · Safari · iOS', icon: 'smartphone' },
      linked: true,
      meta: ['Newsletter'],
    },
  ],
  { locale: 'en-US', timeZone: 'America/New_York' },
);

export function PersonSessions() {
  return <Timeline variant="sessions" days={days} headingLevel={3} label="Sessions" />;
}
```

Every value in `days` is rendered as text: pages, sources and event names are visitor-controlled.

## Props

| Prop           | Type                                    | Default                                 | Description                                                                                                                                                   |
| -------------- | --------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `TimelineItemData[]`                    | —                                       | The events as data, rendered as TimelineItems before `children`.                                                                                              |
| `children`     | `ReactNode`                             | —                                       | `TimelineItem` children, rendered after `items`.                                                                                                              |
| `variant`      | `'icon' \| 'dot' \| 'sessions'`         | `'icon'`                                | Icon markers, small dots for a compact history, or `sessions`, which renders `days` in place of `items` and `children`. Emitted as `data-variant`. Since 2.2. |
| `days`         | `ReadonlyArray<TimelineDay>`            | —                                       | With `variant="sessions"`, the days to show, newest first. Build them with `groupTimelineSessions`. Since 2.2.                                                |
| `headingLevel` | `2 \| 3 \| 4 \| 5 \| 6`                 | `3`                                     | With `variant="sessions"`, the heading level of each day. Other values fall back to 3.                                                                        |
| `linkedLabel`  | `string`                                | `'Before sign-in · linked'`, translated | With `variant="sessions"`, the label on a session from before sign-in that was linked to the person. Since 2.2.                                               |
| `label`        | `string`                                | —                                       | The list's accessible name, set as `aria-label`.                                                                                                              |
| `classes`      | `Partial<Record<TimelinePart, string>>` | —                                       | Extra classes per [part](#parts), its items' parts included. They apply to `items` and composed children alike. `classes.root` is merged with `className`.    |

`className`, `style`, `ref` and every other native `<ol>` attribute go to the root `<ol>`. Name the list with `label`: a passed `aria-label` is replaced by it. Timeline has no callbacks of its own.

## Parts

Pass extra classes to a part with Timeline's `classes`. The root carries the `.apui-timeline` class, and every other part carries `data-scope="timeline"` and a `data-part` attribute you can also target in CSS.

| Part           | Element   | Description                                                             |
| -------------- | --------- | ----------------------------------------------------------------------- |
| `root`         | `ol`      | The list, `.apui-timeline`.                                             |
| `item`         | `li`      | One event.                                                              |
| `marker`       | `span`    | The icon or dot, with `data-color`. `aria-hidden`.                      |
| `head`         | `div`     | What happened, then the time.                                           |
| `time`         | `time`    | When, with `datetime`.                                                  |
| `body`         | `div`     | The muted description.                                                  |
| `card`         | `div`     | The sunken box under the head.                                          |
| `day`          | `li`      | Sessions: one day.                                                      |
| `dayHead`      | `h2`–`h6` | Sessions: the day's heading, at `headingLevel`, with a `<time>` inside. |
| `deviceList`   | `ul`      | Sessions: the day's devices.                                            |
| `device`       | `li`      | Sessions: one device.                                                   |
| `rail`         | `span`    | Sessions: the device's rail and icon. `aria-hidden`. Mirrors in RTL.    |
| `deviceLabel`  | `p`       | Sessions: the device's name.                                            |
| `sessionList`  | `ol`      | Sessions: the device's sessions.                                        |
| `session`      | `li`      | Sessions: one session card, with `data-linked` when linked.             |
| `sessionHead`  | `div`     | Sessions: the time, the badge and the linked label.                     |
| `sessionTime`  | `time`    | Sessions: the start and end.                                            |
| `sessionBadge` | `span`    | Sessions: the session's badge, a soft [Badge](badge.md).                |
| `linked`       | `span`    | Sessions: the linked label, an outline Badge with a link icon.          |
| `sessionMeta`  | `ul`      | Sessions: the facts.                                                    |
| `metaItem`     | `li`      | Sessions: one fact. A labeled value sits in a `<bdi>`.                  |
| `eventList`    | `ol`      | Sessions: the session's events.                                         |
| `event`        | `li`      | Sessions: one event.                                                    |
| `eventTime`    | `time`    | Sessions: the event's time.                                             |
| `eventIcon`    | `span`    | Sessions: the event's icon. `aria-hidden`.                              |
| `eventTitle`   | `span`    | Sessions: what happened.                                                |

## TimelineItem

One event of a Timeline. It renders an `<li>` and must be a child of `Timeline` (or another `<ol>` or `<ul>`). It has no `classes` prop: its parts take their extra classes from the parent Timeline's `classes`.

### TimelineItem props

| Prop          | Type                                                                                               | Default | Description                                                               |
| ------------- | -------------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| `title`       | `ReactNode`                                                                                        | —       | What happened: the head. `children` replace it.                           |
| `children`    | `ReactNode`                                                                                        | —       | Replaces `title` in the head. The time still follows it.                  |
| `time`        | `ReactNode`                                                                                        | —       | When, as shown, such as "2h ago".                                         |
| `datetime`    | `string`                                                                                           | —       | When, machine-readable (ISO 8601), for the `<time>` element's `datetime`. |
| `icon`        | `string`                                                                                           | —       | A registry icon name for the marker.                                      |
| `color`       | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | —       | Tints the marker. Unknown values are ignored.                             |
| `description` | `ReactNode`                                                                                        | —       | Muted detail under the head.                                              |
| `card`        | `ReactNode`                                                                                        | —       | A sunken box under the head, such as a comment.                           |

`className`, `style`, `ref` and every other native `<li>` attribute go to the `<li>`. TimelineItem has no callbacks of its own.

## Functions

### groupTimelineSessions

**Since:** 2.2.

```ts
function groupTimelineSessions(
  sessions: ReadonlyArray<TimelineSessionInput>,
  options?: TimelineSessionOptions,
): TimelineDay[];
```

Re-exported from `@artisanpack-ui/behavior`. It turns a flat list of sessions into Timeline's `days`, so every stack groups, orders and words them the same:

- Days come newest first, named with the full date style in the locale and time zone ("Monday, December 14, 2026").
- Within a day, devices are ordered by their newest session. Within a device, sessions are newest first. Within a session, events are oldest first, as they happened.
- A session's time is its start and end on that day's clock ("1:40 – 1:52 PM").
- Sessions without a valid `start`, and events without a valid `time` or a `title`, are left out.

| Option     | Type     | Default       | Description                                   |
| ---------- | -------- | ------------- | --------------------------------------------- |
| `locale`   | `string` | the runtime's | A BCP 47 locale for the day names and times.  |
| `timeZone` | `string` | the browser's | The IANA time zone the days and times are in. |

> **Note:** Under server-side rendering (Inertia SSR, for example), pass the same explicit `timeZone` (the user's, sent from your server) and `locale` on the server and in the browser. `useTranslator().locale` works only inside a `TranslationProvider` given a `locale`: without one it is `undefined` and the runtime's locale applies. Otherwise the server's time zone and locale word, and can group, the days and times differently from the browser's, and React reports a hydration mismatch. Or call `groupTimelineSessions` only in the browser, such as in an effect.

Each input session takes `id`, `start` and `device` (`{ key?, label, icon? }`), and optionally `end`, `badge` (`{ label, icon?, color? }`), `linked`, `meta` (strings, or `{ label, value }` pairs) and `events` (`{ id?, time, title, icon? }`). Times take an ISO string, epoch milliseconds or a `Date`. Name a device by its class, browser family and OS, never a raw user agent.

## Translated text

The sessions variant's linked label, "Before sign-in · linked", goes through the [`TranslationProvider`](../../translations.md), so a catalogue translates it app-wide. `linkedLabel` wins over the catalogue. `groupTimelineSessions` words days and times through `Intl` in its `locale`.

## Types

```ts
import type {
  TimelineColor,
  TimelineDay,
  TimelineDevice,
  TimelineHeadingLevel,
  TimelineItemData,
  TimelineItemProps,
  TimelinePart,
  TimelineProps,
  TimelineSession,
  TimelineSessionEvent,
  TimelineSessionInput,
  TimelineSessionOptions,
  TimelineVariant,
} from '@artisanpack-ui/react/data';
```

| Type                     | Description                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| `TimelineProps`          | Timeline's props.                                                                          |
| `TimelineItemProps`      | TimelineItem's props: `TimelineItemData` plus native `<li>` attributes.                    |
| `TimelineItemData`       | One entry in `items`: `title`, `time`, `datetime`, `icon`, `color`, `description`, `card`. |
| `TimelineVariant`        | `'icon' \| 'dot' \| 'sessions'`                                                            |
| `TimelineColor`          | The eight semantic colors.                                                                 |
| `TimelineHeadingLevel`   | `2 \| 3 \| 4 \| 5 \| 6`                                                                    |
| `TimelinePart`           | The 26 part names listed in [Parts](#parts).                                               |
| `TimelineDay`            | One day in `days`: `{ key, label, devices }`. `key` is the ISO date.                       |
| `TimelineDevice`         | A device's sessions on one day: `{ key, label, icon?, sessions }`.                         |
| `TimelineSession`        | A session ready to render: `{ id, time, datetime, badge?, linked, meta, events }`.         |
| `TimelineSessionEvent`   | An event row in a session: `{ id, time, datetime, title, icon? }`.                         |
| `TimelineSessionInput`   | A session as you pass it to `groupTimelineSessions`.                                       |
| `TimelineSessionOptions` | `groupTimelineSessions`'s options: `locale`, `timeZone`.                                   |

## Accessibility

Timeline has no keyboard behavior of its own. Links and buttons inside items keep theirs.

- It's an ordered list, so the count and position are announced. Give it a `label` when the page has more than one list.
- Times use `<time>` elements. Pass `datetime` for the machine-readable value.
- Markers are decorative and hidden: say what happened in the head, never only with an icon or color.
- Times and body text keep a 4.5:1 contrast (`--apui-text-muted`).
- In the sessions variant, days are headings at `headingLevel`, so a screen reader can move day by day. Devices, sessions and events are nested lists, so counts and positions are announced.
- A linked session is labeled "Before sign-in · linked", never only dashed. Device and event icons are decorative and hidden.
- Paths and other labeled values sit in `<bdi>`, so they stay left to right in RTL.

## Related

- [Timeline in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/timeline): anatomy, tokens and live examples.
- [EventLog](event-log.md) for a live stream of events.
- [Steps](../navigation/steps.md) for progress through a flow.
- [Avatar](avatar.md) for people in an activity feed.
- [Translations](../../translations.md) for the linked label.
