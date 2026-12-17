---
title: Skeleton
menu_order: 90
meta_description: The React Skeleton component. Placeholder blocks, text lines and circles that match the layout while content loads.
---

# Skeleton

A placeholder shape that matches the layout while content loads. It renders an empty `<span>` hidden from assistive technology. Compose several to sketch a card, a row or a profile. For waits where the layout isn't known, use [Loading](loading.md).

```ts
import { Skeleton } from '@artisanpack-ui/react/feedback';
// or
import { Skeleton } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Skeleton } from '@artisanpack-ui/react/feedback';

export function ImagePlaceholder() {
  return <Skeleton width="100%" height={160} />;
}
```

### Shapes

`shape` picks a rounded block, a 10px text line or a circle.

```tsx
import { Skeleton } from '@artisanpack-ui/react/feedback';

export function Shapes() {
  return (
    <>
      <Skeleton shape="block" width={240} height={120} />
      <Skeleton shape="text" width="60%" />
      <Skeleton shape="circle" width={40} height={40} />
    </>
  );
}
```

### Sizing

`width` and `height` take a CSS length, or a number of pixels. A number becomes `px`; a string is used as is. A text line keeps its own height unless you set `height`.

```tsx
import { Skeleton } from '@artisanpack-ui/react/feedback';

export function Sizes() {
  return (
    <>
      <Skeleton width={320} height={24} />
      <Skeleton shape="text" width="12rem" />
    </>
  );
}
```

### A loading card

Set `aria-busy` on the container while it loads, and swap the skeletons for the content when it arrives.

```tsx
import { Skeleton } from '@artisanpack-ui/react/feedback';
import { Card } from '@artisanpack-ui/react/layout';

export function AgentCard({ agent }: { agent?: { name: string; office: string } }) {
  return (
    <Card aria-busy={!agent}>
      {agent ? (
        <>
          <p>{agent.name}</p>
          <p>{agent.office}</p>
        </>
      ) : (
        <>
          <Skeleton shape="circle" width={40} height={40} />
          <Skeleton shape="text" width="70%" />
          <Skeleton shape="text" width="40%" />
        </>
      )}
    </Card>
  );
}
```

## Props

| Prop     | Type                            | Default   | Description                                                                                                      |
| -------- | ------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------- |
| `shape`  | `'block' \| 'text' \| 'circle'` | `'block'` | A rounded block, a 10px text line or a circle. Emitted as `data-shape`.                                          |
| `width`  | `string \| number`              | —         | A CSS length, or a number of px. Set as an inline `width`.                                                       |
| `height` | `string \| number`              | —         | A CSS length, or a number of px. Set as an inline `height`. A text line keeps its own height unless this is set. |

`className`, `ref` and every other native `<span>` attribute go to the root. A `style` you pass merges with the inline width and height, and wins where they overlap. Skeleton has no `classes` prop.

## Parts

Skeleton has a single part, `root`: the `<span class="apui-skeleton" data-scope="skeleton" data-part="root">`. Use `className` to add classes.

## Types

```ts
import type { SkeletonProps, SkeletonShape } from '@artisanpack-ui/react/feedback';
```

| Type            | Description                     |
| --------------- | ------------------------------- |
| `SkeletonProps` | The component's props.          |
| `SkeletonShape` | `'block' \| 'text' \| 'circle'` |

## Accessibility

Skeleton isn't focusable and has no keyboard behavior.

- Every skeleton is `aria-hidden`. The container that is loading sets `aria-busy="true"` and drops it when the content arrives.
- The shimmer moves in the reading direction and stops under reduced motion.
- Don't show skeletons for more than a few seconds; switch to a status message such as [Loading](loading.md) or an [ErrorState](error-state.md).

## Related

- [Skeleton in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/skeleton): anatomy, tokens and live examples.
- [Loading](loading.md) for a spinner with a status label.
- [Card](../layout/card.md) for the container skeletons usually fill.
