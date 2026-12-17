---
title: Toggle
menu_order: 250
meta_description: The React Toggle component. A switch for settings that take effect right away, with a label, description, colors and sizes.
---

# Toggle

A switch for settings that take effect right away, such as notifications or a public profile. It's a native checkbox with `role="switch"` over a drawn track, with a label, an optional description and error text. For a choice people confirm by submitting a form, use [Checkbox](checkbox.md).

```ts
import { Toggle } from '@artisanpack-ui/react/form';
// or
import { Toggle } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Toggle } from '@artisanpack-ui/react/form';

export function ReplyEmails() {
  const [notify, setNotify] = useState(true);

  return <Toggle label="Email me about replies" checked={notify} onCheckedChange={setNotify} />;
}
```

Toggle uses `checked`, not `value`, like a native checkbox. Name the setting in the label, not the state: "Email me about replies", not "On".

### Saving right away

A Toggle takes effect when it changes. Save the setting from `onCheckedChange`.

```tsx
import { useState } from 'react';
import { Toggle } from '@artisanpack-ui/react/form';

export function PublicProfile() {
  const [publicProfile, setPublicProfile] = useState(false);

  async function save(checked: boolean): Promise<void> {
    setPublicProfile(checked);
    await fetch('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify({ publicProfile: checked }),
    });
  }

  return (
    <Toggle
      label="Public profile"
      description="Anyone can see your listings and reviews."
      checked={publicProfile}
      onCheckedChange={save}
    />
  );
}
```

### Colors and sizes

`color` sets the track color when on.

```tsx
import { Toggle } from '@artisanpack-ui/react/form';

export function ToggleVariants() {
  return (
    <>
      <Toggle label="Autopay" color="success" defaultChecked />
      <Toggle label="Small" size="sm" />
      <Toggle label="Large" size="lg" />
    </>
  );
}
```

### Description, error and states

```tsx
import { Toggle } from '@artisanpack-ui/react/form';

export function ToggleStates() {
  return (
    <>
      <Toggle label="Beta features" description="Try new tools before they launch." />
      <Toggle label="Accept the terms" error="You need to accept the terms." required />
      <Toggle label="Beta features" disabled />
    </>
  );
}
```

`required` sets `required` on the control. Unlike other fields, Toggle shows no required mark.

## Props

| Prop              | Type                                                                                               | Default     | Description                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `checked`         | `boolean`                                                                                          | —           | Whether it's on (controlled). Emitted as `data-state`.                                |
| `defaultChecked`  | `boolean`                                                                                          | `false`     | The initial state of an uncontrolled toggle.                                          |
| `onCheckedChange` | `(checked: boolean) => void`                                                                       | —           | Called with the new state. The native `onChange` still fires.                         |
| `size`            | `'sm' \| 'md' \| 'lg'`                                                                             | `'md'`      | Track size. Emitted as `data-size`.                                                   |
| `color`           | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'` | The track color when on. Emitted as `data-color`.                                     |
| `label`           | `ReactNode`                                                                                        | —           | The visible label. Name the setting, not the state. Without it, pass an `aria-label`. |
| `description`     | `ReactNode`                                                                                        | —           | Supporting text under the label, linked with `aria-describedby`.                      |
| `error`           | `string`                                                                                           | —           | Validation message. Marks it invalid and is linked with `aria-describedby`.           |
| `invalid`         | `boolean`                                                                                          | `false`     | Marks it invalid without a message.                                                   |
| `disabled`        | `boolean`                                                                                          | `false`     | Disables the control.                                                                 |
| `required`        | `boolean`                                                                                          | `false`     | Sets `required` on the control.                                                       |
| `classes`         | `Partial<Record<TogglePart, string>>`                                                              | —           | Extra classes per [part](#parts). `classes.root` is merged with `className`.          |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `value`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<input>`, and so does the `ref`. The description and error ids are built from the control's id (`<id>-description`, `<id>-error`), and your own `aria-describedby` is kept after them.

## Controlled and uncontrolled

| Value prop | Default prop     | Change callback   | Payload   |
| ---------- | ---------------- | ----------------- | --------- |
| `checked`  | `defaultChecked` | `onCheckedChange` | `boolean` |

An uncontrolled Toggle follows its form's reset.

## Callbacks

| Callback          | Payload   | Description                      |
| ----------------- | --------- | -------------------------------- |
| `onCheckedChange` | `boolean` | The toggle was turned on or off. |

Native listeners such as `onChange`, `onFocus` and `onBlur` go to the `<input>` and still run. `onChange` runs before `onCheckedChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-toggle` class and the other parts carry a `data-part` attribute (with `data-scope="toggle"`), so you can also target them in CSS.

| Part          | Element | Description                                                                                                     |
| ------------- | ------- | --------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`   | The field, `.apui-toggle`. Carries `data-size`, `data-color`, `data-state`, `data-invalid` and `data-disabled`. |
| `track`       | `span`  | The drawn track around the control and thumb.                                                                   |
| `control`     | `input` | The native checkbox, `role="switch"`, laid over the track.                                                      |
| `thumb`       | `span`  | The drawn thumb. `aria-hidden`.                                                                                 |
| `label`       | `label` | The visible label.                                                                                              |
| `description` | `p`     | The supporting text.                                                                                            |
| `error`       | `p`     | The error message, with an alert icon.                                                                          |

## Types

```ts
import type { ToggleColor, TogglePart, ToggleProps, ToggleSize } from '@artisanpack-ui/react/form';
```

| Type          | Description                                                                                        |
| ------------- | -------------------------------------------------------------------------------------------------- |
| `ToggleProps` | The component's props, including the native `<input>` attributes.                                  |
| `ToggleSize`  | `'sm' \| 'md' \| 'lg'`                                                                             |
| `ToggleColor` | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` |
| `TogglePart`  | `'root' \| 'track' \| 'control' \| 'thumb' \| 'label' \| 'description' \| 'error'`                 |

## Accessibility

| Keys    | Action              |
| ------- | ------------------- |
| `Space` | Turns it on or off. |

- A native checkbox with `role="switch"` stays in the DOM over the track, so the platform handles the keyboard and screen readers.
- Give every Toggle a `label`, linked with `htmlFor` and `id`. The description and error are linked with `aria-describedby`.
- An error or `invalid` sets `aria-invalid="true"` on the control. The error is text, never color alone.
- Off keeps a 3:1 outline, so the control is visible without color. On fills with the color.
- The thumb moves toward the logical end, so it mirrors under right-to-left layouts. Its motion is removed under `prefers-reduced-motion`.
- Disabled uses the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on the track while the control has `:focus-visible`.

## Related

- [Toggle in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/toggle): anatomy, tokens and live examples.
- [Checkbox](checkbox.md) for choices in a form that people submit.
- [SegmentedControl](segmented-control.md) for a setting with more than two values.
- [ThemeToggle](../utility/theme-toggle.md) for switching the color theme.
