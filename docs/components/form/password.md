---
title: Password
menu_order: 150
meta_description: The React Password component. A password field with a reveal button, strength meter and live requirements, with every prop and part.
---

# Password

A password field in the same anatomy as [Input](input.md): a label, a box with an optional leading icon, a reveal button, hint and error text. It can also show a strength meter and a list of requirements that are checked as people type. Use it for sign-in, sign-up and password reset forms.

```ts
import { Password } from '@artisanpack-ui/react/form';
// or
import { Password } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Password } from '@artisanpack-ui/react/form';

export function SignInPassword() {
  const [password, setPassword] = useState('');

  return (
    <Password
      label="Password"
      name="password"
      leadingIcon="lock"
      value={password}
      onValueChange={setPassword}
    />
  );
}
```

### Sign-up and reset forms

Set `autocomplete="new-password"` on forms where people choose a new password, so password managers offer to generate one. Add `strengthMeter` and `requirements` to guide them.

Each requirement has a `label` and a `pattern`, a regular expression source the value must match. Patterns run with the `u` flag. An invalid pattern always counts as not met.

```tsx
import { useState } from 'react';
import { Password, type PasswordRequirement } from '@artisanpack-ui/react/form';

const requirements: PasswordRequirement[] = [
  { label: 'At least 12 characters', pattern: '.{12,}' },
  { label: 'One number', pattern: '\\d' },
  { label: 'One symbol', pattern: '[^A-Za-z0-9]' },
];

export function NewPassword() {
  const [password, setPassword] = useState('');

  return (
    <Password
      label="New password"
      autocomplete="new-password"
      strengthMeter
      requirements={requirements}
      value={password}
      onValueChange={setPassword}
    />
  );
}
```

The requirements only guide people. Validate the password again on the server.

### Strength meter

The meter has four segments and a level name: Weak, Fair, Good or Strong. The level comes from [`passwordStrength`](#passwordstrength), which scores the same way in every stack. An empty value is level 0 and shows no level name.

### Reveal button

The reveal button switches the control between `type="password"` and `type="text"`. Its accessible name stays the same and `aria-pressed` carries the state, so screen readers announce "Show password, pressed" rather than a label that changes. Set the name with `revealLabel`. It defaults to the translated "Show password".

```tsx
import { Password } from '@artisanpack-ui/react/form';

export function ApiKeyField() {
  return <Password label="API key" revealLabel="Show API key" />;
}
```

The AI [SettingsPage](../ai/settings-page.md) passes its `apiKeyReveal` text through to this prop.

### Hint, error and states

```tsx
import { Password } from '@artisanpack-ui/react/form';

export function PasswordStates() {
  return (
    <>
      <Password label="Password" hint="Use the password you signed up with." />
      <Password label="Password" error="The password is incorrect." />
      <Password label="Password" disabled />
      <Password label="Password" size="sm" />
    </>
  );
}
```

## Props

| Prop            | Type                                    | Default                       | Description                                                                                                       |
| --------------- | --------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `value`         | `string`                                | —                             | The value of a controlled password.                                                                               |
| `defaultValue`  | `string`                                | —                             | The initial value of an uncontrolled password.                                                                    |
| `onValueChange` | `(value: string) => void`               | —                             | Called with the new value on every change. The native `onChange` still fires.                                     |
| `size`          | `'sm' \| 'md' \| 'lg'`                  | `'md'`                        | Control height. Emitted as `data-size`.                                                                           |
| `autocomplete`  | `'current-password' \| 'new-password'`  | `'current-password'`          | The autocomplete hint. Use `new-password` on sign-up and reset forms. The native `autoComplete` works too.        |
| `label`         | `ReactNode`                             | —                             | The visible label, linked to the control. Without it, pass an `aria-label`.                                       |
| `hint`          | `ReactNode`                             | —                             | Help text under the box, linked with `aria-describedby`.                                                          |
| `error`         | `string`                                | —                             | Validation message. Marks the field invalid and is linked with `aria-describedby`.                                |
| `invalid`       | `boolean`                               | `false`                       | Marks the field invalid without a message.                                                                        |
| `disabled`      | `boolean`                               | `false`                       | Disables the control and the reveal button.                                                                       |
| `readonly`      | `boolean`                               | `false`                       | Makes the control read-only. It stays focusable. The native `readOnly` works too.                                 |
| `required`      | `boolean`                               | `false`                       | Marks the field required and shows the required mark.                                                             |
| `placeholder`   | `string`                                | —                             | Placeholder text. Never a replacement for the label.                                                              |
| `leadingIcon`   | `string`                                | —                             | Icon name before the value, such as `lock`. `icon` overrides it.                                                  |
| `icon`          | `ReactNode`                             | —                             | Your own leading icon. Overrides `leadingIcon`. Rendered inside the `aria-hidden` icon part.                      |
| `strengthMeter` | `boolean`                               | `false`                       | Shows the strength meter and its level name.                                                                      |
| `requirements`  | `PasswordRequirement[]`                 | —                             | Rules shown under the box and checked as people type.                                                             |
| `revealLabel`   | `string`                                | `'Show password'`, translated | The reveal button's accessible name. It doesn't change when the value is shown; `aria-pressed` carries the state. |
| `labels`        | `Partial<PasswordLabels>`               | —                             | Built-in text for the meter and requirement states. Keys you leave out keep their translated defaults.            |
| `classes`       | `Partial<Record<PasswordPart, string>>` | —                             | Extra classes per [part](#parts), such as `{ box: 'shadow-sm' }`. `classes.root` is merged with `className`.      |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<input>`, and so does the `ref`. An `id` you pass replaces the generated one, and an `aria-describedby` you pass is added after the hint, requirements and error ids. `type` isn't a prop: the reveal button sets it.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `string` |

Uncontrolled, Password keeps its own value, so the meter and requirements still update as people type.

## Callbacks

| Callback        | Payload  | Description                                    |
| --------------- | -------- | ---------------------------------------------- |
| `onValueChange` | `string` | The value changed. Fires on every input event. |

Native listeners such as `onChange`, `onBlur` and `onKeyDown` go to the `<input>` and still run. `onChange` runs before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-password` class and the other parts carry a `data-part` attribute (with `data-scope="password"`), so you can also target them in CSS.

| Part            | Element  | Description                                                                                            |
| --------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `root`          | `div`    | The field, `.apui-password`. Carries `data-size`, `data-invalid`, `data-disabled` and `data-readonly`. |
| `label`         | `label`  | The visible label.                                                                                     |
| `required`      | `span`   | The required mark. `aria-hidden`.                                                                      |
| `box`           | `div`    | The bordered box around the icon, control and reveal button.                                           |
| `icon`          | `span`   | The leading icon. `aria-hidden`.                                                                       |
| `control`       | `input`  | The native input.                                                                                      |
| `reveal`        | `button` | The reveal toggle, with `aria-pressed` and `aria-controls`.                                            |
| `strength`      | `div`    | The meter. `aria-hidden`, with `data-level` from `0` to `4`.                                           |
| `segment`       | `span`   | One of the meter's four segments.                                                                      |
| `strengthLabel` | `div`    | The "Strength" text and the level name; the level name is a polite live region.                        |
| `requirements`  | `ul`     | The requirement list, linked to the control with `aria-describedby`. Its id is `<id>-requirements`.    |
| `requirement`   | `li`     | One requirement. Carries `data-met` when the value matches.                                            |
| `hint`          | `p`      | The hint text.                                                                                         |
| `error`         | `p`      | The error text with its icon.                                                                          |

## Functions

### passwordStrength

```ts
function passwordStrength(value: string): 0 | 1 | 2 | 3 | 4;
```

The strength level the meter shows, the same in every stack. An empty string is `0`. Otherwise the value gets one point each for 8 or more characters, 12 or more characters, mixed upper and lower case, a digit and a symbol (anything other than `A–Z`, `a–z` and `0–9`). The level is the points minus one, kept between 1 and 4.

| Parameter | Type     | Description            |
| --------- | -------- | ---------------------- |
| `value`   | `string` | The password to score. |

Returns the level: `0` empty, `1` weak, `2` fair, `3` good, `4` strong.

```ts
import { passwordStrength } from '@artisanpack-ui/react/form';

passwordStrength(''); // 0
passwordStrength('hunter2'); // 1: a digit only
passwordStrength('Tr0ub4dor&3xyz'); // 4
```

## Constants

### PASSWORD_LABELS

```ts
const PASSWORD_LABELS: PasswordLabels;
```

The English defaults for `labels`: `{ strength: 'Strength', weak: 'Weak', fair: 'Fair', good: 'Good', strong: 'Strong', met: 'Met', unmet: 'Not met' }`. Spread it to build your own set, or use it as the keys for a translation catalogue.

```ts
import { PASSWORD_LABELS } from '@artisanpack-ui/react/form';

const labels = { ...PASSWORD_LABELS, strength: 'Password strength' };
```

## Translated text

| Text               | Prop                                                         | Default English                    |
| ------------------ | ------------------------------------------------------------ | ---------------------------------- |
| Reveal button name | `revealLabel`                                                | `Show password`                    |
| Meter label        | `labels.strength`                                            | `Strength`                         |
| Level names        | `labels.weak`, `labels.fair`, `labels.good`, `labels.strong` | `Weak`, `Fair`, `Good`, `Strong`   |
| Requirement states | `labels.met`, `labels.unmet`                                 | `Met`, `Not met` (visually hidden) |

The props override the text for one field. Without them, the English strings are looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every Password.

```tsx
import { Password } from '@artisanpack-ui/react/form';

export function SpanishPassword() {
  return (
    <Password
      label="Contraseña"
      revealLabel="Mostrar contraseña"
      strengthMeter
      labels={{
        strength: 'Seguridad',
        weak: 'Débil',
        fair: 'Regular',
        good: 'Buena',
        strong: 'Fuerte',
      }}
    />
  );
}
```

## Types

```ts
import type {
  PasswordLabels,
  PasswordPart,
  PasswordProps,
  PasswordRequirement,
  PasswordSize,
} from '@artisanpack-ui/react/form';
```

| Type                  | Description                                                                         |
| --------------------- | ----------------------------------------------------------------------------------- |
| `PasswordProps`       | The component's props, including the native `<input>` attributes.                   |
| `PasswordSize`        | `'sm' \| 'md' \| 'lg'`                                                              |
| `PasswordRequirement` | `{ label: ReactNode; pattern: string }`                                             |
| `PasswordLabels`      | The built-in text: `strength`, `weak`, `fair`, `good`, `strong`, `met` and `unmet`. |
| `PasswordPart`        | The part names in the [Parts](#parts) table.                                        |

## Accessibility

| Keys              | Action                                                 |
| ----------------- | ------------------------------------------------------ |
| `Tab`             | Moves focus to the control, then to the reveal button. |
| `Enter` / `Space` | On the reveal button: shows or hides the value.        |

- Give every Password a visible `label`, or an `aria-label` when the context names it. A placeholder never replaces the label.
- The reveal button keeps one name and toggles `aria-pressed`. Translate the name with `revealLabel`.
- The meter is `aria-hidden`. The level name is text in a polite live region, so strength is never shown by color alone.
- Each requirement says whether it is met in visually hidden text ("Met" or "Not met"), not only with the check or cross icon.
- The hint, requirements and error are linked to the control with `aria-describedby`. An error or `invalid` sets `aria-invalid="true"`.
- Password never blocks paste, so password managers work.
- Shows a visible focus ring on the box while the control has `:focus-visible`, and on the reveal button.

## Related

- [Password in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/password): anatomy, tokens and live examples.
- [Input](input.md) for other single-line text.
- [Pin](pin.md) for one-time codes.
- [Form](form-component.md) for submit handling and validation.
- [Form components](../form.md) for the behavior every form field shares.
