---
title: FilterChip
menu_order: 110
meta_description: The React FilterChip component. A filter pill that shows its value and opens a panel with the filter's control, with a clear button.
---

# FilterChip

A compact pill in a filter bar over a table, board or list. It names a filter, shows its value ("Label: Bug, Docs +1") and whether it's applied, and opens a panel holding the filter's control, such as a [CheckboxGroup](checkbox-group.md), a [RadioGroup](radio-group.md) or a [Combobox](combobox.md). An applied filter gets a clear button beside the trigger.

**Since:** 2.2.

```ts
import { FilterChip } from '@artisanpack-ui/react/form';
// or
import { FilterChip } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { CheckboxGroup, FilterChip } from '@artisanpack-ui/react/form';

const options = [
  { value: 'Bug', label: 'Bug' },
  { value: 'Docs', label: 'Docs' },
  { value: 'Feature', label: 'Feature' },
];

export function LabelFilter() {
  const [labels, setLabels] = useState<string[]>([]);

  return (
    <FilterChip label="Label" icon="tag" value={labels} onClear={() => setLabels([])}>
      <CheckboxGroup
        label="Label"
        options={options}
        value={labels}
        onValueChange={(next) => setLabels(next.map(String))}
      />
    </FilterChip>
  );
}
```

FilterChip doesn't hold the filter's value: your control sets it, you pass it back as `value` for the chip to show, and `onClear` empties it. The clear button then moves focus to the trigger.

### Value and active state

`value` is the text to show: one string, or a list. Up to `maxValues` (2 by default) are spelled out after the label, joined with a comma, and the rest are counted ("+2", read as "and 2 more"). The chip reads as applied whenever there's a value.

`active` overrides that: `true` for a filter without a value to show, such as "Has milestone", or `false` to show a value without the applied look.

```tsx
import { useState } from 'react';
import { FilterChip, Toggle } from '@artisanpack-ui/react/form';

export function MilestoneFilter() {
  const [hasMilestone, setHasMilestone] = useState(false);

  return (
    <FilterChip label="Has milestone" active={hasMilestone} onClear={() => setHasMilestone(false)}>
      <Toggle
        label="Only issues with a milestone"
        checked={hasMilestone}
        onCheckedChange={setHasMilestone}
      />
    </FilterChip>
  );
}
```

### Not clearable

Set `clearable={false}` for a filter that always has a value, such as a sort order. The clear button never renders.

```tsx
import { useState } from 'react';
import { FilterChip, RadioGroup } from '@artisanpack-ui/react/form';

const sorts = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

export function SortFilter() {
  const [sort, setSort] = useState('newest');
  const sortLabel = sorts.find((option) => option.value === sort)?.label ?? sort;

  return (
    <FilterChip label="Sort" value={sortLabel} active={false} clearable={false}>
      <RadioGroup
        label="Sort"
        options={sorts}
        value={sort}
        onValueChange={(next) => setSort(String(next))}
      />
    </FilterChip>
  );
}
```

### Panel

`children` is the panel's content. The panel is a non-modal [Popover](../layout/popover.md) dialog named by the chip's `label`, and opens under the chip by default; `placement` puts it on another side (`'top'`, `'bottom'`, `'start'` or `'end'`, which follow the reading direction). It renders at the end of `<body>`; set `portal={false}` to render it in place. Pass `open` and `onOpenChange` to control it.

### Size and disabled

`size="sm"` (28px) suits dense toolbars; the default `md` (36px) lines up with a search [Input](input.md). `disabled` disables the trigger and the clear button.

## Props

| Prop           | Type                                      | Default    | Description                                                                                                                                               |
| -------------- | ----------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`        | `string`                                  | —          | Required. The filter's name, such as "Label". It names the trigger (with the value) and the panel.                                                        |
| `value`        | `string \| readonly string[]`             | —          | The filter's current value, as the text to show. The chip is active whenever there's one.                                                                 |
| `active`       | `boolean`                                 | —          | Overrides whether the filter reads as applied, which otherwise follows `value`. Emitted as `data-active`.                                                 |
| `maxValues`    | `number`                                  | `2`        | How many values are spelled out before the rest are counted.                                                                                              |
| `clearable`    | `boolean`                                 | `true`     | Shows the clear button while the filter is active.                                                                                                        |
| `onClear`      | `() => void`                              | —          | Called by the clear button: empty the filter here. Focus then moves to the trigger.                                                                       |
| `children`     | `ReactNode`                               | —          | The panel's content: the control that sets the filter.                                                                                                    |
| `open`         | `boolean`                                 | —          | Whether the panel is open (controlled). Pair it with `onOpenChange`.                                                                                      |
| `defaultOpen`  | `boolean`                                 | `false`    | The initial state of an uncontrolled chip.                                                                                                                |
| `onOpenChange` | `(open: boolean) => void`                 | —          | Called when the panel opens or closes itself: the trigger, Escape or an outside click.                                                                    |
| `placement`    | `'top' \| 'bottom' \| 'start' \| 'end'`   | `'bottom'` | The chip's side the panel sits on. `start` and `end` follow the reading direction.                                                                        |
| `portal`       | `boolean`                                 | `true`     | Renders the panel at the end of the body (a React portal). Off renders it in place.                                                                       |
| `icon`         | `string`                                  | —          | A leading icon by name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), such as `tag`. Decorative. |
| `size`         | `'sm' \| 'md'`                            | `'md'`     | The chip's height. Emitted as `data-size`.                                                                                                                |
| `disabled`     | `boolean`                                 | `false`    | Disables the trigger and the clear button. Emitted as `data-disabled`.                                                                                    |
| `strings`      | `Partial<FilterChipStrings>`              | —          | Replaces the built-in text. Keys left out keep their translated defaults. See [Translated text](#translated-text).                                        |
| `classes`      | `Partial<Record<FilterChipPart, string>>` | —          | Extra classes per [part](#parts), such as `{ trigger: 'max-w-64' }`. `classes.root` is merged with `className`.                                           |

`className`, `style` and every other native `<div>` attribute, including `id`, `aria-*`, `data-*` and listeners, go to the root `<div>`, and so does the `ref`. The panel isn't inside the root: it's portalled, or rendered after the root without `portal`. `dir="rtl"` or `dir="ltr"` on the chip also sets which side `start` and `end` mean.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

The filter's value always comes from you. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback       | Payload   | Description                                                                 |
| -------------- | --------- | --------------------------------------------------------------------------- |
| `onOpenChange` | `boolean` | The panel opened or closed itself: the trigger, Escape or an outside click. |
| `onClear`      | —         | The clear button was pressed.                                               |

Other DOM listeners go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-filter-chip` class, and every other part carries a `data-part` attribute you can also target in CSS. The panel keeps Popover's markup (`.apui-popover`, scoped `popover`) and has no `classes` keys.

| Part        | Element  | Description                                                                            |
| ----------- | -------- | -------------------------------------------------------------------------------------- |
| `root`      | `div`    | The chip, `.apui-filter-chip`. Carries `data-active`, `data-size` and `data-disabled`. |
| `trigger`   | `button` | Opens the panel. Holds the icon, label, value and indicator.                           |
| `icon`      | `span`   | The leading icon. `aria-hidden`.                                                       |
| `label`     | `span`   | The filter's name.                                                                     |
| `separator` | `span`   | The `:` after the label. Only rendered with a value.                                   |
| `value`     | `span`   | The values spelled out.                                                                |
| `more`      | `span`   | The count of the rest, "+2", with "and 2 more" for screen readers.                     |
| `indicator` | `span`   | The chevron. `aria-hidden`.                                                            |
| `clear`     | `button` | The clear button. Only rendered while the filter is active and `clearable`.            |

## Functions

### filterChipStrings

```ts
function filterChipStrings(t: TranslateFunction): FilterChipStrings;
```

Returns FilterChip's built-in text through a translate function. Pass `t` from `useTranslator()` to get it in the current `TranslationProvider`'s language.

| Parameter | Type                | Description                                   |
| --------- | ------------------- | --------------------------------------------- |
| `t`       | `TranslateFunction` | A translate function, from `useTranslator()`. |

```tsx
import { filterChipStrings, useTranslator } from '@artisanpack-ui/react';

export function ClearAllLabel({ label }: { label: string }) {
  const { t } = useTranslator();
  return <>{filterChipStrings(t).clear.replace('{label}', label)}</>;
}
```

## Constants

### FILTER_CHIP_STRINGS

```ts
const FILTER_CHIP_STRINGS: FilterChipStrings;
```

The English defaults: `filterChipStrings` with an English translator. Spread it to build your own `strings`.

```tsx
import { FILTER_CHIP_STRINGS } from '@artisanpack-ui/react/form';

console.log(FILTER_CHIP_STRINGS.moreAccessible); // 'and {count} more'
```

## Translated text

| Key              | Default English        | Used for                                         |
| ---------------- | ---------------------- | ------------------------------------------------ |
| `separator`      | `:`                    | After the label when there's a value.            |
| `join`           | `, `                   | Between the values spelled out.                  |
| `more`           | `+{count}`             | The visible count of the values not spelled out. |
| `moreAccessible` | `and {count} more`     | The same count, for screen readers.              |
| `clear`          | `Clear {label} filter` | The clear button's name.                         |

`strings` wins over the catalogue; keys left out are translated app-wide by a [`TranslationProvider`](../../translations.md).

## Types

```ts
import type {
  FilterChipPart,
  FilterChipPlacement,
  FilterChipProps,
  FilterChipSize,
  FilterChipStrings,
} from '@artisanpack-ui/react/form';
```

| Type                  | Description                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `FilterChipProps`     | The component's props, including the native `<div>` attributes of the root.                |
| `FilterChipPlacement` | `'top' \| 'bottom' \| 'start' \| 'end'`                                                    |
| `FilterChipSize`      | `'sm' \| 'md'`                                                                             |
| `FilterChipStrings`   | `{ separator: string; join: string; more: string; moreAccessible: string; clear: string }` |
| `FilterChipPart`      | The part names in the [Parts](#parts) table.                                               |

## Accessibility

| Keys                | Action                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Enter` / `Space`   | On the trigger, opens or closes the panel; focus moves to its first control. On the clear button, clears the filter and moves focus to the trigger. |
| `Tab` / `Shift+Tab` | Moves from the trigger to the clear button and on; inside the open panel, between its controls, closing it past the last one.                       |
| `Escape`            | Closes the panel and returns focus to the trigger.                                                                                                  |

- The trigger is a button with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; its name is its text, the label and the value ("Label: Bug, Docs and 1 more").
- Active isn't carried by color alone: an active chip shows its value, and its tint, edge and clear button reinforce it.
- The clear button is a separate button beside the trigger, named after the filter ("Clear Label filter").
- The panel is Popover's non-modal `role="dialog"`, labelled by the chip's label.
- The trigger and the clear button are at least 24px.
- Give the control in the panel its own label too.

## Related

- [FilterChip in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/filter-chip): anatomy, tokens and live examples.
- [Popover](../layout/popover.md) for the panel FilterChip opens.
- [CheckboxGroup](checkbox-group.md), [RadioGroup](radio-group.md) and [Combobox](combobox.md) for the control in the panel.
- [ConditionBuilder](condition-builder.md) for rules with several conditions.
- [GlobalBar](../navigation/global-bar.md) for a report's filters.
