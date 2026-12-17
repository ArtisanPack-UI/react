---
title: Badge
menu_order: 20
meta_description: The React Badge component. A small non-interactive label for a status, category or count, with variants, colors, sizes, dots and icons.
---

# Badge

A small, non-interactive label for a status, category or count. It renders a `<span class="apui-badge">` with its `children` as the label. Use the same color for the same status everywhere in your app.

```ts
import { Badge } from '@artisanpack-ui/react/data';
// or
import { Badge } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Badge } from '@artisanpack-ui/react/data';

export function Status() {
  return <Badge color="success">Published</Badge>;
}
```

### Variants and colors

`variant` sets the visual treatment and `color` the semantic color. The default is a soft, neutral badge.

```tsx
import { Badge } from '@artisanpack-ui/react/data';

export function Statuses() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge variant="solid" color="primary">
        New
      </Badge>
      <Badge variant="outline" color="warning">
        Pending
      </Badge>
      <Badge variant="ghost" color="info">
        Beta
      </Badge>
      <Badge color="error">Failed</Badge>
    </>
  );
}
```

### Sizes

`sm`, `md` and `lg` are 18, 20 and 24px tall.

```tsx
import { Badge } from '@artisanpack-ui/react/data';

export function Sizes() {
  return (
    <>
      <Badge size="sm">Small</Badge>
      <Badge>Medium</Badge>
      <Badge size="lg">Large</Badge>
    </>
  );
}
```

### Dots and icons

`dot` adds a decorative dot before the label. `leadingIcon` takes a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). Directional icons such as `arrow-up-right` flip in right-to-left layouts. The `icon` prop takes your own node instead and overrides `leadingIcon`; it isn't mirrored for you.

```tsx
import { Badge } from '@artisanpack-ui/react/data';

function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12">
      <path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" />
    </svg>
  );
}

export function Decorated() {
  return (
    <>
      <Badge dot color="success">
        Online
      </Badge>
      <Badge leadingIcon="arrow-up-right" color="success">
        12%
      </Badge>
      <Badge color="info" icon={<SparkIcon />}>
        Custom icon
      </Badge>
    </>
  );
}
```

## Props

| Prop          | Type                                                                                               | Default     | Description                                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| `children`    | `ReactNode`                                                                                        | —           | The label.                                                                                                            |
| `variant`     | `'solid' \| 'soft' \| 'outline' \| 'ghost'`                                                        | `'soft'`    | Visual treatment. Emitted as `data-variant`.                                                                          |
| `color`       | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'neutral'` | Semantic color. Emitted as `data-color`.                                                                              |
| `size`        | `'sm' \| 'md' \| 'lg'`                                                                             | `'md'`      | Height: 18, 20 or 24px. Emitted as `data-size`.                                                                       |
| `dot`         | `boolean`                                                                                          | `false`     | Shows a decorative dot before the label.                                                                              |
| `leadingIcon` | `string`                                                                                           | —           | Icon name before the label, resolved through the icon registry. Directional icons mirror in RTL. `icon` overrides it. |
| `icon`        | `ReactNode`                                                                                        | —           | Your own leading icon. Overrides `leadingIcon` and isn't mirrored.                                                    |
| `classes`     | `Partial<Record<BadgePart, string>>`                                                               | —           | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                          |

`className`, `style`, `ref` and every other native `<span>` attribute go to the root. Badge has no callbacks of its own; DOM listeners pass through to the root, but a badge shouldn't be interactive.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-badge` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part    | Element | Description                                                                  |
| ------- | ------- | ---------------------------------------------------------------------------- |
| `root`  | `span`  | The badge, `.apui-badge`.                                                    |
| `dot`   | `span`  | The decorative dot. `aria-hidden`. Only rendered with `dot`.                 |
| `icon`  | `span`  | The leading icon. `aria-hidden`. Only rendered with `leadingIcon` or `icon`. |
| `label` | `span`  | The label from `children`.                                                   |

## Types

```ts
import type {
  BadgeColor,
  BadgePart,
  BadgeProps,
  BadgeSize,
  BadgeVariant,
} from '@artisanpack-ui/react/data';
```

| Type           | Description                                 |
| -------------- | ------------------------------------------- |
| `BadgeProps`   | The component's props.                      |
| `BadgeVariant` | `'solid' \| 'soft' \| 'outline' \| 'ghost'` |
| `BadgeColor`   | The eight semantic colors.                  |
| `BadgeSize`    | `'sm' \| 'md' \| 'lg'`                      |
| `BadgePart`    | `'root' \| 'dot' \| 'icon' \| 'label'`      |

## Accessibility

Badge isn't interactive and has no keyboard behavior.

- A badge is never a button or a link. Use a [Button](../form/button.md) or a [FilterChip](../form/filter-chip.md) for that.
- The label is always present. The dot and the icon are `aria-hidden`, so don't rely on them alone to carry meaning.
- Soft and solid badges keep a 4.5:1 text contrast on their fill in every theme. Outline and ghost badges keep it on the surface.
- In high contrast, soft badges gain an edge in the tone's border color. In forced colors the badge keeps an edge and the dot uses `CanvasText`.

## Related

- [Badge in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/badge): anatomy, tokens and live examples.
- [Avatar](avatar.md) for presence status.
- [Button](../form/button.md) for anything clickable.
