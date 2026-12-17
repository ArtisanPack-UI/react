# @artisanpack-ui/react

## 2.2.0

### Minor Changes

- [#154](https://github.com/ArtisanPack-UI/react/pull/154) [`9e832e4`](https://github.com/ArtisanPack-UI/react/commit/9e832e4a8f5c88cd127b264da30e0e97c4e2c499) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Follow the design system 1.1 additions to PageHeader, Markdown and Chart, and add FunnelChart.
  - **PageHeader:** a `media` prop renders an avatar, logo or icon tile before the title ([#122](https://github.com/ArtisanPack-UI/react/issues/122)).
  - **Markdown:** write and split modes get a formatting toolbar with tooltips and roving focus, keyboard shortcuts you can remap or turn off (`shortcuts`), a `toolbar` prop for a custom set or none, `renderToolbar` to dock it elsewhere, translatable button labels, and split panes that scroll together ([#123](https://github.com/ArtisanPack-UI/react/issues/123)).
  - **Chart:** draws a comparison series, annotations, data gaps, a still-processing tail, unusual days with their usual range, ranked horizontal bars with an Other row, and the heatmap ([#124](https://github.com/ArtisanPack-UI/react/issues/124)). It also draws a histogram's threshold and band, pattern fills, direct labels, and marks that filter the page when clicked ([#126](https://github.com/ArtisanPack-UI/react/issues/126)). New props: `locale`, `labelEvery`, `orientation`, `limit`, `other`, `annotations`, `gaps`, `processing`, `anomalies`, `expected`, `patterns`, `directLabels`, `dimension`, `selected`, `threshold`, `band` and `strings`. New callbacks: `onAnnotationSelect`, `onAnomalySelect` and `onMarkSelect`. Table values sit in a `<bdi>`, so signs read correctly in RTL.
  - **FunnelChart (new):** shows where people drop off between the steps of a flow. It renders as step rows, stepped bars or small multiples by group, with `onDropOffSelect`, `onCoverageSelect` and `onGroupSelect` ([#125](https://github.com/ArtisanPack-UI/react/issues/125)).

  Upgrade `@artisanpack-ui/css` to 1.1 alongside this release: the new components and the `glass-subtle`/`glass-strong` surfaces are styled only from 1.1. `@artisanpack-ui/behavior` 1.1 is installed for you.

- [#157](https://github.com/ArtisanPack-UI/react/pull/157) [`d397952`](https://github.com/ArtisanPack-UI/react/commit/d397952ae71787a073af7d977d392618ed767c3d) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the design system 1.1 ConditionBuilder, DashboardGrid, DashboardWidget and FilterChip, Combobox's read-only state, and Chart's thinned x-axis labels.
  - **ConditionBuilder (new, `/form`):** rows of property, operator and value, built on `useConditionBuilder`. Only filterable properties are offered. The operators and the value control (Input, Select, or a Combobox over 12 values) follow each property's type. After Add, focus moves to the new row; after a removal, it moves to the next row, then Add, then the previous row. Each add and removal is announced once. At `max`, the limit text replaces Add. Errors show per row (`errors`, keyed by row id). Controlled (`value` and `onValueChange`) or uncontrolled (`defaultValue`). Conditions come from the browser: check them on the server with `sanitizeConditions` and `validateConditions` from `@artisanpack-ui/behavior` ([#137](https://github.com/ArtisanPack-UI/react/issues/137)).
  - **DashboardGrid and DashboardWidget (new, `/layout`):** a dashboard people arrange themselves, built on `useDashboardGrid`. Widgets sit on a 12-column grid and can be moved, resized and removed with the mouse, touch or the keyboard. They snap to named sizes (`sizes`). One layout is stored for the widest grid. The grid is controlled: it shows the layout you pass back from `onLayoutChange` and undoes a change you don't take. DashboardWidget is the frame each widget renders in, with title, description, actions, footer, and loading, empty and error states. `DashboardLayout`, `DashboardSize` and `DashboardLayoutChange` are exported ([#142](https://github.com/ArtisanPack-UI/react/issues/142)).
  - **FilterChip (new, `/form`):** a compact pill for a filter bar, built on `useFilterChip`. It names a filter and shows its value ("Label: Bug, Docs +1") and whether it's applied. It opens a Popover panel holding the filter's control, and shows a clear button once it's applied. Clearing calls `onClear` and returns focus to the chip ([#143](https://github.com/ArtisanPack-UI/react/issues/143)).
  - **Combobox:** a new `readonly` prop (`readOnly` also works). The value shows but can't be typed in, chosen, removed or cleared. The listbox stays closed, chips have no remove buttons and the clear button is hidden. Unlike `disabled`, the input stays focusable and the value is still submitted. `aria-describedby` now describes the input, ahead of the hint and the error ([#141](https://github.com/ArtisanPack-UI/react/issues/141)).
  - **Chart:** long category axes thin their x-axis labels to the ones that fit, always keeping the first and last. `labelEvery` sets the step, such as 7 for weekly labels on a daily axis. Tooltips and the table keep every category ([#140](https://github.com/ArtisanPack-UI/react/issues/140)).

  Every built-in label is translatable, in every shipped catalogue.

- [#159](https://github.com/ArtisanPack-UI/react/pull/159) [`78fddfd`](https://github.com/ArtisanPack-UI/react/commit/78fddfd01c7ce5896a7bcf0737974ec10d451df0) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the design system 1.1 Outline, SaveStatus and SegmentedControl, the glass-subtle and glass-strong surfaces, and Table's `rowLabel` in the parity contract.
  - **Outline (new, `/navigation`):** an "On this page" outline for a long document, built on `useOutline`. Its links are nested by heading level, and the section being read gets `aria-current="location"` as the reader scrolls. The list comes from `items`, which renders on the server, or from the headings of `target` (a ref, an element or a selector), which renders after mount and is built again when the content changes. A jump scrolls (instantly under reduced motion), moves focus to the heading and records its id in the URL. Modified clicks keep the browser's meaning. `layout="collapsible"` puts the list behind a title button that a jump closes: controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`. Also takes `minLevel`, `maxLevel`, `offset`, `idPrefix`, `title` and `hideTitle` ([#144](https://github.com/ArtisanPack-UI/react/issues/144)).
  - **SaveStatus (new, `/feedback`):** an autosave indicator built on `useSaveStatus`. It shows idle, saving, saved ("Saved 2 minutes ago"), offline ("Offline · 3 changes waiting"), error and conflict, each as an icon and text. Changes of meaning, not every save, go to the page's Announcer, with a visually hidden fallback region. The first render, and the server's, shows "Saved" without the time, so hydration never mismatches. Also takes `message`, `size`, `locale`, `throttle` and `strings` ([#145](https://github.com/ArtisanPack-UI/react/issues/145)).
  - **SegmentedControl (new, `/form`):** chooses one setting from a few short options as joined segments. It's a `radiogroup` of native radios, so it's one tab stop, its arrow keys follow the text direction and skip disabled segments, and its value submits with a form. Options are strings or `{ value, label, icon, disabled }`. Controlled with `value` and `onValueChange`, or uncontrolled with `defaultValue`. Also takes `hideLabel`, `hint`, `error`, `invalid`, `disabled`, `required`, `size`, `fullWidth` and `name`. Other input attributes land on every radio ([#148](https://github.com/ArtisanPack-UI/react/issues/148)).
  - **Glass levels:** Card, Dialog (and Modal), Drawer, DropdownMenu, UserMenu, Navbar, Alert, Table, Toast and the toaster's `surface` option accept `glass-subtle` (chrome over imagery) and `glass-strong` (overlays) beside `glass`, emitted as `data-surface` ([#147](https://github.com/ArtisanPack-UI/react/issues/147)).
  - **Table:** `rowLabel` is now checked against the design-system manifest like every other prop ([#146](https://github.com/ArtisanPack-UI/react/issues/146)).

  Every built-in label is translatable, in every shipped catalogue.

- [#155](https://github.com/ArtisanPack-UI/react/pull/155) [`1765de2`](https://github.com/ArtisanPack-UI/react/commit/1765de22143486cde2789a1eac96c8d4c0b575d6) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Follow the design system 1.1 report additions: GeoMap, Stat and KpiCard deltas, the DatePicker comparison range, GlobalBar, Announcer and ReportShell.
  - **GeoMap (new):** a tile map of countries or US states shaded on the sequential ramp, with a tooltip, a scale, a table view, the unknown and unavailable states, and tiles that filter the page when clicked (`dimension`, `selected`, `onTileSelect`) ([#127](https://github.com/ArtisanPack-UI/react/issues/127)).
  - **Stat and KpiCard:** `sentiment` colors a delta apart from its direction, `deltaState` shows a New pill or a missing dash, and `live` crossfades a changing value in place. KpiCard's `stat` takes the same fields. `formatNumber`, `formatDelta` and `formatShare` are re-exported from `/data` ([#128](https://github.com/ArtisanPack-UI/react/issues/128)).
  - **DatePicker:** `comparison`, `selecting`, `matchLength`, `comparisonLabel` and `onComparisonChange` draw and pick a comparison range on the same calendar ([#129](https://github.com/ArtisanPack-UI/react/issues/129)).
  - **GlobalBar (new):** a report's site, date range, comparison, time zone, Copy link and filter chips in one card, with folding into "+N more", a bottom sheet on narrow bars, the report mode strip, and URL state with one history entry per change ([#130](https://github.com/ArtisanPack-UI/react/issues/130)).
  - **Announcer (new)** speaks bubbling `announce` events through one pair of live regions; `announceFrom` is re-exported from `/feedback`. **ReportShell (new)** is AppShell plus the report frame: page registry and groups, loading, refreshing, stale, empty and error states, a mobile navigation drawer, and an embedded mode ([#131](https://github.com/ArtisanPack-UI/react/issues/131)).

- [#156](https://github.com/ArtisanPack-UI/react/pull/156) [`0a46cb9`](https://github.com/ArtisanPack-UI/react/commit/0a46cb96103fac45660a17d6cd38d5d4884269f8) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the design system 1.1 report widgets: WidgetFrame, SummaryCallout, LiveIndicator, EventLog, Timeline's sessions variant, RestrictedValue, LockedField and TruncateMiddle.
  - **WidgetFrame (new, `/layout`):** the frame every report widget shares. It has a title at `headingLevel`, a description, a scope line with a report link, and a read-only filter line. It comes in `compact` and `full` sizes. Its states are `ready`, `loading` (shown after 300 ms), `refreshing`, `stale`, `empty` and `error`; `loading` and `refreshing` set `aria-busy` on the root ([#132](https://github.com/ArtisanPack-UI/react/issues/132)).
  - **SummaryCallout (new, `/data`):** one sentence with its figures in `<mark>`, in the `ai` or `plain` variant. The `writing` state shows skeleton lines. An Explain popover is controlled with `open` and `onOpenChange`. AI text renders as text, never as HTML ([#132](https://github.com/ArtisanPack-UI/react/issues/132)).
  - **LiveIndicator (new, `/feedback`):** a dot and one line for a view that updates on its own. The relative time ticks after mount. Each pause, failure and resume reaches the page's Announcer once; `announce={false}` silences it. Built on `useLiveIndicator` ([#133](https://github.com/ArtisanPack-UI/react/issues/133)).
  - **EventLog (new, `/data`):** a stream of recent events, newest first, built on `useEventLog`. Rows arrive at most once per `interval` and are capped at `cap`. Busy streams group their repeats. The log holds on hover or with the Pause button (`paused`, `onPausedChange`). It is never a live region ([#134](https://github.com/ArtisanPack-UI/react/issues/134)).
  - **Timeline:** `variant="sessions"` renders `days`: day headings, a device rail that mirrors in RTL, session cards, nested events and linked sessions (`linkedLabel`). `groupTimelineSessions` is re-exported from `/data` to build `days` ([#134](https://github.com/ArtisanPack-UI/react/issues/134)).
  - **RestrictedValue (new, `/feedback`):** a placeholder, `inline` or `notice`, for something the viewer can't see. It has no prop or slot for the hidden value ([#135](https://github.com/ArtisanPack-UI/react/issues/135)).
  - **LockedField (new, `/form`):** a setting fixed by config, shown as a read-only native input that is focusable and never submitted. The input is described by its badge and reason. The reason names the config key and file as left-to-right code ([#135](https://github.com/ArtisanPack-UI/react/issues/135)).
  - **TruncateMiddle (new, `/utility`):** cuts a long path or title in the middle and keeps its end. The whole value is the accessible name, read once. While the value is cut, a tooltip shows the whole value and the component is a tab stop. `onTruncatedChange` reports the change ([#136](https://github.com/ArtisanPack-UI/react/issues/136)).

  Every built-in label is translatable, in every shipped catalogue.

- [#180](https://github.com/ArtisanPack-UI/react/pull/180) [`339a658`](https://github.com/ArtisanPack-UI/react/commit/339a6581edbc69cdd8ead3d5a51e4bf297adb944) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Follow-ups from the per-component docs ([#162](https://github.com/ArtisanPack-UI/react/issues/162)–[#165](https://github.com/ArtisanPack-UI/react/issues/165)).
  - **Exports:** every type a component's props use, and every `*Strings` helper, is exported from its category subpath and the root: the `Report*` types (`/navigation`), `Condition`, `ConditionProperty`, `ConditionErrors`, `ComboboxItem`, `ChoiceValue` (`/form`), `chartStrings`, `funnelChartStrings`, `geoMapStrings` (`/data`), `dashboardGridStrings` and `DashboardGridStringSet` (`/layout`), `KbdLabels`, `MarkdownCommand`, `MarkdownShortcuts`, `MarkdownToolbarItem` (`/utility`) and `ToastPosition` (`/feedback`). A test keeps new components' exports from being missed ([#162](https://github.com/ArtisanPack-UI/react/issues/162)).
  - **ConditionBuilder:** a custom `limit` or `limitOne` fills `{count}` as well as `{max}`, and `strings.hint` shows when no `hint` prop is passed ([#163](https://github.com/ArtisanPack-UI/react/issues/163)).
  - **DatePicker:** `comparisonStartedLabel`, `comparisonPickedLabel` and `comparisonRefusedLabel` set the comparison announcements per instance ([#164](https://github.com/ArtisanPack-UI/react/issues/164)).
  - **DashboardGrid, DashboardWidget:** children that aren't widgets render after the list instead of inside it, a widget the layout doesn't hold (or a repeated id) isn't rendered and warns in development, and DashboardWidget takes a `loadingLabel` ([#165](https://github.com/ArtisanPack-UI/react/issues/165)).
  - **DashboardGrid:** widgets wrapped in a Fragment stay in the list, and any child that isn't in the layout renders after it, even with a `widgetId`; a DashboardWidget there renders nothing.

### Patch Changes

- [#160](https://github.com/ArtisanPack-UI/react/pull/160) [`4168c72`](https://github.com/ArtisanPack-UI/react/commit/4168c72055795a74a1562e33fbc4679a80e74ec5) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Follow the design system 1.1.0 release review ([#149](https://github.com/ArtisanPack-UI/react/issues/149), [#150](https://github.com/ArtisanPack-UI/react/issues/150), [#151](https://github.com/ArtisanPack-UI/react/issues/151)).
  - **FilterChip:** the translatable defaults are exported as `filterChipStrings` and `FILTER_CHIP_STRINGS`, matching the `strings` prop and behavior's names (D-092).
  - **DashboardGrid:** the docs say how to move and resize without dragging (click the grip, then a cell; the size chip steps the size) and that each step is announced through the page's Announcer, with the drag-and-drop engine's own region only as a fallback (D-073).
  - **Strings docs:** GlobalBar's `moreAccessibleOne`, LiveIndicator's `announceErrorOne` and ConditionBuilder's `limitOne` are documented with the `|` plural forms their counted strings can hold (D-093).

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`b7f0971`](https://github.com/ArtisanPack-UI/react/commit/b7f097131ae8dc8fef7a192b42a826ee16971371) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - React 18 and translation fixes.
  - Stat, KpiCard, ConditionBuilder and DashboardGrid no longer log "A callback ref should not return a function" on every mount under React 18. React 19 still runs a callback ref's returned cleanup.
  - Markdown no longer logs a `useLayoutEffect` warning on every server render under React 18.
  - Arabic: LiveIndicator's retry announcement now uses the right plural form for the number of seconds (for example the dual for 2 and the singular noun for 11 and up), picked by the `TranslationProvider`'s plural rules even when `locale` is another language.
  - Japanese and Chinese: "Saved …", "Live · updated …", "Paused · updated …" and "Live · last updated …" now read naturally with "just now" as well as with a relative time.
  - Timeline docs: `groupTimelineSessions` explains how to avoid hydration mismatches under server-side rendering.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`08e2fb1`](https://github.com/ArtisanPack-UI/react/commit/08e2fb1755cd035e0771b8f6be2849817ea398c2) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - GlobalBar fixes:
  - A bar bound to the URL now builds each change, and Copy link, on the URL as it is at that moment, so a change pushed from outside the bar (for example a site picked in the `site` slot with `pushReportState`) is no longer undone by the bar's next change. Dispatch `apui:report-state` on `window` after such a change to have the bar show it at once.
  - Clear all in the narrow sheet now moves focus to the sheet's Add filter instead of losing it.
  - Removing a chip in a sheet rendered in place (`portal={false}`) keeps focus in the sheet.
  - The "+N more" Popover heading now has a singular form ("1 more filter"), and `strings.moreTitle` takes `|`-separated plural forms. The catalogue's heading picks its form by the `TranslationProvider`'s plural rules, not by `locale`.
  - Filters that share a dimension and operator (`?f=country:is:US&f=country:is:DE`) stay apart: removing or editing one chip no longer changes the other.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`bc93465`](https://github.com/ArtisanPack-UI/react/commit/bc934659da335f7147306855c2c165402f29ac0a) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Fix ConditionBuilder errors and server rendering, and stop disabled fields from submitting.
  - **ConditionBuilder:** a resubmission that fails with the same messages as before now shows them again, after the user edited the fields. A new `errors` object shows its messages again; the re-render that follows an edit in the builder doesn't bring back the message the edit just hid, while rows the parent only cloned (for example on Save) don't count as an edit. Passing `undefined` clears the messages.
  - **ConditionBuilder:** rows created on render (padding to `min`, or rows without an id) now get the same ids on the server and in the browser, so server-rendered pages hydrate without a mismatch. Those ids never repeat an id a row already has, so raising `min` after storing padded rows doesn't give two rows the same id.
  - **Combobox and DatePicker:** a disabled Combobox or DatePicker no longer submits its value, like a native disabled field. A readonly one still does.
  - **SegmentedControl:** the docs now say the group is always named by `label`; use `hideLabel` rather than `aria-label` to hide it.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`a31f8c8`](https://github.com/ArtisanPack-UI/react/commit/a31f8c8dba99a6cef4556f4f546d6a155fc38257) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Chart, FunnelChart and GeoMap fixes from the 2.2 release review.
  - **Chart:** clicking or pressing Enter on a bar, annotation or unusual-day marker of a chart nested in another chart's `actions` no longer also calls the outer chart's `onMarkSelect`, `onAnnotationSelect` or `onAnomalySelect` in real browsers.
  - **Chart:** when the parent changes `selected` on a chart that has another chart in its `actions`, the outer chart keeps a single tab stop, and an open tooltip in the nested chart no longer closes the outer chart's tooltip.
  - **Chart and FunnelChart:** the root now carries `data-scope="chart"` / `data-scope="funnel-chart"` and `data-part="root"`, like the other stacks, so the same selectors work everywhere.
  - **FunnelChart:** without `onCoverageSelect`, a coverage marker's `coverageLabel` is now read by screen readers in place of its short text and shown as its tooltip, instead of being dropped.
  - **GeoMap:** with no `locale` and no `TranslationProvider` locale, country names are now English instead of following the server's or browser's language, so server-rendered maps hydrate without mismatches. Value formatting is unchanged.
  - **Docs:** the Chart page marks every prop, callback and part added in 2.2, and notes that Chart's numbers now follow the `TranslationProvider` locale.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`692d52b`](https://github.com/ArtisanPack-UI/react/commit/692d52b421b6b418ffa774e272cd0b8612b5f4dc) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - - DashboardGrid: an inline callback `ref` no longer interrupts a drag or drops a widget held from the keyboard when the page re-renders.
  - ReportShell: navigation labels are ordered in the `TranslationProvider`'s locale when no `locale` is passed, so server-rendered and browser-rendered navigation match.
  - ReportShell: while the sidebar shows icons only (48rem to 64rem, or collapsed), each link shows its label as a Tooltip on hover and focus, and a page without an `icon` gets a generic icon instead of a blank item.
  - ReportShell: the mobile navigation Drawer closes when the viewport widens to the sidebar layout, and focus moves to the main content.
  - ReportShell: an embedded utility page without an `icon` renders as a text link button instead of a clipped icon-only button.
  - WidgetFrame: the root is now a named group (`role="group"`), so screen readers announce the widget's title.
  - Table: the `surface` values are exported as the `TableSurface` type.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`48177d3`](https://github.com/ArtisanPack-UI/react/commit/48177d328782ffd9b84667700a279558400a1f5e) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - - The package now ships its MIT `LICENSE` file.
  - `package.json` has `repository`, `homepage` and `bugs` fields, so npm links to the source, docs and issue tracker.
  - Releases are published with npm provenance, so you can check that a version was built from this repo's CI.

## 2.1.1

### Patch Changes

- [#152](https://github.com/ArtisanPack-UI/react/pull/152) [`8c1fc41`](https://github.com/ArtisanPack-UI/react/commit/8c1fc41eb19344d90ee1064da00dc67c2d58bb53) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - `SettingsPageLabels.apiKeyReveal` is now optional. 2.1.0 added it as a required key, so a complete `SettingsPageLabels` object written for 2.0 stopped type-checking. When it's left out, `SettingsPage` still names the API key field's reveal button `Show password`. `SETTINGS_PAGE_LABELS` is now typed `Required<SettingsPageLabels>`, so reading `SETTINGS_PAGE_LABELS.apiKeyReveal` is still a `string`.

- [#139](https://github.com/ArtisanPack-UI/react/pull/139) [`bbff73e`](https://github.com/ArtisanPack-UI/react/commit/bbff73eaebcdff4bf348b3d206f8b8d5bcb5778a) Thanks [@aaas72](https://github.com/aaas72)! - Icons and Markdown keep their rendered HTML across re-renders. `IconSvg` and `Markdown` passed a new `dangerouslySetInnerHTML` object on every render, which React 19 compares by identity, so every icon rewrote its `<svg>` contents each time it re-rendered. Inside a toast, whose height is measured by a `MutationObserver`, that started a render loop that never ended ([#138](https://github.com/ArtisanPack-UI/react/issues/138)). Markdown previews also keep their DOM nodes and text selection now.

## 2.1.0

### Minor Changes

- [#88](https://github.com/ArtisanPack-UI/react/pull/88) [`8debc2d`](https://github.com/ArtisanPack-UI/react/commit/8debc2dc1b47f82daaa4c0fc60ebcc40178ea8c1) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Fill the gaps the ecommerce React ports need from the Table and the Laravel helpers.
  - `Table` takes `rowLabel(row)` to name each row in the select and expand labels, such as "Select order #1048".
  - `PaginatorLink` has the optional `page` number Laravel 12.23+ sends.
  - New `LaravelSimplePaginator`, `LaravelCursorPaginator` and `LaravelResourcePaginator` types for `simplePaginate()`, `cursorPaginate()` and paginated API resource collections. `current_page_url` on the simple paginator is optional, since Laravel only sends it from 12.15.
  - `InertiaPagination` accepts a paginated API resource collection (page details under `meta`), and `preserveQuery` keeps the current URL's search, filter and sort parameters when changing page.

- [#90](https://github.com/ArtisanPack-UI/react/pull/90) [`45c7c11`](https://github.com/ArtisanPack-UI/react/commit/45c7c1173732b8dca5111514cab12d5cab5bd5b5) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Translate the components' built-in text.
  - New `TranslationProvider` and `useTranslator()` (also from `@artisanpack-ui/react/i18n`). Wrap the app in the provider with a locale and a catalogue, and every built-in accessible name, placeholder, empty state and message renders in that language. Without a provider the components stay in English, and a prop such as `closeLabel` still wins over the catalogue.
  - Catalogues keyed by the English text ship under `@artisanpack-ui/react/lang/*.json` for `en`, `es`, `fr`, `de`, `pt_BR`, `ja`, `zh_CN`, `it` and `ar`. Spread one and add your own overrides: `messages={{ ...es, Close: 'Salir' }}`. A catalogue rebuilt with the same entries on every render doesn't re-render the components. The non-English catalogues are machine-translated first passes awaiting review by fluent speakers.
  - Strings with plural forms use `|`-separated forms in CLDR order (zero, one, two, few, many, other), picked with `Intl.PluralRules` for the locale.
  - `Breadcrumbs` names its overflow button in the singular for one hidden level: "Show 1 more level" (it was "Show 1 more levels").
  - `DatePicker` and `Calendar` format dates in the provider's locale unless given their own `locale`.

### Patch Changes

- [#93](https://github.com/ArtisanPack-UI/react/pull/93) [`61918ab`](https://github.com/ArtisanPack-UI/react/commit/61918abc2594178701f84c875732bfeba37372bb) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - `SettingsPage`'s `labels` prop takes a new `apiKeyReveal` key that names the API key field's reveal button (default `Show password`). Before, the button always kept `Password`'s default name, so an app translating through `labels` alone couldn't change it.

## 2.0.0

### Major Changes

- [#75](https://github.com/ArtisanPack-UI/react/pull/75) [`c9fd5de`](https://github.com/ArtisanPack-UI/react/commit/c9fd5deb90d7d228d029a7faf79761c30527c412) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - 2.0 rebuilds the library on the ArtisanPack UI design system. Components render the shared `.apui-*` markup, styled by `@artisanpack-ui/css`, with interaction from the `@artisanpack-ui/behavior` engine, so they match Livewire UI Components 3.0 and `@artisanpack-ui/vue` 2.0 prop for prop. DaisyUI is no longer used or needed, and Tailwind is optional. The 1.x components that were renamed keep working as deprecated aliases until the next major. See the upgrade guide at https://docs.artisanpackui.dev/documentation/react/upgrading, or run the `@artisanpack-ui/codemods` upgrade tool.

### Minor Changes

- [#69](https://github.com/ArtisanPack-UI/react/pull/69) [`1ab57a7`](https://github.com/ArtisanPack-UI/react/commit/1ab57a77ef7d374ec50eb406c475709c19ad5749) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the `@artisanpack-ui/react/ai` subpath: `SettingsPage`, `UsageDashboard` and `FeatureToggles` components that consume the `artisanpack-ui/ai` JSON API, plus `createAiApiClient` and the `useStreamingText` hook. `@artisanpack-ui/react-laravel` has no source changes and bumps alongside.

- [#67](https://github.com/ArtisanPack-UI/react/pull/67) [`61b5d4f`](https://github.com/ArtisanPack-UI/react/commit/61b5d4fcb4acc4636dc7d5d0c355776eab0dcfca) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add Chart, Calendar and the Utility wave on the design system (ArtisanPack-UI/design-system#63 to [#65](https://github.com/ArtisanPack-UI/react/issues/65)). They render the shared markup contract styled by `@artisanpack-ui/css`, with logic from `@artisanpack-ui/behavior`, so markup, keyboard and ARIA match Livewire and Vue.
  - New: `Kbd`, `Swap` and `ThemeScript` (applies the stored theme before first paint).
  - Rebuilt in place on the design system, with breaking prop changes: `Chart` (its own SVG; `series` plus `labels`, `title` required, `tabular`; ApexCharts is no longer a peer dependency), `Calendar` (month, week, day and agenda; `date`, `weekStartsOn`), `Markdown` (GitHub-flavored, raw HTML escaped; `mode` write and split), `Code` (`numbered`, `highlight`, `fileName`, copy), `Clipboard` (`value`, `copiedLabel`, `timeout`), `Icon` (sizes, `tile`, `label`), `Carousel` (`perView`, `loop`, `autoplay` with a pause control) and `ThemeToggle` (light, dark, high contrast and system; `choices`).
  - Built-in strings are `*Label` props with English defaults, so apps can translate them.

  Upgrade notes:
  - `ThemeToggle` sets `data-theme` on `<html>` and persists the choice in localStorage under `apui-theme` (2.x did neither). Render `<ThemeScript>` in an SSR `<head>`, or inline `themeScript()` in `index.html` for SPAs, so there's no flash. It no longer requires `ThemeProvider`; under one it still drives the provider (it starts from `colorScheme`, calls `setColorScheme` on every pick and follows outside changes), and high contrast reaches the provider as `light`. `modes` is gone; use `choices`.
  - `Calendar`: the deprecated 2.x `value` (Date) seeds the shown date and re-seeds it when it changes to another day, instead of pinning it. The deprecated `onChange(Date)` therefore fires whenever the shown date moves (Today, previous, next, "+N more"), alongside `onDateChange`.
  - `Clipboard`'s `text` still works as a deprecated alias of `value`. The `ChartDataPoint` type is no longer exported: Chart takes `series` (`ChartSeries`, with `data` lined up with `labels`), and a donut is one series.

  Fixes from the PR review:
  - `ThemeToggle`: a controlled (`value` / `v-model`) pick only reports the choice; the toggle applies, stores and passes it to a 2.x provider when the parent changes the value to it (not on mount). An uncontrolled toggle with nothing stored starts on `ThemeScript`'s default and applies its own default only to a page with no `data-theme`. Controlled and unpersisted toggles ignore other tabs' stored choices.
  - `Clipboard`: the success event is `copied` (`onCopied` in React); `copy` / `onCopy` stay as deprecated aliases that never catch native copies. A new value clears a stale "Copied", and a failed copy shows the value selected so it can be copied by hand.
  - `Code` copies the exact source. `Carousel` keeps a caller's `aria-label`, keys slides by a unique `id` and puts the autoplay control first in the Tab order. `Icon` keeps a caller's `aria-label` / `aria-labelledby`. `Swap` follows a form reset.
  - `Calendar`: "+N more" moves focus to the day it opens. `Markdown`'s preview shows the edited draft after a write-to-preview switch, and a rejected controlled edit doesn't appear. `Chart`'s lines, areas and dots are keyed by position. React's callback refs update after commit, and it skips rendering Markdown while only the Write tab shows.

- [#65](https://github.com/ArtisanPack-UI/react/pull/65) [`311c868`](https://github.com/ArtisanPack-UI/react/commit/311c8684eca9eebfe898d9279193e65cff625aec) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the Form and Navigation waves, Combobox, DatePicker and Spotlight on the design system (ArtisanPack-UI/design-system#53 to [#57](https://github.com/ArtisanPack-UI/react/issues/57)). They render the shared markup contract styled by `@artisanpack-ui/css`, and the widgets run on the behavior engine (`@artisanpack-ui/behavior/react`), so markup, keyboard and ARIA match Livewire and Vue.
  - New: `Combobox` (local filtering or `remote`, `multiple` with chips, `allowCreate` for tags), `RadioGroup`, `CheckboxGroup`, `Rating`, `Fieldset`, `Form`, `ValidationSummary`, `Signature`, `CodeEditor`, `Link`, `Spotlight`, `NavbarItem`, `BreadcrumbsItem`, and `MenuItem`, `MenuSub`, `MenuTitle` and `MenuSeparator` for composed menus.
  - Rebuilt in place on the design system, with breaking prop changes listed in each component's docs: `Textarea`, `Password`, `Pin`, `Range`, `Toggle`, `ColorPicker` (spec popover on the color-picker machine), `File`, `DatePicker` (with a `time` mode, ISO values), `RichTextEditor`, `Breadcrumbs`, `Pagination` (`page`, `pageCount`, `onPageChange`), `Steps` (1-based `value`), `Tabs`, `Menu` and `Navbar`. `Select` takes option groups.
  - Menu and Breadcrumbs link items take `renderLink`, so a router's link (Inertia's `Link`) renders with the same markup. `InertiaMenu` in `react-laravel` uses it and keeps its 2.x item shape (`key`, `href`, `children`, `activeKey`).
  - Built-in strings are `*Label` props with English defaults, so apps can translate them.

  Deprecated, still exported: `Radio` (use `RadioGroup`), `Editor` (use `CodeEditor`) and `SpotlightSearch` (use `Spotlight`; its `SpotlightItem` type stays importable from the deprecated module). They'll be removed in a later major release.

- [#66](https://github.com/ArtisanPack-UI/react/pull/66) [`cdff27c`](https://github.com/ArtisanPack-UI/react/commit/cdff27ccb9c1fd86d64b4fb03287ecdf02a3fec6) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the Layout, Feedback and Data Display waves, Tooltip and Table on the design system (ArtisanPack-UI/design-system#58 to [#62](https://github.com/ArtisanPack-UI/react/issues/62)). They render the shared markup contract styled by `@artisanpack-ui/css`, and the widgets run on the behavior engine (`@artisanpack-ui/behavior/react`), so markup, keyboard and ARIA match Livewire and Vue.
  - New: `AppShell`, `PageHeader`, `AccordionItem`, `Heading`, `Text`, `List` and `ListItem`, `UserMenu`, `AvatarGroup`, `ProgressRadial`, `ErrorState`, `KpiCard`, `TimelineItem`, `ImageGallery` and `ImageSlider`.
  - Rebuilt in place on the design system, with breaking prop changes listed in each component's docs: `Accordion` (value-based), `Collapse`, `Divider`, `Grid` (`columns`, `minItemWidth`, `gap`), `Stack` (`orientation`), `Drawer` (opens at the end edge by default), `Popover`, `Tooltip` (`content`, logical `placement`; it takes your own control as the trigger), `Avatar`, `Badge`, `Alert` (dismisses itself), `Loading`, `Progress`, `Skeleton`, `EmptyState`, `Stat`, `Sparkline`, `Timeline`, `Diff` and `Table` (sorting, selection, expandable rows, `renderCell` and friends, pagination).
  - Built-in strings are `*Label` props with English defaults, so apps can translate them.

  Deprecated, still exported: `Sidebar` (use `AppShell`) and `ErrorDisplay` (use `ErrorState`). Removed: `StatGroup` (lay stats out with `Grid`).

- [#64](https://github.com/ArtisanPack-UI/react/pull/64) [`29e4aaf`](https://github.com/ArtisanPack-UI/react/commit/29e4aaf664c3a2fe3f2bcb3d75244fca3f8bb90f) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add `Dialog`, `DropdownMenu` (with `DropdownMenuItem`, `DropdownMenuGroup` and `DropdownMenuSeparator`), `Toast` and `Toaster` with the default `toast` toaster, built on the design system (ArtisanPack-UI/design-system#49 to [#51](https://github.com/ArtisanPack-UI/react/issues/51)). They render the shared markup contract (`.apui-dialog`, `.apui-dropdown-menu`, `.apui-toast`, `data-scope`/`data-part` parts) styled by `@artisanpack-ui/css`, and run on the behavior engine's machines (`@artisanpack-ui/behavior/react`), so focus, keyboard and ARIA match Livewire and Vue.
  - `Dialog` and `DropdownMenu` take `open`/`defaultOpen` with `onOpenChange(open)`, and a `portal` prop (default on) that renders the overlay at the end of the body; with `portal={false}` they render in place and on the server.
  - `DropdownMenu` reports `onSelect(value)` for action items and `onCheckedChange({ value, checked })` for checkbox and radio items, and its `items` prop renders the same markup as composition.
  - `toast.create({ title, description, color, action })` shows a toast in a `<Toaster />`; `createToaster()` makes another toaster.
  - Adds `@zag-js/react` as a dependency (the behavior engine's React adapter).

  Deprecated, still exported and unchanged: `Modal` (use `Dialog`), `Dropdown` and `DropdownItem` (use `DropdownMenu`), and `ToastProvider`, `ToastMessage` and `useToast` (use `Toaster` and `toast`). They'll be removed in a later major release.

- [#74](https://github.com/ArtisanPack-UI/react/pull/74) [`9765ef6`](https://github.com/ArtisanPack-UI/react/commit/9765ef65d37d881da74b8322258e60b7c03bbc11) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Finish the move off DaisyUI for 2.0.

  **`@artisanpack-ui/react`**
  - The deprecated 1.x components are now aliases of their design-system replacements, so they render markup `@artisanpack-ui/css` styles. Each maps its 1.x props and warns once in development: `Modal` → `Dialog`, `Dropdown`/`DropdownItem` → `DropdownMenu`/`DropdownMenuItem`, `SpotlightSearch` → `Spotlight` (keeping `filterFn` and `maxResults`), `Sidebar` → `AppShell`, `Radio` → `RadioGroup`, `Editor` → `CodeEditor`, and `ToastProvider`/`useToast`/`ToastMessage` → `Toaster`, `toast.create()` and `Toast`. Props with no equivalent (`Modal`'s `bottom`, `Dropdown`'s `top` and `hover`, `Sidebar`'s `side` and `overlay`, `Radio`'s `color`) are ignored. Refs now point at the replacement's element.
  - **Breaking:** the root no longer re-exports the 1.x types `DaisyColor`, `Size`, `GlassProps`, `ColorProps` and `FormFieldProps`. Use each component's own types.
  - `SettingsPage`, `UsageDashboard` and `FeatureToggles` take a `labels` prop for their text, with English defaults in `SETTINGS_PAGE_LABELS`, `USAGE_DASHBOARD_LABELS` and `FEATURE_TOGGLES_LABELS`.

  **Both packages**
  - The built modules start with `'use client'`, so React Server Components (Next.js App Router) can render the components, `ThemeScript` included.
  - `"sideEffects": false`, so bundlers can drop unused components from a root import.

  **`@artisanpack-ui/react-laravel`**
  - `InertiaToastProvider` and `useFlashMessages` show flash messages with the design-system `Toaster` and `toast.create()`: all four types (`success`, `error`, `warning`, `info`), each once per Inertia visit, so Strict Mode or a re-render with the same messages doesn't repeat them. `InertiaToastProvider` takes the `Toaster`'s props; the 1.x `position` and `defaultDuration` still map.
  - `InertiaLink` with `asButton` renders the design-system Button markup (`.apui-button`); `color` takes the Button colors (1.x `ghost` and `outline` map to neutral ghost and outline buttons) and there's a new `variant` prop.
  - `useInertiaForm().field()` keeps a number field a number when its control sends text, and returns an `onBlur` that validates the field once the form uses Laravel Precognition (`form.withPrecognition()`); without Precognition there's no `onBlur`.

### Patch Changes

- [#75](https://github.com/ArtisanPack-UI/react/pull/75) [`f6c81a7`](https://github.com/ArtisanPack-UI/react/commit/f6c81a7527fc44febcfc18542a4446bd95cd39a5) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Depend on the published design-system packages: `@artisanpack-ui/react` now installs `@artisanpack-ui/behavior` 1.x from npm, and neither package depends on `@artisanpack-ui/tokens` any more (nothing imports it since the move off DaisyUI). `@artisanpack-ui/react-laravel` now requires a matching `@artisanpack-ui/react` instead of any version.

## 1.0.2

### Patch Changes

- [#61](https://github.com/ArtisanPack-UI/react/pull/61) [`457db5a`](https://github.com/ArtisanPack-UI/react/commit/457db5a4476463546e28445c1624abb61112f531) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Depend on `@artisanpack-ui/tokens` `^1.0.1` instead of `*`. The tokens package moved to the design-system repo, and its next release is a breaking 2.0.0, so this keeps installs on 1.x.

## 1.0.1

### Patch Changes

- [#40](https://github.com/ArtisanPack-UI/react/pull/40) Fix `<fieldset>`/`<legend>` wrapping single-control form components ([#39](https://github.com/ArtisanPack-UI/react/issues/39)). `Input`, `Textarea`, `Password`, `Pin`, `DatePicker`, `Select`, `RichTextEditor`, `Editor`, `File`, `ColorPicker`, and `Range` now use daisyUI v5 `fieldset` utility classes on plain `<div>`/`<label>` elements. `<fieldset>`/`<legend>` HTML elements are reserved for genuine control groups (`Radio`, `Checkbox` group, `Toggle`). Inline-label mode on `Input`, `Password`, and `DatePicker` switched to daisyUI v5's `floating-label` pattern. `RichTextEditor` now uses `aria-labelledby` for its `contenteditable` region.
- [#40](https://github.com/ArtisanPack-UI/react/pull/40) Keep `Input` clear button and `Password` clear/visibility-toggle buttons in the keyboard tab order — removed `tabIndex={-1}` so they're reachable for keyboard users.
- [#41](https://github.com/ArtisanPack-UI/react/pull/41) Replace dead daisyUI v4 class names with v5 equivalents ([#36](https://github.com/ArtisanPack-UI/react/issues/36)): `Tabs` variants `tabs-bordered`/`tabs-lifted`/`tabs-boxed` → `tabs-border`/`tabs-lift`/`tabs-box`; `Card` `bordered` → `card-border`, `compact` → `card-sm` (daisyUI v5 removed `card-compact`); dropped the redundant `input-bordered` class from `Input` (v5's `.input` includes the border by default).
- [#42](https://github.com/ArtisanPack-UI/react/pull/42) Stop `Popover` and `Dropdown` from freezing the main thread when used alongside Tiptap ([#37](https://github.com/ArtisanPack-UI/react/issues/37)). `setOpen` is now referentially stable via an `isOpenRef`, so the click-outside and Escape effects no longer detach/re-attach document listeners on every toggle. In controlled mode the library no longer layers a second toggle on top of the consumer's `onClick`/`onKeyDown` — fixes the double-fire `onOpenChange` for cloned-element, Fragment, and string triggers.

### Updated dependencies

- `@artisanpack-ui/tokens@1.0.1`

## 1.0.0

### Major Changes

- [`3669646`](https://github.com/ArtisanPack-UI/react/commit/3669646d2dfceb05478ba72e88046e25fad32f25) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Initial release

### Patch Changes

- Updated dependencies [[`3669646`](https://github.com/ArtisanPack-UI/react/commit/3669646d2dfceb05478ba72e88046e25fad32f25)]:
  - @artisanpack-ui/tokens@1.0.0
