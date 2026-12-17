---
title: InertiaBreadcrumbs
menu_order: 30
meta_description: The React InertiaBreadcrumbs component. Breadcrumbs whose links are Inertia Links, built from items that take a plain href.
---

# InertiaBreadcrumbs

[Breadcrumbs](../navigation/breadcrumbs.md) whose links navigate with Inertia. Each item takes an `href`, and InertiaBreadcrumbs renders it as Inertia's `<Link>`, so following it is an Inertia visit instead of a full page load. Use it at the top of a page in a hierarchy.

```ts
import { InertiaBreadcrumbs } from '@artisanpack-ui/react-laravel/navigation';
// or
import { InertiaBreadcrumbs } from '@artisanpack-ui/react-laravel';
```

## Usage

```tsx
import { InertiaBreadcrumbs } from '@artisanpack-ui/react-laravel/navigation';

export function UserTrail({ name }: { name: string }) {
  return (
    <InertiaBreadcrumbs
      items={[
        { label: 'Home', href: '/', icon: 'house', hideLabel: true },
        { label: 'Users', href: '/users' },
        { label: name },
      ]}
    />
  );
}
```

The last item is the current page: it renders as text with `aria-current="page"`, and its `href` is ignored. Items before it with an `href` are Inertia links; items without one are plain text.

### Long trails

Breadcrumbs' own props pass through. With more than `maxItems` entries (default `4`), the middle collapses behind an overflow button that reveals it:

```tsx
import { InertiaBreadcrumbs } from '@artisanpack-ui/react-laravel/navigation';

export function DeepTrail() {
  return (
    <InertiaBreadcrumbs
      label="Breadcrumb"
      maxItems={3}
      items={[
        { label: 'Home', href: '/' },
        { label: 'Properties', href: '/properties' },
        { label: 'Lakeside', href: '/properties/12' },
        { label: 'Units', href: '/properties/12/units' },
        { label: 'Unit 4B' },
      ]}
    />
  );
}
```

### Unsafe URLs

Like plain [Breadcrumbs](../navigation/breadcrumbs.md), InertiaBreadcrumbs only links relative, `http`, `https`, `mailto`, `tel` and `sms` URLs. An item whose `href` uses any other scheme, such as `javascript:`, renders as plain text, on React 18 as well as 19.

The check also covers the URL Inertia renders, in every Inertia 2.x and 3.x release. Inertia's `<Link>` keeps a URL with a host, an absolute path, a query or a hash as written, but resolves any other against the page and drops the leading slash (before Inertia 2.0.15, even after a `./` or `../` prefix). So these render as plain text too:

- a relative path Inertia would turn into another scheme or host, such as `foo/../javascript:alert(1)`, `../javascript:alert(1)` or `a/..///evil.com`;
- an `http` or `https` URL without its `//host`, such as `https:/javascript:alert(1)`, or one an older Inertia treats as a relative path, such as `HTTPS://evil.com/javascript:alert(1)` (Inertia 2.0.8 and earlier only keep a lowercase scheme's host);
- a URL that doesn't parse, such as `https://exa mple.com`, which would make Inertia throw.

A `mailto`, `tel` or `sms` item renders a plain anchor, without Inertia, since Inertia can't visit those URLs.

## Props

InertiaBreadcrumbs takes every [Breadcrumbs prop](../navigation/breadcrumbs.md#props) except that `items` takes the Inertia item shape below.

| Prop            | Type                           | Default                                | Description                                                                                     |
| --------------- | ------------------------------ | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `items`         | `InertiaBreadcrumbItem[]`      | —                                      | Required. The trail, from the section down to the current page. Overrides Breadcrumbs' `items`. |
| `maxItems`      | `number`                       | `4`                                    | Inherited. Entries shown before the middle collapses; `0` never collapses.                      |
| `label`         | `string`                       | `'Breadcrumb'`                         | Inherited. The nav landmark's accessible name.                                                  |
| `overflowLabel` | `string`                       | `'Show {count} more levels'`, by count | Inherited. The overflow button's accessible name, with `{count}`.                               |
| `classes`       | `PartClasses<BreadcrumbsPart>` | —                                      | Inherited. Extra classes per part.                                                              |

### Item shape

`InertiaBreadcrumbItem` is Breadcrumbs' `BreadcrumbItem` without `renderLink`, which InertiaBreadcrumbs sets itself.

| Field       | Type        | Default | Description                                                                                                                       |
| ----------- | ----------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `label`     | `ReactNode` | —       | Required. The level's name.                                                                                                       |
| `href`      | `string`    | —       | The URL Inertia's `<Link>` visits. Ignored on the last item.                                                                      |
| `icon`      | `string`    | —       | An icon name from the [registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), before the label. |
| `hideLabel` | `boolean`   | `false` | Keeps the label for screen readers only, next to the icon (a home icon).                                                          |

`className`, `ref` (the `<nav>`) and other native attributes go to Breadcrumbs, which puts them on the `<nav>`. `BreadcrumbsItem` children still work and render after `items`, but they're plain anchors unless you give them a `renderLink`.

## Parts

InertiaBreadcrumbs renders Breadcrumbs' parts unchanged; the links carry `data-part="link"` on Inertia's `<a>`. Pass extra classes with `classes`; see [Breadcrumbs parts](../navigation/breadcrumbs.md#parts).

## Translated text

The landmark label and overflow button name are Breadcrumbs' strings, translated by `TranslationProvider`; see [Breadcrumbs](../navigation/breadcrumbs.md) and [Translations](../../translations.md).

## Types

```ts
import type {
  InertiaBreadcrumbItem,
  InertiaBreadcrumbsProps,
} from '@artisanpack-ui/react-laravel/navigation';
```

| Type                      | Description                                                     |
| ------------------------- | --------------------------------------------------------------- |
| `InertiaBreadcrumbsProps` | The component's props: Breadcrumbs' props with Inertia `items`. |
| `InertiaBreadcrumbItem`   | One level of the trail: `BreadcrumbItem` without `renderLink`.  |

## Accessibility

| Keys            | Action                                                 |
| --------------- | ------------------------------------------------------ |
| `Tab`           | Moves through the links and the overflow button.       |
| `Enter`         | Follows a link.                                        |
| `Enter`/`Space` | Reveals the collapsed levels from the overflow button. |

- A `<nav>` landmark named by `label`, holding an ordered list.
- The current page has `aria-current="page"` and isn't a link.
- Separators are decorative and hidden from screen readers.
- The overflow button has `aria-expanded` and an accessible name with the number of hidden levels; revealing them moves focus to the first one.
- With `hideLabel`, the label stays as screen-reader text, so an icon-only home link still has a name.

## Related

- [Breadcrumbs in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/breadcrumbs): anatomy, tokens and live examples.
- [Breadcrumbs](../navigation/breadcrumbs.md), the component this wraps.
- [InertiaMenu](inertia-menu.md) and [InertiaLink](inertia-link.md).
