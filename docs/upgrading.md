---
title: Upgrading
menu_order: 90
meta_description: What changes when you upgrade @artisanpack-ui/react, from 2.1 to 2.2 and from 1.x to 2.0.
---

# Upgrading

What to change when you move to a newer version of `@artisanpack-ui/react` and `@artisanpack-ui/react-laravel`. Upgrade both packages together: they're released with the same version.

## From 2.1 to 2.2

2.2 has no breaking changes. It adds the design system 1.1 components and props, so the one thing to do is upgrade `@artisanpack-ui/css` with it.

### In short

1. Update the packages, and `@artisanpack-ui/css` to 1.1 or later:

   ```bash
   npm install @artisanpack-ui/react@^2.2 @artisanpack-ui/css@^1.1
   ```

   In a Laravel app built with Inertia, add `@artisanpack-ui/react-laravel@^2.2` to the same command.

2. Rebuild your CSS. If you copy or bundle the design system stylesheet yourself, make sure the 1.1 files replace the 1.0 ones.

`@artisanpack-ui/behavior` 1.1 is a dependency of `@artisanpack-ui/react` 2.2, so npm installs it for you.

### Why `@artisanpack-ui/css` 1.1 is needed

The components ship no CSS of their own, and `@artisanpack-ui/css` isn't a dependency of `@artisanpack-ui/react`, so `npm install @artisanpack-ui/react@^2.2` alone keeps the 1.0 stylesheet your lockfile holds. Styles for everything new in 2.2 exist only from `@artisanpack-ui/css` 1.1: with 1.0, the new components below and the `glass-subtle` and `glass-strong` surfaces render unstyled.

### New components

| Component                                                  | Subpath       |
| ---------------------------------------------------------- | ------------- |
| [ConditionBuilder](components/form/condition-builder.md)   | `/form`       |
| [FilterChip](components/form/filter-chip.md)               | `/form`       |
| [SegmentedControl](components/form/segmented-control.md)   | `/form`       |
| [LockedField](components/form/locked-field.md)             | `/form`       |
| [DashboardGrid](components/layout/dashboard-grid.md)       | `/layout`     |
| [DashboardWidget](components/layout/dashboard-widget.md)   | `/layout`     |
| [WidgetFrame](components/layout/widget-frame.md)           | `/layout`     |
| [ReportShell](components/layout/report-shell.md)           | `/layout`     |
| [Outline](components/navigation/outline.md)                | `/navigation` |
| [GlobalBar](components/navigation/global-bar.md)           | `/navigation` |
| [FunnelChart](components/data/funnel-chart.md)             | `/data`       |
| [GeoMap](components/data/geo-map.md)                       | `/data`       |
| [SummaryCallout](components/data/summary-callout.md)       | `/data`       |
| [EventLog](components/data/event-log.md)                   | `/data`       |
| [Announcer](components/feedback/announcer.md)              | `/feedback`   |
| [SaveStatus](components/feedback/save-status.md)           | `/feedback`   |
| [LiveIndicator](components/feedback/live-indicator.md)     | `/feedback`   |
| [RestrictedValue](components/feedback/restricted-value.md) | `/feedback`   |
| [TruncateMiddle](components/utility/truncate-middle.md)    | `/utility`    |

Every one is also exported from the package root.

### New props on existing components

Each component page marks what's new with "Since 2.2.".

- [Chart](components/data/chart.md): comparison series, annotations, gaps, anomalies, horizontal ranked bars, heatmaps, thinned x-axis labels (`labelEvery`), clickable marks and a `strings` prop.
- [Stat](components/data/stat.md) and [KpiCard](components/data/kpi-card.md): `sentiment`, `deltaState` and `live`.
- [Timeline](components/data/timeline.md): `variant="sessions"` with `days`, built by `groupTimelineSessions`.
- [DatePicker](components/form/date-picker.md): a comparison range (`comparison`, `onComparisonChange` and related props).
- [Combobox](components/form/combobox.md): `readonly`.
- [PageHeader](components/layout/page-header.md): `media`.
- [Markdown](components/utility/markdown.md): a formatting toolbar and keyboard shortcuts in write and split modes.
- [Table](components/data/table.md): `rowLabel`.
- Card, Dialog, Modal, Drawer, DropdownMenu, UserMenu, Navbar, Alert, Table and Toast: `surface` accepts `glass-subtle` and `glass-strong` beside `glass`.

### Translatable text: `strings` and `labels`

Most components added in 2.2 take their translatable text as one `strings` object: ConditionBuilder, FilterChip, DashboardGrid, GlobalBar, FunnelChart, GeoMap, EventLog, SaveStatus and LiveIndicator, plus Chart's new `strings` prop. Several export their defaults as `*Strings` (such as `chartStrings` and `filterChipStrings`). The others use separate props, as older components do (such as `closeLabel`):

- ReportShell: `label`, `skipLabel`, `collapseLabel`, `navTriggerLabel`, `busyLabel` and `creditLabel`.
- WidgetFrame: `reportLabel`, `filtersLabel`, `refreshingLabel`, `loadingLabel`, `staleLabel` and `emptyText`.
- DashboardWidget: `loadingLabel` and `emptyText`.
- LockedField: `badgeLabel`, `reasonLabel` and `reasonWithFileLabel`.
- SummaryCallout: `aiLabel`, `aiDescription`, `explainLabel`, `explainTitle` and `writingLabel`.
- Outline: `title`. RestrictedValue: `text`.

Both `strings` and these props win over the [translation catalogues](translations.md) for the text you pass.

### Laravel apps

[InertiaLink](components/inertia/inertia-link.md), [InertiaBreadcrumbs](components/inertia/inertia-breadcrumbs.md) and [InertiaMenu](components/inertia/inertia-menu.md) now drop unsafe hrefs, as Link, Breadcrumbs and Menu already did. Only relative, `http`, `https`, `mailto`, `tel` and `sms` hrefs are kept. A breadcrumb with any other href (such as `javascript:`) renders as text, and an InertiaLink renders an anchor without an href. If you pass hrefs with another scheme, render them with a plain `<a>` instead. Two more cases to check:

- `mailto:`, `tel:` and `sms:` hrefs render as a plain anchor, not through Inertia's `<Link>`, so Inertia visit options and callbacks (`method`, `data`, `preserveScroll`, `onSuccess` and the like) don't apply to them.
- An `http` or `https` href must be an absolute URL with a host (`https://example.com/…`). A malformed one such as `http:/example.com` is dropped like an unsafe href.

## From 1.x to 2.0

`@artisanpack-ui/react` 2.0 replaces DaisyUI with the design system's CSS, renames some components and props to share one API with Livewire and Vue, and moves theming to token-based presets. A codemod does the mechanical part.

The full guide, generated from the same rules the codemod applies, covers every renamed component and every changed prop: [Upgrading @artisanpack-ui/react 1.x to 2.0](https://docs.artisanpackui.dev/documentation/design-system/upgrade/react).

### In short

Upgrade the whole app at once, on a branch: 1.x and 2.0 can't be mixed in one app.

1. Update the packages and remove DaisyUI:

   ```bash
   npm install @artisanpack-ui/react@^2 @artisanpack-ui/css
   npm uninstall daisyui
   ```

2. Preview the codemod. The dry run prints a diff and writes nothing:

   ```bash
   npx @artisanpack-ui/codemods react src --dry-run
   ```

   Then run it without `--dry-run` to apply the changes, and work through its report: the props and components it couldn't change, and every raw DaisyUI class it found.

3. Load `@artisanpack-ui/css`, with or without Tailwind, as in [Getting Started](getting-started.md), and remove the DaisyUI plugin from your Tailwind stylesheet.
4. Move your DaisyUI theme to a [preset](https://docs.artisanpackui.dev/documentation/design-system/theming/presets), and add `ThemeScript` (see [Theming](theming.md)).
5. Replace the [deprecated components](components.md) the codemod couldn't rewrite. They keep working meanwhile: each renders its replacement.
6. Replace imports of the 1.x shared types `DaisyColor`, `Size`, `GlassProps`, `ColorProps` and `FormFieldProps`. The root no longer exports them; use each component's own types, such as `ButtonColor` and `ButtonSize` (see [TypeScript](typescript.md)).

### Laravel apps

Update `@artisanpack-ui/react-laravel` alongside `@artisanpack-ui/react`: its menu, breadcrumbs and pagination now wrap the design system components, `InertiaToastProvider` shows flash messages with the design system's `Toaster`, and `InertiaLink` with `asButton` renders Button markup. `InertiaToastProvider`'s 1.x `position` and `defaultDuration` props still work but are deprecated: use `placement` and `duration`. See [Laravel and Inertia](laravel-inertia.md).
