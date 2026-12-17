---
title: Menu
menu_order: 40
meta_description: The React Menu component. Navigation lists with icons, badges, titles and collapsible sub-menus, from children or data, with every prop and part.
---

# Menu

A navigation list in a `<nav>` landmark: links with icons and badges, section titles, separators and collapsible sub-menus, with the current page marked. Use it for an app's side navigation or a settings section. Sub-menus follow the disclosure pattern, so Menu isn't an ARIA menu; for a list of actions, use [DropdownMenu](../layout/dropdown-menu.md).

```ts
import {
  Menu,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuTitle,
} from '@artisanpack-ui/react/navigation';
// or
import { Menu, MenuItem, MenuSeparator, MenuSub, MenuTitle } from '@artisanpack-ui/react';
```

## Usage

Compose a Menu from `MenuItem`, `MenuSub`, `MenuTitle` and `MenuSeparator`:

```tsx
import {
  Menu,
  MenuItem,
  MenuSeparator,
  MenuSub,
  MenuTitle,
} from '@artisanpack-ui/react/navigation';

export function SideNav() {
  return (
    <Menu label="Main">
      <MenuItem href="/dashboard" icon="list">
        Dashboard
      </MenuItem>
      <MenuSub label="Properties" icon="settings">
        <MenuItem href="/properties">All properties</MenuItem>
        <MenuItem href="/properties/12" current>
          Lakeview Lofts
        </MenuItem>
        <MenuItem href="/properties/drafts" badge="3">
          Drafts
        </MenuItem>
      </MenuSub>
      <MenuItem href="/inbox" icon="mail" badge="12">
        Inbox
      </MenuItem>
      <MenuTitle>Settings</MenuTitle>
      <MenuItem href="/team" icon="user">
        Team
      </MenuItem>
      <MenuSeparator />
      <MenuItem href="/billing" disabled>
        Billing
      </MenuItem>
    </Menu>
  );
}
```

`MenuItem`, `MenuSub`, `MenuTitle` and `MenuSeparator` must be rendered inside a `Menu`, or they throw.

### Menus from data

Pass the same structure as `items`. An entry with `items` is a sub-menu, `{ type: 'title' }` a section title and `{ type: 'separator' }` a rule. Data entries render before any children.

```tsx
import { Menu, type MenuItemData } from '@artisanpack-ui/react/navigation';

const items: MenuItemData[] = [
  {
    label: 'Account',
    items: [
      { label: 'Profile', href: '/account/profile', current: true },
      { label: 'Security', href: '/account/security' },
    ],
  },
  { type: 'separator' },
  { type: 'title', label: 'Workspace' },
  { label: 'Members', href: '/workspace/members', icon: 'user', badge: '4' },
  { label: 'Billing', href: '/workspace/billing', disabled: true },
];

export function SettingsNav() {
  return <Menu label="Settings" items={items} />;
}
```

A link's React key is its `key`, then its `href`, then its position; a sub-menu's is its `key`, then its position. Set `key` when two links share an `href`.

### Current page and sub-menus

`current` marks the page you're on with `aria-current="page"`. A sub-menu holding the current page starts open, and opens when one of its items becomes current, such as after a navigation in a persistent layout. It finds the current item by looking for a `current` prop among its child elements, at any depth.

To control a sub-menu yourself, pass `open` and `onOpenChange`:

```tsx
import { useState } from 'react';
import { Menu, MenuItem, MenuSub } from '@artisanpack-ui/react/navigation';

export function ReportsNav() {
  const [open, setOpen] = useState(false);
  return (
    <Menu label="Reports">
      <MenuSub label="Analytics" icon="chart-line" open={open} onOpenChange={setOpen}>
        <MenuItem href="/analytics/traffic">Traffic</MenuItem>
        <MenuItem href="/analytics/goals">Goals</MenuItem>
      </MenuSub>
    </Menu>
  );
}
```

### Always-open sub-menus

`collapsible={false}` shows every sub-menu, with its item as a plain heading instead of a toggle button. Use it for short menus where every link should stay visible.

```tsx
import { Menu, MenuItem, MenuSub } from '@artisanpack-ui/react/navigation';

export function FooterNav() {
  return (
    <Menu label="Footer" collapsible={false}>
      <MenuSub label="Company">
        <MenuItem href="/about">About</MenuItem>
        <MenuItem href="/careers">Careers</MenuItem>
      </MenuSub>
    </Menu>
  );
}
```

### Actions

A `MenuItem` without an `href` renders a `<button type="button">`, for an action such as signing out:

```tsx
import { Menu, MenuItem } from '@artisanpack-ui/react/navigation';

export function AccountNav({ onSignOut }: { onSignOut: () => void }) {
  return (
    <Menu label="Account">
      <MenuItem href="/account">Profile</MenuItem>
      <MenuItem icon="log-out" onClick={onSignOut}>
        Sign out
      </MenuItem>
    </Menu>
  );
}
```

### Router links

`renderLink` renders an enabled item that has an `href` with your router's own link component. It receives the item's props, which the link should spread so the markup matches a plain item.

```tsx
import { Link as RouterLink } from 'react-router-dom';
import { Menu, MenuItem } from '@artisanpack-ui/react/navigation';

export function RoutedNav() {
  return (
    <Menu label="Main">
      <MenuItem
        href="/dashboard"
        renderLink={({ href, ref: _ref, ...props }) => <RouterLink to={href} {...props} />}
      >
        Dashboard
      </MenuItem>
    </Menu>
  );
}
```

With Inertia, use [InertiaMenu](../inertia/inertia-menu.md) from `@artisanpack-ui/react-laravel`, which takes the current page's key and marks it for you.

## Props

| Prop          | Type                                | Default | Description                                                                                                                          |
| ------------- | ----------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `items`       | `MenuItemData[]`                    | —       | The menu as data, rendering the same elements as composition. Rendered before `children`.                                            |
| `collapsible` | `boolean`                           | `true`  | Sub-menus open and close from their item. Off shows every sub-menu, with its item as a plain heading. Emitted as `data-collapsible`. |
| `label`       | `string`                            | —       | Names the nav landmark, such as `Main`. Name every Menu when a page has several navs.                                                |
| `classes`     | `Partial<Record<MenuPart, string>>` | —       | Extra classes per [part](#parts), for the Menu and everything inside it. `classes.root` merges with `className`.                     |
| `children`    | `ReactNode`                         | —       | `MenuItem`, `MenuSub`, `MenuTitle` and `MenuSeparator` elements, rendered after `items`.                                             |

`className` and every other native attribute go to the root `<nav>`. An `aria-label` you pass wins over `label`. The ref points at the `<nav>`.

The data entries take:

| Entry               | Fields                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `MenuLinkData`      | `label` (required), `href`, `icon`, `badge`, `current`, `disabled`, `renderLink`, `key`, and `type: 'item'` (optional). Same as `MenuItem`. |
| `MenuSubData`       | `label` (required), `items` (required), `icon`, `badge`, `disabled`, `open` (the initial state), `key`, and `type: 'sub'` (optional).       |
| `MenuTitleData`     | `type: 'title'` and `label`.                                                                                                                |
| `MenuSeparatorData` | `type: 'separator'`.                                                                                                                        |

A data sub-menu is uncontrolled. Compose a `MenuSub` to control it.

## Parts

Pass extra classes to a part with `classes` on the `Menu`. Every part except `root` carries `data-scope="menu"` and a `data-part` attribute you can also target in CSS; `itemText` is `data-part="item-text"`. The root carries the `.apui-menu` class.

| Part        | Element                 | Description                                                                               |
| ----------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `root`      | `nav`                   | The landmark, `.apui-menu`, with `data-collapsible` when sub-menus collapse.              |
| `list`      | `ul`                    | The top-level list.                                                                       |
| `item`      | `a`, `button` or `span` | A link, an action button, a sub-menu's toggle, or (not collapsible) a sub-menu's heading. |
| `icon`      | `span`                  | An item's icon. `aria-hidden`; directional icons mirror in RTL.                           |
| `itemText`  | `span`                  | An item's label.                                                                          |
| `badge`     | `span`                  | An item's count or status, at the end.                                                    |
| `chevron`   | `span`                  | A sub-menu toggle's chevron. `aria-hidden` and mirrored in RTL.                           |
| `sub`       | `ul`                    | A sub-menu's list. `hidden` while closed.                                                 |
| `title`     | `li`                    | A section title.                                                                          |
| `separator` | `li`                    | A rule between items. `aria-hidden`.                                                      |

The `<li>` around each item and sub-menu has no part.

## MenuItem

A link in a `Menu`, or a button when it has no `href`.

### MenuItem props

| Prop         | Type                      | Default | Description                                                                                                                                             |
| ------------ | ------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href`       | `string`                  | —       | The link's destination. Without one, the item is a `<button type="button">` for `onClick`. An unsafe URL renders a plain item with no link or handlers. |
| `icon`       | `ReactNode`               | —       | An icon name from the [registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or a node, before the label.            |
| `badge`      | `ReactNode`               | —       | A count or status at the end of the item.                                                                                                               |
| `current`    | `boolean`                 | `false` | Marks the current page: `aria-current="page"`.                                                                                                          |
| `disabled`   | `boolean`                 | `false` | Disables the item: no `href`, no handlers, `aria-disabled="true"` and out of the Tab order.                                                             |
| `renderLink` | `(props) => ReactElement` | —       | Renders the link with a router's component. Used only for an enabled item with a safe `href`. See below.                                                |
| `children`   | `ReactNode`               | —       | The label.                                                                                                                                              |

`className` and every other native attribute (`onClick`, `target`, `data-*`, …) go to the `<a>` or `<button>`. A disabled item drops its handlers. The ref points at the `<a>` or `<button>`.

`renderLink` receives the item's other attributes and handlers with `href` (the checked URL), `className`, `children`, `data-scope="menu"`, `data-part="item"`, `aria-current` and the forwarded `ref`. Spread them on your link so it keeps the item's styles and state.

## MenuSub

A collapsible sub-menu: a toggle button and its list. Put `MenuItem` children inside it. Keep nesting to two levels.

### MenuSub props

| Prop           | Type                      | Default                           | Description                                                  |
| -------------- | ------------------------- | --------------------------------- | ------------------------------------------------------------ |
| `label`        | `ReactNode`               | —                                 | Required. The sub-menu's item label.                         |
| `icon`         | `ReactNode`               | —                                 | An icon name from the registry, or a node, before the label. |
| `badge`        | `ReactNode`               | —                                 | A count or status at the end of the toggle.                  |
| `disabled`     | `boolean`                 | `false`                           | Disables the toggle.                                         |
| `open`         | `boolean`                 | —                                 | Whether it's open (controlled). Pair it with `onOpenChange`. |
| `defaultOpen`  | `boolean`                 | Whether it holds the current page | The initial state when uncontrolled.                         |
| `onOpenChange` | `(open: boolean) => void` | —                                 | Called when its toggle opens or closes it.                   |
| `children`     | `ReactNode`               | —                                 | The sub-menu's items.                                        |

`className` and every other native attribute go to the sub-menu's `<li>`. The ref points at that `<li>`. With `collapsible={false}` on the Menu, the sub-menu is always open and `open`, `defaultOpen` and `disabled` have no effect.

### MenuSub controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

### MenuSub callbacks

| Callback       | Payload         | Description                                                                                                                              |
| -------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The toggle opened or closed the sub-menu. Also called with `true` when one of its items becomes current. Setting `open` doesn't call it. |

## MenuTitle

A section title between the items of a `Menu`. Its `children` are the title. It takes native `<li>` attributes, and the ref points at the `<li>`.

## MenuSeparator

A rule between the items of a `Menu`, hidden from assistive technology. It takes native `<li>` attributes, and the ref points at the `<li>`.

## Types

```ts
import type {
  MenuItemData,
  MenuItemProps,
  MenuLinkData,
  MenuPart,
  MenuProps,
  MenuSeparatorData,
  MenuSeparatorProps,
  MenuSubData,
  MenuSubProps,
  MenuTitleData,
  MenuTitleProps,
} from '@artisanpack-ui/react/navigation';
```

| Type                 | Description                                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------------- |
| `MenuProps`          | The component's props.                                                                                          |
| `MenuItemProps`      | MenuItem's props.                                                                                               |
| `MenuSubProps`       | MenuSub's props.                                                                                                |
| `MenuTitleProps`     | MenuTitle's props: `HTMLAttributes<HTMLLIElement>`.                                                             |
| `MenuSeparatorProps` | MenuSeparator's props: `HTMLAttributes<HTMLLIElement>`.                                                         |
| `MenuItemData`       | One entry of `items`: `MenuLinkData \| MenuSubData \| MenuTitleData \| MenuSeparatorData`.                      |
| `MenuLinkData`       | A link entry.                                                                                                   |
| `MenuSubData`        | A sub-menu entry, with its own `items`.                                                                         |
| `MenuTitleData`      | A section title entry: `{ type: 'title'; label: ReactNode }`.                                                   |
| `MenuSeparatorData`  | A separator entry: `{ type: 'separator' }`.                                                                     |
| `MenuPart`           | `'root' \| 'list' \| 'item' \| 'icon' \| 'itemText' \| 'badge' \| 'chevron' \| 'sub' \| 'title' \| 'separator'` |

## Accessibility

| Keys               | Action                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Move through the links and sub-menu toggles in order. Items in a closed sub-menu are skipped. |
| `Enter`            | Follows a link; opens or closes a sub-menu.                                                   |
| `Space`            | Opens or closes a sub-menu.                                                                   |

- A `<nav>` landmark. Name it with `label` when the page has more than one nav.
- The current page's item sets `aria-current="page"`. It's shown by surface and color, not color alone.
- A sub-menu's toggle is a button with `aria-expanded` and `aria-controls` pointing at its list (the disclosure pattern). It isn't an ARIA menu, so the arrow keys aren't used.
- A sub-menu holding the current page renders open.
- Disabled items set `aria-disabled`, lose their `href` and leave the Tab order.
- Titles and badges are text, so screen readers read them in order. Separators are `aria-hidden`.
- The chevron mirrors in right-to-left layouts and is `aria-hidden`; the button's expanded state carries the meaning.
- Keep nesting to two levels.

## Related

- [Menu in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/menu): anatomy, tokens and live examples.
- [InertiaMenu](../inertia/inertia-menu.md) for Inertia visits.
- [AppShell](../layout/app-shell.md) for the sidebar a Menu usually sits in.
- [DropdownMenu](../layout/dropdown-menu.md) for a menu of actions.
- [Navbar](navbar.md) for the top bar's links.
