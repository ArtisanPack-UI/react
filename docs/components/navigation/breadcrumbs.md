---
title: Breadcrumbs
menu_order: 10
meta_description: The React Breadcrumbs component. A trail from data or BreadcrumbsItem children, overflow collapsing and router links, with every prop and part.
---

# Breadcrumbs

Shows where the current page sits in the hierarchy. It renders a `<nav>` landmark holding an ordered list of links, with the current page last and never a link. When the trail is longer than `maxItems`, the middle levels collapse behind an overflow button.

```ts
import { Breadcrumbs, BreadcrumbsItem } from '@artisanpack-ui/react/navigation';
// or
import { Breadcrumbs, BreadcrumbsItem } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Breadcrumbs } from '@artisanpack-ui/react/navigation';

export function PropertyTrail() {
  return (
    <Breadcrumbs
      items={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Properties', href: '/properties' },
        { label: 'Lakeview Lofts' },
      ]}
    />
  );
}
```

The last level is always the current page. It renders as text with `aria-current="page"`, and its `href` is ignored. Any other level without a usable `href` or a `renderLink` renders as plain text.

### Composing with BreadcrumbsItem

Instead of `items`, or after them, put `BreadcrumbsItem` children inside `Breadcrumbs`. Each one is a level, in order. Its `children` replace `label`, and other anchor attributes, such as `onClick`, go to its link.

```tsx
import { Breadcrumbs, BreadcrumbsItem } from '@artisanpack-ui/react/navigation';

export function MediaTrail({ onOpenRoot }: { onOpenRoot: () => void }) {
  return (
    <Breadcrumbs>
      <BreadcrumbsItem
        label="All media"
        href="/media"
        onClick={(event) => {
          event.preventDefault();
          onOpenRoot();
        }}
      />
      <BreadcrumbsItem label="Invoices" />
    </Breadcrumbs>
  );
}
```

Levels from `items` come first, then the `BreadcrumbsItem` children. Other children are ignored. `BreadcrumbsItem` must be a direct child: wrapped in another component, it isn't found.

### A home icon

`icon` puts an icon from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) before the label. With `hideLabel`, the label stays for screen readers only, so the icon alone shows.

```tsx
import { Breadcrumbs } from '@artisanpack-ui/react/navigation';

export function HomeTrail() {
  return (
    <Breadcrumbs
      items={[
        { label: 'Home', href: '/', icon: 'house', hideLabel: true },
        { label: 'Properties', href: '/properties' },
        { label: 'Lakeview Lofts' },
      ]}
    />
  );
}
```

### Collapsing long trails

With more levels than `maxItems` (default `4`), the trail shows the first level, an overflow button and the last `maxItems - 2` levels. The button names how many levels it hides. Clicking it reveals them and moves focus to the first revealed link. Set `maxItems={0}` to never collapse.

```tsx
import { Breadcrumbs } from '@artisanpack-ui/react/navigation';

export function DeepTrail() {
  return (
    <Breadcrumbs
      maxItems={3}
      items={[
        { label: 'Home', href: '/' },
        { label: 'Properties', href: '/properties' },
        { label: 'Lakeview Lofts', href: '/properties/12' },
        { label: 'Analytics', href: '/properties/12/analytics' },
        { label: 'Visitors' },
      ]}
    />
  );
}
```

### Router links

Give a level `renderLink` to render your router's link instead of the `<a>`. It receives the link part's props (`className`, `children`, `data-scope` and `data-part`), which the link should spread so it keeps the part's styles.

```tsx
import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, type BreadcrumbItem } from '@artisanpack-ui/react/navigation';

const trail: BreadcrumbItem[] = [
  {
    label: 'Properties',
    href: '/properties',
    renderLink: (props) => <RouterLink to="/properties" {...props} />,
  },
  { label: 'Lakeview Lofts' },
];

export function RoutedTrail() {
  return <Breadcrumbs items={trail} />;
}
```

`renderLink` isn't used for the current page. With Inertia, use [InertiaBreadcrumbs](../inertia/inertia-breadcrumbs.md) from `@artisanpack-ui/react-laravel`.

## Props

| Prop            | Type                                       | Default                                                                 | Description                                                                                                                               |
| --------------- | ------------------------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `items`         | `BreadcrumbItem[]`                         | `[]`                                                                    | The trail, from the section down to the current page. The last level is the current page. `BreadcrumbsItem` children follow it.           |
| `maxItems`      | `number`                                   | `4`                                                                     | How many entries show before the middle collapses: the first level, the overflow button and the last `maxItems - 2`. `0` never collapses. |
| `label`         | `string`                                   | `'Breadcrumb'`, translated                                              | The nav landmark's accessible name.                                                                                                       |
| `overflowLabel` | `string`                                   | `'Show {count} more level'` or `'Show {count} more levels'`, translated | The overflow button's accessible name. `{count}` is replaced with the number of hidden levels.                                            |
| `classes`       | `Partial<Record<BreadcrumbsPart, string>>` | —                                                                       | Extra classes per [part](#parts), such as `{ link: 'font-medium' }`. `classes.root` merges with `className`.                              |
| `children`      | `ReactNode`                                | —                                                                       | `BreadcrumbsItem` elements, rendered after `items`.                                                                                       |

Each `BreadcrumbItem` takes:

| Field        | Type                      | Description                                                                                                              |
| ------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `label`      | `ReactNode`               | Required. The level's name.                                                                                              |
| `href`       | `string`                  | Where it links. Ignored on the last level. Unsafe schemes are dropped and the level renders as text.                     |
| `icon`       | `string`                  | An icon name from the registry, before the label.                                                                        |
| `hideLabel`  | `boolean`                 | Keeps the label for screen readers only, next to the icon.                                                               |
| `renderLink` | `(props) => ReactElement` | Renders a router link instead of the `<a>`. It receives `className`, `children`, `data-scope` and `data-part` to spread. |

`className` and every other native attribute (`id`, `data-*`, …) go to the root `<nav>`; `aria-label` is set from `label`. The ref points at the `<nav>`.

## Parts

Pass extra classes to a part with `classes`. Every part except `root` carries `data-scope="breadcrumbs"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-breadcrumbs` class.

| Part        | Element  | Description                                                                                                |
| ----------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `root`      | `nav`    | The landmark, `.apui-breadcrumbs`.                                                                         |
| `list`      | `ol`     | The ordered list of levels.                                                                                |
| `item`      | `li`     | One level, or the overflow entry. Collapsed levels carry `data-collapsed` and are `hidden` until revealed. |
| `link`      | `a`      | A linked level, or the element `renderLink` returns.                                                       |
| `separator` | `span`   | The chevron before every level but the first. `aria-hidden` and mirrored in RTL.                           |
| `current`   | `span`   | The current page, with `aria-current="page"`.                                                              |
| `overflow`  | `button` | The button that reveals the collapsed levels, with `aria-expanded`.                                        |

## BreadcrumbsItem

One composed level of a `Breadcrumbs`, as a direct child. On its own it renders nothing.

### BreadcrumbsItem props

| Prop         | Type                      | Default | Description                                                           |
| ------------ | ------------------------- | ------- | --------------------------------------------------------------------- |
| `label`      | `ReactNode`               | —       | Required. The level's name. `children` override it.                   |
| `href`       | `string`                  | —       | Where it links. Ignored on the last level.                            |
| `icon`       | `string`                  | —       | An icon name from the registry, before the label.                     |
| `hideLabel`  | `boolean`                 | `false` | Keeps the label for screen readers only.                              |
| `renderLink` | `(props) => ReactElement` | —       | Renders a router link instead of the `<a>`, as on a `BreadcrumbItem`. |
| `children`   | `ReactNode`               | —       | The level's label. Replaces `label`.                                  |

Every other anchor attribute and handler, such as `onClick`, `className` or `data-*`, goes to the level's `<a>`. With `renderLink`, these attributes aren't passed to the element it returns. A `BreadcrumbsItem` takes no ref.

## Translated text

| Prop            | Default English                                                       |
| --------------- | --------------------------------------------------------------------- |
| `label`         | `Breadcrumb`                                                          |
| `overflowLabel` | `Show {count} more level` or `Show {count} more levels`, by the count |

The props win. Without them, the defaults go through the catalogue, so [`TranslationProvider`](../../translations.md) translates them app-wide, plurals included.

## Types

```ts
import type {
  BreadcrumbItem,
  BreadcrumbsItemProps,
  BreadcrumbsPart,
  BreadcrumbsProps,
} from '@artisanpack-ui/react/navigation';
```

| Type                   | Description                                                                      |
| ---------------------- | -------------------------------------------------------------------------------- |
| `BreadcrumbsProps`     | The component's props.                                                           |
| `BreadcrumbsItemProps` | BreadcrumbsItem's props: a `BreadcrumbItem` plus anchor attributes.              |
| `BreadcrumbItem`       | One level in `items`: `label`, `href`, `icon`, `hideLabel`, `renderLink`.        |
| `BreadcrumbsPart`      | `'root' \| 'list' \| 'item' \| 'link' \| 'separator' \| 'current' \| 'overflow'` |

## Accessibility

| Keys              | Action                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------- |
| `Tab`             | Moves through the links and the overflow button. The current page isn't a stop.         |
| `Enter` / `Space` | On the overflow button, reveals the hidden levels and moves focus to the first of them. |

- A `<nav>` landmark named by `label` ("Breadcrumb"), holding an ordered list.
- The current page has `aria-current="page"` and isn't a link.
- Separators are `aria-hidden` and mirror in right-to-left layouts.
- The overflow button names how many levels it hides. Pressing it reveals them in reading order and removes the button, and focus moves to the first revealed link.
- A level with `hideLabel` keeps its label as visually hidden text, so an icon-only home link still has a name.
- Links keep a 4.5:1 contrast ratio and show a visible focus ring.

## Related

- [Breadcrumbs in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/breadcrumbs): anatomy, tokens and live examples.
- [InertiaBreadcrumbs](../inertia/inertia-breadcrumbs.md) for Inertia visits.
- [Link](link.md) for links in running text.
- [Menu](menu.md) for a navigation list.
