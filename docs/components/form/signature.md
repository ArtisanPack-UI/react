---
title: Signature
menu_order: 230
meta_description: The React Signature component. Captures a signature by drawing, typing or uploading, as a PNG data URL, with every prop and part.
---

# Signature

Captures a signature by drawing, typing or uploading. Every mode gives the same value: a PNG data URL. Use it on agreements, delivery confirmations and consent forms. Type mode is always offered, so people who can't draw can still sign.

```ts
import { Signature } from '@artisanpack-ui/react/form';
// or
import { Signature } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Signature } from '@artisanpack-ui/react/form';

export function AgreementSignature() {
  const [signature, setSignature] = useState('');

  return (
    <Signature
      label="Signature"
      hint="Olivia Rhye, November 25, 2026"
      value={signature}
      onValueChange={setSignature}
    />
  );
}
```

The value is `''` until someone signs, then a `data:image/png;base64,…` URL. It goes back to `''` when they clear it.

### Modes

People switch between Draw, Type and Upload with the mode buttons. `modes` limits the modes offered, and `mode` sets the one shown first. `type` is always added, because it's the keyboard path. Modes always show in the order draw, type, upload, and a `mode` that isn't offered falls back to the first offered one.

```tsx
import { Signature } from '@artisanpack-ui/react/form';

export function SignatureModes() {
  return (
    <>
      <Signature label="Signature" modes={['draw']} />
      <Signature label="Signature" mode="type" />
    </>
  );
}
```

The first renders Draw and Type. Switching modes starts over: the pad and the typed name clear, and the value goes back to `''`. `mode` is read once, when the component mounts.

- **Draw** draws on a canvas with a mouse, finger or stylus. Undo removes the last stroke.
- **Type** renders the typed name in a script font as a PNG on the signing line.
- **Upload** reads an image file and redraws it as a PNG, which drops metadata. Files that aren't images are ignored.

### Ink color

`penColor` sets the ink: `'default'` uses the text color, or pass one of the eight semantic colors. The ink keeps 4.5:1 contrast on the pad in every theme.

```tsx
import { Signature } from '@artisanpack-ui/react/form';

export function PrimaryInk() {
  return <Signature label="Signature" penColor="primary" />;
}
```

### Forms

Pass `name` to submit the value with a plain form. It goes on a hidden input that holds the data URL.

```tsx
import { Signature } from '@artisanpack-ui/react/form';

export function AgreementForm() {
  return (
    <form method="post" action="/agreements">
      <Signature name="signature" label="Signature" required />
    </form>
  );
}
```

Check on the server that the value is a PNG data URL before you store it.

### States

```tsx
import { Signature } from '@artisanpack-ui/react/form';

export function SignatureStates() {
  return (
    <>
      <Signature label="Signature" error="Sign to accept the terms." required />
      <Signature label="Signature" disabled />
    </>
  );
}
```

`disabled` stops drawing, typing and uploading, and disables the mode buttons and tools.

> **Note:** The pad draws on a canvas after mount, so a value loads into it in the browser only. See [Server Rendering](../../server-rendering.md).

## Props

| Prop                 | Type                                                                                                            | Default                                 | Description                                                                                     |
| -------------------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `value`              | `string`                                                                                                        | —                                       | The value of a controlled signature: a PNG data URL, or `''`. A new value replaces the drawing. |
| `defaultValue`       | `string`                                                                                                        | —                                       | The initial value of an uncontrolled signature.                                                 |
| `onValueChange`      | `(value: string) => void`                                                                                       | —                                       | Called with the new value: a PNG data URL, or `''` once cleared.                                |
| `mode`               | `'draw' \| 'type' \| 'upload'`                                                                                  | `'draw'`                                | The mode shown first. Read once, on mount. Emitted as `data-mode`.                              |
| `modes`              | `SignatureMode[]`                                                                                               | all three                               | The modes offered. `type` is always added.                                                      |
| `penColor`           | `'default' \| 'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'default'`                             | The ink. Emitted as `data-pen-color`.                                                           |
| `label`              | `ReactNode`                                                                                                     | —                                       | The visible label. It names the group.                                                          |
| `hint`               | `ReactNode`                                                                                                     | —                                       | Help text under the pad, such as who is signing and the date.                                   |
| `error`              | `string`                                                                                                        | —                                       | Validation message. Marks the field invalid.                                                    |
| `invalid`            | `boolean`                                                                                                       | `false`                                 | Marks the field invalid without a message.                                                      |
| `disabled`           | `boolean`                                                                                                       | `false`                                 | Disables drawing, typing, uploading and the tools.                                              |
| `required`           | `boolean`                                                                                                       | `false`                                 | Marks the field required and shows the required mark. Sets `aria-required` on the typed name.   |
| `placeholder`        | `string`                                                                                                        | `'Sign above the line'`, translated     | The text under the signing line.                                                                |
| `name`               | `string`                                                                                                        | —                                       | The submitted name of the hidden input that carries the value.                                  |
| `modesLabel`         | `string`                                                                                                        | `'Signature method'`, translated        | The mode switch group's accessible name.                                                        |
| `drawLabel`          | `string`                                                                                                        | `'Draw'`, translated                    | The draw mode button.                                                                           |
| `typeLabel`          | `string`                                                                                                        | `'Type'`, translated                    | The type mode button.                                                                           |
| `uploadLabel`        | `string`                                                                                                        | `'Upload'`, translated                  | The upload mode button.                                                                         |
| `padLabel`           | `string`                                                                                                        | see [Translated text](#translated-text) | The canvas's accessible name, and the group's name when there's no `label`.                     |
| `typedLabel`         | `string`                                                                                                        | `'Type your full name'`, translated     | The typed-name input's accessible name.                                                         |
| `uploadTriggerLabel` | `string`                                                                                                        | `'Choose an image'`, translated         | The upload trigger's text.                                                                      |
| `undoLabel`          | `string`                                                                                                        | `'Undo stroke'`, translated             | The icon-only undo button's accessible name.                                                    |
| `clearLabel`         | `string`                                                                                                        | `'Clear'`, translated                   | The clear button's text.                                                                        |
| `clearedLabel`       | `string`                                                                                                        | `'Signature cleared.'`, translated      | Announced in the live region after clearing.                                                    |
| `classes`            | `Partial<Record<SignaturePart, string>>`                                                                        | —                                       | Extra classes per [part](#parts). `classes.root` is merged with `className`.                    |

`className`, the `ref` and every other attribute go to the root `<div>`, except `name`, which goes to the hidden input, and `aria-describedby`, which is added to the root and the typed name after the hint and error ids. An `id` you pass becomes the base for the inner ids, such as `<id>-ink` and `<id>-typed`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload  |
| ---------- | -------------- | --------------- | -------- |
| `value`    | `defaultValue` | `onValueChange` | `string` |

A new `value` from outside, such as `''` to clear or a stored data URL, replaces the drawing. The value the component just reported doesn't, so drawing isn't interrupted.

## Callbacks

| Callback        | Payload  | Description                                                                                |
| --------------- | -------- | ------------------------------------------------------------------------------------------ |
| `onValueChange` | `string` | The signature changed: after a stroke, undo, typing, an upload, a mode switch or clearing. |

Listeners you pass, such as `onFocus` and `onBlur`, go to the root `<div>`, where events from the buttons and inputs bubble to them.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-signature` class and the other parts carry a `data-part` attribute (with `data-scope="signature"`), so you can also target them in CSS.

| Part          | Element  | Description                                                                                                              |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `root`        | `div`    | The field, `.apui-signature`, `role="group"`. Carries `data-mode`, `data-pen-color`, `data-invalid` and `data-disabled`. |
| `label`       | `span`   | The visible label. It names the group through `aria-labelledby`.                                                         |
| `required`    | `span`   | The required mark. `aria-hidden`.                                                                                        |
| `modes`       | `div`    | The mode switch, `role="group"`.                                                                                         |
| `mode`        | `button` | One mode button, with `aria-pressed` and `data-value`.                                                                   |
| `pad`         | `div`    | The signing area.                                                                                                        |
| `line`        | `span`   | The signing line. `aria-hidden`.                                                                                         |
| `mark`        | `span`   | The × at the start of the line. `aria-hidden`.                                                                           |
| `ink`         | `canvas` | The drawing canvas, `role="img"`. Hidden in type mode.                                                                   |
| `typed`       | `input`  | The typed-name input, with `autoComplete="name"`. Shown in type mode.                                                    |
| `upload`      | `label`  | The upload trigger around a file input. Shown in upload mode while the pad is empty.                                     |
| `tools`       | `div`    | The undo and clear buttons. Hidden in type mode.                                                                         |
| `undo`        | `button` | The icon-only undo button. Shown in draw mode, enabled while there's a stroke.                                           |
| `clear`       | `button` | The clear button. Enabled while there's a signature.                                                                     |
| `placeholder` | `span`   | The text under the signing line. `aria-hidden`.                                                                          |
| `hint`        | `p`      | The hint text.                                                                                                           |
| `error`       | `p`      | The error text with its icon.                                                                                            |

A visually hidden `status` part, a polite live region, announces clearing. It doesn't take classes.

## Translated text

| Prop                 | Default English                                                       |
| -------------------- | --------------------------------------------------------------------- |
| `modesLabel`         | `Signature method`                                                    |
| `drawLabel`          | `Draw`                                                                |
| `typeLabel`          | `Type`                                                                |
| `uploadLabel`        | `Upload`                                                              |
| `padLabel`           | `Signature pad. Draw with a mouse, finger or stylus, or choose Type.` |
| `typedLabel`         | `Type your full name`                                                 |
| `uploadTriggerLabel` | `Choose an image`                                                     |
| `undoLabel`          | `Undo stroke`                                                         |
| `clearLabel`         | `Clear`                                                               |
| `clearedLabel`       | `Signature cleared.`                                                  |
| `placeholder`        | `Sign above the line`                                                 |

The props override the text for one Signature. Props you leave out are looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every Signature.

```tsx
import { Signature } from '@artisanpack-ui/react/form';

export function SpanishSignature() {
  return (
    <Signature
      label="Firma"
      placeholder="Firme sobre la línea"
      modesLabel="Método de firma"
      drawLabel="Dibujar"
      typeLabel="Escribir"
      uploadLabel="Subir"
      clearLabel="Borrar"
      clearedLabel="Firma borrada."
    />
  );
}
```

## Types

```ts
import type {
  SignatureMode,
  SignaturePart,
  SignaturePenColor,
  SignatureProps,
  SignatureTranslations,
} from '@artisanpack-ui/react/form';
```

| Type                    | Description                                                                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SignatureProps`        | The component's props, including the root `<div>` attributes.                                                                                                                                                                                         |
| `SignatureMode`         | `'draw' \| 'type' \| 'upload'`                                                                                                                                                                                                                        |
| `SignaturePenColor`     | `'default'` or one of the eight semantic colors.                                                                                                                                                                                                      |
| `SignatureTranslations` | The built-in strings, keyed `modes`, `draw`, `type`, `upload`, `pad`, `typed`, `uploadTrigger`, `undo`, `clear`, `placeholder` and `cleared`. Re-exported from `@artisanpack-ui/behavior`. The React component takes them as separate `*Label` props. |
| `SignaturePart`         | The part names in the [Parts](#parts) table.                                                                                                                                                                                                          |

## Accessibility

| Keys              | Action                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `Tab`             | Moves through the mode buttons, the typed name or the upload input, then undo and clear. |
| `Enter` / `Space` | Chooses a mode, or runs undo or clear.                                                   |

- Type mode is always offered and is the keyboard path. Drawing is never the only option. Choosing Type moves focus to the typed-name input.
- The root is a group named by the label and described by the hint and error. Always pass a `label`; without one, the group is named by `padLabel`.
- The canvas is `role="img"` with an accessible name that points to Type mode.
- Mode buttons are toggle buttons with `aria-pressed`. Switching modes starts over.
- Undo and clear are labeled buttons. Undo is icon-only with an accessible name, and its icon mirrors in right-to-left layouts.
- Clearing is announced through a polite live region.
- The ink and the typed name use text tones with 4.5:1 contrast on the pad in every theme, and `CanvasText` in forced colors.
- Invalid shows an error edge on the pad plus the error text, never color alone. The typed name gets `aria-invalid`.
- Disabled uses the sunken surface and disabled text colors, never opacity alone.

## Related

- [Signature in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/signature): anatomy, tokens and live examples.
- [File](file.md) for uploading other files.
- [Form](form-component.md) for submit handling and validation.
