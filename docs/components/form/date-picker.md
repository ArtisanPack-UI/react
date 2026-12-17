---
title: DatePicker
menu_order: 80
meta_description: The React DatePicker component. A date field with a calendar popover for one date, a range or a date and time, with a comparison range.
---

# DatePicker

A text field with a calendar popover for a single date or a range, and with `time` a date and a time in one field. Typing a date always works; the calendar is an aid. Values are ISO 8601 strings, and the field shows them in the locale's pattern. Use it for any date a person enters, such as a move-in date or a report's period.

```ts
import { DatePicker } from '@artisanpack-ui/react/form';
// or
import { DatePicker } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { DatePicker, type DatePickerValue } from '@artisanpack-ui/react/form';

export function MoveInDate() {
  const [moveIn, setMoveIn] = useState<DatePickerValue>('2026-11-12');

  return (
    <DatePicker
      label="Move-in date"
      name="move_in"
      hint="MM/DD/YYYY"
      value={moveIn}
      onValueChange={setMoveIn}
    />
  );
}
```

The field shows the date in the locale's pattern, such as `11/12/2026` in `en-US`, and `onValueChange` receives the ISO date, `2026-11-12`, or `null` when the field is cleared.

### Ranges

`mode="range"` renders a start and an end input, and the value is an array of two ISO dates. With `name`, both are submitted as `name[]`.

```tsx
import { useState } from 'react';
import { DatePicker, type DatePickerValue } from '@artisanpack-ui/react/form';

export function Stay() {
  const [stay, setStay] = useState<DatePickerValue>(['2026-11-12', '2026-11-18']);

  return <DatePicker mode="range" label="Stay" name="stay" value={stay} onValueChange={setStay} />;
}
```

### Date and time

`time` adds a list of times next to the calendar, `step` minutes apart (30 by default), and the value includes the time: `2026-11-12T11:00`. `timeZone` takes an IANA zone; it's shown under the field and used for today's date. Time only works in single mode.

```tsx
import { useState } from 'react';
import { DatePicker, type DatePickerValue } from '@artisanpack-ui/react/form';

export function Viewing() {
  const [viewingAt, setViewingAt] = useState<DatePickerValue>(null);

  return (
    <DatePicker
      label="Viewing"
      time
      step={15}
      timeZone="Europe/Madrid"
      value={viewingAt}
      onValueChange={setViewingAt}
    />
  );
}
```

### Limits

`min` and `max` bound the dates that can be chosen, and `disabledDates` lists dates that can't be. Unavailable days are struck through as well as muted.

```tsx
import { DatePicker } from '@artisanpack-ui/react/form';

export function LimitedMoveIn() {
  return (
    <DatePicker
      label="Move-in date"
      min="2026-11-01"
      max="2027-03-31"
      disabledDates={['2026-11-26', '2026-12-25']}
    />
  );
}
```

### Locale and format

`locale` sets the month and weekday names and, unless you set them, the first day of the week and the text pattern. It defaults to the `TranslationProvider`'s locale, else `en-US`. Override the pattern with `format` (using `yyyy`, `MM` and `dd`) and the first day with `weekStartsOn` (0 for Sunday to 6).

```tsx
import { DatePicker } from '@artisanpack-ui/react/form';

export function LocalizedDates() {
  return (
    <>
      <DatePicker label="Date d’entrée" locale="fr-FR" />
      <DatePicker label="Move-in date" format="yyyy-MM-dd" weekStartsOn={1} />
    </>
  );
}
```

Show the expected pattern in the `hint`. The placeholder defaults to it, such as `MM/DD/YYYY`.

### Comparison range

A report can draw a second range, such as the previous period, on the same calendar. Pass it as `comparison` (two ISO dates) with `onComparisonChange`. Its days get a dashed edge over a hatch, and each day's name ends with "comparison range".

`selecting` decides which range a picked day sets: the value (`'range'`, the default) or the comparison. While it's `'comparison'`, a click, Enter or Space on a day sets the comparison instead and the calendar stays open. The first pick reports one date, the second the full range. With `matchLength`, one picked day starts a whole comparison as long as the value; a range that would run past `min` or `max`, or over an unavailable day, isn't picked, and the reason is announced.

```tsx
import { useState } from 'react';
import {
  DatePicker,
  SegmentedControl,
  type DatePickerSelecting,
  type DatePickerValue,
} from '@artisanpack-ui/react/form';

export function ReportPeriod() {
  const [period, setPeriod] = useState<DatePickerValue>(['2026-11-01', '2026-11-30']);
  const [comparison, setComparison] = useState<string[]>(['2026-10-01', '2026-10-31']);
  const [selecting, setSelecting] = useState<DatePickerSelecting>('range');

  return (
    <DatePicker
      mode="range"
      label="Period"
      value={period}
      onValueChange={setPeriod}
      comparison={comparison}
      onComparisonChange={setComparison}
      selecting={selecting}
      matchLength
      footer={
        <SegmentedControl
          label="Pick"
          hideLabel
          size="sm"
          value={selecting}
          onValueChange={(next) => setSelecting(next as DatePickerSelecting)}
          options={[
            { value: 'range', label: 'Period' },
            { value: 'comparison', label: 'Compare to' },
          ]}
        />
      }
    />
  );
}
```

Each comparison pick is announced through the page's [Announcer](../feedback/announcer.md).

### Footer, popover and states

`footer` adds a row under the calendar, such as a summary and an Apply button. The calendar renders at the end of `<body>`; set `portal={false}` to render it in place. Pass `open` and `onOpenChange` to control it. `readonly` (or the native `readOnly`) keeps the field focusable but the calendar doesn't open, and the value is still submitted; a disabled DatePicker, like a native disabled field, isn't submitted. `size` sets the control height. `hint`, `error`, `invalid`, `disabled` and `required` work as on [Input](input.md).

```tsx
import { DatePicker } from '@artisanpack-ui/react/form';

export function WeekdayMoveIn() {
  return (
    <DatePicker
      label="Move-in date"
      required
      footer="Move-ins happen on weekdays only."
      error="Choose a weekday."
    />
  );
}
```

## Props

| Prop                     | Type                                      | Default                                                | Description                                                                                                                  |
| ------------------------ | ----------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `value`                  | `string \| string[] \| null`              | —                                                      | The ISO value (controlled): `2026-11-12`, `2026-11-12T11:00` with `time`, or two dates with `mode="range"`.                  |
| `defaultValue`           | `string \| string[] \| null`              | —                                                      | The initial value of an uncontrolled date picker.                                                                            |
| `onValueChange`          | `(value: DatePickerValue) => void`        | —                                                      | Called with the ISO value when a day, a time or typed text changes it.                                                       |
| `mode`                   | `'single' \| 'range'`                     | `'single'`                                             | One date, or a range of two. Emitted as `data-mode`.                                                                         |
| `time`                   | `boolean`                                 | `false`                                                | Date and time: adds the time list. Single mode only. Emitted as `data-time`.                                                 |
| `step`                   | `number`                                  | `30`                                                   | Minutes between the times in the time list.                                                                                  |
| `timeZone`               | `string`                                  | —                                                      | The IANA time zone, shown under the field in time mode and used for today's date.                                            |
| `locale`                 | `string`                                  | The `TranslationProvider` locale, else `'en-US'`       | BCP 47 locale for month and weekday names, the first day of the week and the default pattern.                                |
| `min`                    | `string`                                  | —                                                      | The earliest date that can be chosen, ISO.                                                                                   |
| `max`                    | `string`                                  | —                                                      | The latest date that can be chosen, ISO.                                                                                     |
| `disabledDates`          | `string[]`                                | —                                                      | Dates that can't be chosen, ISO.                                                                                             |
| `weekStartsOn`           | `number`                                  | —                                                      | First day of the week, 0 (Sunday) to 6. Follows the locale unless set.                                                       |
| `format`                 | `string`                                  | —                                                      | The text pattern, with `yyyy`, `MM` and `dd` (`dd.MM.yyyy`). Follows the locale unless set.                                  |
| `size`                   | `'sm' \| 'md' \| 'lg'`                    | `'md'`                                                 | Control height. Emitted as `data-size`.                                                                                      |
| `label`                  | `ReactNode`                               | —                                                      | The visible label, linked to the (first) input.                                                                              |
| `hint`                   | `ReactNode`                               | —                                                      | Help text under the field. Show the expected format here.                                                                    |
| `error`                  | `string`                                  | —                                                      | Validation message. Marks the field invalid and is linked with `aria-describedby`.                                           |
| `invalid`                | `boolean`                                 | `false`                                                | Marks the field invalid without a message.                                                                                   |
| `disabled`               | `boolean`                                 | `false`                                                | Disables the inputs and the calendar button; the value isn't submitted. Emitted as `data-disabled`.                          |
| `readonly`               | `boolean`                                 | `false`                                                | Read-only: focusable, the calendar doesn't open. The native `readOnly` works too; `readonly` wins.                           |
| `required`               | `boolean`                                 | `false`                                                | Sets `required` and shows the required mark.                                                                                 |
| `placeholder`            | `string`                                  | The pattern, such as `MM/DD/YYYY`                      | Placeholder text.                                                                                                            |
| `name`                   | `string`                                  | —                                                      | Submits the ISO value under this name in a hidden input (two, `name[]`, in range mode).                                      |
| `open`                   | `boolean`                                 | —                                                      | Whether the calendar is open (controlled). Pair it with `onOpenChange`. Emitted as `data-state`.                             |
| `defaultOpen`            | `boolean`                                 | `false`                                                | The initial state of an uncontrolled popover.                                                                                |
| `onOpenChange`           | `(open: boolean) => void`                 | —                                                      | Called when the popover opens or closes itself. Setting `open` doesn't call it.                                              |
| `portal`                 | `boolean`                                 | `true`                                                 | Renders the popover at the end of the body (a React portal). Off renders it in place.                                        |
| `footer`                 | `ReactNode`                               | —                                                      | A row under the calendar, such as a summary and an Apply button.                                                             |
| `comparison`             | `string[] \| null`                        | —                                                      | A comparison range drawn on the same calendar: two ISO dates, or one while its end is being picked. Since 2.2.               |
| `onComparisonChange`     | `(comparison: string[]) => void`          | —                                                      | Called with the ISO dates when a picked day changes the comparison: one while its end is still to pick, then two. Since 2.2. |
| `selecting`              | `'range' \| 'comparison'`                 | `'range'`                                              | Which range a picked day sets. Emitted as `data-selecting` on the root and the grid. Since 2.2.                              |
| `matchLength`            | `boolean`                                 | `false`                                                | With `selecting="comparison"`, one picked day starts a whole comparison as long as the value. Since 2.2.                     |
| `triggerLabel`           | `string`                                  | `'Choose date'` (`'Choose date and time'` with `time`) | The calendar button's accessible name.                                                                                       |
| `previousLabel`          | `string`                                  | `'Previous month'`                                     | The previous-month button's name.                                                                                            |
| `nextLabel`              | `string`                                  | `'Next month'`                                         | The next-month button's name.                                                                                                |
| `calendarLabel`          | `string`                                  | `'Calendar'`                                           | The popover's name.                                                                                                          |
| `timeLabel`              | `string`                                  | `'Time'`                                               | The time list's name and heading.                                                                                            |
| `endLabel`               | `string`                                  | `'End date'`                                           | The end input's name in range mode.                                                                                          |
| `timeZoneLabel`          | `string`                                  | `'Time zone: {zone}'`                                  | The time-zone line; `{zone}` stands for the zone.                                                                            |
| `comparisonLabel`        | `string`                                  | `'comparison range'`                                   | Added after a comma to the name of each day in the comparison range. Since 2.2.                                              |
| `comparisonStartedLabel` | `string`                                  | `'Comparison range starts {start}'`                    | Announced when a picked day starts the comparison; `{start}` is the day. Since 2.2.                                          |
| `comparisonPickedLabel`  | `string`                                  | `'Comparison range: {start} to {end}'`                 | Announced when the comparison's end is picked; `{start}` and `{end}` are its days. Since 2.2.                                |
| `comparisonRefusedLabel` | `string`                                  | `'That range goes past the dates you can pick'`        | Announced when a `matchLength` pick is refused. Since 2.2.                                                                   |
| `classes`                | `Partial<Record<DatePickerPart, string>>` | —                                                      | Extra classes per [part](#parts), such as `{ content: 'shadow-lg' }`. `classes.root` is merged with `className`.             |

`className` goes to the root `<div>`. Every other native `<input>` attribute, including `id`, `autoComplete`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the (first) text input, and so does the `ref`. `name` goes to the hidden inputs instead, since the text isn't the ISO value. An `id` you pass becomes the first input's id, and the other ids are built from it (`<id>-1` for the end input, `<id>-hint`, `<id>-time-zone`, `<id>-error`, `<id>-content`, …). Your own `aria-describedby` is kept and added after the hint, time zone and error.

## Controlled and uncontrolled

| Value prop   | Default prop   | Change callback      | Payload                      |
| ------------ | -------------- | -------------------- | ---------------------------- |
| `value`      | `defaultValue` | `onValueChange`      | `string \| string[] \| null` |
| `open`       | `defaultOpen`  | `onOpenChange`       | `boolean`                    |
| `comparison` | —              | `onComparisonChange` | `string[]`                   |

`comparison` has no uncontrolled form: pass it back from `onComparisonChange`. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback             | Payload                      | Description                                                                                                                           |
| -------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `onValueChange`      | `string \| string[] \| null` | A day, a time or typed text changed the value.                                                                                        |
| `onOpenChange`       | `boolean`                    | The calendar opened or closed itself. Setting `open` doesn't call it.                                                                 |
| `onComparisonChange` | `string[]`                   | A picked day changed the comparison: one date while its end is still to pick, then two. A refused `matchLength` pick doesn't call it. |

The native `onChange`, `onBlur` and other listeners pass through to the first text input.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-date-picker` class, and every other part carries a `data-part` attribute you can also target in CSS. Part names with two words are rendered in kebab case, such as `data-part="table-cell-trigger"`.

| Part               | Element  | Description                                                                                                                         |
| ------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `root`             | `div`    | The field, `.apui-date-picker`. Carries `data-size`, `data-mode`, `data-time`, `data-invalid`, `data-disabled` and `data-readonly`. |
| `label`            | `label`  | The visible label.                                                                                                                  |
| `required`         | `span`   | The `*` mark inside the label. `aria-hidden`.                                                                                       |
| `box`              | `div`    | The bordered box around the calendar button and the inputs.                                                                         |
| `trigger`          | `button` | The calendar button.                                                                                                                |
| `control`          | `input`  | A text input: the date, or the start and the end in range mode.                                                                     |
| `hint`             | `p`      | The help text.                                                                                                                      |
| `timeZone`         | `p`      | The time-zone line, in time mode with `timeZone`.                                                                                   |
| `error`            | `p`      | The error message, with an alert icon.                                                                                              |
| `positioner`       | `div`    | Positions the popover.                                                                                                              |
| `content`          | `div`    | The popover, named by `calendarLabel`.                                                                                              |
| `view`             | `div`    | The month view.                                                                                                                     |
| `viewControl`      | `div`    | The row with the previous and next buttons and the month name.                                                                      |
| `prevTrigger`      | `button` | The previous-month button.                                                                                                          |
| `rangeText`        | `span`   | The month and year shown.                                                                                                           |
| `nextTrigger`      | `button` | The next-month button.                                                                                                              |
| `table`            | `table`  | The month grid, `role="grid"`.                                                                                                      |
| `tableHead`        | `thead`  | The weekday row.                                                                                                                    |
| `tableRow`         | `tr`     | A row of the grid.                                                                                                                  |
| `tableHeader`      | `th`     | A weekday, abbreviated, with its full name in `abbr`.                                                                               |
| `tableBody`        | `tbody`  | The weeks.                                                                                                                          |
| `tableCell`        | `td`     | A day's cell. Carries `aria-selected` and the comparison flags.                                                                     |
| `tableCellTrigger` | `div`    | A day, named by its full localized date.                                                                                            |
| `time`             | `div`    | The time column, in time mode.                                                                                                      |
| `timeLabel`        | `span`   | The time column's heading. `aria-hidden`; the list carries the name.                                                                |
| `timeList`         | `div`    | The time list, a listbox.                                                                                                           |
| `timeOption`       | `div`    | One time.                                                                                                                           |
| `footer`           | `div`    | The row under the calendar. Only rendered with `footer`.                                                                            |

## Translated text

The label props in the [props table](#props) (`triggerLabel` to `comparisonRefusedLabel`) are the picker's built-in names and announcements; `{zone}`, `{start}` and `{end}` are filled in. A prop wins over the catalogue; without it, a [`TranslationProvider`](../../translations.md) translates the text app-wide. Month and weekday names come from `Intl` in the `locale`.

The comparison announcements are `comparisonStartedLabel`, `comparisonPickedLabel` and `comparisonRefusedLabel`.

## Types

```ts
import type {
  DatePickerMode,
  DatePickerPart,
  DatePickerProps,
  DatePickerSelecting,
  DatePickerSize,
  DatePickerValue,
} from '@artisanpack-ui/react/form';
```

| Type                  | Description                                                                               |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `DatePickerProps`     | The component's props, including the native `<input>` attributes.                         |
| `DatePickerValue`     | `string \| string[] \| null`: an ISO date (or date and time), or two dates in range mode. |
| `DatePickerMode`      | `'single' \| 'range'`                                                                     |
| `DatePickerSelecting` | `'range' \| 'comparison'`                                                                 |
| `DatePickerSize`      | `'sm' \| 'md' \| 'lg'`                                                                    |
| `DatePickerPart`      | The part names in the [Parts](#parts) table.                                              |

## Accessibility

| Keys                       | Action                                                                                                                    |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Tab`                      | Moves between the calendar button and the input. Typing a date in the pattern always works.                               |
| `Enter` / `Space`          | On the calendar button, opens the calendar; on a day, chooses it (or sets the comparison while `selecting="comparison"`). |
| `ArrowLeft` / `ArrowRight` | Previous and next day. They follow the text direction, so they swap under RTL.                                            |
| `ArrowUp` / `ArrowDown`    | Same day of the previous and next week; in the time list, the previous and next time.                                     |
| `PageUp` / `PageDown`      | Previous and next month (with `Shift`, a year).                                                                           |
| `Home` / `End`             | Start and end of the week; in the time list, the first and last time.                                                     |
| `Escape`                   | Closes the calendar and returns focus to the field.                                                                       |

- Typing a date always works; the calendar never replaces the input. Always pass a visible `label`.
- The month is a `role="grid"`; each day is named by its full localized date, and its cell carries `aria-selected`, `aria-disabled` and `aria-current="date"` for today.
- The calendar button is labelled and reports `aria-expanded` and `aria-controls`.
- In range mode the end input is named by `endLabel`.
- The time list is a listbox with roving focus; the time zone is always visible when set.
- Unavailable days are struck through as well as muted, never color alone; the selected day is filled, and today has a ring.
- The comparison range is a dashed edge over a hatch, never color alone, and each of its days is named "{date}, comparison range". Each comparison pick, and a refused one, is announced through the page's Announcer.
- Hint, time zone and error are linked to the input with `aria-describedby`; invalid sets `aria-invalid`.

## Related

- [DatePicker in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/date-picker): anatomy, tokens and live examples.
- [Calendar](../data/calendar.md) for an always-visible month view.
- [GlobalBar](../navigation/global-bar.md) for a report's period and comparison.
- [Input](input.md) for the shared field anatomy.
- [Translations](../../translations.md) for the locale the picker follows.
