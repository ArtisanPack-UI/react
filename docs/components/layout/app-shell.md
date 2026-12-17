---
title: AppShell
menu_order: 20
meta_description: The React AppShell component. The application frame with a sidebar, header, main landmark and skip link, with every prop, callback and part.
---

# AppShell

The application frame. It renders a sidebar and a main column as islands separated by a gutter: a skip link, the sidebar (an `<aside>` with the brand, the navigation and a footer), then the `<main>` landmark with the header and your page content. Use it once, at the top of an app layout. It replaces the deprecated `Sidebar`.

```ts
import { AppShell } from '@artisanpack-ui/react/layout';
// or
import { AppShell } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { AppShell, PageHeader } from '@artisanpack-ui/react/layout';
import { Menu, Navbar } from '@artisanpack-ui/react/navigation';

export function DashboardLayout() {
  return (
    <AppShell
      brand="Apexify"
      label="Main navigation"
      sidebar={
        <Menu
          label="Main"
          items={[
            { label: 'Dashboard', href: '/dashboard', icon: 'house', current: true },
            { label: 'Inbox', href: '/inbox', icon: 'inbox', badge: '4' },
            { label: 'Settings', href: '/settings', icon: 'settings' },
          ]}
        />
      }
      header={<Navbar layout="island" actions="Olivia Rhye" />}
      footer="Olivia Rhye"
    >
      <PageHeader title="Dashboard" description="Income, profit and transactions." />
    </AppShell>
  );
}
```

`brand`, `sidebar`, `header` and `footer` take any node. The brand and footer wrappers only render when they have content. `children` is the page content, inside the `content` part of `<main>`.

### Collapsible sidebar

`collapsible` adds a button to the sidebar footer that shrinks the sidebar to its icons and back; a [Menu](../navigation/menu.md) inside then shows icon-only items and keeps their labels for screen readers. The shell calls `onCollapsedChange` with the new state. `collapsed` seeds the state, and the shell follows the prop whenever it changes, so you can keep the state in your app:

```tsx
import { useState, type ReactNode } from 'react';
import { AppShell } from '@artisanpack-ui/react/layout';

export function CollapsibleLayout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <AppShell
      brand="Apexify"
      sidebar={nav}
      collapsible
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
    >
      {children}
    </AppShell>
  );
}
```

> **Note:** The collapse button toggles the shell's own state even when you pass `collapsed`, so leaving out `onCollapsedChange` doesn't lock the sidebar. Change `collapsed` to move it from outside.

### Width and gutter

`sidebarWidth` sets the expanded sidebar's width (248px by default) and `gutter` the space around and between the islands (12px by default). Both take any CSS length and set the `--apui-sidebar-width` and `--apui-shell-gutter` custom properties on the root.

```tsx
import type { ReactNode } from 'react';
import { AppShell } from '@artisanpack-ui/react/layout';

export function WideLayout({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <AppShell sidebar={nav} sidebarWidth="18rem" gutter="0.75rem">
      {children}
    </AppShell>
  );
}
```

## Props

| Prop                | Type                                    | Default                              | Description                                                                                                     |
| ------------------- | --------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `collapsed`         | `boolean`                               | `false`                              | Shrinks the sidebar to its icons. Seeds the state, and changes to it are followed. Emitted as `data-collapsed`. |
| `onCollapsedChange` | `(collapsed: boolean) => void`          | —                                    | Called when the collapse button collapses or expands the sidebar.                                               |
| `collapsible`       | `boolean`                               | `false`                              | Adds the button that collapses and expands the sidebar. Emitted as `data-collapsible`.                          |
| `sidebarWidth`      | `string`                                | —                                    | The expanded sidebar's width, any CSS length. Sets `--apui-sidebar-width`.                                      |
| `gutter`            | `string`                                | —                                    | The space around and between the islands. Sets `--apui-shell-gutter`.                                           |
| `brand`             | `ReactNode`                             | —                                    | The brand at the top of the sidebar: a logo and the product name, usually a link home.                          |
| `sidebar`           | `ReactNode`                             | —                                    | The sidebar's navigation, usually a [Menu](../navigation/menu.md).                                              |
| `header`            | `ReactNode`                             | —                                    | The bar at the top of the main column, usually a [Navbar](../navigation/navbar.md) with `layout="island"`.      |
| `footer`            | `ReactNode`                             | —                                    | The foot of the sidebar, before the collapse button: the signed-in account.                                     |
| `label`             | `string`                                | `'Sidebar'`, translated              | The accessible name of the sidebar's complementary landmark.                                                    |
| `skipLabel`         | `string`                                | `'Skip to main content'`, translated | The skip link's text.                                                                                           |
| `collapseLabel`     | `string`                                | `'Collapse sidebar'`, translated     | The collapse button's accessible name.                                                                          |
| `classes`           | `Partial<Record<AppShellPart, string>>` | —                                    | Extra classes per [part](#parts). `classes.root` merges with `className`.                                       |
| `children`          | `ReactNode`                             | —                                    | The page content, inside the `content` part of `<main>`.                                                        |

`className`, `style`, the `ref` and other native `<div>` attributes go to the root `<div>`. A `style` you pass merges with the width and gutter custom properties.

## Controlled and uncontrolled

| Value prop  | Default prop | Change callback     | Payload   |
| ----------- | ------------ | ------------------- | --------- |
| `collapsed` | —            | `onCollapsedChange` | `boolean` |

AppShell has no `defaultCollapsed`: `collapsed` is both the starting state and a value the shell follows when it changes. The collapse button always works, and `onCollapsedChange` reports each press.

## Callbacks

| Callback            | Payload   | Description                                                                                             |
| ------------------- | --------- | ------------------------------------------------------------------------------------------------------- |
| `onCollapsedChange` | `boolean` | The collapse button was pressed. Carries the new collapsed state. Changing `collapsed` doesn't call it. |

Native listeners such as `onClick` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-app-shell` class and every other part carries a `data-part` attribute (the kebab-case name, such as `skip-link`, with `data-scope="app-shell"`) you can also target in CSS.

| Part              | Element  | Description                                                      |
| ----------------- | -------- | ---------------------------------------------------------------- |
| `root`            | `div`    | The frame, `.apui-app-shell`.                                    |
| `skipLink`        | `a`      | The skip link to the main landmark. Visible only while focused.  |
| `sidebar`         | `aside`  | The sidebar, named by `label`.                                   |
| `brand`           | `div`    | The brand. Only rendered with content.                           |
| `footer`          | `div`    | The sidebar footer. Rendered with content or when `collapsible`. |
| `collapseTrigger` | `button` | The collapse button. Only rendered when `collapsible`.           |
| `main`            | `main`   | The main landmark, the skip link's target. `tabIndex={-1}`.      |
| `content`         | `div`    | The wrapper around `children`, under the header.                 |

## Translated text

| Prop            | Default English          |
| --------------- | ------------------------ |
| `label`         | `'Sidebar'`              |
| `skipLabel`     | `'Skip to main content'` |
| `collapseLabel` | `'Collapse sidebar'`     |

A prop you pass wins. Without it, the default goes through the nearest `TranslationProvider`, which translates it app-wide. See [Translations](../../translations.md).

## Types

```ts
import type { AppShellPart, AppShellProps } from '@artisanpack-ui/react/layout';
```

| Type            | Description                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------ |
| `AppShellProps` | The component's props, including the native `<div>` attributes.                                        |
| `AppShellPart`  | `'root' \| 'skipLink' \| 'sidebar' \| 'brand' \| 'footer' \| 'collapseTrigger' \| 'main' \| 'content'` |

## Accessibility

| Keys             | Action                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------- |
| `Tab`            | The skip link comes first and shows while focused. `Enter` on it moves focus to the main landmark. |
| `Enter`, `Space` | On the collapse button: collapses or expands the sidebar.                                          |

- The sidebar is an `<aside>` (complementary landmark) named with `label`; the content is a `<main>` landmark.
- A skip link to the main landmark is the first focusable element.
- Mark the current navigation item with `aria-current="page"` (a Menu item's `current` does this).
- The collapse button is `aria-pressed` while collapsed, controls the sidebar, and is named with `collapseLabel`. Its icon mirrors in right-to-left layouts.
- Layout uses logical properties, so the sidebar sits at the inline end in right-to-left layouts. On a narrow viewport the islands stack.
- Keep five to eight top-level navigation items; group the rest under section titles.

## Related

- [AppShell in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/app-shell): anatomy, tokens and live examples.
- [Menu](../navigation/menu.md) for the sidebar navigation.
- [Navbar](../navigation/navbar.md) for the header.
- [PageHeader](page-header.md) for the title row of each page.
- [UserMenu](user-menu.md) for the account menu in the sidebar footer.
- [ReportShell](report-shell.md) for an analytics report built on the same frame.
- [Deprecated components](../deprecated.md) for migrating from `Sidebar`.
