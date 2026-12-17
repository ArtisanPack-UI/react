---
title: Pin
menu_order: 160
meta_description: The React Pin component. A row of single-character cells for one-time codes, with paste, SMS autofill, masking and grouping.
---

# Pin

A row of single-character cells for one-time codes and PINs. One native input with `autocomplete="one-time-code"` lies over the cells and holds the whole code, so SMS autofill, paste and screen readers see a single field. Use it for verification codes, recovery codes and short numeric PINs.

```ts
import { Pin } from '@artisanpack-ui/react/form';
// or
import { Pin } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Pin } from '@artisanpack-ui/react/form';

export function VerificationCode() {
  const [code, setCode] = useState('');

  function verify(value: string): void {
    // Send the code to the server.
  }

  return <Pin label="Verification code" value={code} onValueChange={setCode} onComplete={verify} />;
}
```

### Completing the code

`onComplete` fires with the code when every cell is filled, whether by typing, paste or SMS autofill. It fires once per change that fills the last cell, so you can submit from it.

### Length and grouping

`length` sets the number of cells. `groupSize` draws a separator after every that many cells, such as `3` for a 3 + 3 code. No separator follows the last cell.

```tsx
import { Pin } from '@artisanpack-ui/react/form';

export function GroupedCodes() {
  return (
    <>
      <Pin label="Verification code" groupSize={3} />
      <Pin label="Card PIN" length={4} />
    </>
  );
}
```

### Allowed characters

`type="numeric"` (the default) allows digits, sets `inputMode="numeric"` and `pattern="[0-9]*"`, so phones show the number pad. `type="alphanumeric"` allows the letters `A–Z`, `a–z` and the digits. Characters the type doesn't allow are dropped as people type or paste, and the code is cut to `length`. A paste goes in at the cursor and replaces any selected characters.

```tsx
import { Pin } from '@artisanpack-ui/react/form';

export function RecoveryCode() {
  return <Pin label="Recovery code" type="alphanumeric" length={8} groupSize={4} />;
}
```

### Masking

`mask` shows a dot for each character and makes the control a password input.

```tsx
import { Pin } from '@artisanpack-ui/react/form';

export function MaskedPin() {
  return <Pin label="PIN" length={4} mask />;
}
```

### Hint, error and states

```tsx
import { Pin } from '@artisanpack-ui/react/form';

export function PinStates() {
  return (
    <>
      <Pin label="Verification code" hint="We sent a 6-digit code to your phone." />
      <Pin label="Verification code" error="That code has expired. Request a new one." />
      <Pin label="Verification code" size="sm" disabled />
    </>
  );
}
```

### Form reset

An uncontrolled Pin follows its form's reset: when the `<form>` resets, the cells clear (or go back to `defaultValue`) with the native input.

## Props

| Prop            | Type                               | Default     | Description                                                                       |
| --------------- | ---------------------------------- | ----------- | --------------------------------------------------------------------------------- |
| `value`         | `string`                           | —           | The code of a controlled pin.                                                     |
| `defaultValue`  | `string`                           | —           | The initial code of an uncontrolled pin.                                          |
| `onValueChange` | `(value: string) => void`          | —           | Called with the filtered code on every change. The native `onChange` still fires. |
| `onComplete`    | `(value: string) => void`          | —           | Called with the code once every cell is filled.                                   |
| `length`        | `number`                           | `6`         | The number of cells, and the input's `maxLength`.                                 |
| `type`          | `'numeric' \| 'alphanumeric'`      | `'numeric'` | The characters allowed.                                                           |
| `mask`          | `boolean`                          | `false`     | Shows a dot for each character and makes the control a password input.            |
| `groupSize`     | `number`                           | —           | Draws a separator after every `groupSize` cells.                                  |
| `size`          | `'sm' \| 'md'`                     | `'md'`      | Cell size. Emitted as `data-size`.                                                |
| `label`         | `ReactNode`                        | —           | The visible label, linked to the control. Without it, pass an `aria-label`.       |
| `hint`          | `ReactNode`                        | —           | Help text under the cells, linked with `aria-describedby`.                        |
| `error`         | `string`                           | —           | Validation message. Marks the code invalid and is linked with `aria-describedby`. |
| `invalid`       | `boolean`                          | `false`     | Marks the code invalid without a message.                                         |
| `disabled`      | `boolean`                          | `false`     | Disables the control.                                                             |
| `required`      | `boolean`                          | `false`     | Marks the code required and shows the required mark.                              |
| `classes`       | `Partial<Record<PinPart, string>>` | —           | Extra classes per [part](#parts). `classes.root` is merged with `className`.      |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<input>`, and so does the `ref`. Pin sets `autoComplete="one-time-code"`, `inputMode`, `pattern` and `maxLength` itself, and those win over yours. `autoCapitalize="off"` and `spellCheck={false}` are defaults you can override. Your own `onPaste` runs first; call `event.preventDefault()` in it to handle the paste yourself.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `string` |

The payload is already filtered for `type` and cut to `length`. Pin doesn't filter a `value` you pass in, so keep it to the allowed characters.

## Callbacks

| Callback        | Payload  | Description                                        |
| --------------- | -------- | -------------------------------------------------- |
| `onValueChange` | `string` | The code changed, by typing, paste or autofill.    |
| `onComplete`    | `string` | Every cell is filled. Fires after `onValueChange`. |

Native listeners such as `onChange`, `onPaste`, `onFocus` and `onBlur` go to the `<input>` and still run. `onChange` sees the filtered value. A paste that Pin handles doesn't fire `onChange`, only `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-pin` class and the other parts carry a `data-part` attribute (with `data-scope="pin"`), so you can also target them in CSS.

| Part        | Element | Description                                                                                           |
| ----------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `root`      | `div`   | The field, `.apui-pin`. Carries `data-size`, `data-invalid` and `data-disabled`.                      |
| `label`     | `label` | The visible label.                                                                                    |
| `required`  | `span`  | The required mark. `aria-hidden`.                                                                     |
| `cells`     | `div`   | The row that holds the control and the cells.                                                         |
| `control`   | `input` | The native input that holds the code, laid over the cells.                                            |
| `cell`      | `span`  | One character cell. `aria-hidden`. Carries `data-filled` and, on the next one to fill, `data-active`. |
| `separator` | `span`  | The gap between groups. `aria-hidden`.                                                                |
| `hint`      | `p`     | The help text.                                                                                        |
| `error`     | `p`     | The error message, with an alert icon.                                                                |

## Types

```ts
import type { PinPart, PinProps, PinSize, PinType } from '@artisanpack-ui/react/form';
```

| Type       | Description                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------- |
| `PinProps` | The component's props, including the native `<input>` attributes.                                       |
| `PinSize`  | `'sm' \| 'md'`                                                                                          |
| `PinType`  | `'numeric' \| 'alphanumeric'`                                                                           |
| `PinPart`  | `'root' \| 'label' \| 'required' \| 'cells' \| 'control' \| 'cell' \| 'separator' \| 'hint' \| 'error'` |

## Accessibility

| Keys        | Action                                               |
| ----------- | ---------------------------------------------------- |
| `Tab`       | Moves focus to the code. Typing fills the next cell. |
| `Backspace` | Clears the last character.                           |

- One native input holds the whole code, so SMS autofill, paste and screen readers treat it as one field. The cells are `aria-hidden` mirrors.
- Give every Pin a visible `label`, or an `aria-label`. The hint and error are linked with `aria-describedby`.
- An error or `invalid` sets `aria-invalid="true"` on the control. The error is text, never color alone.
- Don't clear the code on error without saying so in the error text.
- Shows a visible focus ring on the active cell while the control has `:focus-visible`.

## Related

- [Pin in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/pin): anatomy, tokens and live examples.
- [Password](password.md) for passwords.
- [Input](input.md) for other single-line text.
- [Form components](../form.md) for the behavior every form field shares.
