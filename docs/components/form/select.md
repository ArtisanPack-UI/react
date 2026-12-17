---
title: Select
menu_order: 220
meta_description: The React Select component. The native select in the shared field anatomy, with options, groups, a placeholder and a leading icon.
---

# Select

Chooses one value from a short list with the native `<select>`, in the same field anatomy as [Input](input.md): a label, a box with an optional leading icon and a chevron, and hint and error text. Use it for lists people scan rather than search, such as a country or a sort order. To search a long list or choose several values, use [Combobox](combobox.md).

```ts
import { Select } from '@artisanpack-ui/react/form';
// or
import { Select } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Select } from '@artisanpack-ui/react/form';

const countries = [
  { value: 'ca', label: 'Canada' },
  { value: 'mx', label: 'Mexico' },
  { value: 'us', label: 'United States' },
];

export function CountrySelect() {
  const [country, setCountry] = useState('');

  return (
    <Select
      label="Country"
      name="country"
      options={countries}
      value={country}
      onValueChange={setCountry}
    />
  );
}
```

### Options

An option is a string, which is both value and label, or a `{ value, label, disabled }` object. Values can be strings or numbers. They're compared as strings, and `onValueChange` receives the value as you gave it, so numbers stay numbers. Select is generic over the value type, which TypeScript infers from `options`.

```tsx
import { useState } from 'react';
import { Select } from '@artisanpack-ui/react/form';

export function GuestCount() {
  const [guests, setGuests] = useState<string | number>(2);

  return (
    <Select
      label="Guests"
      options={[
        { value: 1, label: 'One guest' },
        { value: 2, label: 'Two guests' },
        { value: 6, label: 'Six guests', disabled: true },
      ]}
      value={guests}
      onValueChange={setGuests}
    />
  );
}
```

The callback's type is `V | string`, since the placeholder and `<option>` children report string values.

### Groups

A `{ label, options }` entry renders a native `<optgroup>`. Groups and single options can be mixed.

```tsx
import { Select } from '@artisanpack-ui/react/form';

export function TimeZoneSelect() {
  return (
    <Select
      label="Time zone"
      options={[
        {
          label: 'Americas',
          options: [
            { value: 'America/Toronto', label: 'Toronto' },
            { value: 'America/Denver', label: 'Denver' },
          ],
        },
        {
          label: 'Europe',
          options: [
            { value: 'Europe/Lisbon', label: 'Lisbon' },
            { value: 'Europe/Berlin', label: 'Berlin' },
          ],
        },
      ]}
    />
  );
}
```

### Option children

`<option>` and `<optgroup>` children render after `options`. Their values reach `onValueChange` as strings.

```tsx
import { Select } from '@artisanpack-ui/react/form';

export function SortSelect() {
  return (
    <Select label="Sort by" defaultValue="newest">
      <option value="newest">Newest first</option>
      <option value="price">Price, low to high</option>
    </Select>
  );
}
```

### Placeholder

The first option is an empty placeholder, "Select…" by default and translated. It's selected while the value is empty: without `value` or `defaultValue`, the select starts on it. Pass `placeholder` to change its text, or an empty string to render no placeholder option. With `required`, the placeholder can't be chosen.

```tsx
import { Select } from '@artisanpack-ui/react/form';

const countries = [
  { value: 'ca', label: 'Canada' },
  { value: 'us', label: 'United States' },
];

export function PlaceholderExamples() {
  return (
    <>
      <Select label="Country" options={countries} placeholder="Choose a country" required />
      <Select label="Size" options={['S', 'M', 'L']} placeholder="" />
    </>
  );
}
```

### Icon, sizes and states

```tsx
import { Select } from '@artisanpack-ui/react/form';

const languages = ['English', 'Español', 'Français'];

export function LanguageSelects() {
  return (
    <>
      <Select label="Language" leadingIcon="globe" options={languages} />
      <Select label="Language" size="sm" options={languages} />
      <Select label="Language" options={languages} hint="Used for emails." />
      <Select label="Language" options={languages} error="Choose a language." />
      <Select label="Language" options={languages} disabled />
    </>
  );
}
```

## Props

| Prop            | Type                                          | Default                 | Description                                                                               |
| --------------- | --------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| `options`       | `(SelectOption<V> \| SelectOptionGroup<V>)[]` | `[]`                    | The options, and `{ label, options }` groups rendered as native optgroups.                |
| `value`         | `string \| number`                            | —                       | The selected value of a controlled select. Compared with the options as a string.         |
| `defaultValue`  | `string \| number`                            | —                       | The initial value of an uncontrolled select.                                              |
| `onValueChange` | `(value: V \| string) => void`                | —                       | Called with the new value. The native `onChange` still fires.                             |
| `size`          | `'sm' \| 'md' \| 'lg'`                        | `'md'`                  | Control height. Emitted as `data-size`.                                                   |
| `label`         | `ReactNode`                                   | —                       | The visible label, linked to the control. Without it, pass an `aria-label`.               |
| `hint`          | `ReactNode`                                   | —                       | Help text under the control, linked with `aria-describedby`.                              |
| `error`         | `string`                                      | —                       | Validation message. Marks the field invalid and is linked with `aria-describedby`.        |
| `invalid`       | `boolean`                                     | `false`                 | Marks the field invalid without a message.                                                |
| `disabled`      | `boolean`                                     | `false`                 | Disables the control.                                                                     |
| `required`      | `boolean`                                     | `false`                 | Marks the field required, shows the required mark and makes the placeholder unselectable. |
| `placeholder`   | `string`                                      | `'Select…'`, translated | The empty first option. An empty string renders no placeholder option.                    |
| `leadingIcon`   | `string`                                      | —                       | Icon name before the value, resolved through the icon registry. `icon` overrides it.      |
| `icon`          | `ReactNode`                                   | —                       | Your own leading icon. Overrides `leadingIcon`.                                           |
| `children`      | `ReactNode`                                   | —                       | `<option>` and `<optgroup>` elements, rendered after `options`.                           |
| `classes`       | `Partial<Record<SelectPart, string>>`         | —                       | Extra classes per [part](#parts). `classes.root` is merged with `className`.              |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `autoComplete`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<select>`, and so does the `ref`. Select chooses one value: `multiple` isn't supported. For several values, use [Combobox](combobox.md) or [CheckboxGroup](checkbox-group.md).

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload       |
| ---------- | -------------- | --------------- | ------------- |
| `value`    | `defaultValue` | `onValueChange` | `V \| string` |

The payload is the matching `options` entry's value with its original type, or the string value of an `<option>` child or the placeholder (`''`).

## Callbacks

| Callback        | Payload       | Description                                                    |
| --------------- | ------------- | -------------------------------------------------------------- |
| `onValueChange` | `V \| string` | The selection changed. `''` means the placeholder is selected. |

Native listeners such as `onChange`, `onFocus` and `onBlur` go to the `<select>` and still run. `onChange` runs before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-select` class and the other parts carry a `data-part` attribute (with `data-scope="select"`), so you can also target them in CSS.

| Part        | Element  | Description                                                                         |
| ----------- | -------- | ----------------------------------------------------------------------------------- |
| `root`      | `div`    | The field, `.apui-select`. Carries `data-size`, `data-invalid` and `data-disabled`. |
| `label`     | `label`  | The visible label.                                                                  |
| `required`  | `span`   | The required mark. `aria-hidden`.                                                   |
| `box`       | `div`    | The bordered box around the icon, control and chevron.                              |
| `icon`      | `span`   | The leading icon. `aria-hidden`.                                                    |
| `control`   | `select` | The native select.                                                                  |
| `indicator` | `span`   | The chevron. `aria-hidden`.                                                         |
| `hint`      | `p`      | The help text.                                                                      |
| `error`     | `p`      | The error message, with an alert icon.                                              |

## Constants

### SELECT_DEFAULT_PLACEHOLDER

```ts
const SELECT_DEFAULT_PLACEHOLDER = 'Select…';
```

The English default for `placeholder`. Use it as the translation key, or as a base for your own text.

## Translated text

| Prop          | Default English |
| ------------- | --------------- |
| `placeholder` | `Select…`       |

Without `placeholder`, the text is looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every Select.

## Types

```ts
import type {
  SelectOption,
  SelectOptionGroup,
  SelectPart,
  SelectProps,
  SelectSize,
  SelectValue,
} from '@artisanpack-ui/react/form';
```

| Type                   | Description                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `SelectProps<V>`       | The component's props, including the native `<select>` attributes. `V` is the option value type. |
| `SelectValue`          | `string \| number`                                                                               |
| `SelectOption<V>`      | `string \| { value: V; label?: string; disabled?: boolean }`                                     |
| `SelectOptionGroup<V>` | `{ label: string; options: SelectOption<V>[] }`, rendered as an `<optgroup>`.                    |
| `SelectSize`           | `'sm' \| 'md' \| 'lg'`                                                                           |
| `SelectPart`           | The part names in the [Parts](#parts) table.                                                     |

## Accessibility

| Keys                              | Action                                     |
| --------------------------------- | ------------------------------------------ |
| `Tab`                             | Moves focus to the select.                 |
| `Space`, `Enter`, `Alt+ArrowDown` | Opens the native list (platform behavior). |
| `ArrowUp`, `ArrowDown`            | Moves through the options.                 |
| `Escape`                          | Closes the list and keeps the value.       |

- Uses the native `<select>`, so the platform supplies the listbox, keyboard and screen reader support.
- Give every Select a visible `label`, linked with `htmlFor` and `id`.
- The hint and error are linked to the control with `aria-describedby`. An error or `invalid` sets `aria-invalid="true"`.
- The placeholder is an empty option in the muted color, so it never looks like a value. It can't be chosen when `required`.
- The chevron doesn't mirror under right-to-left layouts. The icon and chevron swap sides with the text direction.
- Shows a visible focus ring on the box while the control has `:focus-visible`.

## Related

- [Select in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/select): anatomy, tokens and live examples.
- [Combobox](combobox.md) for searching a long list or choosing several values.
- [RadioGroup](radio-group.md) for a few options shown at once.
- [Form components](../form.md) for the behavior every form field shares.
