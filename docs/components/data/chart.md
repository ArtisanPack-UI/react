---
title: Chart
menu_order: 50
meta_description: The React Chart component. Bar, line, area, donut and heatmap charts with comparisons, annotations, click to filter and a data table.
---

# Chart

A bar, line, area, donut or heatmap chart in a card. It renders a `<div class="apui-card apui-chart">` with a header (title, description, legend and actions), an inline SVG plot (or ranked HTML rows for horizontal bars) and an optional data table. The geometry is computed by the shared behavior package, so the chart matches the Livewire and Vue ones, with no chart library. Every mark is focusable and shows a tooltip on hover and on keyboard focus.

```ts
import { Chart } from '@artisanpack-ui/react/data';
// or
import { Chart } from '@artisanpack-ui/react';
// or, for a page that needs only the chart
import { Chart } from '@artisanpack-ui/react/chart';
```

`@artisanpack-ui/react/chart` holds only Chart, its types and [`chartStrings`](#chartstrings), which are also on `/data` and the root. Import from it when a page or a lazily loaded chunk needs a chart and nothing else from `/data`, so the bundler has less to work through. It's the same component as the one on `/data` and the root. See [Bundle Size](../../bundle-size.md).

## Usage

```tsx
import { Chart } from '@artisanpack-ui/react/data';

const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
const revenue = [{ name: 'Revenue', data: [4100, 6000, 8200, 10000, 4000, 8000] }];

export function WeeklyRevenue() {
  return (
    <Chart title="Weekly revenue" labels={weeks} series={revenue} prefix="$" notation="compact" />
  );
}
```

`title` is required: it's the heading, and it names the plot and the table. `labels` are the categories along the x axis, or the donut's slices. Each series' `data` lines up with `labels`.

### Types

`type` is `bar` (the default), `line`, `area`, `donut` or `heatmap`. An unknown type falls back to `bar`.

- **Bar** draws the first series (and a [comparison](#comparing-with-a-previous-period)).
- **Line** and **area** draw every series. A `null` (or any value that isn't a finite number) breaks the line. A legend shows for two or more series.
- **Donut** draws the first series as slices of `labels`, with each slice's share beside it in the legend. `width` and `height` don't apply. Keep a donut to five slices or fewer; use horizontal bars with an Other row past that.
- **Heatmap** draws a row per series and a column per label. See [Heatmap](#heatmap).

Bar, line and area charts label the first series' highest value on the plot.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
const salesAndTarget = [
  { name: 'Sales', data: [600000, 1800000, 2600000, 3200000] },
  { name: 'Target', data: [3200000, 4400000, 3800000, null] },
];

export function SalesCharts() {
  return (
    <>
      <Chart
        type="area"
        title="Sales vs target"
        labels={quarters}
        series={salesAndTarget}
        prefix="$"
        notation="compact"
      />
      <Chart
        type="donut"
        title="Active listings"
        description="By country"
        labels={['United States', 'Mexico', 'Canada', 'Other']}
        series={[1240, 990, 723, 260]}
      />
    </>
  );
}
```

### Series shapes

`series` takes an array of `{ name, data }` objects, or a plain array of numbers for one series named by `title`. A series' `data` can also hold points, as `{ x, y }` objects or `[x, y]` pairs. Without `labels`, the `x` values of the first series given as points become the categories.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function Signups() {
  return (
    <>
      <Chart title="Signups" series={[12, 18, 15, 22]} labels={['Mon', 'Tue', 'Wed', 'Thu']} />
      <Chart
        type="line"
        title="Signups"
        series={[
          {
            name: 'Signups',
            data: [{ x: 'Mon', y: 12 }, { x: 'Tue', y: 18 }, ['Wed', 15]],
          },
        ]}
      />
    </>
  );
}
```

| Key          | Type                 | Description                                                                                                                          |
| ------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `name`       | `string`             | The series' name, in the legend, the tooltip and the table's column header.                                                          |
| `data`       | `readonly unknown[]` | The values, lined up with `labels`: numbers, `{ x, y }` points or `[x, y]` pairs. Anything that isn't a finite number becomes a gap. |
| `comparison` | `boolean`            | Draws this series as the previous period it's compared with. Only the first comparison series counts. Since 2.2.                     |
| `labels`     | `readonly unknown[]` | A comparison's own categories (its dates), for its tooltip and table rows. Since 2.2.                                                |

Series take the chart colors `--apui-chart-1` to `--apui-chart-6` in order, then repeat. Each mark, line, area, dot and swatch carries `data-series` with its color number. Keep series in the same order when filters change, so their colors stay put.

### Value formatting

`prefix` and `suffix` go around every value, in the axis, the tooltip, the table and the labels. `notation="compact"` abbreviates large numbers ($12.5k, $3.2M); `standard` groups thousands (12,500). `locale` formats numbers and dates; it defaults to the `TranslationProvider`'s locale. Since 2.2: before, Chart ignored the provider's locale and always printed values in the built-in English form, so an app with `<TranslationProvider locale="de">` now gets `1.234,5` where it got `1,234.5`.

`labelEvery` labels every nth category on the x axis of line, area and vertical bar charts, such as `7` for weekly labels on a daily axis. The first and last are always labeled. Unset, the axis keeps every label that fits its width. Tooltips and the table keep every category either way.

### Data table

`tabular` shows the data as a table under the plot: one row per category and one column per series. Donut cells show the value and its share. Turn it on wherever the exact values matter.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function Listings() {
  return (
    <Chart
      type="donut"
      title="Active listings"
      labels={['United States', 'Mexico', 'Canada', 'Other']}
      series={[1240, 990, 723, 260]}
      tabular
    />
  );
}
```

### Size

`width` and `height` set the plot's `viewBox` (cartesian charts only). The SVG scales to its container, so these set the aspect ratio and the text size relative to the plot. A value that doesn't leave room for the padding falls back to the default.

### Header actions

`actions` takes any node and puts it at the end of the header, such as a period select or an export button.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Chart } from '@artisanpack-ui/react/data';

export function ExportableChart() {
  return (
    <Chart
      title="Weekly revenue"
      labels={['W1', 'W2', 'W3']}
      series={[4100, 6000, 8200]}
      actions={
        <Button size="sm" variant="ghost" color="neutral" leadingIcon="download">
          Export
        </Button>
      }
    />
  );
}
```

### Comparing with a previous period

A series with `comparison: true` is the period it's compared with: a dashed line (or a dashed outline on bars) in `--apui-chart-comparison`, with no area. It lines up with the other series by position (day offset), not by date. Give it its own `labels` so its tooltip and table name its dates. The tooltip then reads as rows: this period, the previous one and a Change row (a signed percentage, "New" when the previous value is 0).

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function VisitorsComparison() {
  return (
    <Chart
      type="line"
      title="Visitors, this period vs previous"
      labels={['Tue 1 Dec', 'Wed 2 Dec', 'Thu 3 Dec', 'Fri 4 Dec']}
      series={[
        { name: '1 – 4 Dec', data: [641, 1131, 767, 699] },
        {
          name: '3 – 6 Nov',
          data: [633, 605, 621, 671],
          comparison: true,
          labels: ['Tue 3 Nov', 'Wed 4 Nov', 'Thu 5 Nov', 'Fri 6 Nov'],
        },
      ]}
      strings={{ position: 'Day {position} of {count}' }}
      tabular
    />
  );
}
```

### Annotations, gaps and unusual days

These props place things on the category axis. Each takes a place as an index or a category label (`ChartAt`).

- `annotations` adds numbered markers above the plot, in date order, each with a dashed line to the axis. With `end`, it shades a range instead. Markers closer than their target size cluster into one with a count. Each marker is a button: choosing it calls `onAnnotationSelect`, so you can open its details.
- `gaps` hatches runs of missing data and breaks the line across them, with no zero drawn.
- `processing` marks where still-processing data starts: the line turns dotted over a hatched band.
- `anomalies` marks unusual days with a warning diamond above the day and a ring on its point. Each is a button that calls `onAnomalySelect`. Without a `label`, its name is built from the value and the usual range.
- `expected` shades the usual range per category, from `low` and `high` arrays that line up with `labels`.

```tsx
import { useState } from 'react';
import { Chart } from '@artisanpack-ui/react/data';

const days = ['1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec', '7 Dec', '8 Dec'];

export function VisitorsPerDay() {
  const [openAnnotations, setOpenAnnotations] = useState<string[]>([]);
  const [unusualDay, setUnusualDay] = useState<number | null>(null);

  return (
    <>
      <Chart
        type="area"
        title="Visitors per day"
        labels={days}
        series={[{ name: 'Visitors', data: [904, 1412, 1118, null, null, 940, 980, 610] }]}
        annotations={[
          { id: 'deploy-24', at: '1 Dec', title: 'Deploy 2.4', kind: 'deploy' },
          {
            id: 'newsletter',
            at: '2 Dec',
            end: '7 Dec',
            title: 'December launch',
            kind: 'campaign',
          },
        ]}
        gaps={[{ start: '4 Dec', end: '5 Dec' }]}
        processing="8 Dec"
        anomalies={[{ id: 'spike', at: '2 Dec' }]}
        expected={{ low: Array(8).fill(780), high: Array(8).fill(960) }}
        onAnnotationSelect={({ ids }) => setOpenAnnotations(ids)}
        onAnomalySelect={({ index }) => setUnusualDay(index)}
      />
      {openAnnotations.length > 0 ? <p>Showing {openAnnotations.join(', ')}</p> : null}
      {unusualDay !== null ? <p>Explaining {days[unusualDay]}</p> : null}
    </>
  );
}
```

| Prop          | Shape                                                     | Description                                                                                                 |
| ------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `annotations` | `{ id?, at, end?, title, kind? }[]`                       | `id` comes back in `onAnnotationSelect`. `kind` (deploy, campaign, …) is emitted as `data-kind`. Since 2.2. |
| `gaps`        | `{ start, end? }[]`                                       | Runs of missing data. Since 2.2.                                                                            |
| `processing`  | `number \| string`                                        | Where still-processing data starts. Since 2.2.                                                              |
| `anomalies`   | `{ id?, at, end?, label? }[]`                             | `id` comes back in `onAnomalySelect`. `label` replaces the built name. Since 2.2.                           |
| `expected`    | `{ low?: (number \| null)[]; high?: (number \| null)[] }` | The usual range per category. Since 2.2.                                                                    |

### Horizontal bars

`orientation="horizontal"` on a bar chart draws ranked HTML rows: the category at the inline start, the bar growing from it and the value at the end. Unlike a time axis, they mirror in RTL. Pass the categories largest first. `limit` keeps that many rows and sums the rest into an Other row, always last and grey. If you've already grouped the rest yourself, set `other` to mark the last category as that Other row. A comparison series draws a dashed outline in each track.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function TopSources() {
  return (
    <Chart
      type="bar"
      orientation="horizontal"
      title="Top sources"
      labels={['google.com', 'Direct', 'newsletter', 'linkedin.com', 'github.com', 'bing.com']}
      series={[
        { name: 'This period', data: [6912, 4105, 2388, 1640, 1204, 1100] },
        { name: 'Previous', data: [5840, 3950, 0, 1745, 1180, 990], comparison: true },
      ]}
      limit={4}
      strings={{ other: 'Other ({count} sources)' }}
    />
  );
}
```

### Heatmap

`type="heatmap"` draws a row per series (such as weekdays) and a column per label (such as hours). Each cell is one of five equal steps of the sequential chart colors, with a Fewer to More scale under the plot. One cell is in the Tab order, and the arrow keys move between cells.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

const hours = Array.from({ length: 24 }, (_, hour) => String(hour));
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ArrivalTimes({ visits }: { visits: number[][] }) {
  return (
    <Chart
      type="heatmap"
      title="When visitors arrive"
      description="Visitors per hour, site time"
      labels={hours}
      series={weekdays.map((name, day) => ({ name, data: visits[day] ?? [] }))}
      tabular
    />
  );
}
```

### Histogram with a threshold

On a vertical bar chart, `threshold` draws a labeled line at the start of category `at` and colors the bars from it on as series 2. `below` and `above` name the two sides in the legend and in each bar's accessible name. `band` outlines a run of categories, such as borderline scores, and names it in the legend.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function ScoreDistribution() {
  return (
    <Chart
      type="bar"
      title="Score distribution"
      description="Sessions by bot score. 70 or more is a bot."
      labels={['0–19', '20–39', '40–59', '60–69', '70–79', '80–99']}
      series={[{ name: 'Sessions', data: [18300, 3800, 2000, 412, 1310, 8560] }]}
      threshold={{
        at: '70–79',
        label: 'Threshold 70',
        below: 'Counted as human',
        above: 'Counted as bot',
      }}
      band={{ start: '60–69', label: 'Borderline 60–69' }}
      patterns
      tabular
    />
  );
}
```

### Patterns and direct labels

`patterns` fills series 2 to 6 of bars, areas and donut slices with a pattern over their color (diagonal, dots, horizontal lines, the other diagonal, vertical lines), and the legend keys repeat it, so series never differ by color alone. Turn it on whenever more than one filled series shows. `directLabels` names each line or area at its last point (moved apart so labels never overlap) and puts each bar's value above it, in place of the legend.

```tsx
import { Chart } from '@artisanpack-ui/react/data';

export function Channels() {
  return (
    <Chart
      type="line"
      title="Visitors by channel"
      labels={['W1', 'W2', 'W3', 'W4']}
      series={[
        { name: 'Organic', data: [420, 460, 510, 480] },
        { name: 'Paid', data: [300, 280, 320, 360] },
        { name: 'Email', data: [120, 140, 130, 160] },
      ]}
      directLabels
    />
  );
}
```

### Click to filter

`dimension` names what the categories are, such as "Browser". Bars, donut slices and horizontal rows then become toggle buttons: choosing one calls `onMarkSelect` with the dimension and the category, and your page adds the filter. `selected` presses the categories already filtered on, by label or index. One mark is in the Tab order, and the arrow keys move between them. Line and area charts never filter (a day isn't a dimension value), and the Other row is never a filter.

```tsx
import { useState } from 'react';
import { Chart } from '@artisanpack-ui/react/data';

const devices = ['Desktop', 'Mobile', 'Tablet'];

export function DeviceFilter() {
  const [device, setDevice] = useState<string | null>(null);

  return (
    <Chart
      type="donut"
      title="Devices"
      labels={devices}
      series={[13257, 10006, 1352]}
      dimension="Device"
      selected={device ? [device] : []}
      patterns
      onMarkSelect={({ value }) => setDevice((current) => (current === value ? null : value))}
    />
  );
}
```

## Props

| Prop                 | Type                                                    | Default                            | Description                                                                                                                                              |
| -------------------- | ------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`               | `'bar' \| 'line' \| 'area' \| 'donut' \| 'heatmap'`     | `'bar'`                            | The kind of chart. Emitted as `data-type`. `heatmap` since 2.2.                                                                                          |
| `series`             | `readonly ChartSeries[] \| readonly (number \| null)[]` | —                                  | Required. `[{ name, data }]`, or a plain array of values for one series named by `title`.                                                                |
| `labels`             | `readonly string[]`                                     | —                                  | The categories: x-axis labels, the donut's slices or the heatmap's columns.                                                                              |
| `title`              | `string`                                                | —                                  | Required. The heading. It names the plot and the table.                                                                                                  |
| `description`        | `string`                                                | —                                  | Supporting text under the title.                                                                                                                         |
| `actions`            | `ReactNode`                                             | —                                  | Controls at the end of the header.                                                                                                                       |
| `tabular`            | `boolean`                                               | `false`                            | Shows the data table under the plot (the design system's `showTable`).                                                                                   |
| `prefix`             | `string`                                                | —                                  | Printed before every value, such as `$`.                                                                                                                 |
| `suffix`             | `string`                                                | —                                  | Printed after every value, such as `%`.                                                                                                                  |
| `notation`           | `'standard' \| 'compact'`                               | `'standard'`                       | `standard` (12,500) or `compact` ($12.5k).                                                                                                               |
| `locale`             | `string`                                                | the `TranslationProvider`'s locale | BCP 47 locale for numbers and dates. Since 2.2; before, values always printed in the built-in English form, whatever the `TranslationProvider`'s locale. |
| `labelEvery`         | `number`                                                | —                                  | Line, area and vertical bars: label every nth category on the x axis. Since 2.2.                                                                         |
| `width`              | `number`                                                | `520`                              | The plot's `viewBox` width. Cartesian charts only.                                                                                                       |
| `height`             | `number`                                                | `220`                              | The plot's `viewBox` height. Cartesian charts only.                                                                                                      |
| `orientation`        | `'vertical' \| 'horizontal'`                            | `'vertical'`                       | Bars only: `horizontal` draws ranked rows. Emitted as `data-orientation`. Since 2.2.                                                                     |
| `limit`              | `number`                                                | —                                  | Horizontal bars: the most rows shown. The rest are summed into an Other row. Since 2.2.                                                                  |
| `other`              | `boolean`                                               | `false`                            | Horizontal bars: the last category is an Other bucket you grouped yourself. Since 2.2.                                                                   |
| `annotations`        | `readonly ChartAnnotationInput[]`                       | —                                  | Markers and ranges on the category axis. Since 2.2.                                                                                                      |
| `gaps`               | `readonly ChartRangeInput[]`                            | —                                  | Runs of missing data, hatched, with the line broken across them. Since 2.2.                                                                              |
| `processing`         | `ChartAt`                                               | —                                  | Where still-processing data starts: an index or a category label. Since 2.2.                                                                             |
| `anomalies`          | `readonly ChartAnomalyInput[]`                          | —                                  | Unusual days, each a diamond marker with a ring on its point. Since 2.2.                                                                                 |
| `expected`           | `ChartExpected`                                         | —                                  | The usual range per category, `{ low, high }`. Since 2.2.                                                                                                |
| `patterns`           | `boolean`                                               | `false`                            | Fills series 2 to 6 of bars, areas and donut slices with a pattern. Since 2.2.                                                                           |
| `directLabels`       | `boolean`                                               | `false`                            | Labels each series in place of the legend, or each bar's value. Since 2.2.                                                                               |
| `dimension`          | `string`                                                | —                                  | What the categories are, such as `Browser`. Bars, slices and rows become filter buttons. Emitted as `data-dimension`. Since 2.2.                         |
| `selected`           | `readonly ChartAt[]`                                    | —                                  | The categories already filtered on: labels or indexes. Since 2.2.                                                                                        |
| `threshold`          | `ChartThresholdInput`                                   | —                                  | Vertical bars: `{ at, label, below, above }`, a line at the start of category `at`. Since 2.2.                                                           |
| `band`               | `ChartBandInput`                                        | —                                  | Vertical bars: `{ start, end, label }`, an outline over those categories. Since 2.2.                                                                     |
| `strings`            | `ChartStrings`                                          | —                                  | Replacement text, by name. See [Translated text](#translated-text). Since 2.2.                                                                           |
| `onAnnotationSelect` | `(detail: ChartAnnotationSelect) => void`               | —                                  | See [Callbacks](#callbacks). Since 2.2.                                                                                                                  |
| `onAnomalySelect`    | `(detail: ChartAnomalySelect) => void`                  | —                                  | See [Callbacks](#callbacks). Since 2.2.                                                                                                                  |
| `onMarkSelect`       | `(detail: ChartMarkSelect) => void`                     | —                                  | See [Callbacks](#callbacks). Since 2.2.                                                                                                                  |
| `classes`            | `Partial<Record<ChartPart, string>>`                    | —                                  | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                                                             |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The native `title` attribute is replaced by the `title` prop. Chart ignores `children`.

## Callbacks

| Callback             | Payload                                                               | Description                                                                                                                 |
| -------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `onAnnotationSelect` | `{ ids: string[] }`                                                   | An annotation marker was clicked or chosen with `Enter` or `Space`. A cluster passes all its ids, in date order. Since 2.2. |
| `onAnomalySelect`    | `{ id: string; ids: string[]; index: number }`                        | An unusual-day marker was chosen. `index` is the category; a cluster passes every id it holds in `ids`. Since 2.2.          |
| `onMarkSelect`       | `{ dimension: string; value: string; index: number; series: number }` | A mark of a chart with a `dimension` was chosen. `value` is the category label and `index` its position. Since 2.2.         |

A Chart inside another chart (in its `actions`, say) never calls the outer chart's callbacks. Other DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-card.apui-chart` classes and `data-scope="chart" data-part="root"` (since 2.2), with `data-type`, `data-orientation` and `data-dimension`, and every other part carries a `data-part` attribute you can also target in CSS (the names stay camelCase there, such as `data-part="rowLabel"`).

| Part             | Element                  | Description                                                                                                                                                                                                              |
| ---------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `root`           | `div`                    | The card, `.apui-card.apui-chart`.                                                                                                                                                                                       |
| `header`         | `div`                    | The title, description, legend and actions.                                                                                                                                                                              |
| `title`          | `h3`                     | The heading.                                                                                                                                                                                                             |
| `description`    | `p`                      | The supporting text.                                                                                                                                                                                                     |
| `actions`        | `div`                    | The header controls. Only rendered with `actions`.                                                                                                                                                                       |
| `legend`         | `ul`                     | The series legend (two or more series), or the donut's slices with their shares. Mirrors in RTL.                                                                                                                         |
| `swatch`         | `span`                   | A legend item's key: `data-series`, `data-comparison`, `data-band` or `data-pattern`. `aria-hidden`.                                                                                                                     |
| `body`           | `div`                    | The plot or rows, the donut legend and the tooltip.                                                                                                                                                                      |
| `plot`           | `svg`                    | The plot, a `role="group"` named by the title. Stays left to right.                                                                                                                                                      |
| `grid`           | `line`                   | A horizontal grid line. Hidden from assistive technology.                                                                                                                                                                |
| `axis`           | `text`                   | A tick, category, or heatmap row or column label. Hidden from assistive technology.                                                                                                                                      |
| `mark`           | `path`, `rect` or `span` | A bar, a slice, a line or area chart's category column, a heatmap cell or a horizontal row's track. Focusable, with `data-series` and `data-index`; `role="img"`, or `role="button"` with `aria-pressed` when filtering. |
| `line`           | `path`                   | A series' line.                                                                                                                                                                                                          |
| `area`           | `path`                   | A series' fill. `area` type only.                                                                                                                                                                                        |
| `point`          | `g`                      | The crosshair and dots for one category, shown while its mark is active.                                                                                                                                                 |
| `crosshair`      | `line`                   | The dashed vertical line at the active category.                                                                                                                                                                         |
| `dot`            | `circle`                 | A series' value at the active category. Hollow with `data-comparison`.                                                                                                                                                   |
| `value`          | `text` or `span`         | The first series' peak label, a donut slice's share in the legend, or a horizontal row's value.                                                                                                                          |
| `comparison`     | `path`, `rect` or `span` | The comparison series: its dashed line, or a dashed outline on a bar or in a row's track. Since 2.2.                                                                                                                     |
| `tail`           | `path`                   | A series' dotted line over still-processing data. Since 2.2.                                                                                                                                                             |
| `hatch`          | `pattern`                | The hatching pattern in the plot's defs, with an id unique to the chart. Since 2.2.                                                                                                                                      |
| `gap`            | `rect`                   | A data gap's hatched band. Hidden from assistive technology. Since 2.2.                                                                                                                                                  |
| `processing`     | `rect`                   | The still-processing band, hatched. Hidden from assistive technology. Since 2.2.                                                                                                                                         |
| `range`          | `rect`                   | A range annotation's shaded band. Hidden from assistive technology. Since 2.2.                                                                                                                                           |
| `annotationLine` | `line`                   | The dashed line from an annotation marker to the axis. Hidden from assistive technology. Since 2.2.                                                                                                                      |
| `annotation`     | `g`                      | An annotation marker: `role="button"`, its number (or a cluster's count, with `data-cluster`), `data-ids` and `data-kind`. Since 2.2.                                                                                    |
| `expected`       | `path`                   | The usual range, shaded. Hidden from assistive technology. Since 2.2.                                                                                                                                                    |
| `anomaly`        | `g`                      | An unusual day's marker: `role="button"`, a diamond and "!", with `data-id` and `data-index`. Since 2.2.                                                                                                                 |
| `hit`            | `circle`                 | A marker's transparent 24-unit target. Since 2.2.                                                                                                                                                                        |
| `ring`           | `circle`                 | The ring on an unusual day's point. Hidden from assistive technology. Since 2.2.                                                                                                                                         |
| `rows`           | `ul`                     | Horizontal bars: the list of rows. Mirrors in RTL. Since 2.2.                                                                                                                                                            |
| `row`            | `li`                     | A horizontal bar's row, with `data-other` on the Other row. Since 2.2.                                                                                                                                                   |
| `rowLabel`       | `span`                   | The row's category, at the inline start. Since 2.2.                                                                                                                                                                      |
| `track`          | `span`                   | The bar's track. The mark inside it fills the track and holds the bar. Since 2.2.                                                                                                                                        |
| `bar`            | `span`                   | A horizontal row's bar. Hidden from assistive technology. Since 2.2.                                                                                                                                                     |
| `scale`          | `div`                    | The heatmap's Fewer to More scale. Hidden from assistive technology. Since 2.2.                                                                                                                                          |
| `scaleStep`      | `span`                   | A step of the heatmap's scale, with `data-step` 1–5. Since 2.2.                                                                                                                                                          |
| `pattern`        | `pattern`                | A series pattern in the plot's defs, with `data-pattern` 2–6. Since 2.2.                                                                                                                                                 |
| `patternFill`    | `path`                   | The pattern over a mark or area, transparent to the pointer. Hidden from assistive technology. Since 2.2.                                                                                                                |
| `directLabel`    | `text`                   | A series' name and last value, or a bar's value. Hidden from assistive technology. Since 2.2.                                                                                                                            |
| `threshold`      | `line`                   | The threshold line. Hidden from assistive technology. Since 2.2.                                                                                                                                                         |
| `thresholdLabel` | `text`                   | The threshold's label, after the line in the reading direction. Hidden from assistive technology. Since 2.2.                                                                                                             |
| `band`           | `rect`                   | The highlighted band's outline. Hidden from assistive technology. Since 2.2.                                                                                                                                             |
| `tooltip`        | `div`                    | The tooltip. `aria-hidden`, since the marks carry the same text.                                                                                                                                                         |
| `table`          | `table`                  | The data table, named by the title. Only rendered with `tabular`. Each value is in a `bdi`.                                                                                                                              |

## Functions

### chartStrings

```ts
function chartStrings(t: TranslateFunction): ChartStrings;
```

Returns Chart's built-in strings passed through a translator, such as the `t` from [`useTranslator()`](../../translations.md#translating-your-own-text). Chart calls it itself; use it to start from the translated defaults when you replace some of them. It's exported from `@artisanpack-ui/react/chart`, `@artisanpack-ui/react/data` and the root. Since 2.2.

```tsx
import { useTranslator } from '@artisanpack-ui/react';
import { Chart, chartStrings } from '@artisanpack-ui/react/chart';

export function Sources({ labels, data }: { labels: string[]; data: number[] }) {
  const { t } = useTranslator();

  return (
    <Chart
      type="bar"
      orientation="horizontal"
      title={t('Top sources')}
      labels={labels}
      series={data}
      limit={5}
      strings={{ ...chartStrings(t), other: t('Other ({count} sources)') }}
    />
  );
}
```

## Translated text

`strings` replaces any of these by name. Keys you leave out keep their translated defaults, and [`TranslationProvider`](../../translations.md) translates the defaults app-wide.

| Name                | Default English                                                   | Where it shows                                                      |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| `change`            | `Change`                                                          | The comparison's change row and column.                             |
| `comparisonDate`    | `Compared with`                                                   | The table column naming the comparison's own dates.                 |
| `new`               | `New`                                                             | The change when the comparison value is 0.                          |
| `missing`           | `—`                                                               | A missing value. Not translated: it's a dash, not text.             |
| `other`             | `Other ({count})`                                                 | The Other row of horizontal bars.                                   |
| `position`          | `{position} of {count}`                                           | A comparison tooltip's title when the comparison has its own dates. |
| `annotation`        | `Annotation {number}, {date}: {title}`                            | An annotation marker's name.                                        |
| `annotations`       | `{count} annotations, {date}: {title}`                            | A cluster of annotation markers' name.                              |
| `annotationsColumn` | `Annotations`                                                     | The table column that lists annotation numbers.                     |
| `anomaly`           | `Unusual: {value} on {date}.`                                     | An unusual day's name, without a usual range.                       |
| `anomalyRange`      | `Unusual: {value} on {date}. The usual range is {low} to {high}.` | An unusual day's name, with its usual range.                        |
| `unusual`           | `Unusual`                                                         | The table column that marks unusual days.                           |
| `fewer`             | `Fewer`                                                           | The heatmap scale's low end.                                        |
| `more`              | `More`                                                            | The heatmap scale's high end.                                       |
| `selectHint`        | `Press Enter to filter by {dimension}.`                           | Ends a filter mark's name.                                          |

## Types

```ts
import type {
  ChartAnnotationInput,
  ChartAnnotationSelect,
  ChartAnomalyInput,
  ChartAnomalySelect,
  ChartAt,
  ChartBandInput,
  ChartExpected,
  ChartMarkSelect,
  ChartNotation,
  ChartOrientation,
  ChartPart,
  ChartProps,
  ChartRangeInput,
  ChartSeries,
  ChartStrings,
  ChartThresholdInput,
  ChartType,
} from '@artisanpack-ui/react/data';
```

The same types are exported from `@artisanpack-ui/react/chart` and the package root.

| Type                    | Description                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `ChartProps`            | The component's props.                                                                    |
| `ChartSeries`           | One series: `{ name?, data, comparison?, labels? }`. See [Series shapes](#series-shapes). |
| `ChartType`             | `'bar' \| 'line' \| 'area' \| 'donut' \| 'heatmap'`                                       |
| `ChartNotation`         | `'standard' \| 'compact'`                                                                 |
| `ChartOrientation`      | `'vertical' \| 'horizontal'`                                                              |
| `ChartAt`               | `number \| string`: a category's index or label.                                          |
| `ChartAnnotationInput`  | `{ id?, at, end?, title, kind? }`                                                         |
| `ChartAnomalyInput`     | `{ id?, at, end?, label? }`                                                               |
| `ChartRangeInput`       | `{ start, end? }`                                                                         |
| `ChartExpected`         | `{ low?, high? }`, arrays of `number \| null`.                                            |
| `ChartThresholdInput`   | `{ at, label?, below?, above? }`                                                          |
| `ChartBandInput`        | `{ start, end?, label? }`                                                                 |
| `ChartStrings`          | Replacement strings by name. See [Translated text](#translated-text).                     |
| `ChartAnnotationSelect` | `onAnnotationSelect`'s payload.                                                           |
| `ChartAnomalySelect`    | `onAnomalySelect`'s payload.                                                              |
| `ChartMarkSelect`       | `onMarkSelect`'s payload.                                                                 |
| `ChartPart`             | The 45 part names listed in [Parts](#parts).                                              |

## Accessibility

| Keys                      | Action                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`, `Shift+Tab`        | Move to each mark (one cell in a heatmap, one mark in a chart with a `dimension`), annotation and unusual-day marker. Focusing a mark opens its tooltip.      |
| `Enter`, `Space`          | On a marker, calls `onAnnotationSelect` or `onAnomalySelect`. On a mark of a chart with a `dimension`, calls `onMarkSelect`.                                  |
| Arrow keys, `Home`, `End` | In a heatmap, move to the next cell, or the first or last in the row. In a chart with a `dimension`, move to the previous or next mark, or the first or last. |
| `Escape`                  | Closes the tooltip.                                                                                                                                           |

- Every chart has a title that names the plot (`role="group"`) and the table.
- Every mark is focusable, with its category and values as its accessible name, such as "W3: $8.2k". The tooltip opens on hover and on keyboard focus.
- The grid, axis labels, lines, areas, bands and labels are hidden from assistive technology: the marks and the table carry the data.
- A legend shows for two or more series. Values are always reachable as labels, in the tooltip or in the table, never by color alone. Some light-mode chart colors sit under 3:1, so turn on `tabular` when exact values matter.
- A comparison is dashed and keyed by a dashed swatch. Unusual days are a shape and a glyph. With `patterns`, series differ by pattern too, also in forced colors. A threshold's side is in each bar's name.
- Annotation and unusual-day markers are buttons in the Tab order, with their meaning in their names.
- Filter marks are buttons with `aria-pressed`, named by category, value and how to filter.
- The plot stays left to right in every direction. The header, legend and horizontal bars mirror in RTL.

## Related

- [Chart in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/chart): anatomy, tokens and live examples.
- [Sparkline](sparkline.md) for a word-sized trend without axes.
- [KpiCard](kpi-card.md) and [Stat](stat.md) for a headline metric with a trend.
- [FunnelChart](funnel-chart.md) for drop-off between steps.
- [GeoMap](geo-map.md) for values by country.
- [Table](table.md) for tabular data.
- [FilterChip](../form/filter-chip.md) for the filters `onMarkSelect` adds.
- [Bundle Size](../../bundle-size.md) for when the `/chart` subpath matters.
