---
title: GlobalBar
menu_order: 20
meta_description: The React GlobalBar component. A report's site, date range, comparison and filter chips in one card, kept in the URL, with a report mode strip.
---

# GlobalBar

A report's scope and filters in one card above the page header. Row one holds the site, the date range, the comparison, extra scope controls, the time zone and Copy link; row two holds the filters as removable chips with Add filter and Clear all. While a report mode is on, such as "Bots included", a strip under the card says so and offers the way back. Use it at the top of an analytics report, usually inside a [ReportShell](../layout/report-shell.md).

**Since:** 2.2.

```ts
import { GlobalBar } from '@artisanpack-ui/react/navigation';
// or
import { GlobalBar } from '@artisanpack-ui/react';
```

The bar's state is a `ReportState`, which lives in the URL. Its types are re-exported from `@artisanpack-ui/behavior` on `/navigation` and the root. The helpers that read and write it come from `@artisanpack-ui/behavior`, which is installed with this package:

```ts
import { parseReportState, pushReportState, serializeReportState } from '@artisanpack-ui/behavior';
import type { ReportDimension, ReportState } from '@artisanpack-ui/react/navigation';
```

## Usage

Parse the state from the URL, pass the dimensions your reports can filter by, and update the state from `onValueChange`:

```tsx
import { useState } from 'react';
import { parseReportState } from '@artisanpack-ui/behavior';
import {
  GlobalBar,
  type ReportDimension,
  type ReportState,
} from '@artisanpack-ui/react/navigation';

const dimensions: ReportDimension[] = [
  {
    key: 'country',
    label: 'Country',
    group: 'Audience',
    values: [
      { value: 'US', label: 'United States' },
      { value: 'DE', label: 'Germany' },
    ],
  },
  { key: 'page', label: 'Page', group: 'Content', type: 'url' },
  { key: 'source', label: 'Source', group: 'Traffic', type: 'url' },
];

export function TrafficReport() {
  const [report, setReport] = useState<ReportState>(() =>
    parseReportState(window.location.search, { dimensions }),
  );
  return (
    <GlobalBar
      value={report}
      dimensions={dimensions}
      timeZoneLabel="America/Chicago · UTC−06:00"
      onValueChange={({ state }) => setReport(state)}
    />
  );
}
```

Every committed change (a range or comparison picked, a filter added, changed or removed, all filters cleared) pushes one history entry, so Back undoes it, then calls `onValueChange` with the new state and the reason. The bar announces the change once through the page's [Announcer](../feedback/announcer.md), with a bubbling `announce` event; it has no live region of its own, so render an Announcer on the page.

A controlled bar doesn't follow Back and Forward on its own. Listen for `popstate` and parse the URL again:

```tsx
import { useEffect, useState } from 'react';
import { parseReportState } from '@artisanpack-ui/behavior';
import {
  GlobalBar,
  type ReportDimension,
  type ReportState,
} from '@artisanpack-ui/react/navigation';

export function HistoryAwareReport({ dimensions }: { dimensions: ReportDimension[] }) {
  const [report, setReport] = useState<ReportState>(() =>
    parseReportState(window.location.search, { dimensions }),
  );
  useEffect(() => {
    const onPop = () => setReport(parseReportState(window.location.search, { dimensions }));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [dimensions]);
  return (
    <GlobalBar
      value={report}
      dimensions={dimensions}
      onValueChange={({ state }) => setReport(state)}
    />
  );
}
```

### Bound to the URL

Without `value` or `defaultValue`, the bar reads its state from the URL itself, after hydration, and follows Back and Forward. Listen to `onValueChange` to load the report's data.

```tsx
import {
  GlobalBar,
  type ReportChange,
  type ReportDimension,
} from '@artisanpack-ui/react/navigation';

export function UrlReport({
  dimensions,
  onReportChange,
}: {
  dimensions: ReportDimension[];
  onReportChange: (change: ReportChange) => void;
}) {
  return <GlobalBar dimensions={dimensions} onValueChange={onReportChange} />;
}
```

`pushState` and `replaceState` fire no event, so the bar doesn't see a change to the URL made outside it, such as a `pushReportState` call or a client-side router updating the query, until it next renders. Its own changes always start from the URL as it is then, so they never undo yours, but to show yours at once, dispatch `apui:report-state` on `window` after the change:

```ts
import { parseReportState, pushReportState } from '@artisanpack-ui/behavior';

pushReportState({ ...parseReportState(window.location.search, { dimensions }), site: 'acme-com' });
window.dispatchEvent(new Event('apui:report-state'));
```

With `defaultValue`, the bar starts from that state and keeps its own, still pushing history entries, but doesn't read the URL or follow Back. Without either, and before hydration, the state is the last 28 days compared with the previous period, with no filters.

### Dimensions and filters

`dimensions` are what Add filter offers, listed by `group`. Merge the lists several packages register with `mergeReportDimensions` from `@artisanpack-ui/behavior`. A dimension with `values` is filtered with checkboxes; one without takes typed values, comma-separated. `operators` lists the conditions it takes (default `is`, `is not`, `contains`, `does not contain`), and `operatorLabels` names any the bar's strings don't. `type: 'url'` keeps values left to right in right-to-left layouts.

Each chip reads its dimension, operator and value, such as "Country is any of United States, Germany", and opens an editor for the filter; its clear button removes it. A value longer than 24 characters is cut, with the full value in a Tooltip and in the chip's accessible name. Chips that would wrap fold into a "+N more" chip, whose Popover lists them, each still removable, with Clear all.

A report keeps at most 20 filters and 50 values per filter, a typed value is at most 500 characters, and a custom range at most 3,660 days, as `parseReportState` does. The value field stops at 500 characters. A change past the other limits is refused and the reason announced, so the URL never holds a state it would cut.

### Ranges and comparisons

The date range offers `ranges` (default `today`, `7d`, `28d`, `90d`, `month`) and Custom range, which opens a DatePicker. The comparison offers `comparisons` (default `off`, `previous`, `year`) and Custom…, which picks a comparison range on the DatePicker. Each trigger shows the dates it resolves to, formatted in `locale`.

```tsx
import { useState } from 'react';
import {
  GlobalBar,
  type ReportDimension,
  type ReportState,
} from '@artisanpack-ui/react/navigation';

export function WeeklyReport({
  initial,
  dimensions,
}: {
  initial: ReportState;
  dimensions: ReportDimension[];
}) {
  const [report, setReport] = useState(initial);
  return (
    <GlobalBar
      value={report}
      dimensions={dimensions}
      ranges={['7d', '28d', '90d']}
      comparisons={['off', 'previous']}
      today="2026-12-14"
      locale="en-GB"
      onValueChange={({ state }) => setReport(state)}
    />
  );
}
```

`today` is the ISO date the presets resolve from, in the report's time zone; by default it's today in `value.timeZone`. Presets the bar doesn't know are ignored. When the state has a time zone, it shows at the end of row one, as `timeZoneLabel` or the zone's name.

### Site and extra scope

Without the `site` prop, the state's site shows as text ("Site: acme-com"). Pass a picker, such as a [Combobox](../form/combobox.md) of the user's sites, to change it. `scope` adds controls after the comparison, such as a segment picker.

```tsx
import { useState } from 'react';
import { pushReportState } from '@artisanpack-ui/behavior';
import { Combobox } from '@artisanpack-ui/react/form';
import { GlobalBar, type ReportState } from '@artisanpack-ui/react/navigation';

export function MultiSiteReport({ initial }: { initial: ReportState }) {
  const [report, setReport] = useState(initial);
  const pickSite = (site: string | null) => {
    const next = { ...report, site };
    pushReportState(next);
    setReport(next);
  };
  return (
    <GlobalBar
      value={report}
      onValueChange={({ state }) => setReport(state)}
      site={
        <Combobox
          size="sm"
          label="Site"
          options={[
            { value: 'all', label: 'All sites' },
            { value: 'acme-com', label: 'acme.com' },
          ]}
          value={report.site}
          onValueChange={(site) => pickSite(typeof site === 'string' ? site : null)}
        />
      }
    />
  );
}
```

The bar commits only what it changes itself. For a change you make, such as a site picked in the `site` slot, update the state and call `pushReportState` to record a history entry. This needs a controlled bar, as above; a bar bound to the URL has no state of yours to update, so dispatch `apui:report-state` after `pushReportState` instead (see [Bound to the URL](#bound-to-the-url)).

### Report mode

`mode` shows the strip under the bar while a mode is on: `label` in bold, a `description` with the count, an `icon` and an `action`, the way back. With `href`, the action is a link; without one, it's a button that calls `onModeExit`. The strip has no close button, and its text is announced once through the Announcer when it appears or changes. An element in place of the object replaces the strip's content.

```tsx
import { useState } from 'react';
import { GlobalBar, type ReportState } from '@artisanpack-ui/react/navigation';

export function BotAwareReport({ initial }: { initial: ReportState }) {
  const [report, setReport] = useState(initial);
  const botsIncluded = report.params.some(([key, value]) => key === 'bots' && value === 'include');
  return (
    <GlobalBar
      value={report}
      onValueChange={({ state }) => setReport(state)}
      mode={
        botsIncluded
          ? {
              label: 'Bots included.',
              description: '9,870 bot sessions are counted in every number on this page.',
              action: 'Exclude bots',
              icon: 'bot',
            }
          : undefined
      }
      onModeExit={() =>
        setReport({ ...report, params: report.params.filter(([key]) => key !== 'bots') })
      }
    />
  );
}
```

### Copy link

Copy link copies a URL holding the whole bar: the current page with the serialized state. The button reads "Copied" for a moment and "Link to this view copied" is announced. Where the clipboard can't be used, a panel opens under the button with the URL selected in a read-only field. `onLinkCopy` reports either outcome. Set `copyLink={false}` to leave the button out.

### Narrow bars

Under 40rem of its own width, the filters move into a bottom [Drawer](../layout/drawer.md) behind a "Filters (N)" button, with the date range and comparison as selects. Changes there apply as they're made, and Done closes it. The Drawer closes itself once the bar is wide again.

### Security

The report state comes from the URL and the client, so treat it as untrusted on the server. Validate dimensions and operators against your registered dimensions and map dimensions to columns through that registry (never put a key into SQL), authorize `site` against the user's sites, accept only known IANA time zones, and cap the number of filters and values.

## Props

| Prop            | Type                                     | Default                                          | Description                                                                                                                                             |
| --------------- | ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`         | `ReportState`                            | —                                                | The report state (controlled): `site`, `range`, `timeZone`, `comparison`, `filters`, `view` and `params`. Pair it with `onValueChange`.                 |
| `defaultValue`  | `ReportState`                            | —                                                | The initial state of an uncontrolled bar. It doesn't read the URL or follow Back. Leave out both `value` and `defaultValue` to bind the bar to the URL. |
| `onValueChange` | `(change: ReportChange) => void`         | —                                                | Called for every committed change, after the history entry is pushed. See [Callbacks](#callbacks).                                                      |
| `dimensions`    | `ReportDimension[]`                      | `[]`                                             | The dimensions Add filter offers, by group. Without any, Add filter is disabled.                                                                        |
| `ranges`        | `readonly string[]`                      | `['today', '7d', '28d', '90d', 'month']`         | The range presets the date range offers, before Custom range.                                                                                           |
| `comparisons`   | `readonly string[]`                      | `['off', 'previous', 'year']`                    | The comparisons offered, before Custom….                                                                                                                |
| `today`         | `string`                                 | Today in the state's time zone                   | Today as an ISO date, which the presets resolve from.                                                                                                   |
| `locale`        | `string`                                 | The `TranslationProvider` locale, else `'en-US'` | BCP 47 locale for the dates in the triggers and the DatePicker.                                                                                         |
| `timeZoneLabel` | `string`                                 | The zone                                         | The time zone line, such as "America/Chicago · UTC−06:00". Shown whenever the state has a time zone.                                                    |
| `copyLink`      | `boolean`                                | `true`                                           | Shows Copy link.                                                                                                                                        |
| `mode`          | `GlobalBarMode \| ReactElement`          | —                                                | A report mode that's on, shown as the strip under the bar. An element replaces the strip's content.                                                     |
| `onModeExit`    | `() => void`                             | —                                                | Called when the strip's action is pressed and the mode has no `href`.                                                                                   |
| `onLinkCopy`    | `(detail: GlobalBarLinkCopy) => void`    | —                                                | Called after Copy link copied the URL, or opened its panel when it couldn't.                                                                            |
| `label`         | `string`                                 | `'Report scope and filters'`, translated         | Names the bar's region.                                                                                                                                 |
| `strings`       | `GlobalBarStrings`                       | —                                                | Built-in text. Keys you leave out keep their translated defaults. See [Translated text](#translated-text).                                              |
| `site`          | `ReactNode`                              | —                                                | The site picker. Without it, the state's site shows as text.                                                                                            |
| `scope`         | `ReactNode`                              | —                                                | Extra scope controls after the comparison.                                                                                                              |
| `portal`        | `boolean`                                | `true`                                           | Renders the overlays (menus, popovers, the Drawer) at the end of `<body>` in React portals. Off renders them in place.                                  |
| `classes`       | `Partial<Record<GlobalBarPart, string>>` | —                                                | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                               |

`GlobalBarMode` takes `label` (`ReactNode`, required), `description` (`ReactNode`), `action` (`ReactNode`), `href` (`string`; only relative, http, https, mailto, tel and sms URLs are used) and `icon` (`string`, decorative).

`className` and every other native attribute go to the root `<div>`. The ref points at the root.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload        |
| ---------- | -------------- | --------------- | -------------- |
| `value`    | `defaultValue` | `onValueChange` | `ReportChange` |

With neither `value` nor `defaultValue`, the URL is the state: the bar reads it after hydration and again on Back and Forward. In every case, the bar pushes the history entry before it calls `onValueChange`.

## Callbacks

| Callback        | Payload                     | Description                                                                                                                                                                                                                                                   |
| --------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onValueChange` | `change: ReportChange`      | A committed change: `{ state, reason, filter }`. `reason` is `range`, `comparison`, `filter-add`, `filter-change`, `filter-remove` or `filters-clear`; `filter` is the filter added, changed or removed. Typing or moving through a calendar commits nothing. |
| `onModeExit`    | —                           | The strip's action was pressed, when the mode has no `href`: turn the mode off.                                                                                                                                                                               |
| `onLinkCopy`    | `detail: GlobalBarLinkCopy` | Copy link ran: `{ url, copied }`. `copied` is `false` when the clipboard couldn't be used and the panel opened.                                                                                                                                               |

The bar also dispatches a bubbling `announce` DOM event for each change, which the page's Announcer reads.

## Parts

Pass extra classes to a part with `classes`. Every part, the root included, carries `data-scope="global-bar"` and a `data-part` attribute with the part's name, such as `data-part="filterList"`, which you can also target in CSS. The root carries the `.apui-global-bar` class.

| Part              | Element         | Description                                                                                                                      |
| ----------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `root`            | `div`           | The bar and, while a mode is on, the strip under it. Under 40rem of its own width, the narrow layout applies.                    |
| `bar`             | `section`       | The card: a region named by `label`, holding row one and row two.                                                                |
| `scope`           | `div`           | Row one: the site, the date range, the comparison, extra controls, the time zone and Copy link. It wraps rather than truncating. |
| `site`            | `div`           | The `site` picker, or the state's site as text.                                                                                  |
| `range`           | `div`           | The date range: a menu of presets and Custom range, whose trigger shows the preset and its dates.                                |
| `comparison`      | `div`           | The comparison: a menu of comparisons and Custom…, each with its dates.                                                          |
| `extra`           | `div`           | The `scope` controls.                                                                                                            |
| `triggerDates`    | `span`          | The dates a range or comparison resolves to, inside its trigger.                                                                 |
| `timeZone`        | `span`          | The time zone with a clock icon.                                                                                                 |
| `timeZoneText`    | `span`          | The zone and its offset.                                                                                                         |
| `copyLink`        | `button`        | Copy link, a ghost Button.                                                                                                       |
| `copyLabel`       | `span`          | Copy link's text. Visually hidden on a narrow bar, so the button keeps its name.                                                 |
| `linkPanel`       | `div`           | Copy link's fallback panel, `hidden` until the clipboard fails.                                                                  |
| `linkInput`       | `input`         | The URL in the panel, read-only and named by `strings.linkLabel`.                                                                |
| `filters`         | `div`           | Row two, `role="group"`, named "Filters, 2 active".                                                                              |
| `filtersLabel`    | `span`          | The visible Filters label with its icon. `aria-hidden`; the group's name says it.                                                |
| `filterList`      | `div`           | The chips in reading order, then the more chip.                                                                                  |
| `filter`          | `div`           | One filter's chip, with `data-key`.                                                                                              |
| `filterDimension` | `span`          | The dimension's name in a chip.                                                                                                  |
| `filterOperator`  | `span`          | The operator in a chip.                                                                                                          |
| `filterValue`     | `span`          | The value in a chip, cut at 24 characters. URL values carry `dir="ltr"`.                                                         |
| `more`            | `div`           | The "+N more" chip, shown while chips are folded into it.                                                                        |
| `moreTrigger`     | `button`        | Opens the Popover of folded chips. Named "Show 3 more filters".                                                                  |
| `moreLabel`       | `span`          | The more chip's visible text, "+3 more".                                                                                         |
| `overflowList`    | `ul`            | Inside the more chip's Popover: one item per filter, then Clear all with the count.                                              |
| `overflowItem`    | `li`            | A filter's chip in the Popover, shown only while that filter is folded.                                                          |
| `addFilter`       | `button`        | Add filter, a ghost Button that opens the filter editor.                                                                         |
| `clearAll`        | `button`        | Removes every filter. Only while a filter is active.                                                                             |
| `sheetTrigger`    | `button`        | On a narrow bar, "Filters (2)": opens the bottom Drawer.                                                                         |
| `sheet`           | `div`           | The Drawer's body: the date range, the comparison and the filters.                                                               |
| `sheetSection`    | `div`           | One control in the sheet, under its heading.                                                                                     |
| `sheetHeading`    | `h3`            | A sheet section's heading.                                                                                                       |
| `mode`            | `div`           | The report mode strip, in the warning colors.                                                                                    |
| `modeIcon`        | `span`          | The mode's icon. `aria-hidden`.                                                                                                  |
| `modeText`        | `span`          | The mode's label, bold, and its description.                                                                                     |
| `modeAction`      | `a` or `button` | The way back: a link with `href`, else a button that calls `onModeExit`.                                                         |

The chips, menus, Popovers, DatePicker and Drawer inside are the library's own components and keep their own parts and scopes, such as `data-scope="filter-chip"`.

## Translated text

Every built-in string is a key of `strings`. Keys you leave out keep their defaults, which go through the catalogue, so [`TranslationProvider`](../../translations.md) translates them app-wide. `{count}` is a number of filters, `{filter}` a filter as read ("Country is any of United States, Germany") and `{site}` the site's name.

| Key                  | Default English                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------ |
| `filters`            | `Filters`                                                                                                    |
| `filtersGroup`       | `Filters, {count} active`                                                                                    |
| `addFilter`          | `Add filter`                                                                                                 |
| `clearAll`           | `Clear all`                                                                                                  |
| `clearAllCount`      | `Clear all {count}`                                                                                          |
| `more`               | `+{count} more`                                                                                              |
| `moreAccessible`     | `Show {count} more filters`                                                                                  |
| `moreAccessibleOne`  | `Show {count} more filter`                                                                                   |
| `moreTitle`          | `{count} more filter\|{count} more filters`                                                                  |
| `remove`             | `Remove filter: {filter}`                                                                                    |
| `copyLink`           | `Copy link`                                                                                                  |
| `copied`             | `Copied`                                                                                                     |
| `copiedAnnouncement` | `Link to this view copied`                                                                                   |
| `linkLabel`          | `Link to this view`                                                                                          |
| `site`               | `Site: {site}`                                                                                               |
| `compareWith`        | `Compare with`                                                                                               |
| `customRange`        | `Custom range`                                                                                               |
| `custom`             | `Custom…`                                                                                                    |
| `sheetTitle`         | `Report scope`                                                                                               |
| `sheetTrigger`       | `Filters ({count})`                                                                                          |
| `done`               | `Done`                                                                                                       |
| `isAnyOf`            | `is any of`                                                                                                  |
| `isNoneOf`           | `is none of`                                                                                                 |
| `added`              | `Filter added: {filter}. Report updating.`                                                                   |
| `changed`            | `Filter changed: {filter}. Report updating.`                                                                 |
| `removed`            | `Filter removed: {filter}. Report updating.`                                                                 |
| `cleared`            | `All filters cleared. Report updating.`                                                                      |
| `updating`           | `Report updating.`                                                                                           |
| `dateRange`          | `Date range`                                                                                                 |
| `dimension`          | `Dimension`                                                                                                  |
| `condition`          | `Condition`                                                                                                  |
| `value`              | `Value`                                                                                                      |
| `apply`              | `Apply`                                                                                                      |
| `rangeTooLong`       | `Pick a range of {days} days or less.`                                                                       |
| `tooManyFilters`     | `A report can have up to {count} filters.`                                                                   |
| `tooManyValues`      | `A filter can have up to {count} values.`                                                                    |
| `operators`          | `is`, `is not`, `contains`, `does not contain`, by operator key (`is`, `is_not`, `contains`, `not_contains`) |
| `rangeLabels`        | `Today`, `Last 7 days`, `Last 28 days`, `Last 90 days`, `This month`, by preset                              |
| `comparisonLabels`   | `Off`, `Previous period`, `Same period last year`, by preset                                                 |

`moreAccessible` and `moreTitle` may hold more plural forms separated by `|`, which the locale's plural rules pick from; `moreAccessibleOne` is used when the count is one. The catalogue's `moreTitle` follows the [`TranslationProvider`](../../translations.md)'s plural rules (English ones when it isn't translated); a `moreTitle` you pass follows `locale`'s. `operators`, `rangeLabels` and `comparisonLabels` merge with their defaults key by key. `rangeLabels`, `comparisonLabels`, `dateRange`, `dimension`, `condition`, `value`, `apply`, `rangeTooLong`, `tooManyFilters` and `tooManyValues` are React only; the other stacks name these elsewhere. The region's name is the `label` prop, `Report scope and filters` by default.

## Types

```ts
import type {
  GlobalBarLinkCopy,
  GlobalBarMode,
  GlobalBarPart,
  GlobalBarProps,
  GlobalBarStrings,
  ReportChange,
  ReportChangeReason,
  ReportComparison,
  ReportDimension,
  ReportFilter,
  ReportState,
} from '@artisanpack-ui/react/navigation';
```

| Type                 | Description                                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `GlobalBarProps`     | The component's props.                                                                                                           |
| `GlobalBarMode`      | A report mode: `{ label: ReactNode; description?: ReactNode; action?: ReactNode; href?: string; icon?: string }`.                |
| `GlobalBarLinkCopy`  | What Copy link reports: `{ url: string; copied: boolean }`.                                                                      |
| `GlobalBarStrings`   | The built-in text, every key optional.                                                                                           |
| `GlobalBarPart`      | The part names in the table above.                                                                                               |
| `ReportState`        | The report's state: `site`, `range` (a preset or two ISO dates), `timeZone`, `comparison`, `filters`, `view` and `params`.       |
| `ReportChange`       | `onValueChange`'s payload: `{ state: ReportState; reason: ReportChangeReason; filter?: ReportFilter }`.                          |
| `ReportChangeReason` | `'site' \| 'range' \| 'comparison' \| 'filter-add' \| 'filter-change' \| 'filter-remove' \| 'filters-clear' \| 'mode' \| 'view'` |
| `ReportComparison`   | `'off' \| 'previous' \| 'year'`, or `{ from: string; to: string }`.                                                              |
| `ReportDimension`    | A dimension: `key`, `label`, and optionally `group`, `operators`, `operatorLabels`, `type`, `values` and `package`.              |
| `ReportFilter`       | One filter: `{ dimension: string; operator: string; values: string[] }`. Several values under `is` mean "is any of".             |

The `Report*` types are re-exported from `@artisanpack-ui/behavior`. The helpers that work on them (`parseReportState`, `pushReportState`, `serializeReportState` and `mergeReportDimensions`) are exported from `@artisanpack-ui/behavior`, not from this package.

## Accessibility

| Keys               | Action                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Through row one (site, range, comparison, extra controls, Copy link), then each chip's trigger and remove button, the more chip, Add filter and Clear all.             |
| `Enter`, `Space`   | On a picker or a chip, opens its menu, calendar or panel. On a remove button, removes the filter and moves focus to the next chip, else the previous, else Add filter. |
| `Escape`           | Closes the open panel (a menu, a chip's editor, the more chip's Popover or the link panel) and returns focus to its trigger.                                           |

- The bar is a region named "Report scope and filters". The filters row is a group named "Filters, 2 active", so the count is heard before the chips.
- Each chip's remove button is named "Remove filter: Country is United States". The more chip is named "Show 3 more filters", and its Popover lists every folded chip, each still removable.
- A value cut at 24 characters keeps its full text in the chip's name and shows it in a Tooltip.
- After a removal, focus moves to the next chip, the previous one, or Add filter; after Clear all, to Add filter. A chip added from Add filter takes focus and a ring for 2 seconds.
- Changes are announced once, politely, through the page's Announcer ("Filter added: Country is any of United States, Germany. Report updating."). The bar has no live region of its own.
- Copy link announces "Link to this view copied". Without the clipboard, its panel opens with the URL selected, and Escape returns focus to the button.
- The mode strip uses the warning colors with an icon and words, never color alone, and has no close button: its action is the way back. It isn't a live region; when it appears or its text changes, the text is announced once through the Announcer.
- Chips fold before focus moves, so focus never lands on a chip that folds: a focused chip that folds hands focus to the more chip.
- Triggers size to their labels and the rows wrap, so a longer translation never truncates a control. Only chip values are cut.
- The bar mirrors in right-to-left layouts. Dates, URLs and the time zone stay left to right.
- Narrow, the filters move into a bottom Drawer opened by "Filters (2)", and Copy link keeps its name when only its icon shows.

## Related

- [GlobalBar in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/global-bar): anatomy, tokens and live examples.
- [ReportShell](../layout/report-shell.md) for the report layout the bar sits in.
- [FilterChip](../form/filter-chip.md) for filter chips of your own.
- [DatePicker](../form/date-picker.md) for picking ranges and comparisons elsewhere.
- [Announcer](../feedback/announcer.md), which reads the bar's announcements.
