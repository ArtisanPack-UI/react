---
title: Navigation
menu_order: 30
meta_description: The React navigation components. Links, menus, breadcrumbs, pagination, steps, the command palette and the report GlobalBar.
---

# Navigation

The navigation components move people around an app: links, side and top navigation, breadcrumbs, pagination, steps, an "On this page" outline, the Spotlight command palette and the report GlobalBar. Import them from the `@artisanpack-ui/react/navigation` subpath, or from the package root.

```ts
import { Breadcrumbs, Link, Menu, Pagination } from '@artisanpack-ui/react/navigation';
```

## Components

- [Breadcrumbs](navigation/breadcrumbs.md): the trail to the current page, from data or BreadcrumbsItem children, collapsing long trails behind an overflow button.
- [GlobalBar](navigation/global-bar.md): a report's site, date range, comparison and filter chips in one card, kept in the URL, with a report mode strip.
- [Link](navigation/link.md): inline and standalone links with tones, icons and external-link handling, and a button form without an `href`.
- [Menu](navigation/menu.md): side navigation in a nav landmark, with links, badges, titles, separators and collapsible sub-menus.
- [Navbar](navigation/navbar.md): the top bar with a brand, primary links, a search and actions, as a full-width bar or an island.
- [Outline](navigation/outline.md): an "On this page" list built from a document's headings or from data, marking the section being read.
- [Pagination](navigation/pagination.md): previous, page and next buttons with sibling counts and a summary, plus the `paginationRange` helper.
- [Spotlight](navigation/spotlight.md): a command palette with grouped results, the Cmd+K shortcut, server search and recent choices.
- [Steps](navigation/steps.md): progress through a sequence from data or Step children, with states, a vertical layout and clickable completed steps.

The deprecated `SpotlightSearch` and `Sidebar` aliases, also exported from `/navigation`, are covered in [Deprecated components](deprecated.md). For Inertia apps, `@artisanpack-ui/react-laravel` wraps Menu, Breadcrumbs, Pagination and Link; see [Inertia](inertia.md).

## Shared behavior

### Landmarks

Breadcrumbs, Menu, Navbar, Pagination and Outline each render a `<nav>` landmark. When a page has more than one, name each with `label` (Outline uses its `title`). Navbar's defaults to "Main", Breadcrumbs' to "Breadcrumb" and Pagination's to "Pagination". Menu has no default name.

### Safe links

Every component that renders links (Link, Breadcrumbs, Menu, Navbar, Spotlight results and GlobalBar's mode action) accepts only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs. Any other `href`, such as `javascript:`, is dropped, and the item renders as text or a button.

### Router links

Breadcrumbs items and MenuItem take a `renderLink` prop, so your router's link component can render the anchor.

### Controlled state

Pagination (`page` and `onPageChange`) and Steps (`value` and `onValueChange`) are controlled only: they keep no state of their own. MenuSub, a collapsible Outline, Spotlight and GlobalBar work both controlled and uncontrolled.

## Related

- [Components](../components.md) for the React conventions and the full component list.
- [Layout](layout.md) for AppShell, PageHeader and ReportShell, which hold these components.
