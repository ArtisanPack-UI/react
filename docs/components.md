---
title: Components
menu_order: 40
---

# Components

Every component in `@artisanpack-ui/react` and `@artisanpack-ui/react-laravel` has its own page here, with examples and the full reference: every prop, callback, part and exported type, its subcomponents and helpers, and its accessibility. The pages are grouped by the subpath each component is exported from. Each also links to the component's page in the design system documentation, with live examples, anatomy and tokens.

## Importing

Every component, and its types, is exported from the package root and from one category subpath:

```tsx
import { Button, Dialog } from '@artisanpack-ui/react';
import { Button } from '@artisanpack-ui/react/form';
import { Dialog } from '@artisanpack-ui/react/layout';
```

The subpaths are `/form`, `/layout`, `/navigation`, `/data`, `/feedback` and `/utility`. `/chart` exports only `Chart`, its types and `chartStrings`, `/i18n` the [translation](translations.md) provider and hook, and `/ai` holds the [AI components](components/ai.md), which the root doesn't export. See [Bundle Size](bundle-size.md) for when the subpaths matter.

## React conventions

The props are the design system's shared API in React spelling (`leadingIcon`, `onValueChange`). A few things are specific to React.

**Controlled and uncontrolled.** Components with state work both ways, like native inputs. Pass the value and its change callback to control them, or a default to let them manage their own state:

| State                                                  | Controlled                      | Uncontrolled     |
| ------------------------------------------------------ | ------------------------------- | ---------------- |
| A value (Input, Select, Combobox, Tabs, DatePicker, …) | `value` and `onValueChange`     | `defaultValue`   |
| Checked (Checkbox, Toggle)                             | `checked` and `onCheckedChange` | `defaultChecked` |
| Open (Dialog, Drawer, Popover, DropdownMenu, …)        | `open` and `onOpenChange`       | `defaultOpen`    |

The callbacks receive the new value itself (`onValueChange={setEmail}`), not an event. On form fields the native `onChange` still fires as well, except on Combobox, which has no `onChange`: use `onValueChange`, and `onSearchChange` for the typed text.

```tsx
const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen} title="Edit profile">
  …
</Dialog>;
```

**Slots are props.** Named slots on the component pages, such as a Card's `title`, `actions` and `footer` or a Dialog's `footer` and `trigger`, are props that take any React node. The default slot is `children`.

**Data or children.** Components made of items, such as Tabs, Menu, Accordion, Breadcrumbs, Steps and DropdownMenu, take either an array of item data (`items`, or `tabs` and `steps`) or child components (`Tab`, `MenuItem`, `AccordionItem`, …).

**`className` and `classes`.** `className` goes to the component's root element. `classes` adds classes to individual parts, using the part names in the Parts table on the component's page; `classes.root` is merged with `className`.

```tsx
<Input label="Email" className="max-w-sm" classes={{ label: 'sr-only' }} />
```

On form fields, every other native attribute (`name`, `autoComplete`, `aria-*`, `data-*`, `id`) goes to the native control, not the root. Combobox is the exception: its native attributes go to the root `<div>`, so name the input with its `label` prop rather than `aria-label`, and `name` sets its hidden inputs (one per selected value). Each component's [markup](https://docs.artisanpackui.dev/documentation/design-system/styling/component-markup) is documented on the design system, and your own CSS wins over the component styles without `!important` because of the [cascade layers](https://docs.artisanpackui.dev/documentation/design-system/styling/cascade-layers).

**Refs.** Components forward their ref. On form fields it points at the native control (`<input>`, `<select>`, `<textarea>`), except Combobox, whose ref is its root `<div>` (calling `focus()` on it won't focus the input). On CheckboxGroup, RadioGroup and Fieldset it points at the `<fieldset>`, and elsewhere at the root element or the element its documentation names.

**Icons.** Props such as `leadingIcon` take a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). `registerIcons` is also exported from `@artisanpack-ui/react`; see [Hooks and Utilities](utilities.md#icons). Most of these props have a node counterpart (`icon`, `iconEnd`) for your own SVG.

**Theme script.** `ThemeScript` isn't a component page; see [Theming](theming.md).

## By category

**[Form](components/form.md)** (`/form`): [Button](components/form/button.md), [Checkbox](components/form/checkbox.md), [CheckboxGroup](components/form/checkbox-group.md), [CodeEditor](components/form/code-editor.md), [ColorPicker](components/form/color-picker.md), [Combobox](components/form/combobox.md), [ConditionBuilder](components/form/condition-builder.md), [DatePicker](components/form/date-picker.md), [Fieldset](components/form/fieldset.md), [File](components/form/file.md), [FilterChip](components/form/filter-chip.md), [Form](components/form/form-component.md), [Input](components/form/input.md), [LockedField](components/form/locked-field.md), [Password](components/form/password.md), [Pin](components/form/pin.md), [RadioGroup](components/form/radio-group.md), [Range](components/form/range.md), [Rating](components/form/rating.md), [RichTextEditor](components/form/rich-text-editor.md), [SegmentedControl](components/form/segmented-control.md), [Select](components/form/select.md), [Signature](components/form/signature.md), [Textarea](components/form/textarea.md), [Toggle](components/form/toggle.md), [ValidationSummary](components/form/validation-summary.md).

**[Layout](components/layout.md)** (`/layout`): [Accordion](components/layout/accordion.md), [AppShell](components/layout/app-shell.md), [Card](components/layout/card.md), [Collapse](components/layout/collapse.md), [DashboardGrid](components/layout/dashboard-grid.md), [DashboardWidget](components/layout/dashboard-widget.md), [Dialog](components/layout/dialog.md), [Divider](components/layout/divider.md), [Drawer](components/layout/drawer.md), [DropdownMenu](components/layout/dropdown-menu.md), [Grid](components/layout/grid.md), [Heading](components/layout/heading.md), [ListItem](components/layout/list-item.md), [PageHeader](components/layout/page-header.md), [Popover](components/layout/popover.md), [ReportShell](components/layout/report-shell.md), [Stack](components/layout/stack.md), [Tabs](components/layout/tabs.md), [Text](components/layout/text.md), [UserMenu](components/layout/user-menu.md), [WidgetFrame](components/layout/widget-frame.md).

**[Navigation](components/navigation.md)** (`/navigation`): [Breadcrumbs](components/navigation/breadcrumbs.md), [GlobalBar](components/navigation/global-bar.md), [Link](components/navigation/link.md), [Menu](components/navigation/menu.md), [Navbar](components/navigation/navbar.md), [Outline](components/navigation/outline.md), [Pagination](components/navigation/pagination.md), [Spotlight](components/navigation/spotlight.md), [Steps](components/navigation/steps.md).

**[Data](components/data.md)** (`/data`): [Avatar](components/data/avatar.md), [Badge](components/data/badge.md), [Calendar](components/data/calendar.md), [Carousel](components/data/carousel.md), [Chart](components/data/chart.md), [Code](components/data/code.md), [Diff](components/data/diff.md), [EventLog](components/data/event-log.md), [FunnelChart](components/data/funnel-chart.md), [GeoMap](components/data/geo-map.md), [ImageGallery](components/data/image-gallery.md), [ImageSlider](components/data/image-slider.md), [KpiCard](components/data/kpi-card.md), [Progress](components/data/progress.md), [ProgressRadial](components/data/progress-radial.md), [Sparkline](components/data/sparkline.md), [Stat](components/data/stat.md), [SummaryCallout](components/data/summary-callout.md), [Table](components/data/table.md), [Timeline](components/data/timeline.md).

**[Feedback](components/feedback.md)** (`/feedback`): [Alert](components/feedback/alert.md), [Announcer](components/feedback/announcer.md), [EmptyState](components/feedback/empty-state.md), [ErrorState](components/feedback/error-state.md), [LiveIndicator](components/feedback/live-indicator.md), [Loading](components/feedback/loading.md), [RestrictedValue](components/feedback/restricted-value.md), [SaveStatus](components/feedback/save-status.md), [Skeleton](components/feedback/skeleton.md), [Toast](components/feedback/toast.md).

**[Utility](components/utility.md)** (`/utility`): [Clipboard](components/utility/clipboard.md), [Icon](components/utility/icon.md), [Kbd](components/utility/kbd.md), [Markdown](components/utility/markdown.md), [Swap](components/utility/swap.md), [ThemeToggle](components/utility/theme-toggle.md), [Tooltip](components/utility/tooltip.md), [TruncateMiddle](components/utility/truncate-middle.md).

**[AI](components/ai.md)** (`/ai`): [FeatureToggles](components/ai/feature-toggles.md), [SettingsPage](components/ai/settings-page.md), [UsageDashboard](components/ai/usage-dashboard.md).

**[Inertia](components/inertia.md)** (`@artisanpack-ui/react-laravel`): [AppLayout](components/inertia/app-layout.md), [AuthGuard](components/inertia/auth-guard.md), [InertiaBreadcrumbs](components/inertia/inertia-breadcrumbs.md), [InertiaForm](components/inertia/inertia-form.md), [InertiaLink](components/inertia/inertia-link.md), [InertiaMenu](components/inertia/inertia-menu.md), [InertiaPagination](components/inertia/inertia-pagination.md), [InertiaToastProvider](components/inertia/inertia-toast-provider.md).

Chart is also exported alone from `/chart`. Subcomponents and helpers, such as `Tab`, `AccordionItem`, `Toaster` and `toast`, `paginationRange` or `formatFileSize`, are documented on their parent component's page; [Hooks and Utilities](utilities.md) lists the helpers.

## Livewire-only components

[StreamableContent](https://docs.artisanpackui.dev/documentation/design-system/components/streamable-content), [ImageLibrary](https://docs.artisanpackui.dev/documentation/design-system/components/image-library) and [ThemePreview](https://docs.artisanpackui.dev/documentation/design-system/components/theme-preview) are Livewire-only: the design system ships them in Livewire UI Components, not in React or Vue.

## Deprecated components

The 1.x `Modal`, `Dropdown`, `DropdownItem`, `SpotlightSearch`, `Sidebar`, `Radio`, `Editor`, `ErrorDisplay`, `ToastProvider`, `ToastMessage` and `useToast` are still exported, as aliases of their replacements, so an app keeps building while it migrates. [Deprecated components](components/deprecated.md) lists what each renders and how its props map, and the [upgrade codemod](upgrading.md) rewrites most of them for you.
