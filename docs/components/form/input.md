---
title: Input
menu_order: 130
meta_description: The React Input component. A single-line text field with label, hint, error, prefix, suffix and icons, with every prop, callback and part.
---

# Input

A single-line text field. It renders a visible label, a box around the native `<input>` with optional prefix, suffix and icons, and hint and error text under it. Use it for names, emails, URLs, numbers and any other short text.

```ts
import { Input } from '@artisanpack-ui/react/form';
// or
import { Input } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Input } from '@artisanpack-ui/react/form';

export function EmailField() {
  const [email, setEmail] = useState('');

  return (
    <Input
      label="Email"
      type="email"
      name="email"
      hint="We never share it."
      value={email}
      onValueChange={setEmail}
    />
  );
}
```

### Types

`type` is passed to the native input, so any text-like type works: `text`, `email`, `url`, `search`, `tel`, `number` and `password`. For passwords with a reveal button and a strength meter, use [Password](password.md).

```tsx
import { Input } from '@artisanpack-ui/react/form';

export function ContactFields() {
  return (
    <>
      <Input label="Website" type="url" placeholder="https://example.com" />
      <Input label="Phone" type="tel" autoComplete="tel" />
    </>
  );
}
```

### Numbers

`value` and `onValueChange` always carry the input's string value, also for `type="number"`. Keep a string in state, or convert the value yourself:

```tsx
import { useState } from 'react';
import { Input } from '@artisanpack-ui/react/form';

export function BedroomsField() {
  const [bedrooms, setBedrooms] = useState(2);

  return (
    <Input
      label="Bedrooms"
      type="number"
      min={0}
      value={String(bedrooms)}
      onValueChange={(value) => setBedrooms(Number(value))}
    />
  );
}
```

### Prefix, suffix and icons

`prefix` and `suffix` put content inside the box, before and after the value. They take any node, so text or markup both work. `leadingIcon` and `trailingIcon` take names from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). They sit at the logical start and end, so they swap sides in right-to-left layouts. The `icon` and `iconEnd` props take your own node and override the names.

```tsx
import { Input } from '@artisanpack-ui/react/form';

export function DecoratedFields() {
  return (
    <>
      <Input label="Price" prefix="$" suffix="USD" />
      <Input label="Recipient" leadingIcon="mail" />
      <Input label="Search" type="search" trailingIcon="search" />
    </>
  );
}
```

### Hint, error and states

`hint` adds help text under the box. `error` adds the message after the hint, marks the field invalid and sets `aria-invalid="true"` on the control. Use `invalid` to mark the field without a message, for example when a [ValidationSummary](validation-summary.md) already names the problem.

```tsx
import { Input } from '@artisanpack-ui/react/form';

export function FieldStates() {
  return (
    <>
      <Input label="Name" required error="Enter your name." />
      <Input label="Account ID" defaultValue="ACC-1042" readonly />
      <Input label="Promo code" disabled />
    </>
  );
}
```

`required` sets `required` on the control and shows a `*` after the label. The mark is `aria-hidden`, since screen readers already announce the native `required`. `readonly` and the native `readOnly` both work.

## Props

| Prop            | Type                                 | Default  | Description                                                                                                        |
| --------------- | ------------------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `value`         | `string`                             | —        | The value of a controlled input.                                                                                   |
| `defaultValue`  | `string`                             | —        | The initial value of an uncontrolled input.                                                                        |
| `onValueChange` | `(value: string) => void`            | —        | Called with the new value on every change. The native `onChange` still fires.                                      |
| `type`          | `string`                             | `'text'` | The native input type, such as `email`, `url`, `search` or `number`.                                               |
| `size`          | `'sm' \| 'md' \| 'lg'`               | `'md'`   | Control height. Emitted as `data-size`.                                                                            |
| `label`         | `ReactNode`                          | —        | The visible label, linked to the control with `htmlFor`/`id`. Without it, pass an `aria-label`.                    |
| `hint`          | `ReactNode`                          | —        | Help text under the control, linked with `aria-describedby`.                                                       |
| `error`         | `string`                             | —        | Validation message. Marks the field invalid and is linked with `aria-describedby`.                                 |
| `invalid`       | `boolean`                            | `false`  | Marks the field invalid without a message.                                                                         |
| `disabled`      | `boolean`                            | `false`  | Disables the control.                                                                                              |
| `readonly`      | `boolean`                            | `false`  | Makes the control read-only. It stays focusable. The native `readOnly` works too.                                  |
| `required`      | `boolean`                            | `false`  | Sets `required` on the control and shows the required mark.                                                        |
| `placeholder`   | `string`                             | —        | Placeholder text. Never a replacement for the label.                                                               |
| `prefix`        | `ReactNode`                          | —        | Content inside the box before the value, such as a currency or `https://`.                                         |
| `suffix`        | `ReactNode`                          | —        | Content inside the box after the value, such as a unit.                                                            |
| `leadingIcon`   | `string`                             | —        | Icon name before the value, resolved through the icon registry. `icon` overrides it.                               |
| `trailingIcon`  | `string`                             | —        | Icon name after the value, resolved through the icon registry. `iconEnd` overrides it.                             |
| `icon`          | `ReactNode`                          | —        | Your own leading icon. Overrides `leadingIcon`.                                                                    |
| `iconEnd`       | `ReactNode`                          | —        | Your own trailing icon. Overrides `trailingIcon`.                                                                  |
| `classes`       | `Partial<Record<InputPart, string>>` | —        | Extra classes per [part](#parts), such as `{ label: 'font-semibold' }`. `classes.root` is merged with `className`. |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `autoComplete`, `min`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<input>`, and so does the `ref`. An `id` you pass becomes the control's id, and the hint and error ids are built from it (`<id>-hint`, `<id>-error`). Your own `aria-describedby` is kept and added after them.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `string` |

The payload is always a string, even for `type="number"`. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback        | Payload  | Description                                      |
| --------------- | -------- | ------------------------------------------------ |
| `onValueChange` | `string` | The value changed. Fires on every `input` event. |

Native listeners such as `onChange`, `onInput`, `onFocus` and `onBlur` go to the `<input>` and still run. `onChange` runs before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-input` class and the other parts carry a `data-part` attribute (with `data-scope="input"`), so you can also target them in CSS.

| Part       | Element | Description                                                                                         |
| ---------- | ------- | --------------------------------------------------------------------------------------------------- |
| `root`     | `div`   | The field, `.apui-input`. Carries `data-size`, `data-invalid`, `data-disabled` and `data-readonly`. |
| `label`    | `label` | The visible label.                                                                                  |
| `required` | `span`  | The `*` mark inside the label. `aria-hidden`.                                                       |
| `box`      | `div`   | The bordered box around the control, prefix, suffix and icons.                                      |
| `icon`     | `span`  | The leading icon. `aria-hidden`.                                                                    |
| `prefix`   | `span`  | The prefix content.                                                                                 |
| `control`  | `input` | The native input.                                                                                   |
| `suffix`   | `span`  | The suffix content.                                                                                 |
| `iconEnd`  | `span`  | The trailing icon. `aria-hidden`.                                                                   |
| `hint`     | `p`     | The help text.                                                                                      |
| `error`    | `p`     | The error message, with an alert icon.                                                              |

## Types

```ts
import type { InputPart, InputProps, InputSize } from '@artisanpack-ui/react/form';
```

| Type         | Description                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `InputProps` | The component's props, including the native `<input>` attributes.                                                           |
| `InputSize`  | `'sm' \| 'md' \| 'lg'`                                                                                                      |
| `InputPart`  | `'root' \| 'label' \| 'required' \| 'box' \| 'icon' \| 'prefix' \| 'control' \| 'suffix' \| 'iconEnd' \| 'hint' \| 'error'` |

## Accessibility

| Keys  | Action                                              |
| ----- | --------------------------------------------------- |
| `Tab` | Moves focus to the control. Typing edits the value. |

- Give every Input a visible `label`. A placeholder never replaces it. Without a label, pass an `aria-label`.
- The label is linked with `htmlFor`/`id`; hint and error are linked to the control with `aria-describedby`.
- Invalid sets `aria-invalid="true"` on the control, and the error is text with an icon, never color alone. Your own `aria-invalid` is kept while the field isn't invalid.
- The error isn't a live region. After a failed submit, move focus to the first invalid field or show a [ValidationSummary](validation-summary.md).
- Disabled styling uses the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on the box while the control has `:focus-visible`.

## Related

- [Input in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/input): anatomy, tokens and live examples.
- [Textarea](textarea.md) for multi-line text.
- [Password](password.md) for passwords.
- [Combobox](combobox.md) to choose from a filtered list.
- [Form components](../form.md) for the behavior every form field shares.
