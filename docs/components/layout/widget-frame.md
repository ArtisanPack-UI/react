---
title: WidgetFrame
menu_order: 210
meta_description: The React WidgetFrame component. The frame every report widget shares, with scope and filter lines and loading, stale, empty and error states.
---

# WidgetFrame

The frame every report widget shares: a Card's surface whose header holds the title, an optional scope line (site, range and comparison, with a link to the full report) and a read-only filter line, a status and the actions; then the body and a footer. It has compact and full sizes and the shared data states at widget scale: loading, refreshing, stale, empty and error. Use it for a report widget whose place is fixed; a widget the user can move and resize on a [DashboardGrid](dashboard-grid.md) uses [DashboardWidget](dashboard-widget.md).

**Since:** 2.2.

```ts
import { WidgetFrame } from '@artisanpack-ui/react/layout';
// or
import { WidgetFrame } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Stat } from '@artisanpack-ui/react/data';
import { WidgetFrame } from '@artisanpack-ui/react/layout';

export function VisitorsWidget() {
  return (
    <WidgetFrame title="Visitors" description="Unique people, last 28 days">
      <Stat label="Visitors" value="48,210" change={12.4} bare />
    </WidgetFrame>
  );
}
```

`title` is required: it's the widget's heading (an `<h3>` by default) and it names the frame. `children` are the body.

### Scope, report link and filters

`scope` says what the numbers cover: the site, range and comparison. Show it when the widget sits outside a [ReportShell](report-shell.md), where no global bar says it; inside the shell, leave it out. `reportHref` adds a link to the full report, filtered the same way, at the end of the scope line. `filters` lists the filters the numbers are narrowed by, read-only, as readable strings on one line after a filter icon.

```tsx
import { Table } from '@artisanpack-ui/react/data';
import { WidgetFrame } from '@artisanpack-ui/react/layout';

const headers = [
  { key: 'page', label: 'Page' },
  { key: 'views', label: 'Views', numeric: true },
];
const rows = [
  { page: '/pricing', views: 4210 },
  { page: '/blog/launch', views: 3180 },
];

export function TopPages() {
  return (
    <WidgetFrame
      title="Top pages"
      scope="acme.com · Last 28 days vs previous 28"
      reportHref="/analytics/pages?country=US"
      reportLabel="Open in Analytics"
      filters={['Country is United States', 'Device is mobile']}
    >
      <Table headers={headers} rows={rows} keyBy="page" label="Top pages" />
    </WidgetFrame>
  );
}
```

### Sizes

`size="full"` (the default) has the card padding and a heading-sized title. `size="compact"` has 12px padding, a body-sized title, and one-line scope and filter lines that end in an ellipsis, for a sidebar or a row of small widgets. In a compact widget, only the scope's text is cut, so the report link stays visible.

```tsx
import { Stat } from '@artisanpack-ui/react/data';
import { WidgetFrame } from '@artisanpack-ui/react/layout';

export function CompactRevenue() {
  return (
    <WidgetFrame size="compact" title="Revenue" scope="All stores · This month">
      <Stat label="Revenue" value="$84,120" bare />
    </WidgetFrame>
  );
}
```

### Data states

`state` is the data's state:

- `ready` (the default) shows `children`.
- `loading` shows `loadingState` in place of the content, or three skeleton text lines without it, after a 300ms delay so fast queries never flash. Pass Skeletons in the content's final shape so nothing jumps when the data lands.
- `refreshing` keeps the old content, dimmed, under a progress line, with a spinner and "Updating" in the header, until the new content replaces it.
- `stale` keeps the content at full strength and shows a "Processing" badge in the header. Say why and since when in the `footer`.
- `empty` replaces the content with `emptyState`, or `emptyText`.
- `error` replaces the content with `errorState`, or an icon and the `error` message.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Alert } from '@artisanpack-ui/react/feedback';
import { WidgetFrame, type WidgetFrameState } from '@artisanpack-ui/react/layout';
import type { ReactNode } from 'react';

export function SalesWidget({
  state,
  onRetry,
  children,
}: {
  state: WidgetFrameState;
  onRetry: () => void;
  children: ReactNode;
}) {
  return (
    <WidgetFrame
      title="Sales"
      state={state}
      staleLabel="Out of date"
      footer="Last hour still counting · 2 min ago"
      errorState={
        <Alert
          color="error"
          title="Couldn't load sales."
          actions={
            <Button size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          }
        />
      }
    >
      {children}
    </WidgetFrame>
  );
}
```

### Actions and footer

`actions` sits at the end of the header, such as a chart and table switch or a [DropdownMenu](dropdown-menu.md). `footer` is a row under the body, separated by an edge, such as a time or a link to more rows.

### Heading level

The title is an `<h3>`, for a widget under a report's page header. Set `headingLevel` to `2` for a widget on a host's own page. Values are rounded and clamped to 2–6.

## Props

| Prop              | Type                                                                    | Default                      | Description                                                                                                |
| ----------------- | ----------------------------------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `title`           | `ReactNode`                                                             | —                            | Required. The widget's name, such as "Top pages". It's the heading, and it names the root.                 |
| `headingLevel`    | `number`                                                                | `3`                          | The title's heading level, 2 to 6.                                                                         |
| `description`     | `ReactNode`                                                             | —                            | A line under the title, such as "Daily sessions".                                                          |
| `scope`           | `ReactNode`                                                             | —                            | What the numbers cover: site, range and comparison.                                                        |
| `reportHref`      | `string`                                                                | —                            | A link to the full report at the end of the scope line. Rendered as a [Link](../navigation/link.md).       |
| `reportLabel`     | `string`                                                                | `'Open report'`              | The report link's text.                                                                                    |
| `filters`         | `string[]`                                                              | —                            | The filters the numbers are narrowed by, as readable strings. Empty strings are left out.                  |
| `filtersLabel`    | `string`                                                                | `'Filters'`                  | Names the filter list for screen readers.                                                                  |
| `size`            | `'compact' \| 'full'`                                                   | `'full'`                     | The spacing and title size. Emitted as `data-size`.                                                        |
| `state`           | `'ready' \| 'loading' \| 'refreshing' \| 'stale' \| 'empty' \| 'error'` | `'ready'`                    | The data's state. Emitted as `data-state`.                                                                 |
| `children`        | `ReactNode`                                                             | —                            | The content: a Stat, a Chart, a Table, a list. Shown when `ready`, `refreshing` or `stale`.                |
| `actions`         | `ReactNode`                                                             | —                            | Controls at the end of the header.                                                                         |
| `footer`          | `ReactNode`                                                             | —                            | The footer row.                                                                                            |
| `loadingState`    | `ReactNode`                                                             | —                            | The loading content: Skeletons in the content's final shape. Unset, three text lines.                      |
| `loadingLabel`    | `string`                                                                | `'Loading'`                  | Hidden text in the loading state, since the skeleton is hidden from screen readers.                        |
| `refreshingLabel` | `string`                                                                | `'Updating'`                 | The status while refreshing, beside a spinner.                                                             |
| `staleLabel`      | `string`                                                                | `'Processing'`               | The stale badge's text, such as "Processing" or "Out of date".                                             |
| `emptyText`       | `string`                                                                | `'No data for this period.'` | The empty state's text.                                                                                    |
| `emptyState`      | `ReactNode`                                                             | —                            | The empty state's content, such as an [EmptyState](../feedback/empty-state.md). Replaces `emptyText`.      |
| `error`           | `string`                                                                | —                            | The error state's message, such as "Couldn't load top pages."                                              |
| `errorState`      | `ReactNode`                                                             | —                            | The error state's content, such as an [Alert](../feedback/alert.md) with a Retry button. Replaces `error`. |
| `classes`         | `Partial<Record<WidgetFramePart, string>>`                              | —                            | Extra classes per [part](#parts). `classes.root` merges with `className`.                                  |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. The native `title` attribute isn't available, because `title` is the heading.

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-widget-frame`, and every other part carries `data-scope="widget-frame"` and a `data-part` attribute you can also target in CSS.

| Part          | Element   | Description                                                                                                                                       |
| ------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`     | The frame, `.apui-widget-frame`: a Card's surface and edge. Carries `role="group"`, `data-size`, `data-state`, `aria-labelledby` and `aria-busy`. |
| `header`      | `div`     | The title group, the status and the actions.                                                                                                      |
| `titleGroup`  | `div`     | The title, description, scope and filter lines.                                                                                                   |
| `title`       | `h2`–`h6` | The widget's heading, at `headingLevel`.                                                                                                          |
| `description` | `p`       | The line under the title.                                                                                                                         |
| `scope`       | `p`       | The scope text, then the report link, with a middle dot between them.                                                                             |
| `scopeText`   | `span`    | The scope line's text, before the report link.                                                                                                    |
| `reportLink`  | `a`       | The link to the full report: a Link (`.apui-link`) with `reportLabel`.                                                                            |
| `filters`     | `div`     | The read-only filter line: the filter icon and the list.                                                                                          |
| `filterIcon`  | `span`    | The filter icon. `aria-hidden`.                                                                                                                   |
| `filterList`  | `ul`      | The filters, a list named with `filtersLabel`. The middle dots between items are generated and never read.                                        |
| `filter`      | `li`      | One filter.                                                                                                                                       |
| `status`      | `span`    | Refreshing: a spinner and `refreshingLabel`. Stale: a soft info Badge with `staleLabel`.                                                          |
| `actions`     | `div`     | The actions.                                                                                                                                      |
| `progress`    | `div`     | The progress line over the body while refreshing. `aria-hidden`.                                                                                  |
| `body`        | `div`     | The content. Dimmed while refreshing.                                                                                                             |
| `state`       | `div`     | Loading, empty or error, in place of the content. Carries its own `data-state`.                                                                   |
| `footer`      | `div`     | The footer row.                                                                                                                                   |

## Translated text

| Prop              | Default English          |
| ----------------- | ------------------------ |
| `reportLabel`     | Open report              |
| `filtersLabel`    | Filters                  |
| `loadingLabel`    | Loading                  |
| `refreshingLabel` | Updating                 |
| `staleLabel`      | Processing               |
| `emptyText`       | No data for this period. |

Under a `TranslationProvider`, these defaults render in the provider's language; a prop you pass wins over the catalogue. See [Translations](../../translations.md).

## Types

```ts
import type {
  WidgetFramePart,
  WidgetFrameProps,
  WidgetFrameSize,
  WidgetFrameState,
} from '@artisanpack-ui/react/layout';
```

| Type               | Description                                                             |
| ------------------ | ----------------------------------------------------------------------- |
| `WidgetFrameProps` | The component's props.                                                  |
| `WidgetFrameSize`  | `'compact' \| 'full'`                                                   |
| `WidgetFrameState` | `'ready' \| 'loading' \| 'refreshing' \| 'stale' \| 'empty' \| 'error'` |
| `WidgetFramePart`  | The part names in the [Parts](#parts) table.                            |

## Accessibility

WidgetFrame has no keyboard interaction of its own; the controls in it keep theirs.

- The root is a group (`role="group"`), named by the title through `aria-labelledby`. The title is a real heading at `headingLevel`.
- `loading` and `refreshing` set `aria-busy` on the root. The frame never announces: the page's [Announcer](../feedback/announcer.md) says when new numbers land.
- The loading skeleton is hidden from screen readers; `loadingLabel` is the state's hidden text.
- Refreshing keeps the old content in place, dimmed, until the new content replaces it, so nothing moves. The status reads `refreshingLabel`.
- The filter line is a list named with `filtersLabel`; its separators are never read. The scope and filters are text, never color alone.
- Empty and error are text; the error keeps 4.5:1 contrast.
- The progress line is hidden from screen readers and stops under reduced motion.

## Related

- [WidgetFrame in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/widget-frame): anatomy, tokens and live examples.
- [ReportShell](report-shell.md) for the report page around the widgets.
- [DashboardWidget](dashboard-widget.md) for a widget on an editable dashboard.
- [Card](card.md) for content that isn't a report widget.
- [Skeleton](../feedback/skeleton.md), [EmptyState](../feedback/empty-state.md) and [Alert](../feedback/alert.md) for the states.
