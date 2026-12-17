---
title: Outline
menu_order: 60
meta_description: The React Outline component. An On this page list built from a document's headings or from data, marking the section being read.
---

# Outline

An "On this page" outline for a long document. It links to the document's sections, nested by heading level, and marks the section being read as the reader scrolls. Use it beside documentation, a policy or a long settings page, as a sidebar panel or, on narrow screens, a collapsible panel above the content.

**Since:** 2.2.

```ts
import { Outline } from '@artisanpack-ui/react/navigation';
// or
import { Outline } from '@artisanpack-ui/react';
```

## Usage

Point `target` at the container whose headings to list: a ref, an element or a CSS selector.

```tsx
import { useRef } from 'react';
import { Outline } from '@artisanpack-ui/react/navigation';

export function DocPage({ body }: { body: string }) {
  const article = useRef<HTMLElement>(null);
  return (
    <div style={{ display: 'flex', gap: '2rem' }}>
      <article ref={article} dangerouslySetInnerHTML={{ __html: body }} />
      <aside>
        <Outline target={article} offset={64} />
      </aside>
    </div>
  );
}
```

> **Note:** `body` here stands for HTML you've already sanitized on the server. Never pass user input to `dangerouslySetInnerHTML` unchecked.

By default the outline lists `h2` and `h3` headings: the page's `h1` is its title. A list built from `target` renders after mount, since the headings only exist in the browser's DOM, and is built again when the content changes. While the outline has no entries, its root is `hidden`.

Clicking a link scrolls to the section (instantly under reduced motion), moves focus to the heading and records its id in the URL, so Back returns. Modified clicks, such as opening in a new tab, keep the browser's meaning.

### Which headings

`minLevel` and `maxLevel` choose the levels (defaults `2` and `3`). Headings inside an Outline and hidden headings are skipped. In the content, mark a heading with `data-outline-ignore` to leave it out, or give it `data-outline-label` to use shorter text in the outline.

```tsx
import { Outline } from '@artisanpack-ui/react/navigation';

export function GuideOutline() {
  return <Outline target="#guide" minLevel={2} maxLevel={4} />;
}
```

A heading without an id gets one from its text. `idPrefix` goes before every id Outline gives, such as `user-content-`, so text people write can't take an id the app uses.

```tsx
import { useRef } from 'react';
import { Outline } from '@artisanpack-ui/react/navigation';

export function CommentThread({ html }: { html: string }) {
  const content = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={content} dangerouslySetInnerHTML={{ __html: html }} />
      <Outline target={content} idPrefix="user-content-" />
    </>
  );
}
```

### Entries as data

Pass `items` to list known sections without reading the DOM. Entries render on the server. `items` wins over `target`. Entries outside `minLevel` and `maxLevel`, without an id or label, or repeating an id are dropped; an entry without a `level` takes `minLevel`.

```tsx
import { Outline, type OutlineEntry } from '@artisanpack-ui/react/navigation';

const sections: OutlineEntry[] = [
  { id: 'install', label: 'Install', level: 2 },
  { id: 'configure', label: 'Configure', level: 2 },
  { id: 'environment', label: 'Environment variables', level: 3 },
  { id: 'deploy', label: 'Deploy', level: 2 },
];

export function SetupOutline() {
  return <Outline items={sections} />;
}
```

### Collapsible

`layout="collapsible"` renders a bordered panel whose title is a button that shows and hides the list, for narrow widths. It starts closed unless `defaultOpen`, and a jump closes it. Control it with `open` and `onOpenChange`.

```tsx
import { useRef, useState, type ReactNode } from 'react';
import { Outline } from '@artisanpack-ui/react/navigation';

export function MobileDoc({ children }: { children: ReactNode }) {
  const article = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Outline layout="collapsible" target={article} open={open} onOpenChange={setOpen} />
      <article ref={article}>{children}</article>
    </>
  );
}
```

### Sticky headers

`offset` is the space kept clear above a heading, in px, such as a sticky header's height. It sets the reading line a section passes to become current, and where a jump lands. With `0` (the default), jumps use the headings' own `scroll-margin-top`.

### Title

`title` is the visible title and names the landmark ("On this page" by default). `hideTitle` keeps a panel's title for screen readers only. The collapsible layout always shows it, since it's the button's text.

```tsx
import { Outline } from '@artisanpack-ui/react/navigation';

export function PolicyOutline() {
  return <Outline target="#policy" title="Sections" hideTitle />;
}
```

## Props

| Prop           | Type                                   | Default                      | Description                                                                                                                                           |
| -------------- | -------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `readonly OutlineEntry[]`              | —                            | The entries as data, in reading order. Invalid, out-of-range and repeated entries are dropped. Wins over `target`.                                    |
| `target`       | `OutlineTarget`                        | —                            | The container whose headings to list: a ref, an element or a CSS selector. The list renders after mount and is built again when the content changes.  |
| `minLevel`     | `number`                               | `2`                          | The shallowest heading level listed. `2` leaves out the page's `h1`.                                                                                  |
| `maxLevel`     | `number`                               | `3`                          | The deepest heading level listed.                                                                                                                     |
| `layout`       | `'panel' \| 'collapsible'`             | `'panel'`                    | `panel`: a title over the list, for a sidebar. `collapsible`: a bordered panel whose title button shows and hides the list. Emitted as `data-layout`. |
| `open`         | `boolean`                              | —                            | Whether a collapsible outline shows its list (controlled). Pair it with `onOpenChange`.                                                               |
| `defaultOpen`  | `boolean`                              | `false`                      | Whether a collapsible outline starts open when `open` isn't controlled.                                                                               |
| `onOpenChange` | `(open: boolean) => void`              | —                            | Called when the trigger opens or closes a collapsible outline, or a jump closes it.                                                                   |
| `offset`       | `number`                               | `0`                          | Space kept clear above a heading, in px: the reading line, and where a jump lands. `0` uses the headings' `scroll-margin-top` for jumps.              |
| `idPrefix`     | `string`                               | `''`                         | Put before every id Outline gives a target's headings.                                                                                                |
| `title`        | `string`                               | `'On this page'`, translated | The visible title, which also names the landmark. A blank one keeps the default.                                                                      |
| `hideTitle`    | `boolean`                              | `false`                      | Keeps a panel's title for screen readers only. Ignored by the collapsible layout.                                                                     |
| `classes`      | `Partial<Record<OutlinePart, string>>` | —                            | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                             |

`className` and every other native attribute go to the root `<nav>`. Outline takes no `children`. `hidden` still hides it; it's also hidden while it has no entries. The ref points at the `<nav>`.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

Only the collapsible layout opens and closes. A panel always shows its list.

## Callbacks

| Callback       | Payload         | Description                                                                                              |
| -------------- | --------------- | -------------------------------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The trigger opened or closed a collapsible outline, or a jump closed it. Setting `open` doesn't call it. |

Link clicks are handled by Outline. A click it doesn't turn into a jump, such as a modified click, keeps the browser's behavior.

## Parts

Pass extra classes to a part with `classes`. Every part, the root included, carries `data-scope="outline"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-outline` class, `data-layout` and, when collapsible, `data-state="open"` or `"closed"`.

| Part      | Element       | Description                                                                    |
| --------- | ------------- | ------------------------------------------------------------------------------ |
| `root`    | `nav`         | The landmark, `.apui-outline`, labelled by the title.                          |
| `title`   | `p` or `span` | The title. A `<p>` in a panel; a `<span>` inside the trigger when collapsible. |
| `trigger` | `button`      | The collapsible layout's toggle, with `aria-expanded` and `aria-controls`.     |
| `icon`    | `span`        | The trigger's chevron. `aria-hidden`.                                          |
| `content` | `div`         | Holds the list. `hidden` while a collapsible outline is closed.                |
| `list`    | `ul`          | One level of entries. Nested levels sit inside their parent's item.            |
| `item`    | `li`          | One entry, with `data-level`.                                                  |
| `link`    | `a`           | The link to a section. The section being read has `aria-current="location"`.   |

## Translated text

| Prop    | Default English |
| ------- | --------------- |
| `title` | `On this page`  |

The prop wins. Without it, the default goes through the catalogue, so [`TranslationProvider`](../../translations.md) translates it app-wide.

## Types

```ts
import type {
  OutlineEntry,
  OutlineLayout,
  OutlineNode,
  OutlinePart,
  OutlineProps,
  OutlineTarget,
} from '@artisanpack-ui/react/navigation';
```

| Type            | Description                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `OutlineProps`  | The component's props.                                                                                   |
| `OutlineEntry`  | One entry in `items`: `{ id: string; label: string; level?: number }`. A leading `#` on `id` is dropped. |
| `OutlineTarget` | `RefObject<Element \| null> \| Element \| string \| null`: a ref, an element or a CSS selector.          |
| `OutlineLayout` | `'panel' \| 'collapsible'`                                                                               |
| `OutlineNode`   | An entry in the built tree: `{ id: string; label: string; level: number; children: OutlineNode[] }`.     |
| `OutlinePart`   | `'root' \| 'title' \| 'trigger' \| 'icon' \| 'content' \| 'list' \| 'item' \| 'link'`                    |

`OutlineLayout` and `OutlineNode` come from `@artisanpack-ui/behavior`, and `OutlineTarget` from `@artisanpack-ui/behavior/react`; they're re-exported here.

## Accessibility

| Keys              | Action                                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`             | Moves through the trigger (when collapsible) and the links, in reading order.                                                             |
| `Enter`           | On a link, scrolls to its section, puts the section's id in the URL and moves focus to the heading, so the next Tab continues from there. |
| `Enter` / `Space` | On the trigger, shows or hides the list.                                                                                                  |

- A `<nav>` landmark named by its title (`aria-labelledby`), holding nested lists that mirror the heading levels.
- The link to the section being read has `aria-current="location"`. It's marked by an indicator, a medium weight and color together, never color alone, and isn't a live region: scrolling announces nothing.
- A section is current once its heading passes the reading line (`offset` px below the top of whatever scrolls it, the window or a pane), or, at the end of the document, the last heading in view.
- A jump only goes to a heading (`h1` to `h6`, or `role="heading"`). It scrolls smoothly, or instantly under `prefers-reduced-motion`, then moves focus to the heading (giving it `tabindex="-1"` when it can't take focus).
- The collapsible layout's trigger is a button with `aria-expanded` and `aria-controls`. The hidden list leaves the Tab order, and the chevron stops turning under reduced motion.
- Links keep 4.5:1 and the indicator 3:1 in every theme. Links and the trigger show a visible focus ring.
- The rail and indicator sit on the start edge and mirror in right-to-left layouts.

## Related

- [Outline in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/outline): anatomy, tokens and live examples.
- [Menu](menu.md) for navigation between pages.
- [Heading](../layout/heading.md) for the headings it lists.
- [Markdown](../utility/markdown.md) for rendering the content it outlines.
