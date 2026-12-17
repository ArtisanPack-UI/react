---
title: Pagination
menu_order: 70
meta_description: The React Pagination component. Page buttons with previous and next, sibling counts and a summary, plus the paginationRange helper.
---

# Pagination

Moves between the pages of a long list. It renders a `<nav>` landmark with an optional summary, a previous button, the page buttons with ellipses for gaps, and a next button. Use it under a table or a list of results.

```ts
import { Pagination, paginationRange } from '@artisanpack-ui/react/navigation';
// or
import { Pagination, paginationRange } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Pagination } from '@artisanpack-ui/react/navigation';

export function ResultsPager() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} total={318} perPage={10} onPageChange={setPage} />;
}
```

Pagination doesn't keep the page itself: it shows `page` and reports a new one through `onPageChange`. Update `page` from the callback, or load the new page and pass its number back.

### Page count

Give the number of pages as `pageCount`, or the size of the whole list as `total` with `perPage` (default `10`), and Pagination works the count out. `page` is clamped to the count.

```tsx
import { useState } from 'react';
import { Pagination } from '@artisanpack-ui/react/navigation';

export function ArchivePager() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} pageCount={12} onPageChange={setPage} />;
}
```

### Siblings

The first and last pages always show, with `siblings` pages (default `1`) on each side of the current one and an ellipsis for each gap. The number of entries stays the same as the page moves, so the buttons don't jump. Use `siblings={0}` on narrow screens.

```tsx
import { useState } from 'react';
import { Pagination } from '@artisanpack-ui/react/navigation';

export function WidePager() {
  const [page, setPage] = useState(10);
  return <Pagination page={page} pageCount={40} siblings={2} onPageChange={setPage} />;
}
```

### Summary

`summary` shows a line before the pages: "Showing 21–30 of 318" with a `total`, or "Page 3 of 12" without one. `summaryLabel` replaces the text and takes `{from}`, `{to}`, `{total}`, `{page}` and `{pageCount}`.

```tsx
import { useState } from 'react';
import { Pagination } from '@artisanpack-ui/react/navigation';

export function OrdersPager() {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      page={page}
      total={318}
      perPage={25}
      summary
      summaryLabel="{from}–{to} of {total} orders"
      onPageChange={setPage}
    />
  );
}
```

With Inertia and a Laravel paginator, use [InertiaPagination](../inertia/inertia-pagination.md) from `@artisanpack-ui/react-laravel`, which visits the new page for you.

## Props

| Prop            | Type                                      | Default                                                                                           | Description                                                                |
| --------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `page`          | `number`                                  | `1`                                                                                               | The current page, from 1. Clamped to the page count.                       |
| `pageCount`     | `number`                                  | `total / perPage`, rounded up, else `1`                                                           | How many pages there are. Wins over `total`.                               |
| `total`         | `number`                                  | —                                                                                                 | How many items the whole list has.                                         |
| `perPage`       | `number`                                  | `10`                                                                                              | How many items a page holds.                                               |
| `siblings`      | `number`                                  | `1`                                                                                               | Pages shown on each side of the current one.                               |
| `summary`       | `boolean`                                 | `false`                                                                                           | Shows the summary before the pages.                                        |
| `label`         | `string`                                  | `'Pagination'`, translated                                                                        | The nav landmark's accessible name.                                        |
| `previousLabel` | `string`                                  | `'Previous page'`, translated                                                                     | The previous button's accessible name.                                     |
| `nextLabel`     | `string`                                  | `'Next page'`, translated                                                                         | The next button's accessible name.                                         |
| `pageLabel`     | `string`                                  | `'Page {page}'`, translated                                                                       | Each page button's accessible name. `{page}` is the page number.           |
| `summaryLabel`  | `string`                                  | `'Showing {from}–{to} of {total}'`, or `'Page {page} of {pageCount}'` without a total, translated | The summary, with `{from}`, `{to}`, `{total}`, `{page}` and `{pageCount}`. |
| `classes`       | `Partial<Record<PaginationPart, string>>` | —                                                                                                 | Extra classes per [part](#parts). `classes.root` merges with `className`.  |
| `onPageChange`  | `(page: number) => void`                  | —                                                                                                 | A page, previous or next was chosen. See [Callbacks](#callbacks).          |

`className` and every other native attribute go to the root `<nav>`, except `onChange`, which Pagination doesn't take. `aria-label` is set from `label`. The ref points at the `<nav>`.

## Callbacks

| Callback       | Payload        | Description                                                                                                                                               |
| -------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onPageChange` | `page: number` | A page button, previous or next was clicked. Not called for the current page, for previous on the first page or next on the last, or when you set `page`. |

## Parts

Pass extra classes to a part with `classes`. Every part except `root` carries `data-scope="pagination"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-pagination` class.

| Part       | Element  | Description                                                                                                        |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `root`     | `nav`    | The landmark, `.apui-pagination`.                                                                                  |
| `summary`  | `span`   | The summary line. Only rendered with `summary`.                                                                    |
| `previous` | `button` | The previous button. On the first page it stays focusable with `aria-disabled="true"`. Its chevron mirrors in RTL. |
| `page`     | `button` | One page. The current page has `aria-current="page"`.                                                              |
| `ellipsis` | `span`   | A gap between pages. `aria-hidden`.                                                                                |
| `next`     | `button` | The next button. On the last page it stays focusable with `aria-disabled="true"`. Its chevron mirrors in RTL.      |

## Functions

### paginationRange

```ts
function paginationRange(page: number, count: number, siblings: number): (number | null)[];
```

The entries between previous and next, as Pagination renders them: the first and last pages, `siblings` pages around `page`, and `null` for each gap. When everything fits (`count` is at most `2 * siblings + 5`), it returns every page. Otherwise it always returns `2 * siblings + 5` entries, so the length stays the same as the page moves.

| Parameter  | Description                                    |
| ---------- | ---------------------------------------------- |
| `page`     | The current page, from 1.                      |
| `count`    | How many pages there are.                      |
| `siblings` | Pages to show on each side of the current one. |

Use it to build your own pager on the same rules:

```tsx
import { paginationRange } from '@artisanpack-ui/react/navigation';

paginationRange(5, 20, 1); // [1, null, 4, 5, 6, null, 20]
paginationRange(2, 20, 1); // [1, 2, 3, 4, 5, null, 20]
paginationRange(3, 6, 1); // [1, 2, 3, 4, 5, 6]
```

## Translated text

| Prop            | Default English                                                   |
| --------------- | ----------------------------------------------------------------- |
| `label`         | `Pagination`                                                      |
| `previousLabel` | `Previous page`                                                   |
| `nextLabel`     | `Next page`                                                       |
| `pageLabel`     | `Page {page}`                                                     |
| `summaryLabel`  | `Showing {from}–{to} of {total}`, or `Page {page} of {pageCount}` |

The props win. Without them, the defaults go through the catalogue, so [`TranslationProvider`](../../translations.md) translates them app-wide.

## Types

```ts
import type { PaginationPart, PaginationProps } from '@artisanpack-ui/react/navigation';
```

| Type              | Description                                                           |
| ----------------- | --------------------------------------------------------------------- |
| `PaginationProps` | The component's props.                                                |
| `PaginationPart`  | `'root' \| 'summary' \| 'previous' \| 'page' \| 'ellipsis' \| 'next'` |

## Accessibility

| Keys              | Action                                      |
| ----------------- | ------------------------------------------- |
| `Tab`             | Moves through previous, the pages and next. |
| `Enter` / `Space` | Goes to the focused page.                   |

- A `<nav>` landmark named by `label` ("Pagination").
- The current page has `aria-current="page"`.
- Previous and next are icon-only with translatable names. On the first or last page they stay focusable with `aria-disabled="true"` and do nothing.
- Each page is named "Page n" (`pageLabel`). Ellipses are `aria-hidden`.
- The chevrons mirror in right-to-left layouts, and the order follows the text direction.
- Buttons are at least `--apui-control-height-sm` (28px) square, above the 24px target minimum.
- A visible focus ring shows on `:focus-visible`.

## Related

- [Pagination in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/pagination): anatomy, tokens and live examples.
- [InertiaPagination](../inertia/inertia-pagination.md) for Laravel paginators.
- [Table](../data/table.md) for the rows it pages through.
- [Steps](steps.md) for progress through a sequence.
