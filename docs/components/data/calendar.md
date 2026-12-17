---
title: Calendar
menu_order: 30
meta_description: The React Calendar component. Events on a month grid, a week, a day or an agenda list, with navigation, categories, links and a details dialog.
---

# Calendar

Shows events on a month grid, a week, a day or an agenda list. It renders a `<div class="apui-calendar">` with a toolbar (Today, previous and next buttons, the title, view tabs and an optional New event button), the view's body, and a legend of event categories. Clicking an event opens a [Dialog](../layout/dialog.md) with its details, or follows its link. The days, titles and labels come from the shared behavior package, so the calendar matches the Livewire and Vue ones, with names from `Intl` in the locale.

For picking a date in a form, use [DatePicker](../form/date-picker.md).

```ts
import { Calendar } from '@artisanpack-ui/react/data';
// or
import { Calendar } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Calendar, type CalendarEvent } from '@artisanpack-ui/react/data';

const events: CalendarEvent[] = [
  {
    id: 1,
    start: '2026-11-02T09:00',
    end: '2026-11-02T10:00',
    title: 'Team meeting',
    color: 'error',
    category: 'Marketing',
    description: 'Weekly sync with the marketing team.',
  },
  {
    id: 2,
    start: '2026-11-03T10:00',
    end: '2026-11-03T12:00',
    title: 'Marketing course',
    color: 'info',
    category: 'Learning',
  },
  { id: 3, start: '2026-11-05', title: 'Anna’s birthday', color: 'accent', category: 'People' },
  {
    id: 4,
    start: '2026-11-16',
    end: '2026-11-18',
    title: 'Trade show',
    color: 'warning',
    category: 'Travel',
  },
];

export function TeamCalendar() {
  return <Calendar events={events} date="2026-11-01" />;
}
```

Without `date`, the calendar opens on today. Without `view`, it opens on the month.

### Events

Each event needs a `title` and a `start`. Dates are ISO strings or `Date` objects.

- `start: '2026-11-05'` is an all-day event. `start: '2026-11-02T09:00'` is a timed one.
- `end` is inclusive for dates, so `start: '2026-11-16', end: '2026-11-18'` covers three days. A timed event that ends at 00:00 ends the day before.
- A time with `Z` or an offset, such as `2026-11-02T14:00Z`, is converted to `timeZone`. A time without one is used as written.
- `allDay: true` makes an event all day even when `start` has a time.
- `color` tints the event. An unknown color falls back to `primary`.
- `category` shows in the legend, the agenda and the event's accessible name. Events with the same category should share a color.
- `description` shows in the details dialog.
- `href` makes the event a link instead of a button. Unsafe URL schemes are dropped. A link event doesn't open the details dialog or call `onEventClick`.

| Key             | Type                                                                                               | Description                                                                                          |
| --------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `id`            | `string \| number`                                                                                 | A stable id. Defaults to the list index.                                                             |
| `start`         | `string \| Date`                                                                                   | Required (or the 2.x `date`). `YYYY-MM-DD` for an all-day event, `YYYY-MM-DDTHH:mm` for a timed one. |
| `end`           | `string \| Date`                                                                                   | The end. Inclusive for dates.                                                                        |
| `title`         | `string`                                                                                           | Required. What the event is.                                                                         |
| `color`         | `'primary' \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'neutral'` | The tint. Defaults to `primary`.                                                                     |
| `allDay`        | `boolean`                                                                                          | All day even when `start` has a time.                                                                |
| `category`      | `string`                                                                                           | Shown in the legend, the agenda and the accessible name.                                             |
| `description`   | `string`                                                                                           | Shown in the details dialog.                                                                         |
| `href`          | `string`                                                                                           | Makes the event a link.                                                                              |
| `date`          | `string \| Date`                                                                                   | Deprecated 2.x key for `start`.                                                                      |
| `endDate`       | `string \| Date`                                                                                   | Deprecated 2.x key for `end`.                                                                        |
| `[key: string]` | `unknown`                                                                                          | Anything else, kept on the event passed to `onEventClick` and `renderEventDetails`.                  |

### Views

The view tabs switch between `month`, `week`, `day` and `agenda`. The month grid shows up to `maxEvents` events per day, then a "+N more" button that opens that day. The week and day views show each day's events with their time range. The agenda is a list of the shown month's days that have events, each under its date as a heading. With no events, it shows "No events".

Previous and next move by the view's period: a month, a week or a day. Today jumps back to today.

### Controlling the view and date

`view` with `onViewChange`, and `date` (`YYYY-MM-DD`) with `onDateChange`, control the calendar. Left unset, it tracks them itself and still calls the callbacks. Use them to load the events for the shown period.

```tsx
import { useEffect, useState } from 'react';
import { Calendar, type CalendarEvent, type CalendarView } from '@artisanpack-ui/react/data';

export function BookingCalendar() {
  const [view, setView] = useState<CalendarView>('week');
  const [date, setDate] = useState('2026-11-02');
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    fetch(`/api/events?view=${view}&date=${date}`)
      .then((response) => response.json())
      .then(setEvents);
  }, [view, date]);

  return (
    <Calendar
      view={view}
      onViewChange={setView}
      date={date}
      onDateChange={setDate}
      events={events}
    />
  );
}
```

### Event details

By default, clicking an event calls `onEventClick` and opens a Dialog titled with the event's title, with its full date and time, its category as a [Badge](badge.md) and its description. `renderEventDetails` replaces the dialog's body. Set `details={false}` to skip the dialog and handle `onEventClick` yourself.

```tsx
import { Calendar, type CalendarEvent } from '@artisanpack-ui/react/data';

export function EditableCalendar({
  events,
  openDrawer,
}: {
  events: CalendarEvent[];
  openDrawer: (event: CalendarEvent) => void;
}) {
  return (
    <>
      <Calendar
        events={events}
        renderEventDetails={(event) => (
          <>
            <p>{event.description}</p>
            <a href={`/events/${event.id}/edit`}>Edit event</a>
          </>
        )}
      />
      <Calendar events={events} details={false} onEventClick={openDrawer} />
    </>
  );
}
```

### Creating events

`creatable` adds a New event button to the toolbar. It calls `onCreate` with the shown date. Open your own form from it.

```tsx
import { Calendar, type CalendarEvent } from '@artisanpack-ui/react/data';

export function RoomCalendar({
  events,
  openNewEventForm,
}: {
  events: CalendarEvent[];
  openNewEventForm: (date: string) => void;
}) {
  return <Calendar events={events} creatable onCreate={openNewEventForm} />;
}
```

### Locale, time zone and week start

`locale` sets the month and weekday names and the first day of the week. It defaults to the `TranslationProvider`'s locale, else `en-US`. `timeZone` sets which date is today and converts times that carry `Z` or an offset. `weekStartsOn` overrides the first day of the week, from 0 (Sunday) to 6. `today` sets the date marked as today, which helps in tests and demos.

```tsx
import { Calendar, type CalendarEvent } from '@artisanpack-ui/react/data';

export function ParisCalendar({ events }: { events: CalendarEvent[] }) {
  return <Calendar events={events} locale="fr-FR" timeZone="Europe/Paris" weekStartsOn={1} />;
}
```

### Labels

`labels` replaces built-in text. Keys you leave out keep their translated defaults. See [Translated text](#translated-text) for the keys.

```tsx
import { Calendar, type CalendarEvent } from '@artisanpack-ui/react/data';

export function RoomBookings({ events }: { events: CalendarEvent[] }) {
  return <Calendar events={events} labels={{ newEvent: 'Book a room', empty: 'Nothing booked' }} />;
}
```

## Props

| Prop                 | Type                                     | Default                                            | Description                                                                                                |
| -------------------- | ---------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `view`               | `'month' \| 'week' \| 'day' \| 'agenda'` | `'month'`                                          | The view. Controlled with `onViewChange`; uncontrolled when unset. Emitted as `data-view`.                 |
| `date`               | `string`                                 | today                                              | The date the view shows, `YYYY-MM-DD`. Controlled with `onDateChange`; uncontrolled when unset.            |
| `today`              | `string`                                 | the current date in `timeZone`                     | The date marked as today, `YYYY-MM-DD`.                                                                    |
| `events`             | `readonly CalendarEvent[]`               | `[]`                                               | The events. See [Events](#events).                                                                         |
| `weekStartsOn`       | `number`                                 | the locale's first day                             | The first day of the week, 0 (Sunday) to 6.                                                                |
| `locale`             | `string`                                 | the `TranslationProvider`'s locale, else `'en-US'` | BCP 47 locale for names and the first day of the week.                                                     |
| `timeZone`           | `string`                                 | `'UTC'`                                            | IANA time zone for today and for times with `Z` or an offset.                                              |
| `maxEvents`          | `number`                                 | `2`                                                | Events a month cell shows before "+N more".                                                                |
| `creatable`          | `boolean`                                | `false`                                            | Shows a New event button that calls `onCreate`.                                                            |
| `details`            | `boolean`                                | `true`                                             | Clicking an event opens a Dialog with its details.                                                         |
| `renderEventDetails` | `(event: CalendarEvent) => ReactNode`    | —                                                  | Replaces the details Dialog's body. The dialog keeps the event's title and full date and time.             |
| `labels`             | `Partial<CalendarLabels>`                | —                                                  | Built-in text. Keys you leave out keep their translated defaults. See [Translated text](#translated-text). |
| `classes`            | `Partial<Record<CalendarPart, string>>`  | —                                                  | Extra classes per [part](#parts). `classes.root` is merged with `className`.                               |
| `onViewChange`       | `(view: CalendarView) => void`           | —                                                  | See [Callbacks](#callbacks).                                                                               |
| `onDateChange`       | `(date: string) => void`                 | —                                                  | See [Callbacks](#callbacks).                                                                               |
| `onEventClick`       | `(event: CalendarEvent) => void`         | —                                                  | See [Callbacks](#callbacks).                                                                               |
| `onCreate`           | `(date: string) => void`                 | —                                                  | See [Callbacks](#callbacks).                                                                               |

Calendar also takes the props listed in [Deprecated props](#deprecated-props).

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. A passed `id` becomes the root's id and the prefix of its parts' ids; without one, the calendar generates one.

## Controlled and uncontrolled

| Value | Controlled prop | Default prop | Change callback | Payload                |
| ----- | --------------- | ------------ | --------------- | ---------------------- |
| View  | `view`          | —            | `onViewChange`  | `CalendarView`         |
| Date  | `date`          | —            | `onDateChange`  | `string`, `YYYY-MM-DD` |

Calendar has no `defaultView` or `defaultDate`. Leave `view` and `date` unset to let it keep its own (starting on the month and today), and it still calls the callbacks. Pass them to control it.

## Callbacks

| Callback       | Payload                | Description                                                                                           |
| -------------- | ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `onViewChange` | `view: CalendarView`   | A view tab was chosen, or "+N more" opened the day view.                                              |
| `onDateChange` | `date: string`         | Today, previous, next or "+N more" moved the shown date.                                              |
| `onEventClick` | `event: CalendarEvent` | An event button was chosen. Not called for events with `href`. `event` is the event as you passed it. |
| `onCreate`     | `date: string`         | The New event button was chosen. Carries the shown date.                                              |

Calendar omits the native `onChange` from its root (the deprecated `onChange` below takes its place). Other DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-calendar` class, and every other part carries a `data-part` attribute you can also target in CSS. Multi-word parts are kebab-case there, such as `todayTrigger` as `data-part="today-trigger"`.

| Part              | Element         | Description                                                                                                  |
| ----------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| `root`            | `div`           | The calendar, `.apui-calendar`.                                                                              |
| `toolbar`         | `div`           | The buttons, title and view tabs.                                                                            |
| `todayTrigger`    | `button`        | The Today button, a `Button`.                                                                                |
| `previousTrigger` | `button`        | The previous button, a `Button`.                                                                             |
| `nextTrigger`     | `button`        | The next button, a `Button`.                                                                                 |
| `title`           | `h2`            | The shown period, such as "November 2026". A polite live region.                                             |
| `viewTabs`        | `div`           | The segmented view tabs, `.apui-tabs`.                                                                       |
| `createTrigger`   | `button`        | The New event button, a `Button`. Only rendered with `creatable`.                                            |
| `body`            | `div`           | The view's body, the tabs' `role="tabpanel"`.                                                                |
| `grid`            | `div` or `ul`   | The `role="grid"` in the month, week and day views, or the agenda list.                                      |
| `row`             | `div` or `li`   | A week row or the weekday header row, or an agenda day.                                                      |
| `weekday`         | `div` or `h3`   | A column header, or an agenda day's date heading.                                                            |
| `cell`            | `div` or `ul`   | A day's `role="gridcell"`, with `data-date`, `data-today` and `data-outside`. Or an agenda day's event list. |
| `date`            | `span`          | The day number in a month cell or a week or day column header.                                               |
| `event`           | `button` or `a` | An event, with `data-color` and `data-event-key`.                                                            |
| `eventTime`       | `span`          | The event's time or range.                                                                                   |
| `eventTitle`      | `span`          | The event's title.                                                                                           |
| `more`            | `button`        | The "+N more" button.                                                                                        |
| `legend`          | `ul`            | The categories. Only rendered when events have categories.                                                   |
| `legendItem`      | `li`            | One category, with `data-color`.                                                                             |

## Translated text

`labels` overrides any of these. [`TranslationProvider`](../../translations.md) translates the defaults app-wide, and a key you pass in `labels` wins over the catalogue.

| Key        | Default                                | Description                                                                   |
| ---------- | -------------------------------------- | ----------------------------------------------------------------------------- |
| `today`    | `'Today'`                              | The Today button.                                                             |
| `previous` | `'Previous'`                           | The previous button's accessible name.                                        |
| `next`     | `'Next'`                               | The next button's accessible name.                                            |
| `views`    | `'Calendar view'`                      | The view tabs' accessible name.                                               |
| `month`    | `'Month'`                              | The month tab.                                                                |
| `week`     | `'Week'`                               | The week tab.                                                                 |
| `day`      | `'Day'`                                | The day tab.                                                                  |
| `agenda`   | `'Agenda'`                             | The agenda tab.                                                               |
| `allDay`   | `'All day'`                            | An all-day event's time.                                                      |
| `more`     | `'+{count} more'`                      | The "+N more" button's text. `{count}` is filled in.                          |
| `showMore` | `'Show {count} more events on {date}'` | The "+N more" button's accessible name. `{count}` and `{date}` are filled in. |
| `newEvent` | `'New event'`                          | The New event button.                                                         |
| `empty`    | `'No events'`                          | The agenda's text when the month has no events.                               |
| `legend`   | `'Categories'`                         | The legend's accessible name.                                                 |

## Deprecated props

These 2.x props still work so older code keeps running. Move to the replacements.

| Prop                 | Type                                                 | Replacement                                                                                                                               |
| -------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `value`              | `Date`                                               | `date` (`YYYY-MM-DD`). Seeds the shown date, and re-seeds it when it changes to another day. It doesn't lock it: the toolbar still moves. |
| `onChange`           | `(date: Date) => void`                               | `onDateChange`, which receives a `YYYY-MM-DD` string. Called on every date change with a local `Date`.                                    |
| `weekStartsOnSunday` | `boolean`                                            | `weekStartsOn={0}`. Used only when `weekStartsOn` isn't set.                                                                              |
| `highlightWeekends`  | `boolean`                                            | None. Weekends are no longer drawn differently. Ignored.                                                                                  |
| `highlightToday`     | `boolean`                                            | None. Today is always marked. Ignored.                                                                                                    |
| `minDate`            | `Date`                                               | None. Navigation is no longer limited. Ignored.                                                                                           |
| `maxDate`            | `Date`                                               | None. Navigation is no longer limited. Ignored.                                                                                           |
| `color`              | `string`                                             | The event's own `color`. Ignored.                                                                                                         |
| `renderDay`          | `(date: Date, events: CalendarEvent[]) => ReactNode` | None. Ignored, with a one-time development warning.                                                                                       |

The event keys `date` and `endDate` are deprecated too. Use `start` and `end`.

## Types

```ts
import type {
  CalendarColor,
  CalendarEvent,
  CalendarLabels,
  CalendarPart,
  CalendarProps,
  CalendarView,
} from '@artisanpack-ui/react/data';
```

| Type             | Description                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `CalendarProps`  | The component's props.                                                                             |
| `CalendarEvent`  | An event. See [Events](#events).                                                                   |
| `CalendarView`   | `'month' \| 'week' \| 'day' \| 'agenda'`                                                           |
| `CalendarColor`  | `'primary' \| 'secondary' \| 'accent' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'neutral'` |
| `CalendarLabels` | The built-in text. See [Translated text](#translated-text).                                        |
| `CalendarPart`   | The 20 part names listed in [Parts](#parts).                                                       |

## Accessibility

| Keys                      | Action                                                                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`                     | Moves through Today, previous, next, the selected view tab, New event, the grid's day (one tab stop) and the events and "+N more" buttons inside the days. |
| `ArrowLeft`, `ArrowRight` | In the grid, the previous and next day. In the view tabs, the previous and next tab. They follow the text direction, so they swap under RTL.               |
| `ArrowUp`, `ArrowDown`    | In the grid, the same day of the previous and next week.                                                                                                   |
| `Home`, `End`             | In the grid, the start and end of the row. In the view tabs, the first and last tab.                                                                       |
| `Enter`, `Space`          | On a tab, chooses the view. On an event, opens it (its details or its link).                                                                               |

- The month, week and day views are a `role="grid"` named by the title, with rows, column headers and gridcells. Each day starts with its full localized date (visually hidden beside the number), and today carries `aria-current="date"`.
- Each event is a button or link named by its visible time and title, then (visually hidden) its category and full date and time. It's never identified by its tint alone, and the legend keeps the category key visible.
- The agenda view is the accessible list alternative: the month's days with events, each with its date as a heading.
- The view tabs are a tablist named by `labels.views`, controlling the body (`role="tabpanel"`). The title is a polite live region, so period changes are announced.
- "+N more" opens the day view and moves focus to that day.
- Event details open in the design-system Dialog, which traps focus and returns it to the event.
- Names come from `Intl` in the locale, and every built-in string is translatable through `labels`.

## Related

- [Calendar in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/calendar): anatomy, tokens and live examples.
- [DatePicker](../form/date-picker.md) for choosing a date in a form.
- [Dialog](../layout/dialog.md), used for event details.
- [Timeline](timeline.md) for a list of past events.
- [Translations](../../translations.md) for the built-in text.
