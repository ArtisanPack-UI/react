---
'@artisanpack-ui/react': minor
---

Add the design system 1.1 ConditionBuilder, DashboardGrid, DashboardWidget and FilterChip, Combobox's read-only state, and Chart's thinned x-axis labels.

- **ConditionBuilder (new, `/form`):** rows of property, operator and value, built on `useConditionBuilder`. Only filterable properties are offered. The operators and the value control (Input, Select, or a Combobox over 12 values) follow each property's type. After Add, focus moves to the new row; after a removal, it moves to the next row, then Add, then the previous row. Each add and removal is announced once. At `max`, the limit text replaces Add. Errors show per row (`errors`, keyed by row id). Controlled (`value` and `onValueChange`) or uncontrolled (`defaultValue`). Conditions come from the browser: check them on the server with `sanitizeConditions` and `validateConditions` from `@artisanpack-ui/behavior` (#137).
- **DashboardGrid and DashboardWidget (new, `/layout`):** a dashboard people arrange themselves, built on `useDashboardGrid`. Widgets sit on a 12-column grid and can be moved, resized and removed with the mouse, touch or the keyboard. They snap to named sizes (`sizes`). One layout is stored for the widest grid. The grid is controlled: it shows the layout you pass back from `onLayoutChange` and undoes a change you don't take. DashboardWidget is the frame each widget renders in, with title, description, actions, footer, and loading, empty and error states. `DashboardLayout`, `DashboardSize` and `DashboardLayoutChange` are exported (#142).
- **FilterChip (new, `/form`):** a compact pill for a filter bar, built on `useFilterChip`. It names a filter and shows its value ("Label: Bug, Docs +1") and whether it's applied. It opens a Popover panel holding the filter's control, and shows a clear button once it's applied. Clearing calls `onClear` and returns focus to the chip (#143).
- **Combobox:** a new `readonly` prop (`readOnly` also works). The value shows but can't be typed in, chosen, removed or cleared. The listbox stays closed, chips have no remove buttons and the clear button is hidden. Unlike `disabled`, the input stays focusable and the value is still submitted. `aria-describedby` now describes the input, ahead of the hint and the error (#141).
- **Chart:** long category axes thin their x-axis labels to the ones that fit, always keeping the first and last. `labelEvery` sets the step, such as 7 for weekly labels on a daily axis. Tooltips and the table keep every category (#140).

Every built-in label is translatable, in every shipped catalogue.
