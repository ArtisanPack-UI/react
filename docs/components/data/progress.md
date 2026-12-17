---
title: Progress
menu_order: 140
meta_description: The React Progress component. A linear progress bar, determinate, indeterminate or segmented, with a label, value text, sizes and colors.
---

# Progress

A linear progress bar. It renders a `<div class="apui-progress" role="progressbar">` with an optional head (label and value) above a track. It can show a known amount, an unknown amount (indeterminate) or steps (segmented). For a circular indicator, use [ProgressRadial](progress-radial.md). For a spinner, use [Loading](../feedback/loading.md).

```ts
import { Progress } from '@artisanpack-ui/react/data';
// or
import { Progress } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Upload() {
  return <Progress value={64} label="Uploading photos" />;
}
```

With a `label`, the head shows the label and the percentage, and the label names the progressbar. `value` is clamped to the range from 0 to `max`. A `max` of 0 or less is treated as 100, and a value that isn't a finite number as 0.

### Without a label

Without a label or `valueText`, there's no head, only the track. Name the progressbar with `aria-label`.

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Completeness() {
  return <Progress value={30} aria-label="Profile completeness" />;
}
```

### Value text

`valueText` replaces the percentage in the head and is read as `aria-valuetext`.

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Lessons() {
  return <Progress value={8} max={12} label="Lessons completed" valueText="8 of 12" />;
}
```

### Indeterminate

When the amount isn't known, `indeterminate` slides a short bar along the track and leaves `aria-valuenow` out. The percentage isn't shown. The animation stops when the user prefers reduced motion.

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Exporting() {
  return <Progress indeterminate label="Preparing your export" />;
}
```

### Segmented

`segmented` splits the track into `max` segments, `value` of them done (both rounded). Use it for steps.

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Setup() {
  return <Progress segmented value={2} max={5} label="Setup" valueText="Step 2 of 5" />;
}
```

### Sizes and colors

```tsx
import { Progress } from '@artisanpack-ui/react/data';

export function Quotas() {
  return (
    <>
      <Progress value={40} size="sm" color="success" aria-label="Storage used" />
      <Progress value={80} color="warning" aria-label="Quota used" />
      <Progress value={95} size="lg" color="error" aria-label="Disk used" />
    </>
  );
}
```

## Props

| Prop            | Type                                                                                               | Default     | Description                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `number`                                                                                           | `0`         | The progress, from 0 to `max`. Clamped.                                                                                       |
| `max`           | `number`                                                                                           | `100`       | The value at completion. With `segmented`, the number of segments.                                                            |
| `indeterminate` | `boolean`                                                                                          | `false`     | The amount isn't known: a short bar slides along the track, and `aria-valuenow` is left out. Emitted as `data-indeterminate`. |
| `segmented`     | `boolean`                                                                                          | `false`     | Splits the track into `max` segments, `value` of them done. Emitted as `data-segmented`.                                      |
| `size`          | `'sm' \| 'md' \| 'lg'`                                                                             | `'md'`      | The track's height. Emitted as `data-size`.                                                                                   |
| `color`         | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'` | The bar's color. Emitted as `data-color`.                                                                                     |
| `label`         | `string`                                                                                           | —           | What's progressing. Shown above the track and names the progressbar.                                                          |
| `valueText`     | `string`                                                                                           | —           | The value in words, such as "8 of 12". Shown in the head and read as `aria-valuetext`.                                        |
| `classes`       | `Partial<Record<ProgressPart, string>>`                                                            | —           | Extra classes per [part](#parts), such as `{ label: '…', bar: '…' }`. `classes.root` is merged with `className`.              |

`className`, `style`, `ref` and every other native `<div>` attribute, including `aria-label`, go to the root, the progressbar. Progress has no callbacks of its own.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-progress` class, and every part, the root included, carries `data-scope="progress"` and a `data-part` attribute you can also target in CSS.

| Part    | Element | Description                                                        |
| ------- | ------- | ------------------------------------------------------------------ |
| `root`  | `div`   | The progressbar, `.apui-progress`.                                 |
| `head`  | `div`   | The label and value row. Only rendered with a label or value text. |
| `label` | `span`  | The label. Its id names the progressbar.                           |
| `value` | `span`  | The percentage, or `valueText`.                                    |
| `track` | `div`   | The track.                                                         |
| `bar`   | `div`   | The filled bar, or one segment, with `data-done` when done.        |

## Types

```ts
import type {
  ProgressColor,
  ProgressPart,
  ProgressProps,
  ProgressSize,
} from '@artisanpack-ui/react/data';
```

| Type            | Description                                                  |
| --------------- | ------------------------------------------------------------ |
| `ProgressProps` | The component's props.                                       |
| `ProgressSize`  | `'sm' \| 'md' \| 'lg'`                                       |
| `ProgressColor` | The eight semantic colors. Shared with ProgressRadial.       |
| `ProgressPart`  | `'root' \| 'head' \| 'label' \| 'value' \| 'track' \| 'bar'` |

## Accessibility

Progress isn't interactive and has no keyboard behavior.

- The root is `role="progressbar"` with `aria-valuemin="0"`, `aria-valuemax` and `aria-valuenow`. `aria-valuenow` is left out while indeterminate.
- It's named by its `label` (`aria-labelledby`). Without one, pass `aria-label` or `aria-labelledby`.
- `valueText` is read as `aria-valuetext`.
- The track has an edge so it stays visible at 3:1 on every surface.
- The bar fills, and the indeterminate bar slides, in the reading direction. The animation stops under reduced motion.

## Related

- [Progress in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/progress): anatomy, tokens and live examples.
- [ProgressRadial](progress-radial.md) for a circular indicator.
- [Loading](../feedback/loading.md) for a spinner.
- [Steps](../navigation/steps.md) for a labeled multi-step flow.
