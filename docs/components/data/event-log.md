---
title: EventLog
menu_order: 80
meta_description: The React EventLog component. A capped, newest-first log of live events with pausing, grouped repeats and translatable status text.
---

# EventLog

Shows live events as they happen, newest first, such as page views and goals on an analytics dashboard. It renders a `<div class="apui-event-log">` with a status line, a Pause button and an ordered list capped at `cap` rows. New rows arrive at most once per `interval`, and when events come fast, repeats are grouped into one row. Use it for a realtime feed; for a fixed history, use [Timeline](timeline.md).

**Since:** 2.2.

```ts
import { EventLog, eventLogStrings } from '@artisanpack-ui/react/data';
// or
import { EventLog, eventLogStrings } from '@artisanpack-ui/react';
```

## Usage

Pass the whole latest list of events as `entries` on every render. Ids the log has already taken in are skipped, so you don't need to work out which ones are new.

```tsx
import { useEffect, useState } from 'react';
import { EventLog, type EventLogEntry } from '@artisanpack-ui/react/data';

export function LiveVisitors() {
  const [events, setEvents] = useState<EventLogEntry[]>([]);

  useEffect(() => {
    const source = new EventSource('/api/analytics/stream');
    source.onmessage = (message) => {
      const event = JSON.parse(message.data) as EventLogEntry;
      setEvents((current) => [event, ...current].slice(0, 100));
    };
    return () => source.close();
  }, []);

  return <EventLog entries={events} />;
}
```

> **Note:** Every value in a row is set as text, never as HTML. Event names and pages come from visitors, so the server should send the time it received each event, never the client's, and limit how many events each push carries. Rows hold no visitor ids, IP addresses or user agents.

### Entries

| Key           | Type                                                     | Description                                                                                                          |
| ------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string \| number`                                       | Required. Unique per event.                                                                                          |
| `time`        | `string \| number \| Date`                               | Required. When it happened: an ISO string, epoch milliseconds or a `Date`.                                           |
| `type`        | `string`                                                 | Required. The event's kind, such as `pageview`. Part of the default group key and the row's `data-type`.             |
| `label`       | `string`                                                 | Required. What happened, translated: "Page view", "Goal completed".                                                  |
| `pluralLabel` | `string \| Partial<Record<Intl.LDMLPluralRule, string>>` | A group's word for several, such as "page views", or one per plural category. Without it a group repeats `label`.    |
| `target`      | `string`                                                 | The page, event name or goal it's about, such as `/pricing`.                                                         |
| `meta`        | `string[]`                                               | Short facts after it, such as the country code and the device class.                                                 |
| `icon`        | `string`                                                 | An icon name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). |
| `key`         | `string`                                                 | What counts as a repeat. Defaults to the `type` and `target` together.                                               |

### Pacing and grouping

`interval` is the least time between two inserts, so a burst of events never scrolls the list faster than people can read it. Above `groupAbove` events a minute, repeats (events with the same `key`) that come within `groupWindow` of each other become one group row, such as "+12 page views · last 10s". A new row is marked with `data-new` for `highlight` milliseconds.

```tsx
import { EventLog, type EventLogEntry } from '@artisanpack-ui/react/data';

export function BusyLog({ events }: { events: EventLogEntry[] }) {
  return (
    <EventLog
      entries={events}
      cap={30}
      interval={2000}
      groupAbove={30}
      groupWindow={15000}
      highlight={1500}
    />
  );
}
```

### Pausing

The log holds new rows back while the pointer is over the list (or over the new-events button), while focus is inside it, and while the user has paused it with the Pause button. Held-back rows wait behind an "N new events · Show" button. Show lets them in and moves focus to the Pause button. At most `cap` rows wait.

`paused` with `onPausedChange` controls the user's pause. Hovering still holds rows back without changing it. `defaultPaused` starts an uncontrolled log paused.

```tsx
import { useState } from 'react';
import { EventLog, type EventLogEntry } from '@artisanpack-ui/react/data';

export function PausableLog({ events }: { events: EventLogEntry[] }) {
  const [paused, setPaused] = useState(false);

  return <EventLog entries={events} paused={paused} onPausedChange={setPaused} />;
}
```

### Locale and time zone

`locale` formats the row times, counts and plurals, and `timeZone` sets the zone the times are shown in. Without them the log uses the `TranslationProvider`'s locale, then the browser's, and the browser's time zone.

### How rendering works

React renders the shell and the first rows. Then the behavior engine's controller takes the rows over and owns the list: React never renders rows again, so a re-render never fights it. Changes to `cap`, `interval`, `groupAbove`, `groupWindow`, `highlight`, `locale`, `timeZone` and `strings` still apply. Because the controller writes the rows, `classes` reaches only the shell parts; style the rows with `[data-scope='event-log'][data-part='item']` and the like.

```css
.apui-event-log [data-scope='event-log'][data-part='item'][data-type='goal'] {
  font-weight: 600;
}
```

## Props

| Prop             | Type                                    | Default                                                | Description                                                                                      |
| ---------------- | --------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `entries`        | `ReadonlyArray<EventLogEntry>`          | —                                                      | The events. Pass the whole latest list on every render; ids already taken in are skipped.        |
| `cap`            | `number`                                | `50`                                                   | Rows kept. While paused, at most this many wait.                                                 |
| `interval`       | `number`                                | `1000`                                                 | The least milliseconds between two inserts.                                                      |
| `groupAbove`     | `number`                                | `60`                                                   | Events a minute over which repeats are grouped.                                                  |
| `groupWindow`    | `number`                                | `10000`                                                | How far apart repeats can be, in milliseconds, and still group.                                  |
| `highlight`      | `number`                                | `1000`                                                 | How long a new row is marked new (`data-new`), in milliseconds.                                  |
| `paused`         | `boolean`                               | —                                                      | The user's pause, controlled. Pair it with `onPausedChange`. Unset, the log keeps its own pause. |
| `defaultPaused`  | `boolean`                               | `false`                                                | The user's pause to start with, when `paused` is unset.                                          |
| `locale`         | `string`                                | the `TranslationProvider`'s locale, then the browser's | BCP 47 locale for times, counts and plurals.                                                     |
| `timeZone`       | `string`                                | the browser's                                          | IANA time zone the row times are shown in.                                                       |
| `strings`        | `EventLogStrings`                       | —                                                      | Replacement text, by name. See [Translated text](#translated-text).                              |
| `onPausedChange` | `(paused: boolean) => void`             | —                                                      | See [Callbacks](#callbacks).                                                                     |
| `classes`        | `Partial<Record<EventLogPart, string>>` | —                                                      | Extra classes per shell [part](#parts). `classes.root` is merged with `className`.               |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. EventLog takes no `children`.

## Controlled and uncontrolled

| Value        | Controlled prop | Default prop    | Change callback  | Payload   |
| ------------ | --------------- | --------------- | ---------------- | --------- |
| User's pause | `paused`        | `defaultPaused` | `onPausedChange` | `boolean` |

When controlled, the log goes back to `paused` if you don't accept a change, even though the button click paused it for a moment.

## Callbacks

| Callback         | Payload           | Description                                                                                                               |
| ---------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `onPausedChange` | `paused: boolean` | The Pause button or Show changed the user's pause. Hovering and focus don't call it, and setting `paused` doesn't either. |

DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a shell part with `classes`. The root carries the `.apui-event-log` class, and every part carries a `data-part` attribute you can target in CSS (the names stay camelCase there, such as `data-part="pauseTrigger"`). The root carries `data-paused` while new rows are held back.

| Part           | Element  | Description                                                                                            |
| -------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `root`         | `div`    | The log, `.apui-event-log`.                                                                            |
| `toolbar`      | `div`    | The status and the Pause button, on one row.                                                           |
| `status`       | `p`      | The rate ("About 24 events a minute · grouping repeats"), or why it's paused and how many are waiting. |
| `pauseTrigger` | `button` | Pauses and resumes: an outline, neutral, extra-small button. `data-paused` while the user paused it.   |
| `pauseIcon`    | `span`   | The pause icon, shown while running. `aria-hidden`.                                                    |
| `resumeIcon`   | `span`   | The play icon, shown while the user paused it. `aria-hidden`.                                          |
| `pauseLabel`   | `span`   | The Pause button's text.                                                                               |
| `newTrigger`   | `button` | "8 new events · Show": a soft, primary, extra-small button, there only while rows are waiting.         |
| `newLabel`     | `span`   | The new-events button's text.                                                                          |
| `list`         | `ol`     | The rows, newest first, named with `strings.label`. The controller owns its children.                  |
| `empty`        | `p`      | Shown while there are no rows.                                                                         |

The controller writes each row with these parts, which you style with `data-part` selectors only:

| Part     | Element  | Description                                                                                            |
| -------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `item`   | `li`     | One row: `data-kind` (`event` or `group`), `data-type` (the event's type), `data-new` while new.       |
| `time`   | `time`   | When it happened, in the locale and time zone, with `datetime`. A group shows its newest event's time. |
| `icon`   | `span`   | The entry's icon. `aria-hidden`.                                                                       |
| `what`   | `span`   | The label and target.                                                                                  |
| `label`  | `strong` | What happened, or a group's "+12 page views".                                                          |
| `target` | `bdi`    | The page or event name, isolated so a path stays left to right.                                        |
| `meta`   | `span`   | The meta facts, each in a `bdi`, or a group's span ("last 10s").                                       |

## Functions

### eventLogStrings

```ts
function eventLogStrings(t: TranslateFunction): EventLogStrings;
```

Returns EventLog's built-in strings passed through a translator, such as the `t` from [`useTranslator()`](../../translations.md#translating-your-own-text). The counted strings carry their plural forms separated by `|`, which the log picks by the locale's plural rules. EventLog calls it itself; use it to start from the translated defaults when you replace some of them.

```tsx
import { useTranslator } from '@artisanpack-ui/react';
import { EventLog, eventLogStrings, type EventLogEntry } from '@artisanpack-ui/react/data';

export function SignupLog({ events }: { events: EventLogEntry[] }) {
  const { t } = useTranslator();
  const strings = { ...eventLogStrings(t), empty: t('No signups yet.') };

  return <EventLog entries={events} strings={strings} />;
}
```

## Translated text

`strings` replaces any of these by name. Keys you leave out keep their translated defaults, and [`TranslationProvider`](../../translations.md) translates the defaults app-wide. The counted strings (`rate`, `showNew`) take their forms separated by `|`, or one key per plural category with the category as a suffix, such as `rateOne` or `rateFew`.

| Name         | Default English                                               | Where it shows                                   |
| ------------ | ------------------------------------------------------------- | ------------------------------------------------ |
| `label`      | `Recent events, newest first`                                 | The list's accessible name.                      |
| `pause`      | `Pause updates`                                               | The Pause button while running.                  |
| `resume`     | `Resume`                                                      | The Pause button while the user paused it.       |
| `rate`       | `About {count} event a minute\|About {count} events a minute` | The status while running.                        |
| `waiting`    | `Waiting for events`                                          | The status before any events.                    |
| `grouping`   | `{status} · grouping repeats`                                 | The status while repeats are grouped.            |
| `paused`     | `Paused`                                                      | The status while the user paused it.             |
| `pausedNew`  | `Paused · {count} new`                                        | The same, with rows waiting.                     |
| `reading`    | `Paused while you read`                                       | The status while hover or focus holds rows back. |
| `readingNew` | `Paused while you read · {count} new`                         | The same, with rows waiting.                     |
| `showNew`    | `{count} new event · Show\|{count} new events · Show`         | The new-events button.                           |
| `group`      | `+{count} {label}`                                            | A group row's label.                             |
| `groupSpan`  | `last {duration}`                                             | A group row's span.                              |
| `empty`      | `No events yet. New ones appear here as they happen.`         | Shown while there are no rows.                   |

## Types

```ts
import type {
  EventLogEntry,
  EventLogPart,
  EventLogProps,
  EventLogStrings,
} from '@artisanpack-ui/react/data';
```

| Type              | Description                                                                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EventLogProps`   | The component's props.                                                                                                                                |
| `EventLogEntry`   | One event. See [Entries](#entries).                                                                                                                   |
| `EventLogStrings` | `Partial<Record<string, string>>`: replacement strings by name.                                                                                       |
| `EventLogPart`    | `'root' \| 'toolbar' \| 'status' \| 'pauseTrigger' \| 'pauseIcon' \| 'resumeIcon' \| 'pauseLabel' \| 'newTrigger' \| 'newLabel' \| 'list' \| 'empty'` |

## Accessibility

| Keys             | Action                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `Tab`            | Reaches the Pause button, then the new-events button while there is one. There are no single-key shortcuts.                   |
| `Enter`, `Space` | On the Pause button, pauses or resumes. On the new-events button, shows the waiting rows and moves focus to the Pause button. |

- The rows are an ordered list named "Recent events, newest first". It isn't a live region and new rows are never announced: the status line and the Pause button's name say when it's paused.
- Nothing moves under the reader: the log pauses while the pointer is over the list or the new-events button, and new rows wait behind that button. The rows hold nothing to focus, so keyboard and screen reader users pause with the Pause button.
- Rows come in at most once per `interval`. Their highlight is a tint, and under reduced motion it ends without a fade.
- Focus never falls to the page: when the new-events button goes, focus moves to the Pause button.
- Times use `<time>` elements. Targets and meta facts are in `<bdi>`, so paths and codes stay left to right in RTL.
- Every value is set as text.
- Text keeps 4.5:1 contrast on the surface and on a new row's tint, in every theme. In forced colors a new row is outlined.

## Related

- [EventLog in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/event-log): anatomy, tokens and live examples.
- [Timeline](timeline.md) for a fixed history of events.
- [LiveIndicator](../feedback/live-indicator.md) to show that a dashboard is receiving live data.
- [KpiCard](kpi-card.md) and [Chart](chart.md) for the figures beside a live log.
- [Translations](../../translations.md) for the status text.
