---
title: Clipboard
menu_order: 10
meta_description: The React Clipboard component. Copy buttons, icon buttons and copy fields with an announced result and a manual fallback, with every prop and callback.
---

# Clipboard

Copies a value with a clear confirmation. It renders a copy button, an icon button or a read-only copy field. After a copy the label changes to "Copied" for a moment, and the result, or the failure, is announced in a live region. When copying fails, the value shows and is selected, so it can be copied by hand.

```ts
import { Clipboard } from '@artisanpack-ui/react/utility';
// or
import { Clipboard } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Clipboard } from '@artisanpack-ui/react/utility';

export function ShareLink() {
  return <Clipboard value="https://horizonhomes.com/l/grove-greenfield" />;
}
```

Clipboard uses `navigator.clipboard`, with a fallback for browsers or contexts where it isn't available. It runs on `useClipboard` from `@artisanpack-ui/behavior`, the same copy behavior as [Code](../data/code.md)'s copy button.

### Variants

`button` (the default) is an outline button with a label. `icon` is a ghost icon button, named by `label`. `field` shows the value in a box with the button beside it.

```tsx
import { Clipboard } from '@artisanpack-ui/react/utility';

export function CopyVariants() {
  return (
    <>
      <Clipboard value="LST-4127" />
      <Clipboard value="LST-4127" variant="icon" label="Copy reference" />
      <Clipboard
        value="https://horizonhomes.com/l/grove-greenfield"
        variant="field"
        size="md"
        label="Copy share link"
      />
    </>
  );
}
```

### Sizes

`size` sets the button's size and the field's height: `xs`, `sm` (the default) or `md`.

### Reacting to a copy

`onCopied` is called with the value once it reaches the clipboard, and `onError` when it can't be copied:

```tsx
import { Clipboard } from '@artisanpack-ui/react/utility';

export function ApiKey({ apiKey }: { apiKey: string }) {
  return (
    <Clipboard
      value={apiKey}
      variant="field"
      label="Copy API key"
      onCopied={(value) => console.log('Copied', value)}
      onError={(error) => console.error(error)}
    />
  );
}
```

### Timing and text

"Copied" shows for `timeout` milliseconds (default `2000`). `label`, `copiedLabel`, `copiedMessage` and `errorMessage` replace the built-in text. Changing `value` clears a stale "Copied" and the manual-copy box, even for a copy still in flight.

## Props

| Prop            | Type                                     | Default                                                  | Description                                                                                   |
| --------------- | ---------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `value`         | `string`                                 | —                                                        | What to copy. The field variant shows it. Always give it.                                     |
| `variant`       | `'button' \| 'icon' \| 'field'`          | `'button'`                                               | A copy button, an icon button or a copy field. Emitted as `data-variant`.                     |
| `size`          | `'xs' \| 'sm' \| 'md'`                   | `'sm'`                                                   | The button's size and the field's height. Emitted as `data-size`.                             |
| `timeout`       | `number`                                 | `2000`                                                   | How long "Copied" shows, in milliseconds.                                                     |
| `label`         | `string`                                 | `'Copy'`                                                 | The button's label, and the icon button's accessible name.                                    |
| `copiedLabel`   | `string`                                 | `'Copied'`                                               | The label after a copy.                                                                       |
| `copiedMessage` | `string`                                 | `'Copied to clipboard'`                                  | Announced after a copy.                                                                       |
| `errorMessage`  | `string`                                 | `"Couldn't copy. Select the text and copy it yourself."` | Announced when the copy fails.                                                                |
| `classes`       | `Partial<Record<ClipboardPart, string>>` | —                                                        | Extra classes per [part](#parts). `classes.root` merges with `className`.                     |
| `onCopied`      | `(value: string) => void`                | —                                                        | The value reached the clipboard. See [Callbacks](#callbacks).                                 |
| `onError`       | `(error: unknown) => void`               | —                                                        | The copy failed.                                                                              |
| `text`          | `string`                                 | —                                                        | Deprecated. The 2.x name of `value`; `value` wins. See [Deprecated props](#deprecated-props). |
| `onCopy`        | `(value: string) => void`                | —                                                        | Deprecated. The 2.x name of `onCopied`, called with it.                                       |

`className`, `ref` and every other native attribute go to the root `<span>` (a `<div>` for the field variant). The root and the button carry `data-state`: `idle`, `copied` or `failed`.

## Callbacks

| Callback   | Payload          | Description                                                                        |
| ---------- | ---------------- | ---------------------------------------------------------------------------------- |
| `onCopied` | `value: string`  | The value reached the clipboard.                                                   |
| `onError`  | `error: unknown` | The copy failed. The value is shown and selected for copying by hand.              |
| `onCopy`   | `value: string`  | Deprecated. The 2.x name of `onCopied`, called right after it with the same value. |

`onCopied` is named apart from React's native `onCopy`, which fires when someone copies by hand. The deprecated `onCopy` prop is the component's own callback and never reaches the DOM, so it doesn't see native copy events, and the root has no native `onCopy` or `onError` listener. Other DOM listeners, such as `onClick`, go to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-clipboard`, and every part carries `data-scope="clipboard"` and its `data-part` name, so you can also target them in CSS.

| Part      | Element         | Description                                                                                          |
| --------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| `root`    | `span` or `div` | The wrapper, `.apui-clipboard`. A `div` for the field variant.                                       |
| `button`  | `button`        | The copy button, styled as an `.apui-button`. Its icon switches from `copy` to `check` after a copy. |
| `field`   | `span`          | The box holding the value. Shown for the field variant, and in every variant after a failed copy.    |
| `value`   | `span`          | The value itself, selectable.                                                                        |
| `tooltip` | `span`          | The `role="status"` live region with the result message.                                             |

## Translated text

`label`, `copiedLabel`, `copiedMessage` and `errorMessage` default to the English text in the Props table. A [`TranslationProvider`](../../translations.md) translates the defaults app-wide; a prop wins over it for one instance.

## Deprecated props

| Deprecated | Use instead |
| ---------- | ----------- |
| `text`     | `value`     |
| `onCopy`   | `onCopied`  |

Both are removed in a later major release.

## Types

```ts
import type {
  ClipboardPart,
  ClipboardProps,
  ClipboardSize,
  ClipboardVariant,
} from '@artisanpack-ui/react/utility';
```

| Type               | Description                                             |
| ------------------ | ------------------------------------------------------- |
| `ClipboardProps`   | The component's props.                                  |
| `ClipboardVariant` | `'button' \| 'icon' \| 'field'`                         |
| `ClipboardSize`    | `'xs' \| 'sm' \| 'md'`                                  |
| `ClipboardPart`    | `'root' \| 'button' \| 'field' \| 'value' \| 'tooltip'` |

## Accessibility

| Keys             | Action                            |
| ---------------- | --------------------------------- |
| `Enter`, `Space` | Copies the value (native button). |

- The result is announced in a `role="status"` live region, success or failure. A copy is never silent.
- The label changes to "Copied" while copied, and the icon button's accessible name does too.
- Give the icon variant a `label` that says what it copies, such as "Copy reference".
- The value in a copy field reads left to right in every direction and stays selectable, so it can be copied by hand when copying fails. The button and icon variants show it, selected, after a failure.

## Related

- [Clipboard in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/clipboard): anatomy, tokens and live examples.
- [Code](../data/code.md), whose copy button uses the same copy behavior.
- [Button](../form/button.md) for other actions.
