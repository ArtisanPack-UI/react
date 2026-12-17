---
title: CheckboxGroup
menu_order: 30
meta_description: The React CheckboxGroup component. A labeled set of checkboxes whose value is an array, with select all, columns and cards.
---

# CheckboxGroup

A labeled set of related checkboxes whose value is the array of checked values. It renders a native `<fieldset>` with a `<legend>`, one [Checkbox](checkbox.md) per option, and optional select all, hint and error. Use it when people can pick any number of options from a short list.

```ts
import { CheckboxGroup } from '@artisanpack-ui/react/form';
// or
import { CheckboxGroup } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { CheckboxGroup } from '@artisanpack-ui/react/form';

export function Topics() {
  const [topics, setTopics] = useState<(string | number)[]>(['offers']);

  return (
    <CheckboxGroup
      label="Notify me about"
      name="topics[]"
      value={topics}
      onValueChange={setTopics}
      options={[
        { value: 'offers', label: 'New offers', description: 'Within an hour of submission' },
        { value: 'prices', label: 'Price changes in saved searches' },
        { value: 'news', label: 'Product news', disabled: true },
      ]}
    />
  );
}
```

### Options

An option is a string (used as both value and label) or an object with `value`, and optional `label`, `description` and `disabled`. Values can be strings or numbers. They're compared as strings, and `onValueChange` receives them as you gave them, so a number stays a number.

```tsx
import { CheckboxGroup } from '@artisanpack-ui/react/form';

export function Amenities() {
  return (
    <CheckboxGroup
      label="Amenities"
      name="amenities[]"
      defaultValue={['Parking']}
      options={['Parking', 'Balcony', 'Pool']}
    />
  );
}
```

`onValueChange` lists the checked values in option order. Values you set that no option stands for are kept, after the options' values.

### Select all

`selectAll` adds a checkbox above the options. It's checked when every enabled option is, mixed while only some are, and toggles every option that isn't disabled on its own. Change its text with `selectAllLabel`.

```tsx
import { useState } from 'react';
import { CheckboxGroup } from '@artisanpack-ui/react/form';

const options = ['Offers', 'Price changes', 'Product news'];

export function TopicsWithSelectAll() {
  const [topics, setTopics] = useState<(string | number)[]>([]);

  return (
    <CheckboxGroup
      label="Notify me about"
      options={options}
      selectAll
      value={topics}
      onValueChange={setTopics}
    />
  );
}
```

### Layout and cards

`columns` (1, 2 or 3) lays the options out in a grid. `orientation="horizontal"` wraps them in a row. `variant="cards"` turns each option into a card that's clickable anywhere.

```tsx
import { CheckboxGroup } from '@artisanpack-ui/react/form';

export function Channels() {
  return (
    <CheckboxGroup
      label="Channels"
      variant="cards"
      columns={3}
      options={[
        { value: 'email', label: 'Email', description: 'olivia@company.com' },
        { value: 'sms', label: 'Text message', description: '+1 555 0100' },
        { value: 'push', label: 'Push', description: 'On your phone' },
      ]}
    />
  );
}
```

### Hint and error

`hint` and `error` render under the options and are linked to the fieldset with `aria-describedby`. `error` (or `invalid`) also marks every checkbox invalid. `disabled` disables the fieldset, every option and select all.

```tsx
import { CheckboxGroup } from '@artisanpack-ui/react/form';

export function RequiredTopics() {
  return (
    <CheckboxGroup
      label="Notify me about"
      options={['Offers', 'Price changes']}
      hint="Choose at least one."
      error="Choose at least one topic."
    />
  );
}
```

## Props

| Prop             | Type                                         | Default                    | Description                                                                                                |
| ---------------- | -------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `options`        | `CheckboxGroupOption[]`                      | `[]`                       | The options: strings, or `{ value, label, description, disabled }` objects.                                |
| `value`          | `(string \| number)[]`                       | —                          | The checked values (controlled). Compared with the options as strings.                                     |
| `defaultValue`   | `(string \| number)[]`                       | `[]`                       | The initially checked values of an uncontrolled group.                                                     |
| `onValueChange`  | `(value: (string \| number)[]) => void`      | —                          | Called with the checked values, in option order, with their original types.                                |
| `label`          | `ReactNode`                                  | —                          | The group label, rendered as the legend.                                                                   |
| `hint`           | `ReactNode`                                  | —                          | Help text under the options, linked to the fieldset with `aria-describedby`.                               |
| `error`          | `string`                                     | —                          | Validation message. Marks every option invalid and is linked with `aria-describedby`.                      |
| `invalid`        | `boolean`                                    | `false`                    | Marks every option invalid without a message.                                                              |
| `disabled`       | `boolean`                                    | `false`                    | Disables the fieldset, every option and select all.                                                        |
| `orientation`    | `'vertical' \| 'horizontal'`                 | `'vertical'`               | Stacks the options or wraps them in a row. Emitted as `data-orientation`.                                  |
| `variant`        | `'default' \| 'cards'`                       | `'default'`                | Plain checkboxes, or cards. Emitted as `data-variant`.                                                     |
| `columns`        | `number`                                     | `1`                        | 1, 2 or 3 columns. Emitted as `data-columns`.                                                              |
| `selectAll`      | `boolean`                                    | `false`                    | Adds a select-all checkbox with the mixed state.                                                           |
| `selectAllLabel` | `string`                                     | `'Select all'`, translated | The select-all label.                                                                                      |
| `name`           | `string`                                     | —                          | The checkboxes' name, for form submission. Lands on every option's checkbox, not the fieldset.             |
| `classes`        | `Partial<Record<CheckboxGroupPart, string>>` | —                          | Extra classes per [part](#parts), such as `{ items: 'gap-4' }`. `classes.root` is merged with `className`. |

`className`, `style` and every other native `<fieldset>` attribute go to the `<fieldset>`, and so does the `ref`. `name` (such as `topics[]`) lands on every option's checkbox instead, so the checked values are submitted with a native form; select all has no name and isn't submitted. An `id` you pass becomes the fieldset's id; the options get `<id>-0`, `<id>-1` and so on, and select all gets `<id>-all`. Your own `aria-describedby` is kept and added after the hint and error ids.

There's no `required` prop: a native `required` on a checkbox would demand that every box be checked. Validate "at least one" yourself and show it with `error`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload                |
| ---------- | -------------- | --------------- | ---------------------- |
| `value`    | `defaultValue` | `onValueChange` | `(string \| number)[]` |

See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback        | Payload                | Description                                                       |
| --------------- | ---------------------- | ----------------------------------------------------------------- |
| `onValueChange` | `(string \| number)[]` | An option or select all was toggled. Carries every checked value. |

The fieldset has no `onChange` prop of its own; listen with `onValueChange`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-checkbox-group` class, and every other part carries a `data-part` attribute you can also target in CSS. Each option is a [Checkbox](checkbox.md) with its own parts.

| Part        | Element    | Description                                                                                                                        |
| ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `root`      | `fieldset` | The group, `.apui-checkbox-group`. Carries `data-orientation`, `data-variant`, `data-columns`, `data-invalid` and `data-disabled`. |
| `label`     | `legend`   | The group label.                                                                                                                   |
| `selectAll` | `div`      | Wraps the select-all checkbox. Rendered as `data-part="select-all"`.                                                               |
| `items`     | `div`      | Wraps the option checkboxes.                                                                                                       |
| `hint`      | `p`        | The help text.                                                                                                                     |
| `error`     | `p`        | The error message, with an alert icon.                                                                                             |

## Constants

### CHECKBOX_GROUP_DEFAULT_SELECT_ALL_LABEL

```ts
const CHECKBOX_GROUP_DEFAULT_SELECT_ALL_LABEL: 'Select all';
```

The English select-all label. Pass `selectAllLabel` to change it on one group, or translate it app-wide with a `TranslationProvider`.

```tsx
import { CHECKBOX_GROUP_DEFAULT_SELECT_ALL_LABEL } from '@artisanpack-ui/react/form';

console.log(CHECKBOX_GROUP_DEFAULT_SELECT_ALL_LABEL); // 'Select all'
```

## Translated text

| Prop             | Default English |
| ---------------- | --------------- |
| `selectAllLabel` | `Select all`    |

A prop wins over the catalogue. Without the prop, a [`TranslationProvider`](../../translations.md) translates the text app-wide.

## Types

```ts
import type {
  CheckboxGroupOption,
  CheckboxGroupPart,
  CheckboxGroupProps,
  ChoiceValue,
} from '@artisanpack-ui/react/form';
```

| Type                  | Description                                                                                                                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CheckboxGroupProps`  | The component's props, including the native `<fieldset>` attributes.                                                                                                                                  |
| `CheckboxGroupOption` | `string \| { value: string \| number; label?: ReactNode; description?: ReactNode; meta?: ReactNode; disabled?: boolean }`. `meta` is part of the shared option type and isn't shown by CheckboxGroup. |
| `ChoiceValue`         | `string \| number`: an option's value. `onValueChange` passes back an array of them.                                                                                                                  |
| `CheckboxGroupPart`   | `'root' \| 'label' \| 'selectAll' \| 'items' \| 'hint' \| 'error'`                                                                                                                                    |

## Accessibility

| Keys    | Action                                       |
| ------- | -------------------------------------------- |
| `Tab`   | Moves between select all and the checkboxes. |
| `Space` | Toggles the focused checkbox.                |

- A native `<fieldset>` and `<legend>` group the checkboxes, so the group's name is announced with each option. Always pass `label`.
- Each option is a native checkbox with its own label; an option's description is linked to it with `aria-describedby`.
- Hint and error are linked to the fieldset with `aria-describedby`; invalid sets `aria-invalid` on each checkbox.
- Select all is a real checkbox with the mixed (indeterminate) state while some options are checked.
- In the cards variant the label covers the card, so the whole card is clickable.
- Use [RadioGroup](radio-group.md) for mutually exclusive options.

## Related

- [CheckboxGroup in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/checkbox-group): anatomy, tokens and live examples.
- [Checkbox](checkbox.md) for a single option.
- [RadioGroup](radio-group.md) for one choice out of several.
- [Combobox](combobox.md) with `multiple` for long lists.
- [FilterChip](filter-chip.md) to put a CheckboxGroup behind a filter pill.
