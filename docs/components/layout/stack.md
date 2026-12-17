---
title: Stack
menu_order: 170
meta_description: The React Stack component. A layout primitive that places children in a column or a row, with gaps, alignment and wrapping.
---

# Stack

A layout primitive that places its children in a column or a row, with the gap from the space scale, alignment and optional wrapping. Use it for form fields, button rows and any one-dimensional layout. It renders `.apui-stack` from `@artisanpack-ui/css` and needs no Tailwind.

```ts
import { Stack } from '@artisanpack-ui/react/layout';
// or
import { Stack } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Input } from '@artisanpack-ui/react/form';
import { Stack } from '@artisanpack-ui/react/layout';

export function ContactFields() {
  return (
    <Stack gap="4">
      <Input label="Name" />
      <Input label="Email" type="email" />
    </Stack>
  );
}
```

Every child is a stack item. Without props, Stack is a column with a gap of `'2'`.

### Rows

`orientation="horizontal"` lays the items out in a row that runs in the text direction. Add `wrap` when the row may not fit on a narrow screen.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Stack } from '@artisanpack-ui/react/layout';

export function FormActions() {
  return (
    <Stack orientation="horizontal" justify="end" gap="2" wrap>
      <Button variant="outline" color="neutral">
        Cancel
      </Button>
      <Button>Save</Button>
    </Stack>
  );
}
```

### Gap

`gap` is a step of the space scale: `'0'`, `'1'`, `'2'`, `'3'`, `'4'`, `'5'`, `'6'`, `'8'`, `'10'`, `'12'` or `'16'`. Numbers work too.

### Alignment

`align` sets `align-items`: `start`, `center`, `end`, `stretch` (the default) or `baseline`. `justify` sets `justify-content`: `start` (the default), `center`, `end`, `between`, `around` or `evenly`.

```tsx
import { Stack } from '@artisanpack-ui/react/layout';

export function TotalRow() {
  return (
    <Stack orientation="horizontal" justify="between" align="center">
      <span>Total</span>
      <strong>$248,000</strong>
    </Stack>
  );
}
```

## Props

| Prop          | Type                                                                | Default      | Description                                                                        |
| ------------- | ------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------- |
| `orientation` | `'vertical' \| 'horizontal'`                                        | `'vertical'` | A column, or a row that runs in the text direction. Emitted as `data-orientation`. |
| `gap`         | `SpaceStep \| number`                                               | `'2'`        | The space between items, a step of the space scale. Emitted as `data-gap`.         |
| `align`       | `'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'`           | `'stretch'`  | `align-items`. Emitted as `data-align`.                                            |
| `justify`     | `'start' \| 'center' \| 'end' \| 'between' \| 'around' \| 'evenly'` | `'start'`    | `justify-content`. Emitted as `data-justify`.                                      |
| `wrap`        | `boolean`                                                           | `false`      | Lets a row wrap onto more lines. Emitted as `data-wrap`.                           |
| `direction`   | `'vertical' \| 'horizontal'`                                        | —            | Deprecated. Use `orientation`.                                                     |
| `children`    | `ReactNode`                                                         | —            | The stack items.                                                                   |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. Stack has no `classes` prop because it has only one element.

## Deprecated props

| Prop        | Replacement                                           |
| ----------- | ----------------------------------------------------- |
| `direction` | `orientation`. When both are set, `orientation` wins. |

## Types

```ts
import type {
  SpaceStep,
  StackAlign,
  StackJustify,
  StackOrientation,
  StackProps,
} from '@artisanpack-ui/react/layout';
```

| Type               | Description                                                                    |
| ------------------ | ------------------------------------------------------------------------------ |
| `StackProps`       | The component's props.                                                         |
| `StackOrientation` | `'vertical' \| 'horizontal'`                                                   |
| `StackAlign`       | `'start' \| 'center' \| 'end' \| 'stretch' \| 'baseline'`                      |
| `StackJustify`     | `'start' \| 'center' \| 'end' \| 'between' \| 'around' \| 'evenly'`            |
| `SpaceStep`        | A step of the space scale, used by `gap`. Exported with [Grid](grid.md#types). |

## Accessibility

Stack isn't focusable and has no keyboard interaction.

- It's layout only: no role. The reading order is the source order.
- A row runs in the text direction, so it starts at the inline end in right-to-left layouts.
- Set `wrap` on a row that may not fit at 320px.

## Related

- [Stack in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/stack): anatomy, tokens and live examples.
- [Grid](grid.md) for items in columns.
- [Divider](divider.md) for a rule between items.
