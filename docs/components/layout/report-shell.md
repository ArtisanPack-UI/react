---
title: ReportShell
menu_order: 160
meta_description: The React ReportShell component. The frame for report pages, with page-registry navigation, GlobalBar and PageHeader slots and page states.
---

# ReportShell

The frame for report pages. It's an [AppShell](app-shell.md) with a navigation built from a page registry that packages add to, places for the [GlobalBar](../navigation/global-bar.md) and the [PageHeader](page-header.md), the page-scale loading, refreshing, stale, empty and error states, and the page's [Announcer](../feedback/announcer.md). Embedded in a host admin, it hands the sidebar to the host and its navigation becomes underline links under the page header.

**Since:** 2.2.

```ts
import { ReportShell } from '@artisanpack-ui/react/layout';
// or
import { ReportShell } from '@artisanpack-ui/react';
```

## Usage

```tsx
import type { ReactNode } from 'react';
import { PageHeader, ReportShell, type ReportPage } from '@artisanpack-ui/react/layout';
import { GlobalBar } from '@artisanpack-ui/react/navigation';

const pages: ReportPage[] = [
  { id: 'overview', label: 'Overview', href: '/analytics', icon: 'house' },
  {
    id: 'acquisition',
    label: 'Acquisition',
    href: '/analytics/acquisition',
    icon: 'chart-line',
    group: 'reports',
  },
  {
    id: 'forms',
    label: 'Forms',
    href: '/analytics/forms',
    icon: 'file-text',
    group: 'reports',
    package: 'artisanpack-ui/forms',
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/analytics/settings',
    icon: 'settings',
    utility: true,
  },
];

export function AnalyticsLayout({ path, children }: { path: string; children: ReactNode }) {
  return (
    <ReportShell
      pages={pages}
      groups={[{ id: 'reports', label: 'Reports' }]}
      current={path}
      brand="Analytics"
      collapsible
      globalBar={<GlobalBar site="acme.com" />}
      pageHeader={<PageHeader title="Overview" description="How people find and use the site." />}
    >
      {children}
    </ReportShell>
  );
}
```

Standalone, the shell renders AppShell's skip link, sidebar and main landmark. The main landmark holds, in order: the mobile bar, the global bar, the notice, the page header, the credit and the content. Widths come from the stylesheet: the full sidebar from 64rem, its icons only from 48rem to 64rem, and under 48rem a mobile bar whose menu button opens the same navigation in a [Drawer](drawer.md).

### The page registry

`pages` is the list of report pages, as packages and the app register them: `{ id, label, href, icon?, group?, order?, package?, badge?, utility?, hidden? }`. The navigation shows them:

- by group, in the order `groups` lists them: pages without a group first, then the listed groups, then groups not listed (untitled, by id);
- then by `order` within the group (lower first, default `100`);
- then by label, compared in `locale` (the nearest `TranslationProvider`'s locale (see [Translations](../../translations.md)) by default, else the runtime's; an invalid tag falls back to the runtime's). With server rendering and no provider, pass `locale` so the server and the browser order the pages the same way.

A later page with the same `id` replaces an earlier one, so an app can override a package's page. `hidden` pages, and pages whose `href` isn't relative or `http(s)`, are left out. `utility` pages, such as Settings, come last in the sidebar after a separator, and sit at the end of the embedded navigation as icon buttons (a utility page without an `icon` shows its label as a text button). In the sidebar, a page without an `icon` gets a generic one, so its item is never blank while the sidebar shows icons only. A page's `badge` shows beside its label.

`groups` titles the groups: `[{ id: 'reports', label: 'Reports' }]`. A group without a `label` has no section title.

### The current page

`current` is the current page's `id` or a path. A path matches a page's `href`, or falls under the longest `href` it starts with, so a drill-down such as `/analytics/acquisition/campaigns` keeps Acquisition current. The current page's link carries `aria-current="page"`, and its label is the mobile bar's title.

When the current page has a `package`, the shell shows a credit under the page header, such as "Provided by artisanpack-ui/forms" (`creditLabel`, with `{package}` for the name). Pages without a package get no credit.

### Page states

`state` is the page's state, emitted as `data-state` on the root:

- `ready` (the default) shows `children`.
- `loading` is the first load. It sets `aria-busy` on the content; the skeletons are yours, inside `children`. The global bar and the page header are never skeletons.
- `refreshing` keeps the old content, dimmed and `aria-busy`, under a busy line (an indeterminate [Progress](../data/progress.md) named with `busyLabel`) at the end of the global bar part. The global bar part renders while refreshing even without a `globalBar`.
- `stale` keeps the content. Say why in the `notice`, such as an info Alert "Still processing the last hour".
- `empty` and `error` show `emptyState` or `errorState`: standalone, in place of `children` inside the content part; embedded, in place of the content part.

```tsx
import type { ReactNode } from 'react';
import { EmptyState, ErrorState } from '@artisanpack-ui/react/feedback';
import { ReportShell, type ReportPage, type ReportShellState } from '@artisanpack-ui/react/layout';

export function ReportPageFrame({
  pages,
  state,
  children,
}: {
  pages: ReportPage[];
  state: ReportShellState;
  children: ReactNode;
}) {
  return (
    <ReportShell
      pages={pages}
      state={state}
      emptyState={<EmptyState title="No visits in this range" />}
      errorState={<ErrorState title="Couldn't load this report" />}
    >
      {children}
    </ReportShell>
  );
}
```

`notice` is the page's one page-level notice, under the global bar.

### Announcements

The shell renders the page's [Announcer](../feedback/announcer.md), portaled to the end of `<body>` so a modal's `aria-hidden` and the content's `aria-busy` never silence it. Widgets never announce on their own: dispatch an `announce` event (for example with [`announceFrom`](../feedback/announcer.md#announcefrom)) when new numbers land, and the shell's Announcer says it. The Announcer doesn't know the page state, so don't announce while loading: dispatch once the data arrives.

### Embedded in a host admin

`embedded` mounts the shell in a host's content slot. It renders no sidebar, skip link, main landmark, mobile bar or page surface (the host has them). In order, it renders the page header, the credit, the navigation as underline links named with `label` (utility pages as ghost icon-only link buttons with Tooltips at the end, or text buttons when they have no `icon`), the global bar, the notice and the content. `brand`, `footer`, `mobileActions`, `collapsed`, `collapsible`, `navOpen` and their labels have no effect when embedded.

```tsx
import type { ReactNode } from 'react';
import { PageHeader, ReportShell, type ReportPage } from '@artisanpack-ui/react/layout';

export function EmbeddedReports({
  pages,
  path,
  children,
}: {
  pages: ReportPage[];
  path: string;
  children: ReactNode;
}) {
  return (
    <ReportShell embedded pages={pages} current={path} pageHeader={<PageHeader title="Forms" />}>
      {children}
    </ReportShell>
  );
}
```

### Router links

`renderLink` renders every navigation link (sidebar, Drawer and embedded) with your router's link component. It receives the link's props, `ReportShellLinkProps`, which the link should spread so it keeps the markup, styles and `aria-current`. The props include the forwarded `ref`. Inertia's `Link` types its event handlers for any element, so the example drops `ref` and casts the rest to `Link`'s props.

```tsx
import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import { ReportShell, type ReportPage } from '@artisanpack-ui/react/layout';

export function InertiaReports({
  pages,
  path,
  children,
}: {
  pages: ReportPage[];
  path: string;
  children: ReactNode;
}) {
  return (
    <ReportShell
      pages={pages}
      current={path}
      renderLink={({ ref: _ref, ...props }) => (
        <Link {...(props as unknown as ComponentProps<typeof Link>)} />
      )}
    >
      {children}
    </ReportShell>
  );
}
```

### Sidebar and mobile navigation

`brand`, `footer`, `collapsible` and `collapsed` work as on [AppShell](app-shell.md). `collapsed` and `navOpen` seed the shell's own state and are followed when they change; the shell reports its own changes through `onCollapsedChange` and `onNavOpenChange`. Following a link in the Drawer closes it; a modified click (new tab or window) leaves it open. When the viewport widens to 48rem or more while the Drawer is open (a tablet rotated, a window resized), the Drawer closes, reports it through `onNavOpenChange`, and moves focus to the main landmark if it was in the Drawer. `mobileActions` sits at the end of the mobile bar, such as a site switcher.

## Props

| Prop                | Type                                                                    | Default                   | Description                                                                                            |
| ------------------- | ----------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pages`             | `ReportPage[]`                                                          | —                         | Required. The report pages, as registered. See [The page registry](#the-page-registry).                |
| `groups`            | `ReportShellGroup[]`                                                    | —                         | The navigation groups in order, with their section titles.                                             |
| `current`           | `string`                                                                | —                         | The current page: an id, or a path.                                                                    |
| `embedded`          | `boolean`                                                               | `false`                   | Mounts the shell in a host's content slot. Emitted as `data-embedded`.                                 |
| `state`             | `'ready' \| 'loading' \| 'refreshing' \| 'stale' \| 'empty' \| 'error'` | `'ready'`                 | The page's state. Emitted as `data-state`.                                                             |
| `children`          | `ReactNode`                                                             | —                         | The page's content.                                                                                    |
| `globalBar`         | `ReactNode`                                                             | —                         | The GlobalBar: the report's scope and filters, above the page header (under it when embedded).         |
| `pageHeader`        | `ReactNode`                                                             | —                         | The PageHeader: the page's title, what it answers, and its actions.                                    |
| `notice`            | `ReactNode`                                                             | —                         | One page-level notice under the bar, such as an info Alert.                                            |
| `emptyState`        | `ReactNode`                                                             | —                         | The page-scale EmptyState shown in place of the content when `state` is `empty`.                       |
| `errorState`        | `ReactNode`                                                             | —                         | The page-scale ErrorState shown in place of the content when `state` is `error`.                       |
| `mobileActions`     | `ReactNode`                                                             | —                         | Controls at the end of the mobile bar. Standalone only.                                                |
| `brand`             | `ReactNode`                                                             | —                         | The brand at the top of the sidebar. Standalone only.                                                  |
| `footer`            | `ReactNode`                                                             | —                         | The foot of the sidebar. Standalone only.                                                              |
| `collapsed`         | `boolean`                                                               | `false`                   | Shrinks the sidebar to its icons. Seeds the state; changes to it are followed.                         |
| `onCollapsedChange` | `(collapsed: boolean) => void`                                          | —                         | Called when the collapse button collapses or expands the sidebar.                                      |
| `collapsible`       | `boolean`                                                               | `false`                   | Adds AppShell's collapse button at the foot of the sidebar.                                            |
| `navOpen`           | `boolean`                                                               | `false`                   | Whether the mobile navigation Drawer is open. Seeds the state; changes to it are followed.             |
| `onNavOpenChange`   | `(open: boolean) => void`                                               | —                         | Called when the Drawer opens or closes itself. Setting `navOpen` doesn't call it.                      |
| `locale`            | `string`                                                                | the provider's            | BCP 47 locale for ordering labels. Defaults to the `TranslationProvider`'s locale, else the runtime's. |
| `renderLink`        | `(props: ReportShellLinkProps) => ReactElement`                         | —                         | Renders each navigation link with a router's own component.                                            |
| `label`             | `string`                                                                | `'Reports'`               | Names the navigation: the sidebar's landmark, the Drawer and the embedded nav.                         |
| `skipLabel`         | `string`                                                                | `'Skip to main content'`  | The skip link's text.                                                                                  |
| `collapseLabel`     | `string`                                                                | `'Collapse sidebar'`      | Names the collapse button.                                                                             |
| `navTriggerLabel`   | `string`                                                                | `'Open navigation'`       | Names the mobile bar's menu button.                                                                    |
| `busyLabel`         | `string`                                                                | `'Report updating'`       | Names the busy line while refreshing.                                                                  |
| `creditLabel`       | `string`                                                                | `'Provided by {package}'` | The credit under a package's page header, with `{package}` for the package's name.                     |
| `classes`           | `Partial<Record<ReportShellPart, string>>`                              | —                         | Extra classes per [part](#parts). `classes.root` merges with `className`.                              |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. The native `title` attribute isn't available.

## Controlled and uncontrolled

| Value prop  | Default prop | Change callback     | Payload                                          |
| ----------- | ------------ | ------------------- | ------------------------------------------------ |
| `collapsed` | —            | `onCollapsedChange` | `boolean`, whether the sidebar is now collapsed. |
| `navOpen`   | —            | `onNavOpenChange`   | `boolean`, whether the Drawer is now open.       |

Both props seed the shell's own state, which it changes itself and reports; when you change the prop, the shell follows it. There's no separate default prop.

## Callbacks

| Callback            | Payload   | Description                                                                                                                                      |
| ------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onCollapsedChange` | `boolean` | The collapse button collapsed or expanded the sidebar.                                                                                           |
| `onNavOpenChange`   | `boolean` | The mobile navigation Drawer opened or closed itself: the button, `Escape`, the backdrop or following a link. Setting `navOpen` doesn't call it. |

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-report-shell` (and `.apui-app-shell` standalone). ReportShell's own parts carry `data-scope="report-shell"`, the parts it shares with AppShell keep the `app-shell` scope (the embedded content part is `report-shell`), and the Announcer's parts keep the `announcer` scope. The `classes` keys are camelCase; the `data-part` values are kebab-case (`globalBar` is `global-bar`).

| Part              | Element  | Description                                                                                                          |
| ----------------- | -------- | -------------------------------------------------------------------------------------------------------------------- |
| `root`            | `div`    | The frame. Standalone it's also AppShell's grid; embedded, a plain column. Carries `data-state` and `data-embedded`. |
| `skipLink`        | `a`      | AppShell's skip link to the main landmark. Standalone only.                                                          |
| `sidebar`         | `aside`  | AppShell's sidebar, named with `label`: the brand, a Menu of the pages by group and the footer. Standalone only.     |
| `brand`           | `div`    | AppShell's brand. Standalone only.                                                                                   |
| `footer`          | `div`    | AppShell's sidebar foot. Standalone only.                                                                            |
| `collapseTrigger` | `button` | AppShell's collapse button, when `collapsible`.                                                                      |
| `main`            | `main`   | AppShell's main landmark. Standalone only.                                                                           |
| `mobileBar`       | `header` | Under 48rem, the top bar: the navigation button, the current page's title and `mobileActions`.                       |
| `navTrigger`      | `button` | Opens the navigation Drawer: a ghost icon-only Button named with `navTriggerLabel`.                                  |
| `title`           | `span`   | The current page's label in the mobile bar.                                                                          |
| `mobileActions`   | `div`    | The `mobileActions` content.                                                                                         |
| `globalBar`       | `div`    | Holds the GlobalBar, then the busy line. Rendered when there's a `globalBar` or while refreshing.                    |
| `busy`            | `div`    | The busy line while refreshing, inside the `globalBar` part. `hidden` in every other state.                          |
| `notice`          | `div`    | Holds the notice.                                                                                                    |
| `pageHeader`      | `div`    | Holds the PageHeader.                                                                                                |
| `credit`          | `p`      | The credit under a package page's header.                                                                            |
| `nav`             | `nav`    | Embedded only: the navigation as underline links, named with `label`.                                                |
| `navList`         | `ul`     | The embedded navigation's list of pages.                                                                             |
| `navLink`         | `a`      | One page's link in the embedded navigation; the current one has `aria-current="page"`.                               |
| `utility`         | `div`    | Embedded only: the utility pages as ghost icon-only link buttons with Tooltips, or text buttons without an `icon`.   |
| `content`         | `div`    | The page's content. `aria-busy` while loading or refreshing.                                                         |
| `state`           | `div`    | Shown when `state` is `empty` or `error`: in place of `children` (standalone) or of the content part (embedded).     |
| `announcer`       | `div`    | The page's Announcer (`.apui-announcer`), portaled to the end of `<body>`.                                           |

## Translated text

| Prop              | Default English       |
| ----------------- | --------------------- |
| `label`           | Reports               |
| `skipLabel`       | Skip to main content  |
| `collapseLabel`   | Collapse sidebar      |
| `navTriggerLabel` | Open navigation       |
| `busyLabel`       | Report updating       |
| `creditLabel`     | Provided by {package} |

Under a `TranslationProvider`, these defaults render in the provider's language; a prop you pass wins over the catalogue. Page labels and group titles are yours to translate. See [Translations](../../translations.md).

## Types

```ts
import type {
  ReportNavigation,
  ReportPage,
  ReportPageGroup,
  ReportShellGroup,
  ReportShellLinkProps,
  ReportShellPart,
  ReportShellProps,
  ReportShellState,
} from '@artisanpack-ui/react/layout';
```

| Type                   | Description                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `ReportShellProps`     | The component's props.                                                                                                                   |
| `ReportShellState`     | `'ready' \| 'loading' \| 'refreshing' \| 'stale' \| 'empty' \| 'error'`                                                                  |
| `ReportShellGroup`     | `{ id: string; label?: string }`, one entry of `groups`.                                                                                 |
| `ReportShellLinkProps` | What `renderLink` receives: anchor attributes with `href`, `className`, `children`, `aria-current` and `ref`.                            |
| `ReportShellPart`      | The part names in the [Parts](#parts) table.                                                                                             |
| `ReportPage`           | One registered page: `{ id, label, href, icon?, group?, order?, package?, badge?, utility?, hidden? }`. From `@artisanpack-ui/behavior`. |
| `ReportPageGroup`      | A navigation group: `{ id, label?, pages }`. From `@artisanpack-ui/behavior`.                                                            |
| `ReportNavigation`     | The grouped pages: `{ groups: ReportPageGroup[]; utility: ReportPage[] }`. From `@artisanpack-ui/behavior`.                              |

The helpers that order and find the pages (`sortReportPages`, `groupReportPages`, `currentReportPage` and `reportPageCredit`) are exported from `@artisanpack-ui/behavior`, not from this package.

## Accessibility

| Keys     | Action                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`    | Standalone, the skip link comes first; then the sidebar's links, the bar, the header and the content. Embedded, the header, the navigation links and the bar. |
| `Enter`  | On a navigation link, opens the page; on the mobile bar's button, opens the navigation Drawer.                                                                |
| `Escape` | Closes the navigation Drawer and returns focus to its button.                                                                                                 |

- Standalone keeps AppShell's landmarks: the skip link first, the sidebar an `<aside>` named with `label`, the main landmark. Embedded adds none of them, only a `<nav>` named with `label`.
- The current page's link carries `aria-current="page"` wherever the navigation shows: sidebar, Drawer or embedded links. The embedded navigation is links, not tabs: each opens a page.
- From 48rem to 64rem, and whenever it's collapsed, the sidebar shows icons only; the labels are visually hidden but stay in the accessibility tree, and each link shows its label as a Tooltip on hover and focus.
- Under 48rem the mobile bar's button (`aria-haspopup="dialog"`, `aria-expanded`) opens the same navigation in a modal Drawer that traps focus and returns it on close.
- The page's one Announcer is inside the shell; widgets dispatch `announce` events to it and never announce on their own.
- `loading` and `refreshing` set `aria-busy` on the content, and the busy line is named with `busyLabel`. The shell announces nothing itself; announce once the data arrives.
- The bar and the page header are never skeletons, so the page keeps its headings and controls while loading.
- Layout uses logical properties: the sidebar moves to the inline end in right-to-left layouts and the embedded navigation mirrors.

## Related

- [ReportShell in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/report-shell): anatomy, tokens and live examples.
- [AppShell](app-shell.md) for an app frame that isn't a report.
- [GlobalBar](../navigation/global-bar.md) and [PageHeader](page-header.md) for its slots.
- [WidgetFrame](widget-frame.md) for the widgets on a report page.
- [Announcer](../feedback/announcer.md) for the page's announcements.
- [Laravel and Inertia](../../laravel-inertia.md) for Inertia apps.
