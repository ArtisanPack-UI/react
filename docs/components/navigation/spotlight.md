---
title: Spotlight
menu_order: 80
meta_description: The React Spotlight command palette. Grouped results, the Cmd+K shortcut, server search, recent choices and controlled open state, with every part.
---

# Spotlight

A command palette: search across pages, records and actions from one dialog. ⌘K on Apple platforms, or Ctrl+K elsewhere, toggles it from anywhere on the page. The arrow keys move through the results, Enter opens one and Escape closes the palette. It replaces the deprecated `SpotlightSearch`.

```ts
import { Spotlight } from '@artisanpack-ui/react/navigation';
// or
import { Spotlight } from '@artisanpack-ui/react';
```

## Usage

Pass the results as `groups`. Spotlight filters them as the user types, by every word of the query against each item's label, description and keywords.

```tsx
import {
  Spotlight,
  type SpotlightGroup,
  type SpotlightResult,
} from '@artisanpack-ui/react/navigation';

const groups: SpotlightGroup[] = [
  {
    label: 'Pages',
    items: [
      { label: 'Analytics › Reports', href: '/reports', icon: 'file-text', keywords: ['growth'] },
      { label: 'Settings', href: '/settings', icon: 'settings' },
    ],
  },
  {
    label: 'Actions',
    items: [
      { value: 'add', label: 'Add property', icon: 'plus', color: 'success', shortcut: '⌘ N' },
      { value: 'import', label: 'Import listings from CSV', icon: 'upload' },
    ],
  },
];

export function GlobalSearch({ onAdd }: { onAdd: () => void }) {
  const run = (item: SpotlightResult & { value: string }) => {
    if (item.value === 'add') onAdd();
  };
  return <Spotlight trigger="Search" groups={groups} onSelect={run} />;
}
```

An item with an `href` is a link: choosing it follows the link. Every chosen item is also reported to `onSelect`, and the palette closes.

### Items

Each item takes a `label`, and optionally:

- `value`: identifies the item in `onSelect`. Defaults to `href`, then `label`.
- `description`: secondary text under the label, searched too.
- `href`: makes the item a link. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used; anything else renders a plain option.
- `icon` and `color`: an icon from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), drawn in a tile tinted by `color` (`primary`, `secondary`, `accent`, `neutral`, `success`, `warning`, `error` or `info`; default `neutral`).
- `shortcut`: a keyboard hint at the end, such as `'⌘ N'` or `['⌘', 'N']`. Display only.
- `keywords`: more words the search matches.
- `disabled`: the item shows but can't be chosen, and the arrow keys skip it.

Matches in each label are marked with `<mark>`. A group's `id` defaults to its position; set it when groups come and go.

### Opening the palette

With `trigger`, Spotlight renders an outline [Button](../form/button.md) holding that content and the shortcut's keys, which opens it. Without one, the shortcut opens it, or control it with `open` and `onOpenChange`:

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Spotlight, type SpotlightGroup } from '@artisanpack-ui/react/navigation';

export function HeaderSearch({ groups }: { groups: SpotlightGroup[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" leadingIcon="search" onClick={() => setOpen(true)}>
        Search
      </Button>
      <Spotlight open={open} onOpenChange={setOpen} groups={groups} />
    </>
  );
}
```

`shortcut` changes the global shortcut: modifiers and a key joined with `+`, where `mod` is ⌘ on Apple platforms and Ctrl elsewhere, such as `'mod+shift+p'`. An empty string turns it off. A single-key shortcut never fires while typing in a field.

### Server search

With `remote`, Spotlight doesn't filter: `groups` are your results for the current query. Pass `search` and update it from `onSearchChange`, fetch, and set `loading` while you wait.

```tsx
import { useEffect, useState } from 'react';
import { Spotlight, type SpotlightGroup } from '@artisanpack-ui/react/navigation';

export function ListingSearch() {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<SpotlightGroup[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!search.trim()) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(search)}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((groups: SpotlightGroup[]) => setResults(groups))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [search]);

  return (
    <Spotlight
      trigger="Search listings"
      placeholder="Search listings…"
      groups={results}
      search={search}
      onSearchChange={setSearch}
      remote
      loading={loading}
    />
  );
}
```

`onSearchChange` is called as the user types, and with `''` when the palette closes. Debounce the request in a real app.

### Recent choices

With `recent`, the palette remembers the last choices and lists them first, in a Recent group, while the query is empty. They're kept in the browser's `localStorage` under a key built from the palette's `id`, so set a stable `id` when a page has more than one palette. It's off by default.

```tsx
import { Spotlight, type SpotlightGroup } from '@artisanpack-ui/react/navigation';

export function RememberingSearch({ groups }: { groups: SpotlightGroup[] }) {
  return <Spotlight id="global-search" trigger="Search" groups={groups} recent />;
}
```

### In place

By default the palette is modal and rendered at the end of `<body>` in a React portal. Set `portal={false}` to render it where it's written, and `modal={false}` to leave the rest of the page reachable, such as for a palette that's always open in a page.

```tsx
import { Spotlight, type SpotlightGroup } from '@artisanpack-ui/react/navigation';

export function CommandPage({ groups }: { groups: SpotlightGroup[] }) {
  return <Spotlight open modal={false} portal={false} groups={groups} />;
}
```

## Props

| Prop             | Type                                                  | Default                     | Description                                                                                                                     |
| ---------------- | ----------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `open`           | `boolean`                                             | —                           | Whether it's open (controlled). Pair it with `onOpenChange`. Emitted as `data-state` on every part.                             |
| `defaultOpen`    | `boolean`                                             | `false`                     | The initial state of an uncontrolled palette.                                                                                   |
| `onOpenChange`   | `(open: boolean) => void`                             | —                           | Called when the palette opens or closes itself. See [Callbacks](#callbacks).                                                    |
| `groups`         | `SpotlightGroup[]`                                    | `[]`                        | The results, in groups. Unless `remote`, items are filtered as the user types, by every word.                                   |
| `search`         | `string`                                              | —                           | The query text (controlled). Pair it with `onSearchChange`.                                                                     |
| `onSearchChange` | `(search: string) => void`                            | —                           | Called with the query as the user types, and with `''` when the palette closes.                                                 |
| `onSelect`       | `(item: SpotlightResult & { value: string }) => void` | —                           | Called when an item is chosen, by click or Enter. A link item is followed too.                                                  |
| `remote`         | `boolean`                                             | `false`                     | The page searches: `groups` are the results for `search` and aren't filtered here.                                              |
| `loading`        | `boolean`                                             | `false`                     | Shows the loading row and marks the results busy.                                                                               |
| `shortcut`       | `string`                                              | `'mod+k'`                   | The global shortcut: modifiers and a key joined with `+`. `mod` is ⌘ on Apple platforms and Ctrl elsewhere. Empty turns it off. |
| `recent`         | `boolean`                                             | `false`                     | Lists recent choices first, in a Recent group, while the query is empty. Kept in `localStorage`.                                |
| `label`          | `string`                                              | `'Search'`, translated      | The palette's accessible name, also used for the query and the results.                                                         |
| `placeholder`    | `string`                                              | `'Search…'`, translated     | The query's placeholder.                                                                                                        |
| `emptyLabel`     | `ReactNode`                                           | `'No results.'`, translated | Shown when nothing matches. A node replaces the text.                                                                           |
| `loadingLabel`   | `string`                                              | `'Searching…'`, translated  | Shown while loading.                                                                                                            |
| `recentLabel`    | `string`                                              | `'Recent'`, translated      | The Recent group's label.                                                                                                       |
| `closeLabel`     | `string`                                              | `'Close'`, translated       | Part of the Esc button's accessible name, "Esc, Close".                                                                         |
| `navigateLabel`  | `string`                                              | `'Navigate'`, translated    | The footer's hint beside the arrow keys.                                                                                        |
| `selectLabel`    | `string`                                              | `'Open'`, translated        | The footer's hint beside the Enter key.                                                                                         |
| `trigger`        | `ReactNode`                                           | —                           | Content for a trigger button that opens the palette, shown with the shortcut's keys. Without it, no trigger renders.            |
| `footer`         | `ReactNode`                                           | —                           | Replaces the footer's key hints.                                                                                                |
| `modal`          | `boolean`                                             | `true`                      | Traps focus, locks scroll and hides the rest of the page from assistive technology. Sets `aria-modal`.                          |
| `portal`         | `boolean`                                             | `true`                      | Renders the palette at the end of `<body>` in a React portal. Off renders it in place.                                          |
| `classes`        | `Partial<Record<SpotlightPart, string>>`              | —                           | Extra classes per [part](#parts). `classes.root` (the panel) merges with `className`.                                           |

`id` seeds the ids of every part and the recent-choices storage key; it isn't set on an element. `className` and every other native attribute go to the panel (`.apui-spotlight`), not the trigger. The ref points at the panel, which renders, hidden, while the palette is closed.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback  | Payload   |
| ---------- | ------------- | ---------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`   | `boolean` |
| `search`   | —             | `onSearchChange` | `string`  |

Without `open`, Spotlight keeps its own open state. Without `search`, it keeps its own query.

## Callbacks

| Callback         | Payload                                     | Description                                                                                                                                |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `onOpenChange`   | `open: boolean`                             | The palette opened or closed: the trigger, the shortcut, Escape, the backdrop, the Esc button or a choice. Setting `open` doesn't call it. |
| `onSearchChange` | `search: string`                            | The user typed in the query, or the palette closed (`''`).                                                                                 |
| `onSelect`       | `item: SpotlightResult & { value: string }` | An item was chosen, with its resolved `value`. A recent item reports its original value.                                                   |

## Parts

Pass extra classes to a part with `classes`. Every part carries `data-scope="spotlight"` and a `data-part` attribute you can also target in CSS; multi-word parts use kebab case, such as `data-part="item-group"`. The panel carries the `.apui-spotlight` class and `data-part="content"`.

| Part              | Element      | Description                                                                    |
| ----------------- | ------------ | ------------------------------------------------------------------------------ |
| `root`            | `div`        | The panel, `.apui-spotlight`: the dialog's content. Carries `className`.       |
| `trigger`         | `button`     | The trigger button. Only rendered with `trigger`.                              |
| `backdrop`        | `div`        | The backdrop behind the panel.                                                 |
| `positioner`      | `div`        | Positions the panel.                                                           |
| `search`          | `div`        | The search row.                                                                |
| `icon`            | `span`       | The search icon. `aria-hidden`.                                                |
| `query`           | `input`      | The query, a combobox.                                                         |
| `closeTrigger`    | `button`     | The Esc button.                                                                |
| `results`         | `div`        | The listbox of results.                                                        |
| `itemGroup`       | `div`        | One group, `role="group"`.                                                     |
| `itemGroupLabel`  | `div`        | A group's label.                                                               |
| `item`            | `a` or `div` | One result, an option. A link when it has a safe `href`. Carries `data-color`. |
| `tile`            | `span`       | An item's icon tile. `aria-hidden`.                                            |
| `itemText`        | `span`       | An item's label and description.                                               |
| `itemDescription` | `span`       | An item's description.                                                         |
| `shortcut`        | `span`       | Shortcut keys, on the trigger, an item or the footer. `aria-hidden`.           |
| `itemIndicator`   | `span`       | The Enter glyph at the end of a result. `aria-hidden`.                         |
| `empty`           | `div`        | The empty state.                                                               |
| `loading`         | `div`        | The loading row.                                                               |
| `footer`          | `div`        | The footer with the key hints.                                                 |

## Translated text

| Prop            | Default English |
| --------------- | --------------- |
| `label`         | `Search`        |
| `placeholder`   | `Search…`       |
| `emptyLabel`    | `No results.`   |
| `loadingLabel`  | `Searching…`    |
| `recentLabel`   | `Recent`        |
| `closeLabel`    | `Close`         |
| `navigateLabel` | `Navigate`      |
| `selectLabel`   | `Open`          |

The props win. Without them, the defaults go through the catalogue, so [`TranslationProvider`](../../translations.md) translates them app-wide. The visible "Esc" on the close button isn't translated: it names the key.

## Types

```ts
import type {
  SpotlightGroup,
  SpotlightPart,
  SpotlightProps,
  SpotlightResult,
} from '@artisanpack-ui/react/navigation';
```

| Type              | Description                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `SpotlightProps`  | The component's props.                                                                                                   |
| `SpotlightGroup`  | A group: `{ id?: string; label?: string; items: SpotlightResult[] }`. `id` defaults to the position.                     |
| `SpotlightResult` | One result: `label`, and optionally `value`, `description`, `href`, `icon`, `color`, `shortcut`, `keywords`, `disabled`. |
| `SpotlightPart`   | The part names in the table above.                                                                                       |

`SpotlightItem`, also exported from this subpath, is the deprecated `SpotlightSearch`'s item type, not Spotlight's.

## Accessibility

| Keys                   | Action                                                                                                            |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `⌘K`, `Ctrl+K`         | Anywhere on the page, opens or closes the palette (the `shortcut` prop).                                          |
| `ArrowDown`, `ArrowUp` | Move to the next or previous result across groups, wrapping and skipping disabled ones. Focus stays in the query. |
| `Home`, `End`          | Move to the first or last result.                                                                                 |
| `Enter`                | Opens the active result: follows its link or reports it to `onSelect`, then closes.                               |
| `Escape`               | Closes the palette and returns focus to where it was.                                                             |
| `Tab`, `Shift+Tab`     | Move between the query and the Esc button. Focus stays in the palette.                                            |

- A dialog named by `label`, holding a combobox (the query) that controls an always-open listbox. The active result is `aria-activedescendant` and `aria-selected`.
- Focus moves to the query on open and returns to where it was on close.
- A modal palette sets `aria-modal`, hides the rest of the page from assistive technology and locks scroll.
- Groups are `role="group"`, labelled by their label.
- The results count ("3 results", "No results") is announced politely after typing.
- The listbox sets `aria-busy` while loading.
- The shortcut is exposed with `aria-keyshortcuts` on the trigger and the query.
- The Esc button's accessible name contains its visible text: "Esc, Close".
- Matches are marked with `<mark>`, whose text stays in the option's accessible name. The Enter glyph is `aria-hidden`.
- The arrow keys keep their vertical meaning in right-to-left layouts.

## Related

- [Spotlight in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/spotlight): anatomy, tokens and live examples.
- [Combobox](../form/combobox.md) for picking a value in a form.
- [Kbd](../utility/kbd.md) for showing shortcuts in your own UI.
- [Navbar](navbar.md) for the bar a trigger usually sits in.
- [Deprecated components](../deprecated.md) for migrating from `SpotlightSearch`.
