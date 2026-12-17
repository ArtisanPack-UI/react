---
title: Kbd
menu_order: 30
meta_description: The React Kbd component. A keyboard key or shortcut as kbd elements, with the platform's modifier keys and named symbols, with every prop and part.
---

# Kbd

Shows a keyboard key or a shortcut as `<kbd>` elements. With `keys`, a shortcut's modifier keys match the platform: `mod` is ⌘ on Apple platforms and Ctrl elsewhere, and symbol keys carry their name as hidden text for screen readers. Use it in help text, menus and tooltips to show what to press. It isn't a control.

```ts
import { Kbd } from '@artisanpack-ui/react/utility';
// or
import { Kbd } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Kbd } from '@artisanpack-ui/react/utility';

export function SearchHint() {
  return (
    <p>
      Press <Kbd keys={['mod', 'k']} /> to search, or <Kbd>Esc</Kbd> to close.
    </p>
  );
}
```

### One key or a shortcut

`children` render one key as it's written. `keys` render a shortcut: a `<kbd>` around one `<kbd>` per key, in order. Named keys become the platform's key cap, a single character is uppercased, and anything else (`F5`, `PgUp`) shows as given.

| Key name                                        | Apple platforms | Elsewhere       |
| ----------------------------------------------- | --------------- | --------------- |
| `mod`                                           | ⌘               | Ctrl            |
| `cmd`, `command`                                | ⌘               | ⌘               |
| `meta`                                          | ⌘               | Meta            |
| `ctrl`, `control`                               | ⌃               | Ctrl            |
| `alt`, `option`, `opt`                          | ⌥               | Alt             |
| `shift`                                         | ⇧               | Shift           |
| `enter`, `return`                               | ↵               | ↵               |
| `backspace`                                     | ⌫               | Backspace       |
| `esc`, `escape`                                 | Esc             | Esc             |
| `tab`, `space`, `delete` (`del`)                | Tab, Space, Del | Tab, Space, Del |
| `up`, `down`, `left`, `right` (or `arrowup`, …) | ↑ ↓ ← →         | ↑ ↓ ← →         |

Key names are matched without regard to case. A symbol you type yourself, such as `⌘` or `⇧`, also gets its hidden name.

### Platform

`platform="auto"` (the default) checks for an Apple platform after the component mounts, so the server and the first client render show the other platforms' keys, and Apple visitors then see ⌘. Set `platform="mac"` or `platform="other"` to fix it, such as in documentation that shows both.

```tsx
import { Kbd } from '@artisanpack-ui/react/utility';

export function SaveShortcuts() {
  return (
    <p>
      Save with <Kbd keys={['mod', 's']} platform="mac" /> on a Mac, or{' '}
      <Kbd keys={['mod', 's']} platform="other" /> on Windows and Linux.
    </p>
  );
}
```

### Sizes

`size` sets the key caps' size: `sm` or `md` (the default).

## Props

| Prop       | Type                               | Default  | Description                                                                                              |
| ---------- | ---------------------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `keys`     | `string[]`                         | —        | A shortcut's keys in order, such as `['mod', 'shift', 'p']`. Renders a combo. Empty entries are dropped. |
| `children` | `ReactNode`                        | —        | One key, shown as written, when `keys` is empty or unset.                                                |
| `size`     | `'sm' \| 'md'`                     | `'md'`   | The key caps' size. Emitted as `data-size` on each key.                                                  |
| `platform` | `'auto' \| 'mac' \| 'other'`       | `'auto'` | Whose keys to show: checked after mount, or fixed.                                                       |
| `labels`   | `KbdLabels`                        | —        | The hidden names of symbol keys, by name. See [Translated text](#translated-text).                       |
| `classes`  | `Partial<Record<KbdPart, string>>` | —        | Extra classes per [part](#parts). `classes.root` merges with `className` on the outer `<kbd>`.           |

`className`, `ref` and every other native attribute go to the outer `<kbd>`: the combo, or the only key.

## Parts

Pass extra classes to a part with `classes`. Every part carries `data-scope="kbd"` and a `data-part` attribute.

| Part    | Element | Description                                                                                                                                           |
| ------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`  | `kbd`   | The outer element: the combo with `keys`, or the only key. Its classes merge with `className`.                                                        |
| `combo` | `kbd`   | The outer `<kbd>` around a shortcut's keys, `.apui-kbd-combo`, with `data-part="combo"`. Keeps its order in right-to-left pages.                      |
| `key`   | `kbd`   | A key cap, `.apui-kbd`, with `data-part="key"` and `data-size`. A symbol is hidden from assistive technology and followed by its name as hidden text. |

## Translated text

The hidden names of symbol keys default to English. `labels` replaces them by name: `command`, `control`, `option`, `shift`, `enter`, `tab`, `escape`, `backspace`, `up`, `down`, `left` and `right`.

| Name        | Default         |
| ----------- | --------------- |
| `command`   | `'Command'`     |
| `control`   | `'Control'`     |
| `option`    | `'Option'`      |
| `shift`     | `'Shift'`       |
| `enter`     | `'Enter'`       |
| `tab`       | `'Tab'`         |
| `escape`    | `'Escape'`      |
| `backspace` | `'Backspace'`   |
| `up`        | `'Up arrow'`    |
| `down`      | `'Down arrow'`  |
| `left`      | `'Left arrow'`  |
| `right`     | `'Right arrow'` |

```tsx
import { Kbd } from '@artisanpack-ui/react/utility';

export function GermanShortcut() {
  return <Kbd keys={['mod', 'shift', 'p']} labels={{ command: 'Befehl', shift: 'Umschalt' }} />;
}
```

A [`TranslationProvider`](../../translations.md) translates the defaults app-wide; `labels` wins over it for one instance.

## Types

```ts
import type {
  KbdLabels,
  KbdPart,
  KbdPlatform,
  KbdProps,
  KbdSize,
} from '@artisanpack-ui/react/utility';
```

| Type          | Description                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `KbdProps`    | The component's props.                                                                                                   |
| `KbdSize`     | `'sm' \| 'md'`                                                                                                           |
| `KbdPlatform` | `'auto' \| 'mac' \| 'other'`                                                                                             |
| `KbdPart`     | `'root' \| 'combo' \| 'key'`                                                                                             |
| `KbdLabels`   | The `labels` prop: a `Partial<Record<…, string>>` keyed by the names above. Re-exported from `@artisanpack-ui/behavior`. |

## Accessibility

- Every key is a `<kbd>` element, and a shortcut is a `<kbd>` of `<kbd>` elements, as HTML nests them for key combinations.
- Symbols (⌘, ⌥, ⇧, ⌃, ↵, arrows) are hidden from assistive technology, and their name is read instead.
- The keys match the platform: ⌘ on Apple platforms, Ctrl elsewhere.
- Kbd isn't a control: never use it as a button.

## Related

- [Kbd in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/kbd): anatomy, tokens and live examples.
- [Tooltip](tooltip.md), whose `shortcut` prop shows keys after the label.
- [Markdown](markdown.md), whose toolbar shows its shortcuts the same way.
