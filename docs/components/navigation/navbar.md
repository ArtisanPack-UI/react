---
title: Navbar
menu_order: 50
meta_description: The React Navbar component. The top bar with a brand, primary links, a search and actions, as a bar or an island, with glass surfaces and every part.
---

# Navbar

The top bar of a site or app: a brand at the start, the primary links in a nav landmark, an optional search that takes the free space, and actions at the end. It renders a `<header>`, as a full-width bar or a rounded island, and sticks to the top by default. For an app with a sidebar, use [AppShell](../layout/app-shell.md) and its header.

```ts
import { Navbar, NavbarItem } from '@artisanpack-ui/react/navigation';
// or
import { Navbar, NavbarItem } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Navbar, NavbarItem } from '@artisanpack-ui/react/navigation';

export function SiteHeader() {
  return (
    <Navbar
      brand={<a href="/">Horizon</a>}
      actions={
        <Button size="sm" variant="outline" color="neutral">
          Sign in
        </Button>
      }
    >
      <NavbarItem href="/properties" current>
        Properties
      </NavbarItem>
      <NavbarItem href="/analytics">Analytics</NavbarItem>
      <NavbarItem href="/pricing">Pricing</NavbarItem>
    </Navbar>
  );
}
```

Each region renders only when it has content: without links there's no nav landmark, and without `search` or `actions` those parts are left out. Keep to about six links. On a narrow bar they scroll rather than wrap or hide, so every link stays reachable.

### Links from data

Pass the links as `links` instead of `NavbarItem` children. Data links render before any children.

```tsx
import { Navbar, type NavbarLinkData } from '@artisanpack-ui/react/navigation';

const links: NavbarLinkData[] = [
  { label: 'Properties', href: '/properties', current: true },
  { label: 'Analytics', href: '/analytics' },
];

export function AppHeader() {
  return <Navbar brand={<a href="/">Horizon</a>} links={links} />;
}
```

### Search and actions

`search` takes any node, usually an [Input](../form/input.md) or a [Spotlight](spotlight.md) trigger, and takes the free space between the links and the actions. `actions` holds the controls at the end. Name an icon-only action with `aria-label`, and include a notification count in that name.

```tsx
import { Button, Input } from '@artisanpack-ui/react/form';
import { Navbar, NavbarItem } from '@artisanpack-ui/react/navigation';

export function SearchHeader() {
  return (
    <Navbar
      brand={<a href="/">Horizon</a>}
      search={<Input type="search" aria-label="Search properties" placeholder="Search…" />}
      actions={
        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          leadingIcon="inbox"
          aria-label="Notifications, 3 unread"
        />
      }
    >
      <NavbarItem href="/properties">Properties</NavbarItem>
    </Navbar>
  );
}
```

### Layout and surface

`layout="island"` renders a rounded island instead of a full-width bar. `surface` picks the background: `default`, or one of the glass levels, `glass-subtle` for chrome over imagery, `glass` for content and `glass-strong` for overlays. Glass falls back to an opaque surface under reduced transparency and in high contrast. `sticky={false}` lets the bar scroll away.

```tsx
import { Navbar, NavbarItem } from '@artisanpack-ui/react/navigation';

export function HeroHeader() {
  return (
    <Navbar layout="island" surface="glass-subtle" brand={<a href="/">Horizon</a>}>
      <NavbarItem href="/tour">Tour</NavbarItem>
      <NavbarItem href="/pricing">Pricing</NavbarItem>
    </Navbar>
  );
}
```

## Props

| Prop       | Type                                                       | Default              | Description                                                                                                                       |
| ---------- | ---------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `layout`   | `'bar' \| 'island'`                                        | `'bar'`              | A full-width bar or a rounded island. Emitted as `data-layout`.                                                                   |
| `surface`  | `'default' \| 'glass-subtle' \| 'glass' \| 'glass-strong'` | `'default'`          | The bar's surface. Glass falls back to an opaque surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2. |
| `sticky`   | `boolean`                                                  | `true`               | Sticks to the top of the scrolling container. Emitted as `data-sticky`.                                                           |
| `brand`    | `ReactNode`                                                | —                    | The brand at the start, such as a logo link.                                                                                      |
| `links`    | `NavbarLinkData[]`                                         | —                    | The primary links as data, rendering the same links as `NavbarItem`. Rendered before `children`.                                  |
| `search`   | `ReactNode`                                                | —                    | A search field. It takes the free space.                                                                                          |
| `actions`  | `ReactNode`                                                | —                    | Controls at the end.                                                                                                              |
| `label`    | `string`                                                   | `'Main'`, translated | Names the links' nav landmark.                                                                                                    |
| `classes`  | `Partial<Record<NavbarPart, string>>`                      | —                    | Extra classes per [part](#parts), the links' included. `classes.root` merges with `className`.                                    |
| `children` | `ReactNode`                                                | —                    | `NavbarItem` elements, rendered inside the nav after `links`.                                                                     |

Each `NavbarLinkData` takes `label` (`ReactNode`), `href` (`string`) and `current` (`boolean`), as on `NavbarItem`.

`className` and every other native attribute go to the root `<header>`. The ref points at the `<header>`.

## Parts

Pass extra classes to a part with `classes`. Every part except `root` carries `data-scope="navbar"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-navbar` class, `data-layout`, `data-surface` and `data-sticky`.

| Part      | Element  | Description                                           |
| --------- | -------- | ----------------------------------------------------- |
| `root`    | `header` | The bar, `.apui-navbar`.                              |
| `brand`   | `div`    | The brand. Only rendered with `brand`.                |
| `links`   | `nav`    | The primary links' landmark, named by `label`.        |
| `link`    | `a`      | One primary link.                                     |
| `search`  | `div`    | The search region. Only rendered with `search`.       |
| `actions` | `div`    | The actions at the end. Only rendered with `actions`. |

## NavbarItem

A primary link of a `Navbar`. It must be rendered inside a `Navbar`, or it throws.

### NavbarItem props

| Prop       | Type        | Default | Description                                                                                                                                             |
| ---------- | ----------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href`     | `string`    | —       | Required. Where it links. Only relative, http, https, mailto, tel and sms URLs are used; any other renders a plain `<a>` without an `href` or handlers. |
| `current`  | `boolean`   | `false` | Marks the current page: `aria-current="page"`.                                                                                                          |
| `children` | `ReactNode` | —       | The link text.                                                                                                                                          |

`className` and every other native anchor attribute (`onClick`, `target`, …) go to the `<a>`. The ref points at the `<a>`.

## Translated text

| Prop    | Default English |
| ------- | --------------- |
| `label` | `Main`          |

The prop wins. Without it, the default goes through the catalogue, so [`TranslationProvider`](../../translations.md) translates it app-wide.

## Types

```ts
import type {
  NavbarItemProps,
  NavbarLayout,
  NavbarLinkData,
  NavbarPart,
  NavbarProps,
  NavbarSurface,
} from '@artisanpack-ui/react/navigation';
```

| Type              | Description                                                                   |
| ----------------- | ----------------------------------------------------------------------------- |
| `NavbarProps`     | The component's props.                                                        |
| `NavbarItemProps` | NavbarItem's props.                                                           |
| `NavbarLinkData`  | One link in `links`: `{ label: ReactNode; href: string; current?: boolean }`. |
| `NavbarLayout`    | `'bar' \| 'island'`                                                           |
| `NavbarSurface`   | `'default' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                    |
| `NavbarPart`      | `'root' \| 'brand' \| 'links' \| 'link' \| 'search' \| 'actions'`             |

## Accessibility

| Keys               | Action                                                                       |
| ------------------ | ---------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Move through the brand link, the links, the search and the actions in order. |

- A `<header>` element. The links sit in a `<nav>` landmark named by `label` ("Main").
- The current page's link sets `aria-current="page"` and is shown by surface, not color alone.
- Name an icon-only action with `aria-label`, and put a notification count in that name ("Notifications, 3 unread").
- On a narrow bar the links scroll rather than wrap or hide, so every link stays reachable.
- Glass keeps text at 4.5:1 over any backdrop and falls back to an opaque surface under reduced transparency and in high contrast.
- Links show a focus ring on `:focus-visible`.

## Related

- [Navbar in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/navbar): anatomy, tokens and live examples.
- [AppShell](../layout/app-shell.md) for an app layout with a sidebar.
- [Menu](menu.md) for side navigation.
- [UserMenu](../layout/user-menu.md) for the account menu in the actions.
- [Spotlight](spotlight.md) for a search palette.
