---
title: ProgressRadial
menu_order: 150
meta_description: The React ProgressRadial component. Circular progress with the value in the center, a caption, a custom size and thickness, and colors.
---

# ProgressRadial

Circular progress with the value in the center. It renders a `<span class="apui-progress-radial" role="progressbar">` around an SVG ring, with the percentage (or `valueText`) and an optional caption in the middle. Use it for a single headline percentage. For a bar, use [Progress](progress.md).

```ts
import { ProgressRadial } from '@artisanpack-ui/react/data';
// or
import { ProgressRadial } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { ProgressRadial } from '@artisanpack-ui/react/data';

export function ProfileScore() {
  return <ProgressRadial value={68} label="complete" />;
}
```

The center shows "68%" with the caption under it, and the caption names the progressbar. `value` is clamped to the range from 0 to `max`, and a `max` of 0 or less is treated as 100.

### Size and thickness

`size` is the ring's diameter and `thickness` its stroke width, both in pixels. `size` is set as the `--apui-_s` custom property on the root.

```tsx
import { ProgressRadial } from '@artisanpack-ui/react/data';

export function Rings() {
  return (
    <>
      <ProgressRadial value={25} size={40} thickness={4} aria-label="Storage used" />
      <ProgressRadial value={68} size={96} thickness={8} color="success" label="complete" />
    </>
  );
}
```

### Value text and hidden value

`valueText` replaces the percentage in the center and is read as `aria-valuetext`. `hideValue` leaves the center empty, for small rings. With `hideValue`, the `label` becomes the progressbar's `aria-label`.

```tsx
import { ProgressRadial } from '@artisanpack-ui/react/data';

export function Steps() {
  return (
    <>
      <ProgressRadial value={3} max={4} valueText="3 of 4" label="steps done" />
      <ProgressRadial value={40} size={24} thickness={3} hideValue label="Upload progress" />
    </>
  );
}
```

### Indeterminate

When the amount isn't known, `indeterminate` spins a quarter arc and leaves `aria-valuenow` out. The percentage isn't shown. The spin slows under reduced motion.

```tsx
import { ProgressRadial } from '@artisanpack-ui/react/data';

export function Syncing() {
  return <ProgressRadial indeterminate aria-label="Syncing" />;
}
```

## Props

| Prop            | Type                                                                                               | Default     | Description                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------- |
| `value`         | `number`                                                                                           | `0`         | The progress, from 0 to `max`. Clamped.                                                                        |
| `max`           | `number`                                                                                           | `100`       | The value at completion.                                                                                       |
| `indeterminate` | `boolean`                                                                                          | `false`     | The amount isn't known: a quarter arc spins, and `aria-valuenow` is left out. Emitted as `data-indeterminate`. |
| `size`          | `number`                                                                                           | `64`        | The ring's diameter in px. Set as the `--apui-_s` custom property.                                             |
| `thickness`     | `number`                                                                                           | `6`         | The ring's stroke width in px.                                                                                 |
| `color`         | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'` | The bar's color. Emitted as `data-color`.                                                                      |
| `label`         | `string`                                                                                           | —           | A caption under the value that also names the progressbar. With `hideValue`, it's the `aria-label`.            |
| `valueText`     | `string`                                                                                           | —           | The value in words, shown in the center and read as `aria-valuetext`.                                          |
| `hideValue`     | `boolean`                                                                                          | `false`     | Leaves the center empty, for small rings.                                                                      |
| `classes`       | `Partial<Record<ProgressRadialPart, string>>`                                                      | —           | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                   |

`className`, `ref` and every other native `<span>` attribute, including `aria-label`, go to the root, the progressbar. `style` is merged after `--apui-_s`, so a `--apui-_s` in your style wins over `size`. ProgressRadial has no callbacks of its own.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-progress-radial` class, and every part, the root included, carries `data-scope="progress-radial"` and a `data-part` attribute you can also target in CSS.

| Part    | Element  | Description                                                |
| ------- | -------- | ---------------------------------------------------------- |
| `root`  | `span`   | The progressbar, `.apui-progress-radial`.                  |
| `svg`   | `svg`    | The ring. `aria-hidden`.                                   |
| `track` | `circle` | The ring's track.                                          |
| `bar`   | `circle` | The filled arc.                                            |
| `value` | `span`   | The center: the percentage or `valueText`, and the label.  |
| `label` | `span`   | The caption under the value. Its id names the progressbar. |

## Types

```ts
import type {
  ProgressColor,
  ProgressRadialPart,
  ProgressRadialProps,
} from '@artisanpack-ui/react/data';
```

| Type                  | Description                                                       |
| --------------------- | ----------------------------------------------------------------- |
| `ProgressRadialProps` | The component's props.                                            |
| `ProgressRadialPart`  | `'root' \| 'svg' \| 'track' \| 'bar' \| 'value' \| 'label'`       |
| `ProgressColor`       | The eight semantic colors, exported with [Progress](progress.md). |

## Accessibility

ProgressRadial isn't interactive and has no keyboard behavior.

- The root is `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax` and `aria-valuenow`. `aria-valuenow` is left out while indeterminate.
- It's named by its `label`: through `aria-labelledby`, or as `aria-label` with `hideValue`. Without a label, pass `aria-label`.
- `valueText` is read as `aria-valuetext`.
- The SVG ring is `aria-hidden`.
- The ring fills in the reading direction: clockwise in LTR, counterclockwise in RTL.
- The spin slows under reduced motion.

## Related

- [ProgressRadial in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/progress-radial): anatomy, tokens and live examples.
- [Progress](progress.md) for a linear bar.
- [Loading](../feedback/loading.md) for a spinner.
