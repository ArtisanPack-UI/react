---
title: InertiaMenu
menu_order: 60
meta_description: The React InertiaMenu component. A Menu whose links are Inertia Links, built from item data with an active key and nested sub-menus.
---

# InertiaMenu

[Menu](../navigation/menu.md) whose links navigate with Inertia. It builds a Menu from item data where every item with an `href` renders Inertia's `<Link>`, so following it is an Inertia visit instead of a full page load. Use it for an app's side navigation.

```ts
import { InertiaMenu } from '@artisanpack-ui/react-laravel/navigation';
// or
import { InertiaMenu } from '@artisanpack-ui/react-laravel';
```

## Usage

```tsx
import { usePage } from '@inertiajs/react';
import { InertiaMenu } from '@artisanpack-ui/react-laravel/navigation';

export function MainMenu() {
  const { url } = usePage();
  const activeKey = url.startsWith('/users')
    ? 'users'
    : url.startsWith('/settings/profile')
      ? 'profile'
      : 'dashboard';

  return (
    <InertiaMenu
      label="Main"
      activeKey={activeKey}
      items={[
        { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: 'house' },
        { key: 'users', label: 'Users', href: '/users', badge: 3 },
        {
          key: 'settings',
          label: 'Settings',
          icon: 'settings',
          children: [
            { key: 'profile', label: 'Profile', href: '/settings/profile' },
            { key: 'billing', label: 'Billing', href: '/settings/billing', disabled: true },
          ],
        },
      ]}
    />
  );
}
```

An item with `href` is an Inertia link. An item with `children` is a sub-menu, whose toggle opens and closes it; its own `href` is ignored. An item with neither renders a button with no action, since the item data has no click handler: use composed children for buttons (see [Composed items](#composed-items)).

### Active item and sub-menus

`activeKey` is the `key` of the current page's item. That item gets `aria-current="page"`. A sub-menu that holds it, at any depth, starts open. In a persistent layout, where the menu stays mounted between visits, a sub-menu also opens when an item inside it becomes active. Otherwise sub-menus open and close from their toggle; set `collapsible={false}` to keep every sub-menu open, with its toggle as a plain heading.

Give every item a `key` when you use `activeKey`. Items without one can't be active, and `key` is also the React key (falling back to `href`, then the position).

### Composed items

`children` pass through to Menu and render after the items. Use them for what the item data can't hold: section titles, separators and button items.

```tsx
import { router } from '@inertiajs/react';
import { MenuItem, MenuSeparator, MenuTitle } from '@artisanpack-ui/react';
import { InertiaMenu } from '@artisanpack-ui/react-laravel/navigation';

export function AccountMenu() {
  return (
    <InertiaMenu label="Account" items={[{ key: 'profile', label: 'Profile', href: '/profile' }]}>
      <MenuSeparator />
      <MenuTitle>Session</MenuTitle>
      <MenuItem icon="log-out" onClick={() => router.post('/logout')}>
        Sign out
      </MenuItem>
    </InertiaMenu>
  );
}
```

A composed `MenuItem` with an `href` is a plain anchor, a full page load, unless you give it a `renderLink` that renders Inertia's `<Link>`.

### Handlers on links

The props Menu passes to an item's link, including its ref, go to Inertia's `<Link>`. Handlers set on composed items reach it too; the item data has no handlers of its own.

## Props

InertiaMenu takes every [Menu prop](../navigation/menu.md#props) except that `items` takes the Inertia item shape below, and adds `activeKey`.

| Prop          | Type                    | Default | Description                                                                                          |
| ------------- | ----------------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `items`       | `InertiaMenuItemType[]` | —       | Required. The menu as data. Overrides Menu's `items`; there are no title or separator items.         |
| `activeKey`   | `string`                | —       | The `key` of the current page's item. It gets `aria-current="page"` and its sub-menus start open.    |
| `label`       | `string`                | —       | Inherited. Names the `<nav>` landmark, such as `Main`. Name every menu when a page has several navs. |
| `collapsible` | `boolean`               | `true`  | Inherited. Sub-menus open and close from their toggle. `false` shows every sub-menu.                 |
| `classes`     | `PartClasses<MenuPart>` | —       | Inherited. Extra classes per part.                                                                   |
| `children`    | `ReactNode`             | —       | Inherited. Composed Menu children, rendered after `items`.                                           |

### Item shape

| Field      | Type                    | Default | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------- | ----------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `key`      | `string`                | —       | Identifies the item for `activeKey`, and keys it.                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `label`    | `ReactNode`             | —       | Required. The item's text.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `href`     | `string`                | —       | The URL Inertia's `<Link>` visits. Ignored on a sub-menu. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used, checked as every Inertia 2.x and 3.x release renders them (`../javascript:alert(1)` renders as `javascript:alert(1)` before Inertia 2.0.15); an item with any other `href`, an `http` or `https` URL without its `//host`, or a URL that doesn't parse renders without a link. A `mailto`, `tel` or `sms` URL renders a plain anchor, without Inertia. |
| `icon`     | `ReactNode`             | —       | An icon name from the [registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or a node, before the label.                                                                                                                                                                                                                                                                                                                                              |
| `badge`    | `ReactNode`             | —       | A count or status at the end of the item or sub-menu toggle.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `disabled` | `boolean`               | `false` | Disables the item, or a sub-menu's toggle.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `children` | `InertiaMenuItemType[]` | —       | Nested items. The item becomes a sub-menu.                                                                                                                                                                                                                                                                                                                                                                                                                                                |

`className`, `ref` (the `<nav>`) and other native attributes go to Menu, which puts them on the `<nav>`.

## Parts

InertiaMenu renders Menu's parts unchanged; a link item's `data-part="item"` is on Inertia's `<a>`. Pass extra classes with `classes`; see [Menu parts](../navigation/menu.md#parts).

## Types

```ts
import type {
  InertiaMenuItemType,
  InertiaMenuProps,
} from '@artisanpack-ui/react-laravel/navigation';
```

| Type                  | Description                                                               |
| --------------------- | ------------------------------------------------------------------------- |
| `InertiaMenuProps`    | The component's props: Menu's props with Inertia `items` and `activeKey`. |
| `InertiaMenuItemType` | One item: a link, a button or a sub-menu.                                 |

## Accessibility

| Keys               | Action                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Move through the links and sub-menu toggles in order. Items in a closed sub-menu are skipped. |
| `Enter`            | Follows a link; opens or closes a sub-menu.                                                   |
| `Space`            | Opens or closes a sub-menu.                                                                   |

- Renders a `<nav>` landmark. Name it with `label` when the page has more than one.
- The active item has `aria-current="page"`, shown by surface and color, not color alone.
- A sub-menu's toggle is a button with `aria-expanded` and `aria-controls` (the disclosure pattern), not an ARIA menu, so the arrow keys aren't used.
- Disabled items set `aria-disabled`, lose their link and leave the Tab order.
- Keep nesting to two levels.

## Related

- [Menu in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/menu): anatomy, tokens and live examples.
- [Menu](../navigation/menu.md), the component this wraps.
- [InertiaBreadcrumbs](inertia-breadcrumbs.md), [AppLayout](app-layout.md) and [AppShell](../layout/app-shell.md) for the frame it sits in.
