---
title: Markdown
menu_order: 40
meta_description: The React Markdown component. Safe GitHub-flavored Markdown in prose styles, with write, preview and split modes, a formatting toolbar and shortcuts.
---

# Markdown

Renders GitHub-flavored Markdown in the shared prose styles: headings, lists, task lists, tables, code and links. Raw HTML is escaped and unsafe link and image URLs are dropped, so it's safe for user content. With `mode="write"` or `mode="split"`, it adds Write, Preview and Split tabs over a Textarea, with a formatting toolbar and keyboard shortcuts.

```ts
import { Markdown } from '@artisanpack-ui/react/utility';
// or
import { Markdown } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';

const notes = `## Viewing checklist

Bring **photo ID** and proof of income.

- [x] Confirm time with agent
- [ ] Measure the living room
`;

export function ViewingNotes() {
  return <Markdown source={notes} />;
}
```

The HTML comes from `renderMarkdown` in `@artisanpack-ui/behavior`, the same output the Livewire and Vue components produce.

### Editing

`mode="write"` opens on a Write tab with a Textarea, and `mode="split"` shows the source and the preview side by side, scrolling together. Every editing mode has Write, Preview and Split tabs. Pass `source` and `onSourceChange` to keep the edited Markdown:

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function NotesEditor() {
  const [draft, setDraft] = useState('## Notes\n\nStart typing…');

  return <Markdown source={draft} onSourceChange={setDraft} mode="split" />;
}
```

The selected tab starts on `mode`, and follows a new `mode` when you change it. While only the Write tab shows, nothing is rendered, so typing there costs no Markdown parsing.

### Raw HTML

By default every raw HTML tag in the Markdown is escaped and shows as text. With `sanitize={false}`, an allowlist of formatting tags, such as `<kbd>`, `<sub>` and `<details>`, renders with safe attributes, and every other tag is still escaped. Script-capable markup and unsafe URLs never render either way.

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';

export function EscapeHint() {
  return <Markdown source="Press <kbd>Esc</kbd> to close." sanitize={false} />;
}
```

### Toolbar

In write and split modes a formatting toolbar sits over the source. The default is Heading 2, Heading 3 | Bold, Italic | Bulleted list, Numbered list, Checklist | Quote, Code, Link. `toolbar` takes your own list of commands, with `'|'` for a divider, or `false` (or `'none'`) for no toolbar. Unknown names are dropped, as are leading, trailing and doubled dividers.

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function CommentBox() {
  const [comment, setComment] = useState('');

  return (
    <Markdown
      source={comment}
      onSourceChange={setComment}
      mode="write"
      toolbar={['bold', 'italic', '|', 'link', 'code']}
    />
  );
}
```

The commands are `heading2`, `heading3`, `bold`, `italic`, `bulletList`, `orderedList`, `taskList`, `quote`, `code` and `link`. Toolbar edits go through the browser's text insertion, so they join the undo history, and the Textarea keeps focus and its selection.

### Shortcuts

Each command has a keyboard shortcut in the Textarea and the toolbar, and `Alt+Shift+T` moves from the Textarea to the toolbar. `mod` is ⌘ on Apple platforms and Ctrl elsewhere.

| Action         | Default shortcut |
| -------------- | ---------------- |
| `heading2`     | `mod+alt+2`      |
| `heading3`     | `mod+alt+3`      |
| `bold`         | `mod+b`          |
| `italic`       | `mod+i`          |
| `bulletList`   | `mod+shift+8`    |
| `orderedList`  | `mod+shift+7`    |
| `taskList`     | `mod+shift+9`    |
| `quote`        | `mod+shift+.`    |
| `code`         | `mod+e`          |
| `link`         | `mod+k`          |
| `focusToolbar` | `alt+shift+t`    |

`shortcuts` changes them per instance, merged over the defaults: modifiers and a key joined with `+`, or `false` to turn one off. A button whose shortcut is off shows no shortcut in its tooltip.

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function ChatComposer() {
  const [message, setMessage] = useState('');

  return (
    <Markdown
      source={message}
      onSourceChange={setMessage}
      mode="write"
      shortcuts={{ link: false, code: 'mod+shift+c' }}
    />
  );
}
```

### Placing the toolbar elsewhere

`renderToolbar` receives the built toolbar and returns where it goes, such as a bar docked above the on-screen keyboard. Its shortcuts and roving focus still work.

```tsx
import { Markdown } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function MobileEditor() {
  const [source, setSource] = useState('');

  return (
    <Markdown
      source={source}
      onSourceChange={setSource}
      mode="write"
      renderToolbar={(toolbar) => <div className="sticky bottom-0">{toolbar}</div>}
    />
  );
}
```

## Props

| Prop               | Type                                                            | Default              | Description                                                                                                                                              |
| ------------------ | --------------------------------------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source`           | `string`                                                        | —                    | The Markdown. In write and split modes, the Textarea's value. See [Controlled and uncontrolled](#controlled-and-uncontrolled).                           |
| `onSourceChange`   | `(source: string) => void`                                      | —                    | Called with the new source as it's edited. See [Callbacks](#callbacks).                                                                                  |
| `mode`             | `'preview' \| 'write' \| 'split'`                               | `'preview'`          | `preview` renders the Markdown only. `write` and `split` add Write, Preview and Split tabs over the source, opening on that tab. Emitted as `data-mode`. |
| `sanitize`         | `boolean`                                                       | `true`               | Escapes raw HTML. `false` keeps the allowlisted formatting tags with safe attributes and escapes every other tag.                                        |
| `toolbar`          | `readonly (MarkdownToolbarItem \| string)[] \| false \| 'none'` | The default toolbar  | The toolbar's commands, with `'\|'` dividers, or `false` or `'none'` for none. Since 2.2.                                                                |
| `shortcuts`        | `MarkdownShortcuts`                                             | —                    | Shortcuts by command and `focusToolbar`, merged over the defaults. `false` turns one off. Since 2.2.                                                     |
| `renderToolbar`    | `(toolbar: ReactNode) => ReactNode`                             | —                    | Renders the built toolbar somewhere else. Since 2.2.                                                                                                     |
| `tabsLabel`        | `string`                                                        | `'Markdown mode'`    | Names the mode tabs.                                                                                                                                     |
| `writeLabel`       | `string`                                                        | `'Write'`            | The Write tab.                                                                                                                                           |
| `previewLabel`     | `string`                                                        | `'Preview'`          | The Preview tab.                                                                                                                                         |
| `splitLabel`       | `string`                                                        | `'Split'`            | The Split tab.                                                                                                                                           |
| `editorLabel`      | `string`                                                        | `'Markdown source'`  | Names the source Textarea.                                                                                                                               |
| `outputLabel`      | `string`                                                        | `'Rendered preview'` | Names the preview region in write and split modes.                                                                                                       |
| `toolbarLabel`     | `string`                                                        | `'Formatting'`       | Names the toolbar.                                                                                                                                       |
| `heading2Label`    | `string`                                                        | `'Heading 2'`        | The Heading 2 button's name and tooltip.                                                                                                                 |
| `heading3Label`    | `string`                                                        | `'Heading 3'`        | The Heading 3 button's name and tooltip.                                                                                                                 |
| `boldLabel`        | `string`                                                        | `'Bold'`             | The Bold button's name and tooltip.                                                                                                                      |
| `italicLabel`      | `string`                                                        | `'Italic'`           | The Italic button's name and tooltip.                                                                                                                    |
| `bulletListLabel`  | `string`                                                        | `'Bulleted list'`    | The Bulleted list button's name and tooltip.                                                                                                             |
| `orderedListLabel` | `string`                                                        | `'Numbered list'`    | The Numbered list button's name and tooltip.                                                                                                             |
| `taskListLabel`    | `string`                                                        | `'Checklist'`        | The Checklist button's name and tooltip.                                                                                                                 |
| `quoteLabel`       | `string`                                                        | `'Quote'`            | The Quote button's name and tooltip.                                                                                                                     |
| `codeLabel`        | `string`                                                        | `'Code'`             | The Code button's name and tooltip.                                                                                                                      |
| `linkLabel`        | `string`                                                        | `'Link'`             | The Link button's name and tooltip.                                                                                                                      |
| `linkUrlLabel`     | `string`                                                        | `'url'`              | The placeholder URL a new link gets, selected so typing replaces it.                                                                                     |
| `classes`          | `Partial<Record<MarkdownPart, string>>`                         | —                    | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                                |

`className`, `ref` and every other native attribute go to the root `<div>`. Markdown doesn't take `children` or `dangerouslySetInnerHTML`: the HTML always comes from `source`.

## Controlled and uncontrolled

| Value prop | Default prop                       | Change callback  | Payload  |
| ---------- | ---------------------------------- | ---------------- | -------- |
| `source`   | `source`, without `onSourceChange` | `onSourceChange` | `string` |

When you pass both `source` and `onSourceChange`, the parent owns the text: an edit you don't pass back never shows. With `source` alone, the editor keeps its own draft, starting from `source` and replaced whenever `source` changes. An edit made in write mode still shows when you switch the mode to preview.

## Callbacks

| Callback         | Payload          | Description                                                                                           |
| ---------------- | ---------------- | ----------------------------------------------------------------------------------------------------- |
| `onSourceChange` | `source: string` | The source was edited in the Textarea, by typing or by the toolbar. Setting `source` doesn't call it. |

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-markdown` and `data-mode`; every other part carries `data-scope="markdown"` and its `data-part` name, so you can also target it in CSS.

| Part      | Element  | Description                                                                                                                            |
| --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `root`    | `div`    | The wrapper, `.apui-markdown`. In preview mode it's also `.apui-prose` and holds the HTML; in write and split modes it holds the Tabs. |
| `toolbar` | `div`    | The `role="toolbar"`, in the Write and Split tabs, before the editor.                                                                  |
| `button`  | `button` | A formatting button, icon-only, with `data-command` naming its command.                                                                |
| `divider` | `span`   | A vertical separator between button groups.                                                                                            |
| `editor`  | `div`    | Holds the source Textarea, in the Write and Split tabs.                                                                                |
| `preview` | `div`    | The rendered HTML in the Preview and Split tabs, `.apui-prose`, a `role="region"` named by `outputLabel`.                              |
| `split`   | `div`    | The side-by-side layout in the Split tab: the editor beside the preview.                                                               |

## Translated text

The tab, region, toolbar and button names default to the English text in the Props table. Every one is a prop, and a [`TranslationProvider`](../../translations.md) translates the defaults app-wide; a prop wins over it for one instance.

## Types

```ts
import type {
  MarkdownCommand,
  MarkdownMode,
  MarkdownPart,
  MarkdownProps,
  MarkdownShortcuts,
  MarkdownToolbarItem,
} from '@artisanpack-ui/react/utility';
```

| Type                  | Description                                                                                                                                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MarkdownProps`       | The component's props.                                                                                                                                                                                                     |
| `MarkdownMode`        | `'preview' \| 'write' \| 'split'`                                                                                                                                                                                          |
| `MarkdownPart`        | `'root' \| 'editor' \| 'preview' \| 'split' \| 'toolbar' \| 'button' \| 'divider'`                                                                                                                                         |
| `MarkdownCommand`     | A formatting command, one per toolbar button: `'heading2' \| 'heading3' \| 'bold' \| 'italic' \| 'bulletList' \| 'orderedList' \| 'taskList' \| 'quote' \| 'code' \| 'link'`. Re-exported from `@artisanpack-ui/behavior`. |
| `MarkdownToolbarItem` | A `toolbar` entry: a `MarkdownCommand`, or `'\|'` for a divider. Re-exported from `@artisanpack-ui/behavior`.                                                                                                              |
| `MarkdownShortcuts`   | The `shortcuts` prop: `Partial<Record<MarkdownCommand \| 'focusToolbar', string \| false \| null>>`. Re-exported from `@artisanpack-ui/behavior`.                                                                          |

## Accessibility

| Keys                                     | Action                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `ArrowRight`, `ArrowLeft`                | On the mode tabs: move between Write, Preview and Split, following the text direction.           |
| `Tab`                                    | From the selected tab into the toolbar, then the Textarea, or the preview's links.               |
| `ArrowRight`, `ArrowLeft`, `Home`, `End` | In the toolbar: move between buttons, following the text direction. The toolbar is one tab stop. |
| `Escape`                                 | In the toolbar: return to the Textarea, its selection kept.                                      |
| `Alt+Shift+T`                            | In the Textarea: move to the toolbar.                                                            |
| The command shortcuts                    | In the Textarea or the toolbar: run the command. See [Shortcuts](#shortcuts).                    |

- Headings keep their levels and tables keep their header cells, so the structure reads as written. Start the Markdown at the heading level that fits the page.
- Task-list checkboxes are real, disabled checkboxes, named by their item's text.
- Raw HTML is escaped, or with `sanitize={false}` filtered to formatting tags. Event handlers, styles and unsafe URLs never render.
- The mode tabs are [Tabs](../layout/tabs.md) named by `tabsLabel`. The Textarea is named by `editorLabel` and the preview region by `outputLabel`. In split mode the preview is a tab stop, so it can be scrolled from the keyboard.
- The toolbar is `role="toolbar"` named by `toolbarLabel`, with `aria-controls` on the Textarea. Each button is named by its label and lists its shortcut in `aria-keyshortcuts` and its tooltip.
- The default shortcuts avoid keys browsers and operating systems reserve, and never fire on AltGr, so AltGr keeps typing its characters.
- Prose text keeps 4.5:1 on every surface, and links are underlined.
- Line length is capped for readability, and the text reflows at 320px.
- Code blocks stay left to right in right-to-left pages; everything else mirrors.

## Related

- [Markdown in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/markdown): anatomy, tokens and live examples.
- [Textarea](../form/textarea.md) for plain text input.
- [RichTextEditor](../form/rich-text-editor.md) for formatted text without Markdown.
- [Kbd](kbd.md) for showing shortcuts in your own help text.
