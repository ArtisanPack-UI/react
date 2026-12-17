---
title: TruncateMiddle
menu_order: 80
meta_description: The React TruncateMiddle component. A long path or title cut in the middle so both ends stay readable, with the whole value in a tooltip.
---

# TruncateMiddle

Cuts a long path or title in the middle, so its folder and its slug both stay readable: `/blog/2026/1…-without-cookies`. The cut follows the width it's given, the whole value is the accessible name, and it shows in a tooltip while it's cut. Use it for paths, URLs and titles in table cells, lists and headers, where both ends carry meaning. For prose, let the text wrap.

**Since:** 2.2.

```ts
import { TruncateMiddle } from '@artisanpack-ui/react/utility';
// or
import { TruncateMiddle } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { TruncateMiddle } from '@artisanpack-ui/react/utility';

export function PagePath({ path }: { path: string }) {
  return (
    <a href={`/analytics/pages?path=${encodeURIComponent(path)}`}>
      <TruncateMiddle value={path} />
    </a>
  );
}
```

TruncateMiddle is an inline box that's never wider than its container, so give the container a width, such as a table column or a `max-width`. A value that fits shows whole, with no ellipsis and no tooltip. `value` is always rendered as text, never as markup, so paths and titles from visitors are safe.

### Paths and text

`kind="path"` (the default) keeps the last segment, with its slash, when it fits in `end` characters (`/blog/2026/11` + `/privacy-first`); a longer slug keeps its last `end` characters. A path is always left to right and isolated, in any page direction.

`kind="text"` keeps the last `end` characters, starting at a word when a space falls inside them, and follows its own direction, so a right-to-left title is cut from its other side.

```tsx
import { TruncateMiddle } from '@artisanpack-ui/react/utility';

export function ArticleTitle() {
  return (
    <span style={{ display: 'block', maxWidth: '16rem' }}>
      <TruncateMiddle
        kind="text"
        end={12}
        value="Why privacy-first analytics works without cookies"
      />
    </span>
  );
}
```

The start gives way first; only an end longer than the whole space is cut too. Graphemes are never split, so an emoji or a combining pair stays whole.

### Tooltip

While the value is cut, the whole value shows in a tooltip, after the pointer rests for `delay` milliseconds (default `400`) or at once on keyboard focus. `placement` puts it on the `top` (the default) or `bottom`. `tooltip={false}` turns it off.

### Knowing when it's cut

`onTruncatedChange` is called with `true` when the value starts being cut and `false` when it fits again, such as to show the full value elsewhere:

```tsx
import { TruncateMiddle } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function FilePath({ path }: { path: string }) {
  const [cut, setCut] = useState(false);

  return (
    <div>
      <TruncateMiddle value={path} onTruncatedChange={setCut} />
      {cut ? <small>Hover or focus the path to see all of it.</small> : null}
    </div>
  );
}
```

## Props

| Prop                | Type                                          | Default  | Description                                                                                                                                   |
| ------------------- | --------------------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`             | `string`                                      | —        | The whole path or title: the accessible name and the tooltip's text, always rendered as text. Required.                                       |
| `kind`              | `'path' \| 'text'`                            | `'path'` | `path` keeps the last segment and is always left to right; `text` keeps the last words and follows its own direction. Emitted as `data-kind`. |
| `end`               | `number`                                      | `16`     | The most characters the end keeps whole.                                                                                                      |
| `tooltip`           | `boolean`                                     | `true`   | Shows the whole value in a tooltip while it's cut.                                                                                            |
| `placement`         | `'top' \| 'bottom'`                           | `'top'`  | The side the tooltip sits on.                                                                                                                 |
| `delay`             | `number`                                      | `400`    | Milliseconds the pointer rests before the tooltip shows; keyboard focus shows it at once.                                                     |
| `onTruncatedChange` | `(truncated: boolean) => void`                | —        | Called when the value starts or stops being cut. See [Callbacks](#callbacks).                                                                 |
| `classes`           | `Partial<Record<TruncateMiddlePart, string>>` | —        | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                     |

`className`, `ref` and every other native `<span>` attribute go to the root. It takes no `children`: the text comes from `value`. The root carries `data-truncated` once it's measured and cut.

## Callbacks

| Callback            | Payload              | Description                                                                                                        |
| ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `onTruncatedChange` | `truncated: boolean` | The value started or stopped being cut: on the first measure when it's cut, and whenever a width change alters it. |

The root also dispatches a bubbling `truncated-change` DOM event, whose `detail` is `{ truncated }`, for code outside React.

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-truncate-middle`, and every part carries `data-scope="truncate-middle"` and its `data-part` name.

| Part      | Element | Description                                                                                                                                                   |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`    | `span`  | The inline flex box, `.apui-truncate-middle`, with `data-kind` and `data-truncated`. While cut and not inside a link, button or widget cell, it's a tab stop. |
| `label`   | `span`  | The whole value, visually hidden (`.apui-sr-only`): the accessible name, once.                                                                                |
| `start`   | `span`  | The value up to the kept end, cut with an ellipsis when the space runs out. `aria-hidden`.                                                                    |
| `end`     | `span`  | The kept end: the slug, or the last words. `aria-hidden`. Empty, and not shown, when the value is short.                                                      |
| `tooltip` | `span`  | The whole value in Tooltip's look (`.apui-tooltip`), `aria-hidden` and hidden until shown. Not rendered when `tooltip` is off.                                |

## Types

```ts
import type {
  TruncateMiddleKind,
  TruncateMiddlePart,
  TruncateMiddlePlacement,
  TruncateMiddleProps,
} from '@artisanpack-ui/react/utility';
```

| Type                      | Description                                          |
| ------------------------- | ---------------------------------------------------- |
| `TruncateMiddleProps`     | The component's props.                               |
| `TruncateMiddleKind`      | `'path' \| 'text'`                                   |
| `TruncateMiddlePlacement` | `'top' \| 'bottom'`                                  |
| `TruncateMiddlePart`      | `'root' \| 'label' \| 'start' \| 'end' \| 'tooltip'` |

## Accessibility

| Keys     | Action                                                                                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`    | While the value is cut and not inside a control, the root is a tab stop and shows the tooltip. Inside a link, button or widget cell, focusing that control shows it. |
| `Escape` | Hides the tooltip.                                                                                                                                                   |

- The whole value is the accessible name exactly once: the visually hidden label carries it, and the visible start and end are `aria-hidden`.
- The tooltip shows the whole value only while it's cut, on hover and on keyboard focus, stays while the pointer is over it (WCAG 1.4.13) and hides on Escape. It's `aria-hidden` and never a description, so the value isn't read twice.
- A path is left to right and isolated in any page direction; text follows its own direction.
- Values are rendered as text only: paths and titles come from visitors and are never markup.
- The ellipsis marks the cut, not color alone.

## Related

- [TruncateMiddle in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/truncate-middle): anatomy, tokens and live examples.
- [Tooltip](tooltip.md) for a hint on any control.
- [Table](../data/table.md), where long paths often sit in a column.
