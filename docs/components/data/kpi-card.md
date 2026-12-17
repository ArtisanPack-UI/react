---
title: KpiCard
menu_order: 130
meta_description: The React KpiCard component. A headline metric in a card, with its change, a sparkline of its trend, progress toward a target and a period control.
---

# KpiCard

A headline metric in a card. It's built from [Stat](stat.md), with a [Sparkline](sparkline.md) of the metric's trend beside the value and a [Progress](progress.md) bar toward a target under it. It renders a `<div class="apui-card apui-kpi-card">`. Use it for the key numbers at the top of a dashboard.

```ts
import { KpiCard } from '@artisanpack-ui/react/data';
// or
import { KpiCard } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { KpiCard, type KpiCardStat } from '@artisanpack-ui/react/data';

const revenue: KpiCardStat = {
  label: 'Revenue',
  value: '$18,420',
  icon: 'wallet',
  color: 'primary',
  change: 12.4,
  description: 'vs last month',
};

export function RevenueCard() {
  return <KpiCard stat={revenue} />;
}
```

`stat` takes Stat's props as one object: `label`, `value`, `unit`, `icon`, `color`, the change props (`delta`, `change`, `trend`, `sentiment`, `deltaState`), `description`, `live` and the hidden delta labels. The change works as it does in [Stat](stat.md#the-change). KpiCard has no `children`: put everything in `stat`.

### Sparkline

`sparkline` takes the recent values, oldest first, and draws them as a 96 × 36 area sparkline beside the value. Values that aren't finite numbers are skipped, and with none left there's no sparkline. `sparklineLabel` replaces its accessible label. `{first}`, `{latest}`, `{min}`, `{max}` and `{count}` are filled in.

```tsx
import { KpiCard } from '@artisanpack-ui/react/data';

export function RevenueTrend() {
  return (
    <KpiCard
      stat={{ label: 'Revenue', value: '$18,420', change: 12.4 }}
      sparkline={[12, 14, 13, 16, 15, 18]}
      sparklineLabel="Revenue from {first}K to {latest}K"
    />
  );
}
```

### Target

`target` adds a small progress bar toward a goal, tinted in the stat's `color` (primary when the color is neutral). Show it only when a goal exists. `targetLabel` sets the text at the end of the row. `{percent}`, `{value}` and `{max}` are filled in. The percentage is clamped from 0 to 100, and a `max` of 0 or less is treated as 100.

```tsx
import { KpiCard } from '@artisanpack-ui/react/data';

export function RevenueGoal() {
  return (
    <KpiCard
      stat={{ label: 'Revenue', value: '$18,420', color: 'success' }}
      target={{ value: 18420, max: 25000, label: 'Goal $25,000' }}
      targetLabel="{percent}% reached"
    />
  );
}
```

### Period control

`period` puts a control, such as a [Select](../form/select.md), in the label row.

```tsx
import { useState } from 'react';
import { KpiCard } from '@artisanpack-ui/react/data';
import { Select } from '@artisanpack-ui/react/form';

const periods = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
];

export function RevenueByPeriod() {
  const [period, setPeriod] = useState('30d');

  return (
    <KpiCard
      stat={{ label: 'Revenue', value: '$18,420', change: 12.4 }}
      period={
        <Select
          value={period}
          onValueChange={setPeriod}
          options={periods}
          size="sm"
          aria-label="Period"
        />
      }
    />
  );
}
```

### Live values

With `stat.live`, the value changes in place as it does in [Stat](stat.md#live-values): it keeps its widest width and crossfades the new number, with no live region.

## Props

| Prop             | Type                                   | Default                                        | Description                                                                                                  |
| ---------------- | -------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `stat`           | `KpiCardStat`                          | `{}`                                           | The metric, with Stat's props. See [Stat shape](#stat-shape).                                                |
| `sparkline`      | `readonly number[]`                    | —                                              | The recent values, oldest first, drawn as an area Sparkline beside the value. Non-finite values are skipped. |
| `sparklineLabel` | `string`                               | `'Trend from {first} to {latest}'`, translated | The sparkline's accessible label.                                                                            |
| `target`         | `KpiCardTarget`                        | —                                              | Progress toward a goal. See [Target shape](#target-shape).                                                   |
| `targetLabel`    | `string`                               | `'{percent}% of goal'`, translated             | The text at the end of the target row. `{percent}`, `{value}` and `{max}` are filled in.                     |
| `period`         | `ReactNode`                            | —                                              | A period control, such as a Select, in the label row.                                                        |
| `classes`        | `Partial<Record<KpiCardPart, string>>` | —                                              | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                 |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. KpiCard has no callbacks of its own; DOM listeners pass through to the root.

### Stat shape

| Key             | Type                                    | Default                            | Description                                                                      |
| --------------- | --------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------- |
| `label`         | `ReactNode`                             | —                                  | What the metric measures.                                                        |
| `value`         | `ReactNode`                             | —                                  | The number, already formatted.                                                   |
| `unit`          | `ReactNode`                             | —                                  | A unit after the value.                                                          |
| `icon`          | `string \| ReactNode`                   | —                                  | The icon tile: a registry icon name or your own node.                            |
| `color`         | `StatColor`                             | `'neutral'`                        | Tints the icon tile and the target bar. Emitted as `data-color` on the root.     |
| `delta`         | `ReactNode`                             | —                                  | The change as text. Takes precedence over `change`.                              |
| `change`        | `number`                                | —                                  | The change as a percentage. Sets `trend` from its sign.                          |
| `trend`         | `'up' \| 'down' \| 'flat'`              | from the sign of `change`          | The change's direction.                                                          |
| `sentiment`     | `'positive' \| 'negative' \| 'neutral'` | —                                  | Whether the change is good, bad or neither, apart from its direction. Since 2.2. |
| `deltaState`    | `'value' \| 'new' \| 'missing'`         | `'value'`                          | A value, a "New" pill, or a dash with nothing to compare. Since 2.2.             |
| `description`   | `ReactNode`                             | —                                  | Context after the delta.                                                         |
| `live`          | `boolean`                               | `false`                            | The value changes in place, crossfading a new number. Since 2.2.                 |
| `upLabel`       | `string`                                | `'Increase'`, translated           | Hidden text before an up delta.                                                  |
| `downLabel`     | `string`                                | `'Decrease'`, translated           | Hidden text before a down delta.                                                 |
| `flatLabel`     | `string`                                | `'No change'`, translated          | Hidden text before a flat delta.                                                 |
| `positiveLabel` | `string`                                | `'Better'`, translated             | Hidden text after the direction when positive.                                   |
| `negativeLabel` | `string`                                | `'Worse'`, translated              | Hidden text after the direction when negative.                                   |
| `newLabel`      | `string`                                | `'New'`, translated                | The pill's text when `deltaState` is `new`.                                      |
| `missingLabel`  | `string`                                | `'No data to compare'`, translated | Hidden text for the dash when `deltaState` is `missing`.                         |

### Target shape

| Key     | Type     | Default | Description                                                                                          |
| ------- | -------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `value` | `number` | —       | Required. The progress, from 0 to `max`. Without a finite number, no target is drawn.                |
| `max`   | `number` | `100`   | The goal's value.                                                                                    |
| `label` | `string` | —       | Names the goal and the bar, such as "Goal $25,000". Without it, the bar is named by the target text. |

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-card.apui-kpi-card` classes, and every other part carries `data-scope="kpi-card"` and a `data-part` attribute you can also target in CSS.

| Part          | Element | Description                                                       |
| ------------- | ------- | ----------------------------------------------------------------- |
| `root`        | `div`   | The card, `.apui-card.apui-kpi-card`.                             |
| `top`         | `div`   | The label, period and icon row.                                   |
| `label`       | `span`  | The metric's label.                                               |
| `period`      | `div`   | The period control.                                               |
| `icon`        | `span`  | The icon tile. `aria-hidden`.                                     |
| `row`         | `div`   | The summary and the sparkline.                                    |
| `summary`     | `div`   | The value and the foot.                                           |
| `value`       | `span`  | The value and unit.                                               |
| `unit`        | `span`  | The unit.                                                         |
| `foot`        | `span`  | The delta and description.                                        |
| `delta`       | `span`  | The change, with `data-trend`, `data-sentiment` and `data-state`. |
| `description` | `span`  | The context text.                                                 |
| `sparkline`   | `svg`   | The Sparkline.                                                    |
| `target`      | `div`   | The Progress bar and its text.                                    |
| `targetText`  | `div`   | The target's label and percentage text.                           |

## Translated text

These defaults go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop                                               | Default English                     |
| -------------------------------------------------- | ----------------------------------- |
| `sparklineLabel`                                   | "Trend from {first} to {latest}"    |
| `targetLabel`                                      | "{percent}% of goal"                |
| `stat.upLabel`, `stat.downLabel`, `stat.flatLabel` | "Increase", "Decrease", "No change" |
| `stat.positiveLabel`, `stat.negativeLabel`         | "Better", "Worse"                   |
| `stat.newLabel`, `stat.missingLabel`               | "New", "No data to compare"         |

## Types

```ts
import type {
  KpiCardPart,
  KpiCardProps,
  KpiCardStat,
  KpiCardTarget,
} from '@artisanpack-ui/react/data';
```

| Type            | Description                                  |
| --------------- | -------------------------------------------- |
| `KpiCardProps`  | The component's props.                       |
| `KpiCardStat`   | The metric. See [Stat shape](#stat-shape).   |
| `KpiCardTarget` | The goal. See [Target shape](#target-shape). |
| `KpiCardPart`   | The 15 part names listed in [Parts](#parts). |

`StatColor`, `StatTrend`, `StatSentiment` and `StatDeltaState` are exported with [Stat](stat.md#types).

## Accessibility

KpiCard has no keyboard behavior of its own. A control in `period` keeps its own.

- The sparkline is `role="img"` with a label that states its first and latest values.
- The target bar is a `progressbar` named by the target's `label` (or the target text), with its percentage as text beside it.
- The change follows Stat: visible text with an arrow and a hidden direction label, never color alone. `sentiment` sets the color apart from the arrow, with hidden sentiment text.
- A live value has no live region.
- The icon tile is decorative and hidden from assistive technology.
- Muted text keeps 4.5:1 on the card, and the sparkline and bar keep 3:1.
- Give a period control an accessible name, such as `aria-label="Period"`.

## Related

- [KpiCard in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/kpi-card): anatomy, tokens and live examples.
- [Stat](stat.md) for a metric without a card.
- [Sparkline](sparkline.md) and [Progress](progress.md), the parts it's built from.
- [Card](../layout/card.md) for other card content.
- [Translations](../../translations.md) for the default labels.
