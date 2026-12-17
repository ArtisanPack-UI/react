---
title: Code
menu_order: 60
meta_description: The React Code component. Read-only code blocks with a file name, language badge, copy button, line numbers and highlighted lines, or inline code.
---

# Code

Shows read-only code: a block with a header (file name, language and a copy button) and optional line numbers and highlighted lines, or inline code in running text. It renders a `<div class="apui-code">` with a scrollable `<pre>`, or a `<code>` when inline. There's no syntax highlighting. For editable code, use [CodeEditor](../form/code-editor.md).

```ts
import { Code } from '@artisanpack-ui/react/data';
// or
import { Code } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Code } from '@artisanpack-ui/react/data';

export function InstallSnippet() {
  return <Code code="npm install @artisanpack-ui/react" language="bash" />;
}
```

The code is rendered as text, so HTML in it is never interpreted. Each line is its own `line` part, separated by newlines, so the text reads line by line.

### File name, line numbers and highlights

`fileName` goes at the start of the header. `numbered` shows line numbers, and `highlight` takes 1-based line numbers to emphasize. Selecting and copying the code leaves the line numbers out.

```tsx
import { Code } from '@artisanpack-ui/react/data';

const config = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});`;

export function ViteConfig() {
  return <Code code={config} fileName="vite.config.ts" language="ts" numbered highlight={[2, 5]} />;
}
```

### Copying

The copy button is on by default. It copies the exact source, including a final newline, and announces "Copied to clipboard" in a live region. If the copy fails, it announces an error that asks the user to copy the text themselves. Changing `code` clears a stale "Copied" state. Set `copyable={false}` to hide the button. Without a file name, a language or the copy button, the header isn't rendered.

```tsx
import { Code } from '@artisanpack-ui/react/data';

export function Token({ token }: { token: string }) {
  return (
    <>
      <Code code={token} copyable={false} />
      <Code code={token} copyLabel="Copy token" copiedMessage="Token copied" />
    </>
  );
}
```

### Inline

`inline` renders a `<code>` element for running text, without a header, line numbers or copy button.

```tsx
import { Code } from '@artisanpack-ui/react/data';

export function DeployNote() {
  return (
    <p>
      Run <Code inline code="npm run build" /> before deploying.
    </p>
  );
}
```

## Props

| Prop            | Type                                | Default                                                  | Description                                                                                  |
| --------------- | ----------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `code`          | `string`                            | —                                                        | The code, shown as text.                                                                     |
| `language`      | `string`                            | —                                                        | The language, shown as an outline badge in the header. Only a label: nothing is highlighted. |
| `fileName`      | `string`                            | —                                                        | The file name or a title, at the start of the header.                                        |
| `numbered`      | `boolean`                           | `false`                                                  | Shows line numbers, which copying leaves out. Emitted as `data-numbered`.                    |
| `highlight`     | `number[]`                          | —                                                        | Line numbers to emphasize, 1-based. Anything that isn't a positive whole number is skipped.  |
| `inline`        | `boolean`                           | `false`                                                  | Renders inline code for running text: no header, numbers or copy button.                     |
| `copyable`      | `boolean`                           | `true`                                                   | Shows the copy button.                                                                       |
| `label`         | `string`                            | the file name, then the language, then `'Code'`          | Names the scroll region.                                                                     |
| `copyLabel`     | `string`                            | `'Copy'`                                                 | The copy button's label.                                                                     |
| `copiedLabel`   | `string`                            | `'Copied'`                                               | The button's label after a copy.                                                             |
| `copiedMessage` | `string`                            | `'Copied to clipboard'`                                  | Announced after a copy.                                                                      |
| `errorMessage`  | `string`                            | `"Couldn't copy. Select the text and copy it yourself."` | Announced when the copy fails.                                                               |
| `classes`       | `Partial<Record<CodePart, string>>` | —                                                        | Extra classes per [part](#parts). `classes.root` is merged with `className`.                 |

`className`, `style`, `ref` and every other native attribute go to the root: the block's `<div>`, or the inline `<code>`. Code ignores `children`; pass the code in `code`. Code has no callbacks of its own, and DOM listeners pass through to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-code` class, and every part carries a `data-part` attribute you can also target in CSS.

| Part       | Element         | Description                                                                 |
| ---------- | --------------- | --------------------------------------------------------------------------- |
| `root`     | `div` or `code` | The block, `.apui-code`. A `code` element with `data-inline` when inline.   |
| `header`   | `div`           | The header. Only rendered with a file name, a language or the copy button.  |
| `file`     | `span`          | The file name.                                                              |
| `language` | `span`          | The language badge, an outline `.apui-badge`.                               |
| `copy`     | `button`        | The copy button, with `data-state` (`idle`, `copied` or `failed`).          |
| `status`   | `span`          | The visually hidden `role="status"` live region for copy messages.          |
| `pre`      | `pre`           | The focusable, scrollable `role="region"`.                                  |
| `line`     | `span`          | One line, with `data-n` (its number) and `data-highlight` when highlighted. |

## Translated text

| Text                        | Default English                                        | Override        |
| --------------------------- | ------------------------------------------------------ | --------------- |
| The copy button             | `Copy`                                                 | `copyLabel`     |
| The button after a copy     | `Copied`                                               | `copiedLabel`   |
| Announced after a copy      | `Copied to clipboard`                                  | `copiedMessage` |
| Announced when a copy fails | `Couldn't copy. Select the text and copy it yourself.` | `errorMessage`  |
| The region's fallback name  | `Code`                                                 | `label`         |

[`TranslationProvider`](../../translations.md) translates the defaults app-wide. A prop you pass wins over the catalogue.

## Types

```ts
import type { CodePart, CodeProps } from '@artisanpack-ui/react/data';
```

| Type        | Description                                                                           |
| ----------- | ------------------------------------------------------------------------------------- |
| `CodeProps` | The component's props.                                                                |
| `CodePart`  | `'root' \| 'header' \| 'file' \| 'language' \| 'copy' \| 'status' \| 'pre' \| 'line'` |

## Accessibility

| Keys             | Action                                                         |
| ---------------- | -------------------------------------------------------------- |
| `Tab`            | Moves to the copy button, then to the code region.             |
| `Enter`, `Space` | On the copy button, copies the code.                           |
| Arrow keys       | In the focused code region, scroll long lines and long blocks. |

- The block is a focusable `role="region"` named by `label`, the file name, the language or "Code", so keyboard users can scroll long lines.
- Copying is announced in a live region, and so is a failure. The button's label changes to "Copied".
- Line numbers aren't text: selecting and copying the code leaves them out.
- The code stays left-to-right in every direction. The header mirrors in RTL.
- Highlighted lines keep a 4.5:1 contrast for their text and numbers.

## Related

- [Code in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/code): anatomy, tokens and live examples.
- [Diff](diff.md) for comparing two versions of code or text.
- [CodeEditor](../form/code-editor.md) for editable code.
- [Clipboard](../utility/clipboard.md) for a standalone copy button.
- [Kbd](../utility/kbd.md) for keyboard keys in running text.
