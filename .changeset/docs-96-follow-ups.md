---
'@artisanpack-ui/react': minor
---

Follow-ups from the per-component docs (#162–#165).

- **Exports:** every type a component's props use, and every `*Strings` helper, is exported from its category subpath and the root: the `Report*` types (`/navigation`), `Condition`, `ConditionProperty`, `ConditionErrors`, `ComboboxItem`, `ChoiceValue` (`/form`), `chartStrings`, `funnelChartStrings`, `geoMapStrings` (`/data`), `dashboardGridStrings` and `DashboardGridStringSet` (`/layout`), `KbdLabels`, `MarkdownCommand`, `MarkdownShortcuts`, `MarkdownToolbarItem` (`/utility`) and `ToastPosition` (`/feedback`). A test keeps new components' exports from being missed (#162).
- **ConditionBuilder:** a custom `limit` or `limitOne` fills `{count}` as well as `{max}`, and `strings.hint` shows when no `hint` prop is passed (#163).
- **DatePicker:** `comparisonStartedLabel`, `comparisonPickedLabel` and `comparisonRefusedLabel` set the comparison announcements per instance (#164).
- **DashboardGrid, DashboardWidget:** children that aren't widgets render after the list instead of inside it, a widget the layout doesn't hold (or a repeated id) isn't rendered and warns in development, and DashboardWidget takes a `loadingLabel` (#165).
- **DashboardGrid:** widgets wrapped in a Fragment stay in the list, and any child that isn't in the layout renders after it, even with a `widgetId`; a DashboardWidget there renders nothing.
