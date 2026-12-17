---
title: RadioGroup
menu_order: 170
meta_description: The React RadioGroup component. Choose one option as radios, cards or segments, with every prop, callback, part and keyboard behavior.
---

# RadioGroup

Chooses exactly one option from a small set. It renders native radios that share one name inside a `<fieldset>`, so the platform supplies roving focus and arrow keys. Use it for two to about six options. For more, use [Select](select.md). RadioGroup replaces the deprecated `Radio`.

```ts
import { RadioGroup } from '@artisanpack-ui/react/form';
// or
import { RadioGroup } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { RadioGroup } from '@artisanpack-ui/react/form';

export function DeliveryChoice() {
  const [delivery, setDelivery] = useState<string | number>('standard');

  return (
    <RadioGroup
      label="Delivery"
      name="delivery"
      options={['standard', 'express', 'pickup']}
      value={delivery}
      onValueChange={setDelivery}
    />
  );
}
```

### Options

An option is a string, which is both value and label, or an object. Values can be strings or numbers. They're compared as strings, and `onValueChange` receives the value as you gave it.

```tsx
import { useState } from 'react';
import { RadioGroup, type RadioGroupOption } from '@artisanpack-ui/react/form';

const options: RadioGroupOption[] = [
  { value: 'sm', label: 'Small', description: 'Up to 2 people' },
  { value: 'md', label: 'Medium', description: 'Up to 4 people' },
  { value: 'lg', label: 'Large', description: 'Sold out', disabled: true },
];

export function TableSize() {
  const [size, setSize] = useState<string | number | null>(null);

  return <RadioGroup label="Table size" options={options} value={size} onValueChange={setSize} />;
}
```

| Key           | Type               | Description                                                                                                       |
| ------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `value`       | `string \| number` | The option's value.                                                                                               |
| `label`       | `ReactNode`        | The content shown. Defaults to the value.                                                                         |
| `description` | `ReactNode`        | Supporting text under the label, linked to the radio with `aria-describedby`. Not shown in the segmented variant. |
| `meta`        | `ReactNode`        | A price or other figure, shown on cards. Not shown in the segmented variant.                                      |
| `disabled`    | `boolean`          | Makes the option unselectable.                                                                                    |

### Variants

`variant="cards"` renders each option as a selectable card, which suits plans and shipping methods with a description and a price in `meta`. `variant="segmented"` joins the options into one control, which suits short labels such as view modes. Segments don't show descriptions or meta. For a segmented choice with icons, counts or an animated indicator, use [SegmentedControl](segmented-control.md).

```tsx
import { RadioGroup } from '@artisanpack-ui/react/form';

export function PlanAndView() {
  return (
    <>
      <RadioGroup
        label="Plan"
        variant="cards"
        defaultValue="starter"
        options={[
          { value: 'starter', label: 'Starter', description: 'For one site', meta: '$9/mo' },
          { value: 'pro', label: 'Pro', description: 'For up to 10 sites', meta: '$29/mo' },
        ]}
      />
      <RadioGroup
        label="View"
        variant="segmented"
        orientation="horizontal"
        defaultValue="list"
        options={['list', 'grid', 'board']}
      />
    </>
  );
}
```

### Orientation

Options stack by default. `orientation="horizontal"` lays them in a row.

```tsx
import { RadioGroup } from '@artisanpack-ui/react/form';

export function HelpfulQuestion() {
  return <RadioGroup label="Did this help?" orientation="horizontal" options={['yes', 'no']} />;
}
```

### Hint, error and states

```tsx
import { RadioGroup } from '@artisanpack-ui/react/form';

const options = ['standard', 'express', 'pickup'];

export function DeliveryStates() {
  return (
    <>
      <RadioGroup label="Delivery" options={options} hint="Pickup is free." />
      <RadioGroup label="Delivery" options={options} error="Choose a delivery method." required />
      <RadioGroup label="Delivery" options={options} disabled />
    </>
  );
}
```

## Props

| Prop            | Type                                      | Default      | Description                                                                                               |
| --------------- | ----------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------- |
| `options`       | `RadioGroupOption[]`                      | `[]`         | The options: strings, or `{ value, label, description, meta, disabled }` objects.                         |
| `value`         | `string \| number \| null`                | —            | The selected value (controlled). `null` checks nothing.                                                   |
| `defaultValue`  | `string \| number`                        | —            | The initial value of an uncontrolled group.                                                               |
| `onValueChange` | `(value: string \| number) => void`       | —            | Called with the checked option's value, with its original type.                                           |
| `label`         | `ReactNode`                               | —            | The group label, rendered as the `<legend>`.                                                              |
| `hint`          | `ReactNode`                               | —            | Help text under the options, linked to the fieldset with `aria-describedby`.                              |
| `error`         | `string`                                  | —            | Validation message. Marks every radio invalid and is linked to the fieldset with `aria-describedby`.      |
| `invalid`       | `boolean`                                 | `false`      | Marks the group invalid without a message.                                                                |
| `disabled`      | `boolean`                                 | `false`      | Disables the fieldset and every option.                                                                   |
| `required`      | `boolean`                                 | `false`      | Sets `required` on the radios and shows the required mark.                                                |
| `orientation`   | `'vertical' \| 'horizontal'`              | `'vertical'` | Stacks the options or lays them in a row. Emitted as `data-orientation`.                                  |
| `variant`       | `'default' \| 'cards' \| 'segmented'`     | `'default'`  | Plain radios, cards or joined segments. Emitted as `data-variant`.                                        |
| `name`          | `string`                                  | the group id | The radios' shared name. Pass it to submit the value with a form.                                         |
| `classes`       | `Partial<Record<RadioGroupPart, string>>` | —            | Extra classes per [part](#parts), such as `{ item: 'gap-3' }`. `classes.root` is merged with `className`. |

`className`, the `ref` and every other attribute (`id`, `aria-*`, `data-*`, listeners) go to the `<fieldset>`. Unlike single-control fields, native radio attributes aren't spread onto the radios. `name` names every radio. Without it, the radios share the group's id, which is the `id` you pass or a generated one. Each radio's id is the group id plus its index, such as `delivery-0`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload            |
| ---------- | -------------- | --------------- | ------------------ |
| `value`    | `defaultValue` | `onValueChange` | `string \| number` |

Uncontrolled, RadioGroup keeps track of the checked option itself. Uncontrolled radios don't follow a form reset; control the value if your form resets.

## Callbacks

| Callback        | Payload            | Description                                                       |
| --------------- | ------------------ | ----------------------------------------------------------------- |
| `onValueChange` | `string \| number` | An option was checked. The value has the type given in `options`. |

Listeners you pass, such as `onFocus` and `onBlur`, go to the `<fieldset>`, where radio events bubble to them. RadioGroup has no `onChange`: use `onValueChange`.

## Parts

Pass extra classes to a part with `classes`, using the camelCase key. The root carries the `.apui-radio-group` class and the other parts carry a `data-part` attribute (with `data-scope="radio-group"`), so you can also target them in CSS. The three item text parts use kebab-case `data-part` values.

| Part              | `data-part`        | Element    | Description                                                                                                     |
| ----------------- | ------------------ | ---------- | --------------------------------------------------------------------------------------------------------------- |
| `root`            | —                  | `fieldset` | The group, `.apui-radio-group`. Carries `data-orientation`, `data-variant`, `data-invalid` and `data-disabled`. |
| `label`           | `label`            | `legend`   | The group label.                                                                                                |
| `required`        | `required`         | `span`     | The required mark. `aria-hidden`.                                                                               |
| `items`           | `items`            | `div`      | The list of options.                                                                                            |
| `item`            | `item`             | `label`    | One option. Carries `data-disabled`.                                                                            |
| `box`             | `box`              | `span`     | The box around the radio and its indicator.                                                                     |
| `control`         | `control`          | `input`    | The native radio.                                                                                               |
| `indicator`       | `indicator`        | `span`     | The drawn dot. `aria-hidden`.                                                                                   |
| `itemText`        | `item-text`        | `span`     | The option label.                                                                                               |
| `itemDescription` | `item-description` | `span`     | The option description.                                                                                         |
| `itemMeta`        | `item-meta`        | `span`     | The option meta, such as a price.                                                                               |
| `hint`            | `hint`             | `p`        | The hint text.                                                                                                  |
| `error`           | `error`            | `p`        | The error text with its icon.                                                                                   |

## Types

```ts
import type {
  ChoiceValue,
  RadioGroupOption,
  RadioGroupOrientation,
  RadioGroupPart,
  RadioGroupProps,
  RadioGroupVariant,
} from '@artisanpack-ui/react/form';
```

| Type                    | Description                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `RadioGroupProps`       | The component's props, including the `<fieldset>` attributes.                                                             |
| `RadioGroupOption`      | `string \| { value: string \| number; label?: ReactNode; description?: ReactNode; meta?: ReactNode; disabled?: boolean }` |
| `RadioGroupVariant`     | `'default' \| 'cards' \| 'segmented'`                                                                                     |
| `RadioGroupOrientation` | `'vertical' \| 'horizontal'`                                                                                              |
| `ChoiceValue`           | `string \| number`: an option's value, as `onValueChange` passes it back.                                                 |
| `RadioGroupPart`        | The part names in the [Parts](#parts) table.                                                                              |

## Accessibility

| Keys                      | Action                                                                    |
| ------------------------- | ------------------------------------------------------------------------- |
| `Tab`                     | Moves focus into the group, to the checked radio or the first one.        |
| `ArrowDown`, `ArrowRight` | Moves to the next option and checks it, following the text direction.     |
| `ArrowUp`, `ArrowLeft`    | Moves to the previous option and checks it, following the text direction. |
| `Space`                   | Checks the focused option.                                                |

- Native radios that share one name sit in a `<fieldset>` with a `<legend>`, so the platform supplies the radio group role, roving focus and arrow keys. Give every group a `label`.
- Arrow keys follow the text direction under right-to-left layouts, and the dot and cards mirror.
- The hint and error are linked to the fieldset with `aria-describedby`. An error or `invalid` sets `aria-invalid` on each radio.
- An option's description is linked to its radio with `aria-describedby`.
- Disabled options use the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on the box, or the segment, while its radio has `:focus-visible`.

## Related

- [RadioGroup in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/radio-group): anatomy, tokens and live examples.
- [CheckboxGroup](checkbox-group.md) for choosing several options.
- [SegmentedControl](segmented-control.md) for a segmented choice with icons and counts.
- [Select](select.md) for longer lists.
- [Deprecated components](../deprecated.md) for moving from `Radio`.
