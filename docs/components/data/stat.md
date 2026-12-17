---
title: Stat
menu_order: 170
meta_description: The React Stat component. A headline number with its label, unit, icon, change and context, plus the formatNumber, formatDelta and formatShare helpers.
---

# Stat

A headline number with its label, change and context. It renders a `<div class="apui-stat">` with the label and an icon tile on top, the value, and a foot with the change and a description. The change is an arrow and text, never color alone. Use a row of Stats for a dashboard summary, and the `formatNumber`, `formatDelta` and `formatShare` helpers exported with it to print the numbers.

```ts
import { Stat, formatDelta, formatNumber, formatShare } from '@artisanpack-ui/react/data';
// or
import { Stat, formatDelta, formatNumber, formatShare } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Stat } from '@artisanpack-ui/react/data';

export function Revenue() {
  return (
    <Stat
      label="Total revenue"
      value="$7,415,644"
      icon="wallet"
      color="info"
      change={-5.4}
      description="vs last month"
    />
  );
}
```

`value` is shown as is, so format it first, for example with [`formatNumber`](#formatnumber). `children` replace it when you need markup.

### The change

`change` takes a percentage. It's shown with one decimal and no sign ("5.4%"), and its sign sets the trend: an up, down or flat arrow plus hidden text ("Decrease") for screen readers. `delta` takes the change as text instead and wins over `change`. `trend` sets the direction explicitly. A `delta` without a `trend` or `change` shows no arrow and no hidden text.

```tsx
import { Stat } from '@artisanpack-ui/react/data';

export function Changes() {
  return (
    <>
      <Stat label="Conversion" value="10.87" unit="%" change={2.5} description="vs last month" />
      <Stat
        label="Hours listened"
        value="34.6"
        delta="6.2 hrs"
        trend="up"
        description="this week"
      />
      <Stat label="Refunds" value="12" delta="0" trend="flat" />
    </>
  );
}
```

### Sentiment

By default the delta's color follows its direction. `sentiment` sets whether the change is good, bad or neither, apart from the direction: a bounce rate going down is `positive`. A positive or negative sentiment also adds hidden text after the direction ("Decrease, Better"). [`formatDelta`](#formatdelta) returns the text, trend and sentiment together.

```tsx
import { Stat, formatDelta } from '@artisanpack-ui/react/data';

const bounce = formatDelta(0.413, 0.452, { kind: 'points', goodWhen: 'down' });

export function BounceRate() {
  return (
    <Stat
      label="Bounce rate"
      value="41.3%"
      delta={bounce.text}
      trend={bounce.trend ?? undefined}
      sentiment={bounce.sentiment}
      deltaState={bounce.state}
      description="vs previous 28 days"
    />
  );
}
```

### New and missing changes

`deltaState="new"` replaces the change with a neutral "New" pill, for a percent change from 0. `deltaState="missing"` shows a muted dash with hidden "No data to compare". Both show without a `delta` or `change`.

```tsx
import { Stat } from '@artisanpack-ui/react/data';

export function States() {
  return (
    <>
      <Stat label="Goal completions" value="312" deltaState="new" description="vs last month" />
      <Stat label="Scroll depth" value="62%" deltaState="missing" description="vs last month" />
    </>
  );
}
```

### Sizes, colors and emphasis

`size` sets the value's type style. `color` tints the icon tile and the emphasis fill. `emphasis` adds a soft fill in `color`, for the one stat that matters most in a row.

```tsx
import { Stat } from '@artisanpack-ui/react/data';

export function Summary() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <Stat
        label="Total income"
        value="$348,261"
        icon="wallet"
        color="primary"
        change={10.9}
        emphasis
      />
      <Stat label="Profit" value="$15,708.98" icon="trending-up" color="success" change={8.1} />
      <Stat size="sm" label="Visits" value="721K" change={11} />
    </div>
  );
}
```

### Inside a card

`bare` drops the container, for a stat inside a [Card](../layout/card.md) or another surface.

```tsx
import { Stat } from '@artisanpack-ui/react/data';
import { Card } from '@artisanpack-ui/react/layout';

export function Invested() {
  return (
    <Card>
      <Stat bare size="lg" label="Amount invested" value="367K" change={11} />
    </Card>
  );
}
```

### Custom value and icon

`children` replace the value. `icon` takes a registry name or your own node.

```tsx
import { Stat } from '@artisanpack-ui/react/data';

function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16">
      <path d="M8 1l2 5 5 .5-4 3.5 1.5 5L8 12l-4.5 3 1.5-5-4-3.5L6 6z" fill="currentColor" />
    </svg>
  );
}

export function Rating() {
  return (
    <Stat label="Rating" unit="/ 5" icon={<StarIcon />}>
      <strong>4.8</strong>
    </Stat>
  );
}
```

### Live values

`live` lets the value change in place: it keeps its widest width so the layout doesn't shift, and crossfades the new number in 150 ms (instantly under reduced motion). It has no live region and announces nothing.

```tsx
import { useEffect, useState } from 'react';
import { Stat, formatNumber } from '@artisanpack-ui/react/data';

export function VisitorsNow() {
  const [visitors, setVisitors] = useState(37);

  useEffect(() => {
    const timer = setInterval(() => setVisitors((count) => count + 1), 2000);
    return () => clearInterval(timer);
  }, []);

  return <Stat label="Visitors right now" value={formatNumber(visitors)} live />;
}
```

## Props

| Prop            | Type                                                                                               | Default                            | Description                                                                                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `label`         | `ReactNode`                                                                                        | —                                  | What the number measures.                                                                                                                                    |
| `value`         | `ReactNode`                                                                                        | —                                  | The number, already formatted. `children` replace it.                                                                                                        |
| `children`      | `ReactNode`                                                                                        | —                                  | Replaces `value`. The unit still follows it.                                                                                                                 |
| `unit`          | `ReactNode`                                                                                        | —                                  | A unit after the value, smaller and muted.                                                                                                                   |
| `icon`          | `string \| ReactNode`                                                                              | —                                  | The icon tile at the end of the label row: a registry icon name or your own node. Decorative.                                                                |
| `delta`         | `ReactNode`                                                                                        | —                                  | The change as text. Takes precedence over `change`.                                                                                                          |
| `change`        | `number`                                                                                           | —                                  | The change as a percentage, shown with one decimal and no sign. Sets `trend` from its sign.                                                                  |
| `trend`         | `'up' \| 'down' \| 'flat'`                                                                         | from the sign of `change`          | The change's direction: an arrow and hidden text. Emitted as `data-trend` on the delta.                                                                      |
| `sentiment`     | `'positive' \| 'negative' \| 'neutral'`                                                            | —                                  | Whether the change is good, bad or neither, apart from its direction. Unset, the color follows `trend`. Emitted as `data-sentiment` on the delta. Since 2.2. |
| `deltaState`    | `'value' \| 'new' \| 'missing'`                                                                    | `'value'`                          | `new` shows a "New" pill, `missing` a dash with nothing to compare. Emitted as `data-state` on the delta when not `value`. Since 2.2.                        |
| `description`   | `ReactNode`                                                                                        | —                                  | Context after the delta, such as "vs last month".                                                                                                            |
| `size`          | `'sm' \| 'md' \| 'lg'`                                                                             | `'md'`                             | The value's type style. Emitted as `data-size`.                                                                                                              |
| `color`         | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'neutral'`                        | Tints the icon tile and the emphasis fill. Emitted as `data-color`.                                                                                          |
| `emphasis`      | `boolean`                                                                                          | `false`                            | A soft fill in `color`. Emitted as `data-emphasis`.                                                                                                          |
| `bare`          | `boolean`                                                                                          | `false`                            | No container, for a stat inside a Card. Emitted as `data-bare`.                                                                                              |
| `live`          | `boolean`                                                                                          | `false`                            | The value changes in place: it keeps its widest width and crossfades a new number. Emitted as `data-live` on the value. Since 2.2.                           |
| `upLabel`       | `string`                                                                                           | `'Increase'`, translated           | Hidden text before an up delta.                                                                                                                              |
| `downLabel`     | `string`                                                                                           | `'Decrease'`, translated           | Hidden text before a down delta.                                                                                                                             |
| `flatLabel`     | `string`                                                                                           | `'No change'`, translated          | Hidden text before a flat delta.                                                                                                                             |
| `positiveLabel` | `string`                                                                                           | `'Better'`, translated             | Hidden text after the direction when `sentiment` is positive.                                                                                                |
| `negativeLabel` | `string`                                                                                           | `'Worse'`, translated              | Hidden text after the direction when `sentiment` is negative.                                                                                                |
| `newLabel`      | `string`                                                                                           | `'New'`, translated                | The pill's text when `deltaState` is `new`.                                                                                                                  |
| `missingLabel`  | `string`                                                                                           | `'No data to compare'`, translated | Hidden text for the dash when `deltaState` is `missing`.                                                                                                     |
| `classes`       | `Partial<Record<StatPart, string>>`                                                                | —                                  | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                                                                 |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. Stat has no callbacks of its own; DOM listeners pass through to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-stat` class, and every other part carries `data-scope="stat"` and a `data-part` attribute you can also target in CSS.

| Part          | Element | Description                                                                                                         |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`   | The stat, `.apui-stat`.                                                                                             |
| `top`         | `div`   | The label and icon row. Only rendered with a label or an icon.                                                      |
| `label`       | `span`  | The label.                                                                                                          |
| `icon`        | `span`  | The icon tile. `aria-hidden`.                                                                                       |
| `value`       | `span`  | The value and unit.                                                                                                 |
| `unit`        | `span`  | The unit.                                                                                                           |
| `foot`        | `span`  | The delta and description. Only rendered with either.                                                               |
| `delta`       | `span`  | The change: hidden direction text, the arrow and the text. Carries `data-trend`, `data-sentiment` and `data-state`. |
| `description` | `span`  | The context text.                                                                                                   |

## Functions

Three number helpers from `@artisanpack-ui/behavior` are re-exported with Stat. They print numbers the same way in every report widget, through `Intl.NumberFormat` in the reader's locale, and match the Livewire and Vue output. They return plain strings and don't go through the `TranslationProvider`: pass translated text in `strings`.

### formatNumber

**Since:** 2.2.

```ts
function formatNumber(value: unknown, options?: NumberFormatOptions): string;
```

Prints `value` as a count, percentage, percentage points, duration or currency. A missing or non-finite value (`null`, `NaN`, `Infinity`) prints the missing mark, "—". Numeric strings are read as numbers.

| Option     | Type                                                           | Default            | Description                                                                                                                           |
| ---------- | -------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `style`    | `'count' \| 'percent' \| 'points' \| 'duration' \| 'currency'` | `'count'`          | What the number is. `percent` takes a ratio (0.413 is 41.3%), `duration` takes seconds ("2m 41s").                                    |
| `notation` | `'auto' \| 'compact' \| 'standard'`                            | `'auto'`           | Compact ("1.2M"), full ("1,240,000"), or compact from 100,000 up.                                                                     |
| `locale`   | `string`                                                       | the runtime's      | A BCP 47 locale. One `Intl` rejects falls back to the runtime's default.                                                              |
| `digits`   | `number`                                                       | depends on `style` | Decimals. Counts print up to 2 (1 when compact), percentages 1 under 10% and none from 10% up, points 1, currency the currency's own. |
| `currency` | `string`                                                       | `'USD'`            | An ISO 4217 code, for `currency`. An unknown code prints the number without it.                                                       |
| `strings`  | `NumberStrings`                                                | —                  | Replacement text for `new`, `missing`, `points` ("{value} pp"), `lessThan` ("<{value}") and `share` ("{part} of {base}").             |

```ts
import { formatNumber } from '@artisanpack-ui/react/data';

formatNumber(1240000, { locale: 'en-US' }); // '1.2M'
formatNumber(0.413, { style: 'percent', locale: 'en-US' }); // '41%'
formatNumber(161, { style: 'duration', locale: 'en-US' }); // '2m 41s'
formatNumber(null); // '—'
```

### formatDelta

**Since:** 2.2.

```ts
function formatDelta(
  current: unknown,
  previous: unknown,
  options?: DeltaFormatOptions,
): FormattedDelta;
```

The change from `previous` to `current`, as `{ text, trend, sentiment, state }`. `text` has no sign: pass it as Stat's `delta` with `trend` for the arrow. A percent change from 0 to a nonzero value is `state: 'new'`, a missing value is `state: 'missing'`, and a change under 0.05% is flat at 0%. `trend` is `null` when there's nothing to compare.

| Option     | Type                          | Default       | Description                                                                                                |
| ---------- | ----------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| `kind`     | `'percent' \| 'points'`       | `'percent'`   | `percent`: the relative change between two values. `points`: the difference between two ratios, in points. |
| `goodWhen` | `'up' \| 'down' \| 'neither'` | `'up'`        | Which direction is good, for `sentiment`. A bounce rate is good when it goes `down`.                       |
| `locale`   | `string`                      | the runtime's | A BCP 47 locale.                                                                                           |
| `digits`   | `number`                      | `1`           | Decimals.                                                                                                  |
| `strings`  | `NumberStrings`               | —             | Replacement text, as for `formatNumber`.                                                                   |

```ts
import { formatDelta } from '@artisanpack-ui/react/data';

formatDelta(18240, 16230, { locale: 'en-US' });
// { text: '12.4%', trend: 'up', sentiment: 'positive', state: 'value' }
formatDelta(312, 0);
// { text: 'New', trend: null, sentiment: 'neutral', state: 'new' }
```

### formatShare

**Since:** 2.2.

```ts
function formatShare(part: unknown, base: unknown, options?: ShareFormatOptions): FormattedShare;
```

`part` of `base`, written so small samples don't mislead: a percentage from a base of 100, otherwise counts ("1 of 2"), so 1 of 2 never reads as 50%. It also returns the sample size and what to hide: `hideChange` under a base of 100, and `countsOnly` under a base of 10. `options` takes `locale`, `digits` (the percentage's decimals) and `strings`.

```ts
import { formatShare } from '@artisanpack-ui/react/data';

formatShare(412, 1000, { locale: 'en-US' });
// { text: '41%', sample: 'full', hideChange: false, countsOnly: false }
formatShare(1, 2, { locale: 'en-US' });
// { text: '1 of 2', sample: 'tiny', hideChange: true, countsOnly: true }
```

## Translated text

Stat's hidden delta text and the "New" pill go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop            | Default English      |
| --------------- | -------------------- |
| `upLabel`       | "Increase"           |
| `downLabel`     | "Decrease"           |
| `flatLabel`     | "No change"          |
| `positiveLabel` | "Better"             |
| `negativeLabel` | "Worse"              |
| `newLabel`      | "New"                |
| `missingLabel`  | "No data to compare" |

The number helpers don't use the provider. Pass their text in `strings`.

## Types

```ts
import type {
  DeltaFormatOptions,
  DeltaSentiment,
  DeltaState,
  DeltaTrend,
  FormattedDelta,
  FormattedShare,
  NumberFormatOptions,
  NumberNotation,
  NumberStrings,
  NumberStyle,
  SampleSize,
  ShareFormatOptions,
  StatColor,
  StatDeltaState,
  StatPart,
  StatProps,
  StatSentiment,
  StatSize,
  StatTrend,
} from '@artisanpack-ui/react/data';
```

| Type                  | Description                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| `StatProps`           | The component's props.                                                                            |
| `StatColor`           | The eight semantic colors.                                                                        |
| `StatSize`            | `'sm' \| 'md' \| 'lg'`                                                                            |
| `StatTrend`           | `'up' \| 'down' \| 'flat'`                                                                        |
| `StatSentiment`       | `'positive' \| 'negative' \| 'neutral'`                                                           |
| `StatDeltaState`      | `'value' \| 'new' \| 'missing'`                                                                   |
| `StatPart`            | `'root' \| 'top' \| 'label' \| 'icon' \| 'value' \| 'unit' \| 'foot' \| 'delta' \| 'description'` |
| `NumberFormatOptions` | `formatNumber`'s options.                                                                         |
| `NumberStyle`         | `'count' \| 'percent' \| 'points' \| 'duration' \| 'currency'`                                    |
| `NumberNotation`      | `'auto' \| 'compact' \| 'standard'`                                                               |
| `NumberStrings`       | Replacement text by name: `new`, `missing`, `points`, `lessThan`, `share`.                        |
| `DeltaFormatOptions`  | `formatDelta`'s options.                                                                          |
| `FormattedDelta`      | `{ text: string; trend: DeltaTrend \| null; sentiment: DeltaSentiment; state: DeltaState }`       |
| `DeltaTrend`          | `'up' \| 'down' \| 'flat'`                                                                        |
| `DeltaSentiment`      | `'positive' \| 'negative' \| 'neutral'`                                                           |
| `DeltaState`          | `'value' \| 'new' \| 'missing'`                                                                   |
| `ShareFormatOptions`  | `formatShare`'s options: `locale`, `digits`, `strings`.                                           |
| `FormattedShare`      | `{ text: string; sample: SampleSize; hideChange: boolean; countsOnly: boolean }`                  |
| `SampleSize`          | `'full' \| 'small' \| 'tiny'`: a base from 100, under 100, or under 10.                           |

## Accessibility

Stat isn't interactive and has no keyboard behavior.

- The change is visible text with an arrow, plus a hidden direction label (`upLabel`, `downLabel`, `flatLabel`): color is never the only signal. With a positive or negative `sentiment`, a hidden `positiveLabel` or `negativeLabel` follows it.
- A missing change is a dash hidden from screen readers, with hidden `missingLabel` text in its place.
- The value uses tabular figures. The label and description keep a 4.5:1 contrast on the default and emphasis fills.
- Positive and negative deltas keep a 4.5:1 contrast in success and error text. Neutral and missing deltas use muted text.
- A live value has no live region and crossfades only without reduced motion. The old value's ghost is hidden from assistive technology.
- The icon tile is decorative and hidden from assistive technology.

## Related

- [Stat in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/stat): anatomy, tokens and live examples.
- [KpiCard](kpi-card.md) for a stat with a sparkline and a target in a card.
- [Sparkline](sparkline.md) for a word-sized trend.
- [Card](../layout/card.md) for a container around a bare stat.
- [Translations](../../translations.md) for the hidden delta text.
