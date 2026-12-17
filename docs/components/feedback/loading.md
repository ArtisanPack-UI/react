---
title: Loading
menu_order: 60
meta_description: The React Loading component. A spinner or dots status region with a label, a show delay and an overlay mode, with every prop and part.
---

# Loading

Shows that work is in progress. It renders a `<span role="status">` with a spinner or three pulsing dots and a label. The label is visible when you pass `children`, and visually hidden otherwise. Use it for waits you can't measure; for measurable progress, use [Progress](../data/progress.md).

```ts
import { Loading } from '@artisanpack-ui/react/feedback';
// or
import { Loading } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Loading } from '@artisanpack-ui/react/feedback';

export function Pending() {
  return <Loading />;
}
```

Without `children`, screen readers hear "Loading". Name what's loading with `label`, or show visible text with `children`:

```tsx
import { Loading } from '@artisanpack-ui/react/feedback';

export function LoadingListings() {
  return (
    <>
      <Loading label="Loading listings" />
      <Loading>Loading listings…</Loading>
    </>
  );
}
```

### Variants, sizes and colors

```tsx
import { Loading } from '@artisanpack-ui/react/feedback';

export function Indicators() {
  return (
    <>
      <Loading />
      <Loading variant="dots" />
      <Loading size="xs" />
      <Loading size="xl" color="neutral" />
    </>
  );
}
```

### Delay

Loading waits `delay` milliseconds (300 by default) before it shows, so fast loads don't flash a spinner. The delay is applied in CSS through the `--apui-_delay` custom property on the root. Set it to `0` to show at once.

```tsx
import { Loading } from '@artisanpack-ui/react/feedback';

export function Saving() {
  return <Loading delay={0}>Saving…</Loading>;
}
```

### Overlay

`overlay` covers the nearest positioned ancestor. Set `aria-busy` on the region it covers.

```tsx
import { Loading } from '@artisanpack-ui/react/feedback';

export function RefreshingTable({ refreshing }: { refreshing: boolean }) {
  return (
    <section style={{ position: 'relative' }} aria-busy={refreshing}>
      {/* the table that's refreshing */}
      {refreshing ? <Loading overlay label="Refreshing listings" /> : null}
    </section>
  );
}
```

## Props

| Prop       | Type                                                                                               | Default                  | Description                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------- |
| `variant`  | `'spinner' \| 'dots'`                                                                              | `'spinner'`              | A spinning ring or three pulsing dots. Emitted as `data-variant`.                                         |
| `size`     | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                                             | `'md'`                   | The indicator's size. Emitted as `data-size`.                                                             |
| `color`    | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'`              | Tints the indicator. Emitted as `data-color`.                                                             |
| `label`    | `string`                                                                                           | `'Loading'` (translated) | What's loading, for screen readers, when there are no `children`. Rendered visually hidden.               |
| `children` | `ReactNode`                                                                                        | —                        | Visible text beside the indicator. Replaces `label`.                                                      |
| `overlay`  | `boolean`                                                                                          | `false`                  | Covers the nearest positioned ancestor. Emitted as `data-overlay`.                                        |
| `delay`    | `number`                                                                                           | `300`                    | Milliseconds to wait before showing, so fast loads don't flash.                                           |
| `classes`  | `Partial<Record<LoadingPart, string>>`                                                             | —                        | Extra classes per [part](#parts), such as `{ label: 'text-sm' }`. `classes.root` merges with `className`. |

`className`, `ref` and every other native `<span>` attribute go to the root. A `style` you pass merges with the `--apui-_delay` property and can override it.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-loading` class, and every part carries `data-scope="loading"` and a `data-part` attribute you can also target in CSS.

| Part        | Element | Description                                                               |
| ----------- | ------- | ------------------------------------------------------------------------- |
| `root`      | `span`  | The status region, `.apui-loading`, `role="status"`.                      |
| `indicator` | `span`  | The spinner, or the three dots. `aria-hidden`.                            |
| `label`     | `span`  | The text. Visually hidden (`.apui-sr-only`) when there are no `children`. |

## Translated text

| Text                    | Default English | Override               |
| ----------------------- | --------------- | ---------------------- |
| The screen-reader label | `Loading`       | `label`, or `children` |

[`TranslationProvider`](../../translations.md) translates the default app-wide. A prop you pass wins over the catalogue.

## Types

```ts
import type {
  LoadingColor,
  LoadingPart,
  LoadingProps,
  LoadingSize,
  LoadingVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type             | Description                            |
| ---------------- | -------------------------------------- |
| `LoadingProps`   | The component's props.                 |
| `LoadingVariant` | `'spinner' \| 'dots'`                  |
| `LoadingSize`    | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` |
| `LoadingColor`   | The eight semantic colors.             |
| `LoadingPart`    | `'root' \| 'indicator' \| 'label'`     |

## Accessibility

Loading isn't focusable and has no keyboard behavior.

- It is `role="status"` with a text label, visible or visually hidden. The indicator is `aria-hidden`.
- An overlay leaves `aria-busy="true"` to the region it covers; set it yourself.
- The spinner slows and the dots stop under reduced motion.
- The indicator keeps a 3:1 contrast ratio against its surface in forced colors.

## Related

- [Loading in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/loading): anatomy, tokens and live examples.
- [Skeleton](skeleton.md) for placeholders that match the layout.
- [Progress](../data/progress.md) for measurable progress.
- [Button](../form/button.md), which has its own `loading` state.
