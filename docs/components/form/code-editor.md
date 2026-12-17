---
title: CodeEditor
menu_order: 40
meta_description: The React CodeEditor component. Editable code with file tabs, a language select, line numbers, diagnostics and a status bar.
---

# CodeEditor

Editable code in a native `<textarea>`, with line numbers, the active line, optional file tabs and a language select, diagnostics listed in text, and a status bar. Tab indents; Escape, then Tab, leaves the editor. Use it for short snippets such as custom CSS or a JSON config. It doesn't highlight syntax.

```ts
import { CodeEditor } from '@artisanpack-ui/react/form';
// or
import { CodeEditor } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { CodeEditor } from '@artisanpack-ui/react/form';

export function CustomCss() {
  const [css, setCss] = useState('.listing-card {\n  border-radius: 8px;\n}');

  return (
    <CodeEditor
      label="Custom CSS"
      name="custom_css"
      language="CSS"
      value={css}
      onValueChange={setCss}
    />
  );
}
```

The editor shows at least `rows` lines (12 by default) and grows with its content. Lines don't wrap. The code and the gutter stay left to right in right-to-left layouts; the header and status bar mirror.

### Indentation

Tab inserts `tabSize` spaces (2 by default), and Shift+Tab removes them. With several lines selected, both work on every selected line. Edits go through the browser's editing commands, so undo works and `onValueChange` fires.

To leave the editor with the keyboard, press Escape, then Tab or Shift+Tab. These instructions are linked to the textarea and read out by screen readers.

```tsx
import { CodeEditor } from '@artisanpack-ui/react/form';

export function Config() {
  return <CodeEditor label="Config" language="JSON" tabSize={4} rows={8} defaultValue="{}" />;
}
```

### File tabs and languages

`tabs` renders a tablist over the code. The first tab is selected until you pass `tab`; selecting another calls `onTabChange` with its value. The editor doesn't swap the code for you: keep each file's code and pass the selected one as `value`.

`languages` adds a language select to the header. `language` is the selected one and is also shown in the status bar. The select is controlled: it calls `onLanguageChange`, and you pass the new `language` back.

```tsx
import { useState } from 'react';
import { CodeEditor } from '@artisanpack-ui/react/form';

const initialFiles: Record<string, string> = {
  'theme.css': ':root {\n  --brand: #1f74bf;\n}',
  'layout.css': '.page {\n  max-width: 72rem;\n}',
};

export function ThemeFiles() {
  const [files, setFiles] = useState(initialFiles);
  const [tab, setTab] = useState('theme.css');
  const [language, setLanguage] = useState('css');

  return (
    <CodeEditor
      label="Theme files"
      tabs={Object.keys(files)}
      tab={tab}
      onTabChange={setTab}
      languages={[
        { value: 'css', label: 'CSS' },
        { value: 'scss', label: 'SCSS' },
      ]}
      language={language}
      onLanguageChange={setLanguage}
      value={files[tab]}
      onValueChange={(code) => setFiles({ ...files, [tab]: code })}
    />
  );
}
```

A tab or language is a string (value and label) or `{ value, label }`.

### Diagnostics

`diagnostics` marks lines in the gutter and lists each problem in text under the code, with its line and severity. The status bar counts the errors and warnings. A diagnostic's `severity` defaults to `'error'`.

```tsx
import { useState } from 'react';
import { CodeEditor, type CodeDiagnostic } from '@artisanpack-ui/react/form';

export function ValidatedJson() {
  const [json, setJson] = useState('{\n  "name": "Lakeview"\n  "units": 12\n}');
  const diagnostics: CodeDiagnostic[] = [
    { line: 3, message: 'Expected a comma.' },
    { line: 2, message: 'Prefer the full property name.', severity: 'warning' },
  ];

  return (
    <CodeEditor
      label="Listing JSON"
      language="JSON"
      value={json}
      onValueChange={setJson}
      diagnostics={diagnostics}
    />
  );
}
```

### Hint, error and states

`hint` and `error` render under the editor and are linked to the textarea with `aria-describedby`. `error` or `invalid` marks the field invalid. `readonly` (or the native `readOnly`) keeps the code focusable and selectable but not editable, and Tab moves focus as usual. `disabled` disables the textarea and the language select. `required` sets `required` and shows the required mark.

```tsx
import { CodeEditor } from '@artisanpack-ui/react/form';

export function GeneratedConfig() {
  return (
    <CodeEditor
      label="Generated config"
      readonly
      hint="Generated from your settings. Edit them to change it."
      defaultValue={'{\n  "cache": true\n}'}
    />
  );
}
```

## Props

| Prop                   | Type                                      | Default                                                                   | Description                                                                                                   |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `value`                | `string`                                  | —                                                                         | The code of a controlled editor.                                                                              |
| `defaultValue`         | `string`                                  | —                                                                         | The code of an uncontrolled editor.                                                                           |
| `onValueChange`        | `(value: string) => void`                 | —                                                                         | Called with the new code. The native `onChange` still fires.                                                  |
| `language`             | `string`                                  | —                                                                         | The language, shown in the status bar and selected in the language select.                                    |
| `languages`            | `CodeEditorOption[]`                      | —                                                                         | Options for the language select. Without them, no select renders.                                             |
| `onLanguageChange`     | `(value: string) => void`                 | —                                                                         | Called with a language's value when it's chosen. Pass it back as `language`.                                  |
| `tabs`                 | `CodeEditorOption[]`                      | —                                                                         | File tabs, rendered as a tablist over the code.                                                               |
| `tab`                  | `string`                                  | —                                                                         | The selected tab's value. Defaults to the first tab.                                                          |
| `onTabChange`          | `(value: string) => void`                 | —                                                                         | Called with a tab's value when it's selected.                                                                 |
| `diagnostics`          | `CodeDiagnostic[]`                        | —                                                                         | Problems by line, marked in the gutter and listed in text.                                                    |
| `tabSize`              | `number`                                  | `2`                                                                       | Spaces Tab inserts. Shown in the status bar.                                                                  |
| `rows`                 | `number`                                  | `12`                                                                      | The fewest lines shown; the editor grows with its content.                                                    |
| `label`                | `ReactNode`                               | —                                                                         | The visible label, linked to the textarea.                                                                    |
| `hint`                 | `ReactNode`                               | —                                                                         | Help text under the editor, linked with `aria-describedby`.                                                   |
| `error`                | `string`                                  | —                                                                         | Validation message. Marks the field invalid and is linked with `aria-describedby`.                            |
| `invalid`              | `boolean`                                 | `false`                                                                   | Marks the field invalid without a message.                                                                    |
| `disabled`             | `boolean`                                 | `false`                                                                   | Disables the textarea and the language select.                                                                |
| `readonly`             | `boolean`                                 | `false`                                                                   | Makes the code read-only. The native `readOnly` works too; `readonly` wins when both are set.                 |
| `required`             | `boolean`                                 | `false`                                                                   | Sets `required` on the textarea and shows the required mark.                                                  |
| `placeholder`          | `string`                                  | —                                                                         | Placeholder text.                                                                                             |
| `tabsLabel`            | `string`                                  | `'Open files'`                                                            | The file tablist's accessible name.                                                                           |
| `languageLabel`        | `string`                                  | `'Language'`                                                              | The language select's accessible name.                                                                        |
| `positionLabel`        | `string`                                  | `'Ln :line, Col :column'`                                                 | The caret position in the status bar.                                                                         |
| `spacesLabel`          | `string`                                  | `'Spaces: :count'`                                                        | The indentation in the status bar; `:count` is `tabSize`.                                                     |
| `errorCountLabel`      | `string`                                  | `':count error'`                                                          | The status bar's count for one error.                                                                         |
| `errorsCountLabel`     | `string`                                  | `':count errors'`                                                         | The status bar's count for several errors.                                                                    |
| `warningCountLabel`    | `string`                                  | `':count warning'`                                                        | The status bar's count for one warning.                                                                       |
| `warningsCountLabel`   | `string`                                  | `':count warnings'`                                                       | The status bar's count for several warnings.                                                                  |
| `problemsLabel`        | `string`                                  | `'Problems'`                                                              | The diagnostics list's accessible name.                                                                       |
| `lineLabel`            | `string`                                  | `'Line :line'`                                                            | A diagnostic's line.                                                                                          |
| `severityErrorLabel`   | `string`                                  | `'Error'`                                                                 | The visually hidden severity name of an error.                                                                |
| `severityWarningLabel` | `string`                                  | `'Warning'`                                                               | The visually hidden severity name of a warning.                                                               |
| `severityInfoLabel`    | `string`                                  | `'Info'`                                                                  | The visually hidden severity name of an info diagnostic.                                                      |
| `instructionsLabel`    | `string`                                  | `'Tab inserts indentation. To leave the editor, press Escape, then Tab.'` | The visually hidden keyboard instructions linked to the textarea.                                             |
| `classes`              | `Partial<Record<CodeEditorPart, string>>` | —                                                                         | Extra classes per [part](#parts), such as `{ status: 'text-xs' }`. `classes.root` is merged with `className`. |

`className` goes to the root `<div>`. Every other native `<textarea>` attribute, including `id`, `name`, `aria-*`, `data-*` and listeners such as `onKeyDown`, `onSelect` and `onFocus`, goes to the textarea, and so does the `ref`. The editor sets `wrap="off"`, `spellCheck={false}`, `autoCapitalize="off"` and `autoComplete="off"` on it. An `id` you pass becomes the textarea's id, and the other ids are built from it (`<id>-hint`, `<id>-error`, `<id>-instructions`, `<id>-tabs`, `<id>-body`, `<id>-language`). Your own `aria-describedby` is kept and added after the hint, error and instructions.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback    | Payload  |
| ---------- | -------------- | ------------------ | -------- |
| `value`    | `defaultValue` | `onValueChange`    | `string` |
| `tab`      | —              | `onTabChange`      | `string` |
| `language` | —              | `onLanguageChange` | `string` |

Without `tab`, the editor keeps its own selected tab, starting at the first. `language` has no uncontrolled form: the select shows the `language` you pass. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback           | Payload  | Description                                           |
| ------------------ | -------- | ----------------------------------------------------- |
| `onValueChange`    | `string` | The code changed, by typing, pasting or indenting.    |
| `onTabChange`      | `string` | Another file tab was selected, by click or arrow key. |
| `onLanguageChange` | `string` | A language was chosen in the language select.         |

The native `onChange`, `onKeyDown`, `onSelect` and `onFocus` still run on the textarea; `onChange` runs before `onValueChange`, and `onKeyDown` before the editor's own Tab handling.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-code-editor` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part             | Element    | Description                                                                                                |
| ---------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| `root`           | `div`      | The field, `.apui-code-editor`. Carries `data-invalid`, `data-disabled` and `data-readonly`.               |
| `label`          | `label`    | The visible label.                                                                                         |
| `required`       | `span`     | The `*` mark inside the label. `aria-hidden`.                                                              |
| `box`            | `div`      | The bordered editor: header, body, diagnostics and status bar.                                             |
| `header`         | `div`      | Holds the tabs and the language select. Only rendered with `tabs` or `languages`.                          |
| `tabs`           | `div`      | The file tablist.                                                                                          |
| `tab`            | `button`   | One file tab. Carries `data-value`.                                                                        |
| `languageSelect` | `select`   | The language select. Rendered as `data-part="languageSelect"`.                                             |
| `body`           | `div`      | The gutter and the textarea, `dir="ltr"`. The tab panel when there are tabs.                               |
| `gutter`         | `div`      | The line numbers. `aria-hidden`.                                                                           |
| `line`           | `span`     | One line number. Carries `data-active` on the caret's line and `data-severity` on a line with diagnostics. |
| `control`        | `textarea` | The native textarea.                                                                                       |
| `diagnostics`    | `ul`       | The list of problems. Only rendered with diagnostics.                                                      |
| `diagnostic`     | `li`       | One problem, with its severity icon, hidden severity name, line and message. Carries `data-severity`.      |
| `status`         | `div`      | The status bar: problem counts, caret position, indentation and language.                                  |
| `hint`           | `p`        | The help text.                                                                                             |
| `error`          | `p`        | The error message, with an alert icon.                                                                     |

The visually hidden instructions (`data-part="instructions"`) have no `classes` key.

## Translated text

The labels in the [props table](#props) (`tabsLabel` to `instructionsLabel`) are the editor's built-in text. `:line`, `:column` and `:count` are filled in. A prop wins over the catalogue; without it, a [`TranslationProvider`](../../translations.md) translates the text app-wide.

## Types

```ts
import type {
  CodeDiagnostic,
  CodeEditorOption,
  CodeEditorPart,
  CodeEditorProps,
  CodeEditorTranslations,
} from '@artisanpack-ui/react/form';
```

| Type                     | Description                                                                                                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CodeEditorProps`        | The component's props, including the native `<textarea>` attributes.                                                                                                          |
| `CodeEditorOption`       | A tab or language: `string \| { value: string; label?: string }`.                                                                                                             |
| `CodeDiagnostic`         | `{ line: number; column?: number; message: string; severity?: 'error' \| 'warning' \| 'info' }`. `line` is 1-based. `column` isn't shown.                                     |
| `CodeEditorTranslations` | The built-in strings by key (`tabs`, `language`, `position`, `spaces`, `error`, `errors`, …), re-exported from the behavior engine. CodeEditor takes them as the label props. |
| `CodeEditorPart`         | The part names in the [Parts](#parts) table.                                                                                                                                  |

## Accessibility

| Keys                       | Action                                                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| `Tab` / `Shift+Tab`        | In the code, indents or outdents the line, or every selected line, by `tabSize` spaces.          |
| `Escape`, then `Tab`       | Leaves the editor: after Escape, Tab and Shift+Tab move focus as usual.                          |
| `ArrowLeft` / `ArrowRight` | On the file tabs, moves to and selects the previous or next tab. They follow the text direction. |
| `Home` / `End`             | On the file tabs, moves to and selects the first or last tab.                                    |

- The label is linked with `htmlFor`/`id`. Always pass a visible `label`.
- Tab inserts indentation; the way out (Escape, then Tab) is in visually hidden instructions linked to the textarea. Read-only and disabled editors don't trap Tab.
- Diagnostics are listed in text with their line and severity, not only marked in the gutter.
- The file tabs are a tablist with one tab stop; the body is their tab panel.
- Hint, error and the instructions are linked to the textarea with `aria-describedby`; invalid sets `aria-invalid`.
- The code and gutter stay left to right in RTL; the header and status bar mirror.
- Colors come from tokens, so the editor follows the theme.

## Related

- [CodeEditor in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/code-editor): anatomy, tokens and live examples.
- [Textarea](textarea.md) for plain multi-line text.
- [RichTextEditor](rich-text-editor.md) for formatted text.
- [Code](../data/code.md) to show code that can't be edited.
- [Deprecated components](../deprecated.md) for the 1.x `Editor` alias.
