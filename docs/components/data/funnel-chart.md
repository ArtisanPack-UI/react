---
title: FunnelChart
menu_order: 90
meta_description: The React FunnelChart component. Where people drop off between the steps of a flow, as step rows, stepped bars or small multiples.
---

# FunnelChart

Shows where people drop off between the steps of a flow, such as pricing page to signup. It renders a `<div class="apui-card apui-funnel-chart">` with a header, a Continued and Dropped off legend, and the funnel in one of three layouts: step rows (a real table, the default), stepped bars, or small multiples by group. The numbers and sizes come from the shared behavior package, so the funnel matches the Livewire and Vue ones.

**Since:** 2.2.

```ts
import { FunnelChart } from '@artisanpack-ui/react/data';
// or
import { FunnelChart } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { FunnelChart } from '@artisanpack-ui/react/data';

export function SignupFunnel() {
  return (
    <FunnelChart
      title="Signup funnel"
      steps={[
        { label: 'Viewed pricing', value: 4820, description: 'Page view' },
        { label: 'Started signup', value: 1510, description: 'Event' },
        { label: 'Verified email', value: 902, description: 'Event' },
        { label: 'Signup', value: 604, description: 'Goal' },
      ]}
      strings={{ value: 'Visitors' }}
    />
  );
}
```

`title` is required: it names the rows table (or the bars' table). Each step needs a `label` and a `value`. A value that isn't a finite number shows as missing.

### Steps

| Key             | Type      | Description                                                                                                                                                                                               |
| --------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`         | `string`  | Required. The step's name, such as "Viewed pricing".                                                                                                                                                      |
| `value`         | `unknown` | Required. How many reached it. Anything that isn't a finite number is missing.                                                                                                                            |
| `description`   | `string`  | Rows: shown under the name, such as the step's type ("Page view").                                                                                                                                        |
| `coverage`      | `string`  | A coverage marker's text, such as "62%": how much of the traffic a multi-day step can follow.                                                                                                             |
| `coverageLabel` | `string`  | What the coverage marker means. With `onCoverageSelect` it's the button's accessible name, so also say that it opens details; without it, it's read in place of the marker text and shown as its tooltip. |
| `time`          | `string`  | Rows: the median time to the next step, already formatted in the reader's locale ("18 min"). Adds a column.                                                                                               |

### Step rows

The default `layout="rows"` is a table with a row per step, measured against step 1. Each row has the step's number, name and description; a track with who continued (solid) and who dropped off after the step (hatched), the empty part being who was lost before it; then the count, the conversion from the previous step and from step 1, how many dropped off, and the median time to the next step when any step has a `time`. Under 36rem the rows stack, and each number keeps its column name.

With `onDropOffSelect`, each drop-off segment is a button (at least 24px tall) named by how many dropped off after which step. Use it to show where those people went instead. With `onCoverageSelect`, each coverage marker is a button too. Without the callbacks they're plain text, since a button would do nothing; a coverage marker's `coverageLabel` is then read in place of its short text, so its meaning still reaches screen reader users.

```tsx
import { useState } from 'react';
import { FunnelChart, type FunnelStepInput } from '@artisanpack-ui/react/data';

const steps: FunnelStepInput[] = [
  { label: 'Viewed pricing', value: 4820, time: '2 min' },
  {
    label: 'Started trial',
    value: 1510,
    time: '3 days',
    coverage: '62%',
    coverageLabel: '62% of trials can be followed. Show details',
  },
  { label: 'Paid', value: 604 },
];

export function TrialFunnel() {
  const [dropStep, setDropStep] = useState<number | null>(null);

  return (
    <>
      <FunnelChart
        title="Trial to paid"
        steps={steps}
        onDropOffSelect={({ index }) => setDropStep(index)}
        onCoverageSelect={({ index }) => setDropStep(index)}
      />
      {dropStep !== null ? <p>Where people went after {steps[dropStep]?.label}</p> : null}
    </>
  );
}
```

### Stepped bars

`layout="bars"` draws a column per step for compact places such as a widget: the bar against step 1, a hatched cap above it for those lost since the step before, and the step's name, count and conversion ("40.0% of previous step") under it. Keep bars to four steps or fewer. Set `tabular` to add the data table under them; rows are already a table, so `tabular` doesn't apply to them.

```tsx
import { FunnelChart } from '@artisanpack-ui/react/data';

export function FunnelWidget() {
  return (
    <FunnelChart
      layout="bars"
      title="Checkout"
      steps={[
        { label: 'Cart', value: 1200 },
        { label: 'Shipping', value: 830 },
        { label: 'Payment', value: 610 },
        { label: 'Paid', value: 512 },
      ]}
      tabular
    />
  );
}
```

### Small multiples

`groups` draws the same rows side by side for each value of one dimension (Desktop, Mobile, Tablet), lined up by step, each against its own step 1. Each group gives its count per step in `values`. Under each group's name is its conversion to the last step and its entries. With `onGroupSelect`, each name is a button that filters the page by it. Don't make an Other group a filter: it isn't one value. `groups` overrides `layout`.

```tsx
import { FunnelChart } from '@artisanpack-ui/react/data';

export function FunnelByDevice({ onFilter }: { onFilter: (device: string) => void }) {
  return (
    <FunnelChart
      title="Signup funnel by device"
      steps={[
        { label: 'Viewed pricing', value: 4820 },
        { label: 'Started signup', value: 1510 },
        { label: 'Signup', value: 604 },
      ]}
      groups={[
        { name: 'Desktop', values: [2900, 1040, 450] },
        { name: 'Mobile', values: [1700, 420, 130] },
        { name: 'Tablet', values: [220, 50, 24] },
      ]}
      onGroupSelect={({ name }) => onFilter(name)}
    />
  );
}
```

### Value formatting

`prefix` and `suffix` go around every count, and `notation="compact"` abbreviates large counts (12.5k). `locale` sets how counts and percentages print; it defaults to the `TranslationProvider`'s locale and also accepts Laravel's `pt_BR` form. Name the count column with `strings.value`, such as "Visitors".

## Props

| Prop               | Type                                       | Default                            | Description                                                                                           |
| ------------------ | ------------------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `steps`            | `readonly FunnelStepInput[]`               | —                                  | Required. The steps in order. See [Steps](#steps).                                                    |
| `layout`           | `'rows' \| 'bars'`                         | `'rows'`                           | A row per step, or a column per step. Emitted as `data-layout`.                                       |
| `groups`           | `readonly FunnelGroupInput[]`              | —                                  | Small multiples: `[{ name, values }]`, a column per group. Adds `data-groups` and overrides `layout`. |
| `title`            | `string`                                   | —                                  | Required. The heading. It names the rows and the table.                                               |
| `description`      | `string`                                   | —                                  | Supporting text under the title.                                                                      |
| `actions`          | `ReactNode`                                | —                                  | Controls at the end of the header, such as Tabs.                                                      |
| `tabular`          | `boolean`                                  | `false`                            | Bars: shows the data table under the chart.                                                           |
| `prefix`           | `string`                                   | —                                  | Printed before every count, such as `$`.                                                              |
| `suffix`           | `string`                                   | —                                  | Printed after every count.                                                                            |
| `notation`         | `'standard' \| 'compact'`                  | `'standard'`                       | `standard` (12,500) or `compact` (12.5k).                                                             |
| `locale`           | `string`                                   | the `TranslationProvider`'s locale | The locale counts and percentages print in.                                                           |
| `strings`          | `FunnelChartStrings`                       | —                                  | Replacement text, by name. See [Translated text](#translated-text).                                   |
| `onDropOffSelect`  | `(detail: FunnelStepSelect) => void`       | —                                  | See [Callbacks](#callbacks).                                                                          |
| `onCoverageSelect` | `(detail: FunnelStepSelect) => void`       | —                                  | See [Callbacks](#callbacks).                                                                          |
| `onGroupSelect`    | `(detail: FunnelGroupSelect) => void`      | —                                  | See [Callbacks](#callbacks).                                                                          |
| `classes`          | `Partial<Record<FunnelChartPart, string>>` | —                                  | Extra classes per [part](#parts). `classes.root` is merged with `className`.                          |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The native `title` attribute is replaced by the `title` prop. FunnelChart ignores `children`.

## Callbacks

| Callback           | Payload                           | Description                                                                              |
| ------------------ | --------------------------------- | ---------------------------------------------------------------------------------------- |
| `onDropOffSelect`  | `{ index: number }`               | Rows: a step's drop-off was chosen. Passing it turns the drop-off segments into buttons. |
| `onCoverageSelect` | `{ index: number }`               | Rows: a step's coverage marker was chosen. Passing it turns the markers into buttons.    |
| `onGroupSelect`    | `{ name: string; index: number }` | Groups: a group's name was chosen. Passing it turns the names into buttons.              |

`index` is the step's or group's position, from 0. DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-card.apui-funnel-chart` classes and `data-scope="funnel-chart" data-part="root"`, with `data-layout` and `data-groups`, and every part carries a `data-part` attribute you can also target in CSS.

| Part          | Element            | Description                                                                                                   |
| ------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`              | The card, `.apui-card.apui-funnel-chart`.                                                                     |
| `header`      | `div`              | The heading and the actions.                                                                                  |
| `title`       | `h3`               | The heading.                                                                                                  |
| `description` | `p` or `span`      | The supporting text, and in rows a step's description under its name.                                         |
| `actions`     | `div`              | The header controls. Only rendered with `actions`.                                                            |
| `legend`      | `ul`               | Continued and Dropped off. Mirrors in RTL.                                                                    |
| `swatch`      | `span`             | A legend key: solid, or hatched with `data-dropped`. `aria-hidden`.                                           |
| `body`        | `div`              | Holds the steps, rows or groups.                                                                              |
| `steps`       | `ol`               | Bars: a column per step, from the inline start.                                                               |
| `step`        | `li`               | Bars: one step.                                                                                               |
| `column`      | `div`              | Bars: `role="img"`, named by the step, its count and its share of step 1. Holds `lost` over `bar`.            |
| `lost`        | `span`             | Bars: the hatched cap, those lost since the step before.                                                      |
| `bar`         | `span`             | Bars: the step's bar.                                                                                         |
| `name`        | `span`             | A step's name.                                                                                                |
| `value`       | `span`             | Bars: a step's count.                                                                                         |
| `conversion`  | `span`             | Bars: Start, or the share of the step before.                                                                 |
| `rows`        | `table`            | Rows: a row per step, named by the title.                                                                     |
| `number`      | `span`             | Rows and groups: the step's number. `aria-hidden`, since the name follows.                                    |
| `track`       | `span`             | Rows and groups: the track holding `continued` and `dropoff`.                                                 |
| `continued`   | `span`             | Who continued to the next step (the last step: who reached it). Hidden from assistive technology.             |
| `dropoff`     | `button` or `span` | Who dropped off after the step, hatched. A named button with `onDropOffSelect` in rows, else a span.          |
| `cell`        | `td` or `span`     | A number cell, with `data-label` for the stacked layout; in groups, the percentage and count under the track. |
| `coverage`    | `button` or `span` | A step's coverage marker, a small outline info badge. A button with `onCoverageSelect`.                       |
| `groups`      | `table`            | Groups: the small multiples, a column per group, named by the title.                                          |
| `group`       | `button` or `span` | Groups: a column's header, named "Filter by …". A button with `onGroupSelect`.                                |
| `summary`     | `span`             | Groups: a column's conversion to the last step and its entries.                                               |
| `table`       | `table`            | The data table under bars, named by the title. Only rendered with `tabular` and `layout="bars"`.              |

## Functions

### funnelChartStrings

```ts
function funnelChartStrings(t: TranslateFunction): FunnelChartStrings;
```

Returns FunnelChart's built-in strings passed through a translator, such as the `t` from [`useTranslator()`](../../translations.md#translating-your-own-text). FunnelChart calls it itself; use it to start from the translated defaults when you replace some of them.

```tsx
import { useTranslator } from '@artisanpack-ui/react';
import { FunnelChart, funnelChartStrings, type FunnelStepInput } from '@artisanpack-ui/react/data';

export function SignupFunnel({ steps }: { steps: FunnelStepInput[] }) {
  const { t } = useTranslator();
  const strings = { ...funnelChartStrings(t), value: t('Visitors') };

  return <FunnelChart title={t('Signup funnel')} steps={steps} strings={strings} />;
}
```

## Translated text

`strings` replaces any of these by name. Keys you leave out keep their translated defaults, and [`TranslationProvider`](../../translations.md) translates the defaults app-wide.

| Name               | Default English                                    | Where it shows                                          |
| ------------------ | -------------------------------------------------- | ------------------------------------------------------- |
| `start`            | `Start`                                            | Bars: the first step's conversion.                      |
| `fromPreviousStep` | `{percent} of previous step`                       | Bars: a step's conversion.                              |
| `continued`        | `Continued`                                        | The legend's solid key.                                 |
| `droppedOff`       | `Dropped off`                                      | The legend's hatched key.                               |
| `step`             | `Step`                                             | Column header.                                          |
| `value`            | `Count`                                            | Column header for the counts. Set it to what you count. |
| `fromPrevious`     | `From previous`                                    | Column header.                                          |
| `fromStart`        | `From start`                                       | Column header.                                          |
| `dropped`          | `Dropped`                                          | Column header.                                          |
| `time`             | `Median to next`                                   | Column header for `time`.                               |
| `stepName`         | `{number} · {label}`                               | A step's name with its number.                          |
| `stepLabel`        | `{label}: {value}, {percent} of step 1`            | A bar's accessible name.                                |
| `dropOff`          | `{count} dropped off after step {number}, {label}` | The drop-off button's name.                             |
| `group`            | `Filter by {name}`                                 | A group button's name.                                  |
| `groupSummary`     | `{percent} · {value}`                              | A group's summary under its name.                       |
| `groupCell`        | `{percent} · {value}`                              | A group's cell.                                         |
| `missing`          | `—`                                                | A missing number. A dash, not translated.               |

## Types

```ts
import type {
  FunnelChartPart,
  FunnelChartProps,
  FunnelChartStrings,
  FunnelGroupInput,
  FunnelGroupSelect,
  FunnelLayout,
  FunnelStepInput,
  FunnelStepSelect,
} from '@artisanpack-ui/react/data';
```

| Type                 | Description                                                                    |
| -------------------- | ------------------------------------------------------------------------------ |
| `FunnelChartProps`   | The component's props.                                                         |
| `FunnelStepInput`    | One step: `{ label, value, description?, coverage?, coverageLabel?, time? }`.  |
| `FunnelGroupInput`   | One group for small multiples: `{ name: string; values: readonly unknown[] }`. |
| `FunnelLayout`       | `'bars' \| 'rows'`                                                             |
| `FunnelChartStrings` | Replacement strings by name. See [Translated text](#translated-text).          |
| `FunnelStepSelect`   | `onDropOffSelect`'s and `onCoverageSelect`'s payload: `{ index: number }`.     |
| `FunnelGroupSelect`  | `onGroupSelect`'s payload: `{ name: string; index: number }`.                  |
| `FunnelChartPart`    | The 27 part names listed in [Parts](#parts).                                   |

## Accessibility

| Keys             | Action                                                    |
| ---------------- | --------------------------------------------------------- |
| `Tab`            | Moves to each drop-off, coverage marker and group button. |
| `Enter`, `Space` | Chooses it.                                               |

- The title names the rows table, the groups table or the bars' data table. Rows are a real table with column headers; bars have a table view with `tabular`.
- Every number is text in the row (or under the bar). The bars, tracks and hatching are drawn from the numbers and are hidden or named, never the only way to read a value.
- The drop-off button is at least 24px tall and named by how many dropped off after which step. The hatching has an edge and a pattern, never color alone.
- Steps run from the inline start and bars grow from it, so the funnel mirrors in RTL.
- Under 36rem the rows stack and each number keeps its column name.

## Related

- [FunnelChart in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/funnel-chart): anatomy, tokens and live examples.
- [Chart](chart.md) for bars, lines and other chart types.
- [Table](table.md) for other tabular data.
- [KpiCard](kpi-card.md) for a headline conversion rate.
