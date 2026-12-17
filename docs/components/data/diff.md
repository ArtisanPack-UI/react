---
title: Diff
menu_order: 70
meta_description: The React Diff component. Shows the changes between two versions of a text, unified or side by side, with word-level marks and counts.
---

# Diff

Shows the changes between two versions of a text. It renders a `<div class="apui-diff">` with a header (file name and counts) and a table of changed lines with their surrounding context, in one column or side by side. Changed words inside a line are marked with `<ins>` and `<del>`. The diff is computed in the browser, with no diff library.

```ts
import { Diff } from '@artisanpack-ui/react/data';
// or
import { Diff } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Diff } from '@artisanpack-ui/react/data';

const before = `title: Lakeside cabin
price: 120
guests: 4`;

const after = `title: Lakeside cabin
price: 135
guests: 4
pets: true`;

export function ListingChanges() {
  return <Diff oldContent={before} newContent={after} fileName="listing.yml" />;
}
```

### Split view

`view="split"` shows the old version on the left and the new one on the right, with matching lines paired.

```tsx
import { Diff } from '@artisanpack-ui/react/data';

export function SideBySide({ before, after }: { before: string; after: string }) {
  return <Diff oldContent={before} newContent={after} view="split" />;
}
```

### Context and word marks

`context` sets how many unchanged lines are kept around each change. Changes farther apart are split into hunks, each with a header row. `wordLevel` marks the changed words inside a changed line. Turn it off to mark whole lines only.

```tsx
import { Diff } from '@artisanpack-ui/react/data';

export function Compact({ before, after }: { before: string; after: string }) {
  return <Diff oldContent={before} newContent={after} context={1} wordLevel={false} />;
}
```

### Header actions

`actions` takes any node and puts it at the end of the header, such as a view switch.

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Diff, type DiffView } from '@artisanpack-ui/react/data';

export function SwitchableDiff({ before, after }: { before: string; after: string }) {
  const [view, setView] = useState<DiffView>('unified');

  return (
    <Diff
      oldContent={before}
      newContent={after}
      view={view}
      actions={
        <Button
          size="xs"
          variant="ghost"
          color="neutral"
          onClick={() => setView(view === 'split' ? 'unified' : 'split')}
        >
          {view === 'split' ? 'Unified' : 'Split'}
        </Button>
      }
    />
  );
}
```

### No changes

When the versions are the same, the table shows one row with `emptyLabel` ("No changes" by default).

## Props

| Prop          | Type                                | Default                                                      | Description                                                                             |
| ------------- | ----------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `oldContent`  | `string`                            | —                                                            | The earlier version.                                                                    |
| `newContent`  | `string`                            | —                                                            | The later version.                                                                      |
| `fileName`    | `ReactNode`                         | —                                                            | What changed, at the start of the header.                                               |
| `view`        | `'unified' \| 'split'`              | `'unified'`                                                  | One column, or the versions side by side. Emitted as `data-view`.                       |
| `wordLevel`   | `boolean`                           | `true`                                                       | Marks the changed words inside a changed line.                                          |
| `context`     | `number`                            | `3`                                                          | Unchanged lines kept around each change.                                                |
| `countsLabel` | `string`                            | `'{additions} additions, {deletions} deletions'`, translated | The counts read by assistive technology. `{additions}` and `{deletions}` are filled in. |
| `emptyLabel`  | `string`                            | `'No changes'`, translated                                   | Shown when the versions are the same.                                                   |
| `actions`     | `ReactNode`                         | —                                                            | Controls at the end of the header, such as a copy button or a view switch.              |
| `classes`     | `Partial<Record<DiffPart, string>>` | —                                                            | Extra classes per [part](#parts). `classes.root` is merged with `className`.            |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. Diff ignores `children`. It has no callbacks of its own; DOM listeners pass through to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-diff` class, and every other part carries a `data-part` attribute you can also target in CSS (`lineNumber` stays camelCase there). Line, number, sign and code cells carry `data-type`: `add`, `del`, `ctx` (unchanged) or `empty` (the blank side of a split row).

| Part         | Element | Description                                                                                              |
| ------------ | ------- | -------------------------------------------------------------------------------------------------------- |
| `root`       | `div`   | The diff, `.apui-diff`.                                                                                  |
| `header`     | `div`   | The header.                                                                                              |
| `icon`       | `span`  | The `git-compare` icon. `aria-hidden`.                                                                   |
| `file`       | `span`  | The file name.                                                                                           |
| `counts`     | `span`  | The visible `+N −N` counts (hidden from assistive technology) and the counts in words (visually hidden). |
| `actions`    | `div`   | The header controls. Only rendered with `actions`.                                                       |
| `table`      | `table` | The lines.                                                                                               |
| `hunk`       | `tr`    | A hunk header row, or the "No changes" row.                                                              |
| `line`       | `tr`    | One line, or one paired row in split view.                                                               |
| `lineNumber` | `td`    | A line number. Unified rows have the old and the new number.                                             |
| `sign`       | `td`    | `+`, `−` or a space.                                                                                     |
| `code`       | `td`    | The line's text.                                                                                         |
| `ins`        | `ins`   | An added word inside a changed line.                                                                     |
| `del`        | `del`   | A deleted word inside a changed line.                                                                    |

## Translated text

| Text                         | Default English                                | Override      |
| ---------------------------- | ---------------------------------------------- | ------------- |
| The counts in words          | `{additions} additions, {deletions} deletions` | `countsLabel` |
| The row when nothing changed | `No changes`                                   | `emptyLabel`  |

[`TranslationProvider`](../../translations.md) translates the defaults app-wide. A prop you pass wins over the catalogue, so translate it yourself.

## Types

```ts
import type { DiffPart, DiffProps, DiffView } from '@artisanpack-ui/react/data';
```

| Type        | Description                                                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DiffProps` | The component's props.                                                                                                                                 |
| `DiffView`  | `'unified' \| 'split'`                                                                                                                                 |
| `DiffPart`  | `'root' \| 'header' \| 'icon' \| 'file' \| 'counts' \| 'actions' \| 'table' \| 'hunk' \| 'line' \| 'lineNumber' \| 'sign' \| 'code' \| 'ins' \| 'del'` |

## Accessibility

Diff isn't interactive and has no keyboard behavior of its own. Controls in `actions` keep their own.

- Every changed line has a `+` or `−` sign in text, and changed words are `<ins>` and `<del>` elements: color is never the only signal.
- The counts are read as words (`countsLabel`). The visible `+3 −2` is hidden from assistive technology.
- The code stays left-to-right in every direction. The header mirrors in RTL.
- Soft add and delete fills keep a 4.5:1 contrast for their text, and line numbers keep 4.5:1.

## Related

- [Diff in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/diff): anatomy, tokens and live examples.
- [Code](code.md) for showing a single version of code.
