---
title: Icon
menu_order: 20
meta_description: The React Icon component. One glyph from the icon registry at four sizes, plain or on a tile, decorative or labeled, with every prop and part.
---

# Icon

Draws one glyph from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), plain or on a soft-colored tile. It's decorative unless you give it a `label`, and directional icons such as arrows mirror in right-to-left pages. Use it next to text or in your own components; components with icon props, such as Button's `leadingIcon`, draw from the same registry.

```ts
import { Icon } from '@artisanpack-ui/react/utility';
// or
import { Icon } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Icon } from '@artisanpack-ui/react/utility';

export function Home() {
  return (
    <span>
      <Icon name="house" /> Home
    </span>
  );
}
```

`name` takes a registered icon name, in Lucide's kebab-case. The default set is listed on the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) page. To add or replace icons, use `registerIcons`; see [Hooks and Utilities](../../utilities.md#icons).

### Sizes

`size` sets the glyph size: `sm` (14px), `md` (16px, the default), `lg` (20px) or `xl` (24px).

```tsx
import { Icon } from '@artisanpack-ui/react/utility';

export function IconSizes() {
  return (
    <>
      <Icon name="star" size="sm" />
      <Icon name="star" />
      <Icon name="star" size="lg" />
      <Icon name="star" size="xl" />
    </>
  );
}
```

### Color and tiles

A plain icon draws in `currentColor`, so it matches the text around it. `color` gives it a tone: `primary`, `secondary`, `accent`, `neutral`, `success`, `warning`, `error` or `info`. `variant="tile"` puts it on a soft-colored square, tinted by `color` (neutral when unset).

```tsx
import { Icon } from '@artisanpack-ui/react/utility';

export function IconTones() {
  return (
    <>
      <Icon name="circle-check" color="success" />
      <Icon name="wallet" variant="tile" color="primary" size="lg" />
    </>
  );
}
```

### Labeled icons

An icon with no `label` is hidden from screen readers. When the icon carries meaning that the text around it doesn't, give it a `label`: it becomes `role="img"` with that name.

```tsx
import { Icon } from '@artisanpack-ui/react/utility';

export function PaymentStatus() {
  return <Icon name="circle-alert" color="error" label="Payment failed" />;
}
```

An `aria-label` or `aria-labelledby` you pass names it the same way.

### Your own SVG

Pass an `<svg>` as `children` to draw it in place of a named icon, with the same sizing and color:

```tsx
import { Icon } from '@artisanpack-ui/react/utility';

export function BrandMark() {
  return (
    <Icon size="lg" label="Horizon Homes">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path d="M3 11 12 4l9 7v9H3z" />
      </svg>
    </Icon>
  );
}
```

### Mirroring

Directional icons (arrows, chevrons) mirror in right-to-left pages; others, such as trends, clocks and external links, never do. `mirror` overrides that: `true` always mirrors, `false` never does. Your own SVG doesn't mirror unless you set `mirror`.

## Props

| Prop       | Type                                                                                               | Default   | Description                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------- |
| `name`     | `string`                                                                                           | —         | A registered icon name, such as `house`. `children` override it.                            |
| `variant`  | `'plain' \| 'tile'`                                                                                | `'plain'` | The bare glyph, or on a soft-colored tile. Emitted as `data-variant`.                       |
| `size`     | `'sm' \| 'md' \| 'lg' \| 'xl'`                                                                     | `'md'`    | The glyph size: 14, 16, 20 or 24px. Emitted as `data-size`.                                 |
| `color`    | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | —         | A plain icon's text tone, or a tile's fill. Unset: `currentColor`, and a neutral tile.      |
| `label`    | `string`                                                                                           | —         | The accessible name. With it the icon is `role="img"`; without it, decorative.              |
| `mirror`   | `boolean`                                                                                          | —         | Flips it in right-to-left pages. Unset, directional names mirror. Emitted as `data-mirror`. |
| `children` | `ReactNode`                                                                                        | —         | Your own `<svg>`, drawn in place of the named icon.                                         |
| `classes`  | `Partial<Record<IconPart, string>>`                                                                | —         | Extra classes per [part](#parts). `classes.root` merges with `className`.                   |

`className`, `ref` and every other native attribute go to the root `<span>`. Its native `color` attribute is replaced by the `color` prop.

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-icon` (and `.apui-icon-tile` for the tile variant), and both parts carry `data-scope="icon"` and their `data-part` name.

| Part   | Element | Description                                                                                                                |
| ------ | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `root` | `span`  | Sizes and colors the glyph; the tile in the tile variant. `role="img"` with `aria-label` when labeled, else `aria-hidden`. |
| `svg`  | `svg`   | The registry's 24×24 glyph, stroked in `currentColor`. Not rendered when `children` give your own `<svg>`.                 |

## Types

```ts
import type {
  IconColor,
  IconPart,
  IconProps,
  IconSize,
  IconVariant,
} from '@artisanpack-ui/react/utility';
```

| Type          | Description                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `IconProps`   | The component's props.                                                                             |
| `IconVariant` | `'plain' \| 'tile'`                                                                                |
| `IconSize`    | `'sm' \| 'md' \| 'lg' \| 'xl'`                                                                     |
| `IconColor`   | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` |
| `IconPart`    | `'root' \| 'svg'`                                                                                  |

## Accessibility

- Decorative icons (no `label`) are `aria-hidden`, so screen readers skip them.
- A labeled icon is `role="img"` with `aria-label`; the `<svg>` inside stays hidden.
- Directional icons mirror in right-to-left pages; others never do.
- A plain icon draws in `currentColor`, so it meets the contrast of the text around it; colored icons use the color's text tone (4.5:1).
- A tile's soft foreground meets 3:1 against its fill in every theme, and the tile gets an edge in high contrast.
- An icon isn't a control. For a clickable icon, use a [Button](../form/button.md) with `iconOnly` and an `aria-label`.

## Related

- [Icon in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/icon): anatomy, tokens and live examples.
- [Icons](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) for the default set and the rules for registered markup.
- [Hooks and Utilities](../../utilities.md#icons) for `registerIcons` and `registerDirectionalIcons`.
- [Button](../form/button.md) for icon buttons.
