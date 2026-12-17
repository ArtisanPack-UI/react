---
title: Grid
menu_order: 110
meta_description: The React Grid component. A layout primitive that places children in equal columns, with reflowing columns, gaps and alignment.
---

# Grid

A layout primitive that places its children in equal columns, with the gap from the space scale. With `minItemWidth`, the grid drops columns as it narrows, down to one. Use it for card lists, galleries and dashboards. It renders `.apui-grid` from `@artisanpack-ui/css` and needs no Tailwind.

```ts
import { Grid } from '@artisanpack-ui/react/layout';
// or
import { Grid } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Card, Grid } from '@artisanpack-ui/react/layout';

export function Properties() {
  return (
    <Grid columns={3}>
      <Card title="Cedarwood Estates">12 units</Card>
      <Card title="The Grove">24 units</Card>
      <Card title="Harbor Lofts">8 units</Card>
    </Grid>
  );
}
```

Every child is a grid item.

### Reflowing columns

`minItemWidth` sets the narrowest a column may get. The grid shows up to `columns` columns and drops one whenever they'd get narrower than that, so it reflows to a single column on narrow screens without breakpoints.

```tsx
import { Grid } from '@artisanpack-ui/react/layout';

const items = [1, 2, 3, 4, 5, 6, 7, 8];

export function Gallery() {
  return (
    <Grid columns={4} minItemWidth="12rem" gap="6">
      {items.map((n) => (
        <div key={n}>Item {n}</div>
      ))}
    </Grid>
  );
}
```

### Gap

`gap` is a step of the space scale: `'0'`, `'1'`, `'2'`, `'3'`, `'4'`, `'5'`, `'6'`, `'8'`, `'10'`, `'12'` or `'16'`. Numbers work too.

```tsx
import { Grid } from '@artisanpack-ui/react/layout';

export function Spaced() {
  return (
    <Grid columns={2} gap={8}>
      <div>One</div>
      <div>Two</div>
    </Grid>
  );
}
```

### Alignment

`align` sets how items sit in their row (`align-items`) and `justify` how they sit in their column (`justify-items`, following the text direction). Both default to `stretch`.

```tsx
import { Grid } from '@artisanpack-ui/react/layout';

export function Centered() {
  return (
    <Grid columns={3} align="start" justify="center">
      <div>One</div>
      <div>Two</div>
      <div>Three</div>
    </Grid>
  );
}
```

## Props

| Prop           | Type                                        | Default     | Description                                                                                                            |
| -------------- | ------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `columns`      | `number`                                    | `1`         | The number of columns, rounded and clamped to 1–12. The most there are with `minItemWidth`. Emitted as `data-columns`. |
| `minItemWidth` | `string`                                    | —           | The narrowest a column may get, any CSS length (`'16rem'`). Sets `--apui-grid-min-item-width`.                         |
| `gap`          | `SpaceStep \| number`                       | `'4'`       | The space between rows and columns, a step of the space scale. Emitted as `data-gap`.                                  |
| `align`        | `'start' \| 'center' \| 'end' \| 'stretch'` | `'stretch'` | How items sit in their row (`align-items`). Emitted as `data-align`.                                                   |
| `justify`      | `'start' \| 'center' \| 'end' \| 'stretch'` | `'stretch'` | How items sit in their column (`justify-items`). Emitted as `data-justify`.                                            |
| `children`     | `ReactNode`                                 | —           | The grid items.                                                                                                        |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. A `style` you pass merges with the min item width custom property. Grid has no `classes` prop because it has only one element.

## Types

```ts
import type { GridAlign, GridProps, SpaceStep } from '@artisanpack-ui/react/layout';
```

| Type        | Description                                                                    |
| ----------- | ------------------------------------------------------------------------------ |
| `GridProps` | The component's props.                                                         |
| `SpaceStep` | `'0' \| '1' \| '2' \| '3' \| '4' \| '5' \| '6' \| '8' \| '10' \| '12' \| '16'` |
| `GridAlign` | `'start' \| 'center' \| 'end' \| 'stretch'`, used by `align` and `justify`.    |

## Accessibility

Grid isn't focusable and has no keyboard interaction.

- It's layout only: no role. The reading order is the source order, which the columns keep.
- Columns run in the text direction, so they start at the inline end in right-to-left layouts.
- With `minItemWidth`, the grid reflows to one column at narrow widths.

## Related

- [Grid in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/grid): anatomy, tokens and live examples.
- [Stack](stack.md) for a single row or column.
- [Card](card.md) for the items of a card grid.
- [DashboardGrid](dashboard-grid.md) for a dashboard the user can rearrange.
