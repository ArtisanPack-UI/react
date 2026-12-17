---
title: Hooks and Utilities
menu_order: 45
---

# Hooks and Utilities

Besides the components, `@artisanpack-ui/react` exports a few functions. All of them are available from the package root as well as the subpath shown.

## Toasts

Render one `Toaster` near the root of the app, then create toasts from anywhere, including outside React components:

```tsx
import { Toaster, toast } from '@artisanpack-ui/react';

export function App() {
  return (
    <>
      <Routes />
      <Toaster placement="bottom-end" />
    </>
  );
}

// Anywhere:
const id = toast.create({ title: 'Listing archived', color: 'success' });
toast.dismiss(id);
```

| Export                    | Subpath     | What it does                                                                                                                                                                                                          |
| ------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Toaster`                 | `/feedback` | The toast region. Props include `placement`, `max`, `duration` (ms) and `toaster`.                                                                                                                                    |
| `toast`                   | `/feedback` | The default toaster: `create(options)` returns an id; `update(id, options)`, `dismiss(id)` and `remove(id)`. Options include `title`, `description`, `color`, `icon`, `duration` and `action` (`{ label, onClick }`). |
| `createToaster(options?)` | `/feedback` | A separate toaster, for a second region. Pass it to a `Toaster` with the `toaster` prop.                                                                                                                              |

Every option, and the `Toaster` props, are on the [Toast page](components/feedback/toast.md).

## Icons

| Export                                    | Subpath | What it does                                                                                                                                                                                          |
| ----------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `registerIcons(set)`                      | `/form` | Adds or replaces named icons in the registry that `leadingIcon` and the other icon props read. `set` is an `IconSet`: a `Record<string, string>` of icon names to the inner SVG markup (shapes only). |
| `registerDirectionalIcons(names)`         | `/form` | Marks icon names that mirror in right-to-left text.                                                                                                                                                   |
| `isSafeIconBody(body)`, `UnsafeIconError` | `/form` | The check the registry applies to icon markup, and the error it throws.                                                                                                                               |

These are re-exported from `@artisanpack-ui/behavior/icons`. See [Icons](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) for the default set and the rules for registered markup.

## Helpers

Each helper is documented in full, with its parameters and an example, on the page of the component it belongs to.

| Export                                       | Subpath           | What it does                                                                                                                      |
| -------------------------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `avatarInitials(name)`, `avatarColor(name)`  | `/data`           | The initials and the color Avatar shows for a name. See [Avatar](components/data/avatar.md#functions).                            |
| `formatNumber`, `formatDelta`, `formatShare` | `/data`           | Format a figure, a change and a share the way Stat and KpiCard expect. See [Stat](components/data/stat.md#functions).             |
| `groupTimelineSessions(sessions, options?)`  | `/data`           | Groups sessions by day and device into Timeline's `days`. See [Timeline](components/data/timeline.md#functions).                  |
| `tableValue(row, path)`                      | `/data`           | Reads a dot path (`'author.name'`) from a row, as Table does for column keys. See [Table](components/data/table.md#functions).    |
| `chartStrings(t)`                            | `/data`, `/chart` | Chart's built-in strings through a translator. See [Chart](components/data/chart.md#chartstrings).                                |
| `funnelChartStrings(t)`                      | `/data`           | FunnelChart's built-in strings through a translator. See [FunnelChart](components/data/funnel-chart.md#functions).                |
| `geoMapStrings(t)`                           | `/data`           | GeoMap's built-in strings through a translator. See [GeoMap](components/data/geo-map.md#functions).                               |
| `eventLogStrings(t)`                         | `/data`           | EventLog's built-in strings through a translator. See [EventLog](components/data/event-log.md#functions).                         |
| `dashboardGridStrings(t)`                    | `/layout`         | DashboardGrid's built-in strings through a translator. See [DashboardGrid](components/layout/dashboard-grid.md#functions).        |
| `announceFrom(target, message, politeness?)` | `/feedback`       | Asks the page's Announcer to read a message. See [Announcer](components/feedback/announcer.md#functions).                         |
| `paginationRange(page, count, siblings)`     | `/navigation`     | The page numbers Pagination shows, with `null` for each gap. See [Pagination](components/navigation/pagination.md#functions).     |
| `passwordStrength(value)`                    | `/form`           | The strength level Password shows, from 0 (empty) to 4. See [Password](components/form/password.md#functions).                    |
| `formatFileSize(bytes)`                      | `/form`           | A size as text, such as `2.4 MB`. See [File](components/form/file.md#functions).                                                  |
| `conditionBuilderStrings(t)`                 | `/form`           | ConditionBuilder's built-in strings through a translator. See [ConditionBuilder](components/form/condition-builder.md#functions). |
| `filterChipStrings(t)`                       | `/form`           | FilterChip's built-in strings through a translator. See [FilterChip](components/form/filter-chip.md#functions).                   |

Constants such as `PASSWORD_LABELS`, `SELECT_DEFAULT_PLACEHOLDER` and `FILE_DEFAULT_REMOVE_LABEL` hold the default English strings, for reference when you translate the matching props; each is listed on its component's page. To translate the built-in text across every component at once, use a `TranslationProvider`; see [Translations](translations.md).

## Theme

`ThemeScript` is covered in [Theming](theming.md), with `ThemeProvider` and `useTheme`.

## Behavior hooks

The components run on the hooks in `@artisanpack-ui/behavior/react` (`useDialog`, `useCombobox`, `useTabs`, …), which return Zag's API for building your own markup on the same state machines. They're part of `@artisanpack-ui/behavior`, not this package; see [React and Vue](https://docs.artisanpackui.dev/documentation/design-system/behavior/react-and-vue).
