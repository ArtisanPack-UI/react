---
title: Range
menu_order: 180
meta_description: The React Range component. A slider for one value or a from–to range, with a value bubble, marks and formatting, with every prop and part.
---

# Range

A slider for one value, or two thumbs for a from–to range. Each thumb is a native `<input type="range">` laid transparent over the drawn track, fill and thumbs, with an optional value bubble and marks under the track. Use it when an approximate value is fine, such as volume, a search radius or a price range. For exact numbers, use [Input](input.md) with `type="number"`.

```ts
import { Range } from '@artisanpack-ui/react/form';
// or
import { Range } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Range, type RangeValue } from '@artisanpack-ui/react/form';

export function VolumeSlider() {
  const [volume, setVolume] = useState<RangeValue>(40);

  return <Range label="Volume" value={volume} onValueChange={setVolume} />;
}
```

### Min, max and step

The range runs from `min` to `max` in steps of `step`, which default to `0`, `100` and `1`.

```tsx
import { Range } from '@artisanpack-ui/react/form';

export function RadiusSlider() {
  return <Range label="Search radius" min={5} max={50} step={5} defaultValue={10} />;
}
```

Without a value, a single thumb starts at the midpoint, as the native input does.

### Formatting the value

`format` sets how a value reads in the bubble and in `aria-valuetext`. `{value}` is replaced with the number.

```tsx
import { Range } from '@artisanpack-ui/react/form';

export function FormattedRadius() {
  return <Range label="Search radius" max={50} format="{value} km" defaultValue={25} />;
}
```

### Value bubble

`showValue` sets when the bubble above the thumb shows: `'focus'` (the default) while the thumb is focused or dragged, `'always'`, or `'never'`.

```tsx
import { Range } from '@artisanpack-ui/react/form';

export function AlwaysShowValue() {
  return <Range label="Volume" showValue="always" defaultValue={40} />;
}
```

### Dual thumbs

`dual` renders two thumbs for a from–to range. The value is `[from, to]`, and the thumbs can't cross: a thumb dragged past the other stops at its value. Without a value, the thumbs start at `min` and `max`.

```tsx
import { useState } from 'react';
import { Range, type RangeValue } from '@artisanpack-ui/react/form';

export function PriceRange() {
  const [price, setPrice] = useState<RangeValue>([200, 500]);

  return (
    <Range
      label="Price"
      name="price"
      dual
      min={100}
      max={700}
      step={10}
      format="${value}k"
      value={price}
      onValueChange={setPrice}
    />
  );
}
```

Each thumb is named by the label plus its thumb name, "Minimum" or "Maximum" by default. Translate or change them with `thumbLabels`. In a form, both inputs post into `name[]`, so `name="price"` submits `price[]` twice.

### Marks

`marks` places labels under the track at their values. The marks are `aria-hidden`, so they should repeat information the thumb already gives. A mark's `label` is shown as you pass it; `format` isn't applied to it.

```tsx
import { Range } from '@artisanpack-ui/react/form';

export function LevelSlider() {
  return (
    <Range
      label="Level"
      max={4}
      defaultValue={2}
      marks={[
        { value: 0, label: 'Off' },
        { value: 2, label: 'Medium' },
        { value: 4, label: 'Max' },
      ]}
    />
  );
}
```

### Colors, sizes and states

```tsx
import { Range } from '@artisanpack-ui/react/form';

export function RangeStates() {
  return (
    <>
      <Range label="Progress" color="success" defaultValue={60} />
      <Range label="Small" size="sm" />
      <Range label="Budget" hint="Monthly spend in dollars." />
      <Range label="Budget" error="Choose a budget of at least $100." />
      <Range label="Locked" disabled />
    </>
  );
}
```

### Fill position

Range sets two custom properties on the root for the drawn fill: `--apui-_from` and `--apui-_to`, the thumbs' positions as percentages of the track. A value's percentage is `(value - min) / (max - min) × 100`, kept between 0 and 100, and 0 when `min` equals `max`. With one thumb, `--apui-_from` is `0%`. Marks are placed the same way through `--apui-_at`. A `style` you pass is merged with these.

## Props

| Prop            | Type                                                                                               | Default                                | Description                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------- |
| `value`         | `number \| [number, number]`                                                                       | —                                      | The value of a controlled range: a number, or `[from, to]` with `dual`.            |
| `defaultValue`  | `number \| [number, number]`                                                                       | —                                      | The initial value of an uncontrolled range.                                        |
| `onValueChange` | `(value: RangeValue) => void`                                                                      | —                                      | Called with the new value: a number, or `[from, to]` with `dual`.                  |
| `min`           | `number`                                                                                           | `0`                                    | The lowest value.                                                                  |
| `max`           | `number`                                                                                           | `100`                                  | The highest value.                                                                 |
| `step`          | `number`                                                                                           | `1`                                    | The step between values.                                                           |
| `dual`          | `boolean`                                                                                          | `false`                                | Two thumbs for a from–to range. The thumbs can't cross. Emitted as `data-dual`.    |
| `showValue`     | `'never' \| 'focus' \| 'always'`                                                                   | `'focus'`                              | When the value bubble shows. Emitted as `data-show-value`.                         |
| `format`        | `string`                                                                                           | —                                      | A template for the bubble and `aria-valuetext`, where `{value}` is the number.     |
| `marks`         | `RangeMark[]`                                                                                      | —                                      | Labels under the track, placed at their values.                                    |
| `color`         | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'`                            | The fill and thumb edge. Emitted as `data-color`.                                  |
| `size`          | `'sm' \| 'md'`                                                                                     | `'md'`                                 | Thumb size. Emitted as `data-size`.                                                |
| `label`         | `ReactNode`                                                                                        | —                                      | The visible label, linked to the (first) thumb. Without it, pass an `aria-label`.  |
| `hint`          | `ReactNode`                                                                                        | —                                      | Help text under the track, linked with `aria-describedby`.                         |
| `error`         | `string`                                                                                           | —                                      | Validation message. Marks the field invalid and is linked with `aria-describedby`. |
| `invalid`       | `boolean`                                                                                          | `false`                                | Marks the field invalid without a message.                                         |
| `disabled`      | `boolean`                                                                                          | `false`                                | Disables the thumbs.                                                               |
| `thumbLabels`   | `Partial<RangeThumbLabels>`                                                                        | `{ start: 'Minimum', end: 'Maximum' }` | With `dual`, the names added to the label for each thumb. Translated by default.   |
| `classes`       | `Partial<Record<RangePart, string>>`                                                               | —                                      | Extra classes per [part](#parts). `classes.root` is merged with `className`.       |

`className` and `style` go to the root `<div>`. Every other attribute, including `id`, `name`, `aria-*`, `data-*` and listeners, goes to the native input. The `ref` points at the input, or with `dual` at the end thumb's input. With `dual`:

- both inputs post into `name[]` (a `name` that already ends in `[]` is kept),
- an `aria-label` joins each thumb's name in place of the visible label, and an `aria-labelledby` is used the same way,
- other `aria-*` attributes go on the start thumb only,
- everything else goes on both inputs.

The start thumb's id is the field id, and the end thumb's is `<id>-end`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload                      |
| ---------- | -------------- | --------------- | ---------------------------- |
| `value`    | `defaultValue` | `onValueChange` | `number \| [number, number]` |

Uncontrolled, Range keeps its own value. It doesn't follow a form reset; control the value if your form resets.

## Callbacks

| Callback        | Payload                      | Description                                                                            |
| --------------- | ---------------------------- | -------------------------------------------------------------------------------------- |
| `onValueChange` | `number \| [number, number]` | A thumb moved. With `dual`, the payload is the whole pair, already kept from crossing. |

Native listeners such as `onChange`, `onFocus` and `onBlur` go to the input (both inputs with `dual`) and still run. `onChange` runs before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-range` class and the other parts carry a `data-part` attribute (with `data-scope="range"`), so you can also target them in CSS.

| Part      | Element | Description                                                                                                                      |
| --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `root`    | `div`   | The field, `.apui-range`. Carries `data-size`, `data-color`, `data-show-value`, `data-dual`, `data-invalid` and `data-disabled`. |
| `label`   | `label` | The visible label. Its id is `<id>-label`.                                                                                       |
| `track`   | `div`   | The drawn track that holds the fill, inputs and thumbs.                                                                          |
| `fill`    | `div`   | The filled stretch, from `--apui-_from` to `--apui-_to`.                                                                         |
| `control` | `input` | A native range input, transparent over the track. Carries `data-thumb="start"` or `"end"`.                                       |
| `thumb`   | `span`  | A drawn thumb. `aria-hidden`. Carries `data-thumb`.                                                                              |
| `bubble`  | `span`  | The value above a thumb.                                                                                                         |
| `marks`   | `div`   | The row of marks. `aria-hidden`.                                                                                                 |
| `mark`    | `span`  | One mark, placed with `--apui-_at`.                                                                                              |
| `hint`    | `p`     | The help text.                                                                                                                   |
| `error`   | `p`     | The error message, with an alert icon.                                                                                           |

## Translated text

| Prop                | Default English |
| ------------------- | --------------- |
| `thumbLabels.start` | `Minimum`       |
| `thumbLabels.end`   | `Maximum`       |

The thumb names are only used with `dual`. Keys you leave out of `thumbLabels` are looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every Range.

## Types

```ts
import type {
  RangeColor,
  RangeMark,
  RangePart,
  RangeProps,
  RangeShowValue,
  RangeSize,
  RangeThumbLabels,
  RangeValue,
} from '@artisanpack-ui/react/form';
```

| Type               | Description                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| `RangeProps`       | The component's props, including the native `<input>` attributes.                                  |
| `RangeValue`       | `number \| [number, number]`                                                                       |
| `RangeMark`        | `{ value: number; label: ReactNode }`                                                              |
| `RangeShowValue`   | `'never' \| 'focus' \| 'always'`                                                                   |
| `RangeColor`       | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` |
| `RangeSize`        | `'sm' \| 'md'`                                                                                     |
| `RangeThumbLabels` | `{ start: string; end: string }`                                                                   |
| `RangePart`        | The part names in the [Parts](#parts) table.                                                       |

## Accessibility

| Keys                      | Action                                                                                                            |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ArrowRight` / `ArrowUp`  | Increases the value by `step`. `ArrowRight` follows the text direction, so it decreases in right-to-left layouts. |
| `ArrowLeft` / `ArrowDown` | Decreases the value by `step`. `ArrowLeft` follows the text direction, so it increases in right-to-left layouts.  |
| `PageUp` / `PageDown`     | Changes the value by a larger step.                                                                               |
| `Home` / `End`            | Jumps to `min` or `max`.                                                                                          |

- Each thumb is a native range input, so the platform supplies `role="slider"`, the keys and touch.
- Give every Range a `label`, or an `aria-label`.
- With `format`, `aria-valuetext` carries the formatted value, such as "$200k".
- With `dual`, each thumb is named by the label plus its thumb label, such as "Price Minimum", and the thumbs can't cross.
- The fill and thumbs follow the text direction. Under right-to-left layouts the track fills from the right.
- The thumb has a 24px hit area.
- Disabled uses the disabled text color for the fill and edge, never opacity alone.
- Shows a visible focus ring on the thumb while its input has `:focus-visible`.

## Related

- [Range in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/range): anatomy, tokens and live examples.
- [Input](input.md) for exact numbers.
- [Rating](rating.md) for scores.
- [Form components](../form.md) for the behavior every form field shares.
