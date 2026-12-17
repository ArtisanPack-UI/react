---
title: Checkbox
menu_order: 20
meta_description: The React Checkbox component. One option on or off, with an indeterminate state, description and error, with every prop and part.
---

# Checkbox

Turns one option on or off. It renders a native `<input type="checkbox">` inside a styled box, a label, and optional description and error text. It also has an indeterminate (mixed) state for "select all" rows. Use it in forms that are submitted; for a setting that applies at once, use [Toggle](toggle.md).

```ts
import { Checkbox } from '@artisanpack-ui/react/form';
// or
import { Checkbox } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Checkbox } from '@artisanpack-ui/react/form';

export function Subscribe() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <Checkbox
      label="Email me about new offers"
      name="subscribed"
      checked={subscribed}
      onCheckedChange={setSubscribed}
    />
  );
}
```

Checkbox is controlled with `checked` and `onCheckedChange`, not `value`: `value` is the native attribute that's submitted when the box is checked.

### Description and error

`description` adds supporting text under the label. `error` adds a message, marks the checkbox invalid and sets `aria-invalid="true"`. Both are linked to the control with `aria-describedby`.

```tsx
import { Checkbox } from '@artisanpack-ui/react/form';

export function Terms() {
  return (
    <Checkbox
      label="I accept the terms"
      description="You can read them in a new tab."
      error="Accept the terms to continue."
      required
    />
  );
}
```

`required` sets the native `required` attribute, for example for consent. Unlike the text fields, a Checkbox shows no required mark.

### Indeterminate

`indeterminate` shows the mixed state and sets the native `indeterminate` property, which screen readers announce as "mixed". It wins over `checked`. When the user clicks a mixed checkbox, the browser would clear the state; Checkbox keeps it until you change the prop, so update it in your `onCheckedChange` handler.

```tsx
import { useState } from 'react';
import { Checkbox } from '@artisanpack-ui/react/form';

export function Rooms() {
  const [rooms, setRooms] = useState([
    { id: 1, name: 'Kitchen', done: true },
    { id: 2, name: 'Bathroom', done: false },
  ]);
  const all = rooms.every((room) => room.done);
  const some = rooms.some((room) => room.done);

  return (
    <>
      <Checkbox
        label="All rooms cleaned"
        checked={all}
        indeterminate={some && !all}
        onCheckedChange={(checked) => setRooms(rooms.map((room) => ({ ...room, done: checked })))}
      />
      {rooms.map((room) => (
        <Checkbox
          key={room.id}
          label={room.name}
          checked={room.done}
          onCheckedChange={(checked) =>
            setRooms(rooms.map((item) => (item.id === room.id ? { ...item, done: checked } : item)))
          }
        />
      ))}
    </>
  );
}
```

For a list of options with select all built in, use [CheckboxGroup](checkbox-group.md).

## Props

| Prop              | Type                                    | Default | Description                                                                                                      |
| ----------------- | --------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `checked`         | `boolean`                               | —       | Whether it's checked (controlled). Emitted as `data-state` on the root.                                          |
| `defaultChecked`  | `boolean`                               | `false` | The initial state of an uncontrolled checkbox.                                                                   |
| `onCheckedChange` | `(checked: boolean) => void`            | —       | Called with the new checked state. The native `onChange` still fires.                                            |
| `indeterminate`   | `boolean`                               | `false` | Shows the mixed state and sets the native `indeterminate` property. Wins over `checked`.                         |
| `label`           | `ReactNode`                             | —       | The visible label, linked to the control. Without it, pass an `aria-label`.                                      |
| `description`     | `ReactNode`                             | —       | Supporting text under the label, linked with `aria-describedby`.                                                 |
| `error`           | `string`                                | —       | Validation message. Marks it invalid and is linked with `aria-describedby`.                                      |
| `invalid`         | `boolean`                               | `false` | Marks it invalid without a message.                                                                              |
| `disabled`        | `boolean`                               | `false` | Disables the control.                                                                                            |
| `required`        | `boolean`                               | `false` | Sets `required` on the control, such as consent to terms. No visual mark.                                        |
| `classes`         | `Partial<Record<CheckboxPart, string>>` | —       | Extra classes per [part](#parts), such as `{ label: 'font-medium' }`. `classes.root` is merged with `className`. |

`className` goes to the root `<div>`. Every other native attribute, including `id`, `name`, `value`, `aria-*`, `data-*` and listeners such as `onChange` and `onFocus`, goes to the native `<input type="checkbox">`, and so does the `ref`. An `id` you pass becomes the control's id, and the description and error ids are built from it (`<id>-description`, `<id>-error`). Your own `aria-describedby` is kept and added after them.

## Controlled and uncontrolled

| Value prop | Default prop     | Change callback   | Payload   |
| ---------- | ---------------- | ----------------- | --------- |
| `checked`  | `defaultChecked` | `onCheckedChange` | `boolean` |

An uncontrolled checkbox follows its form's reset. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback          | Payload   | Description                    |
| ----------------- | --------- | ------------------------------ |
| `onCheckedChange` | `boolean` | The user toggled the checkbox. |

The native `onChange`, `onFocus` and other listeners pass through to the `<input>`; `onChange` runs before `onCheckedChange`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-checkbox` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part          | Element | Description                                                                                                                           |
| ------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`   | The checkbox, `.apui-checkbox`. Carries `data-state` (`checked`, `unchecked` or `indeterminate`), `data-invalid` and `data-disabled`. |
| `box`         | `span`  | The visible box that holds the control and indicator.                                                                                 |
| `control`     | `input` | The native checkbox, visually hidden over the box.                                                                                    |
| `indicator`   | `span`  | The check and minus glyphs. `aria-hidden`.                                                                                            |
| `label`       | `label` | The visible label.                                                                                                                    |
| `description` | `p`     | The supporting text.                                                                                                                  |
| `error`       | `p`     | The error message, with an alert icon.                                                                                                |

## Types

```ts
import type { CheckboxPart, CheckboxProps } from '@artisanpack-ui/react/form';
```

| Type            | Description                                                                          |
| --------------- | ------------------------------------------------------------------------------------ |
| `CheckboxProps` | The component's props, including the native `<input>` attributes.                    |
| `CheckboxPart`  | `'root' \| 'box' \| 'control' \| 'indicator' \| 'label' \| 'description' \| 'error'` |

## Accessibility

| Keys    | Action                |
| ------- | --------------------- |
| `Space` | Toggles the checkbox. |

- The native checkbox stays in the DOM, visually hidden over the box, so the platform handles keyboard and screen readers.
- The label is linked with `htmlFor`/`id`; description and error with `aria-describedby`. Give a checkbox without a label an `aria-label`.
- Indeterminate sets the native `indeterminate` property, announced as "mixed".
- The hit area covers the box plus 4px, and clicking the label toggles it too.
- Disabled styling uses the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on the box while the control has `:focus-visible`.
- Use [Toggle](toggle.md), not Checkbox, for settings that apply instantly.

## Related

- [Checkbox in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/checkbox): anatomy, tokens and live examples.
- [CheckboxGroup](checkbox-group.md) for a set of related checkboxes.
- [Toggle](toggle.md) for settings that apply at once.
- [RadioGroup](radio-group.md) for one choice out of several.
