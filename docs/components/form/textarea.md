---
title: Textarea
menu_order: 240
meta_description: The React Textarea component. A multi-line text field with label, hint, error, a character counter and auto-resize.
---

# Textarea

A multi-line text field in the same anatomy as [Input](input.md): a label, a box around the native `<textarea>`, and hint and error text. It can show a character counter and grow with its content. Use it for notes, messages and descriptions. For formatted text, use [RichTextEditor](rich-text-editor.md).

```ts
import { Textarea } from '@artisanpack-ui/react/form';
// or
import { Textarea } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Textarea } from '@artisanpack-ui/react/form';

export function NotesField() {
  const [notes, setNotes] = useState('');

  return <Textarea label="Notes" name="notes" rows={3} value={notes} onValueChange={setNotes} />;
}
```

### Character counter

`maxLength` sets the native `maxlength` and shows a counter, such as "120 / 500". The counter itself is `aria-hidden`. A polite live region announces the characters left only once they reach 10% of the limit, or 10 characters if that's more, so screen readers aren't interrupted on every keystroke.

```tsx
import { Textarea } from '@artisanpack-ui/react/form';

export function DescriptionField() {
  return <Textarea label="Description" maxLength={500} />;
}
```

Change or translate the announcement with `remainingLabel`. `{count}` is replaced with the characters left.

```tsx
import { Textarea } from '@artisanpack-ui/react/form';

export function SpanishDescription() {
  return (
    <Textarea label="Descripción" maxLength={500} remainingLabel="Caracteres restantes: {count}" />
  );
}
```

### Auto-resize

`autoResize` grows the box with its content, using CSS `field-sizing`. `rows` becomes the minimum height.

```tsx
import { Textarea } from '@artisanpack-ui/react/form';

export function MessageField() {
  return <Textarea label="Message" rows={2} autoResize />;
}
```

### Hint, error and states

```tsx
import { Textarea } from '@artisanpack-ui/react/form';

export function NotesStates() {
  return (
    <>
      <Textarea label="Notes" hint="Only your team can see notes." />
      <Textarea label="Notes" error="Add a note before saving." required />
      <Textarea label="Notes" defaultValue="Called the tenant on Monday." readonly />
      <Textarea label="Notes" disabled />
    </>
  );
}
```

### Form reset

An uncontrolled Textarea follows its form's reset, so the counter goes back with the value.

## Props

| Prop             | Type                                    | Default                                  | Description                                                                        |
| ---------------- | --------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------- |
| `value`          | `string`                                | —                                        | The value of a controlled textarea.                                                |
| `defaultValue`   | `string`                                | —                                        | The initial value of an uncontrolled textarea.                                     |
| `onValueChange`  | `(value: string) => void`               | —                                        | Called with the new value on every change. The native `onChange` still fires.      |
| `rows`           | `number`                                | `4`                                      | Visible lines of text. With `autoResize`, the minimum.                             |
| `maxLength`      | `number`                                | —                                        | The most characters allowed. Sets `maxlength` and shows the counter.               |
| `autoResize`     | `boolean`                               | `false`                                  | Grows the box with its content. Emitted as `data-auto-resize`.                     |
| `label`          | `ReactNode`                             | —                                        | The visible label, linked to the control. Without it, pass an `aria-label`.        |
| `hint`           | `ReactNode`                             | —                                        | Help text under the box, linked with `aria-describedby`.                           |
| `error`          | `string`                                | —                                        | Validation message. Marks the field invalid and is linked with `aria-describedby`. |
| `invalid`        | `boolean`                               | `false`                                  | Marks the field invalid without a message.                                         |
| `disabled`       | `boolean`                               | `false`                                  | Disables the control.                                                              |
| `readonly`       | `boolean`                               | `false`                                  | Makes the control read-only. It stays focusable. The native `readOnly` works too.  |
| `required`       | `boolean`                               | `false`                                  | Marks the field required and shows the required mark.                              |
| `placeholder`    | `string`                                | —                                        | Placeholder text. Never a replacement for the label.                               |
| `remainingLabel` | `string`                                | `'Characters left: {count}'`, translated | The counter's announcement near the limit. `{count}` is the characters left.       |
| `classes`        | `Partial<Record<TextareaPart, string>>` | —                                        | Extra classes per [part](#parts). `classes.root` is merged with `className`.       |

`className` goes to the root `<div>`. Every other attribute, including `id`, `name`, `cols`, `wrap`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the native `<textarea>`, and so does the `ref`. Your own `aria-describedby` is kept after the hint and error ids.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `string` |

Uncontrolled, Textarea keeps its own value, so the counter still updates as people type.

## Callbacks

| Callback        | Payload  | Description        |
| --------------- | -------- | ------------------ |
| `onValueChange` | `string` | The value changed. |

Native listeners such as `onChange`, `onFocus`, `onBlur` and `onKeyDown` go to the `<textarea>` and still run. `onChange` runs before `onValueChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-textarea` class and the other parts carry a `data-part` attribute (with `data-scope="textarea"`), so you can also target them in CSS.

| Part       | Element    | Description                                                                                                   |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------- |
| `root`     | `div`      | The field, `.apui-textarea`. Carries `data-invalid`, `data-disabled`, `data-readonly` and `data-auto-resize`. |
| `label`    | `label`    | The visible label.                                                                                            |
| `required` | `span`     | The required mark. `aria-hidden`.                                                                             |
| `box`      | `div`      | The bordered box around the control and counter.                                                              |
| `control`  | `textarea` | The native textarea.                                                                                          |
| `count`    | `span`     | The visible counter, such as "120 / 500". `aria-hidden`. Rendered with `maxLength`.                           |
| `hint`     | `p`        | The help text.                                                                                                |
| `error`    | `p`        | The error message, with an alert icon.                                                                        |

The live region beside the counter is visually hidden and doesn't take classes.

## Translated text

| Prop             | Default English            |
| ---------------- | -------------------------- |
| `remainingLabel` | `Characters left: {count}` |

Without `remainingLabel`, the text is looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every Textarea.

## Types

```ts
import type { TextareaPart, TextareaProps } from '@artisanpack-ui/react/form';
```

| Type            | Description                                                                             |
| --------------- | --------------------------------------------------------------------------------------- |
| `TextareaProps` | The component's props, including the native `<textarea>` attributes.                    |
| `TextareaPart`  | `'root' \| 'label' \| 'required' \| 'box' \| 'control' \| 'count' \| 'hint' \| 'error'` |

## Accessibility

| Keys  | Action                                              |
| ----- | --------------------------------------------------- |
| `Tab` | Moves focus to the control. Typing edits the value. |

- Give every Textarea a visible `label`. A placeholder never replaces it. Without a label, pass an `aria-label`.
- The label is linked with `htmlFor`/`id`; hint and error are linked to the control with `aria-describedby`.
- An error or `invalid` sets `aria-invalid="true"` on the control. The error is text with an icon, never color alone.
- The counter is `aria-hidden`. A polite live region announces the characters left near the limit only.
- Disabled and read-only use the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on the box while the control has `:focus-visible`.

## Related

- [Textarea in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/textarea): anatomy, tokens and live examples.
- [Input](input.md) for single-line text.
- [RichTextEditor](rich-text-editor.md) for formatted text.
- [Form components](../form.md) for the behavior every form field shares.
