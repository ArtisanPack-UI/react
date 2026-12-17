---
title: InertiaPagination
menu_order: 70
meta_description: The React InertiaPagination component. Pagination driven by a Laravel paginator that visits the chosen page with Inertia's router.
---

# InertiaPagination

[Pagination](../navigation/pagination.md) driven by a Laravel paginator. It reads the current and last page from the paginator your controller returns, and visits the chosen page with Inertia's `router.get()`, keeping scroll position and component state by default. Use it under a list or table that the server paginates.

```ts
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';
// or
import { InertiaPagination } from '@artisanpack-ui/react-laravel';
```

## Usage

Pass the paginator from `->paginate()` as a page prop:

```php
return Inertia::render('Users/Index', [
    'users' => User::query()->paginate(15),
]);
```

```tsx
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

type User = { id: number; name: string };

export default function UsersIndex({ users }: { users: LaravelPaginator<User> }) {
  return (
    <>
      <ul>
        {users.data.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <InertiaPagination paginator={users} />
    </>
  );
}
```

Choosing page 3 visits the paginator's `path` with `?page=3`. Only `current_page`, `last_page` and `path` are read.

### API resource collections

A paginated API resource collection, such as `UserResource::collection(User::paginate())`, puts the page details under `meta`. Pass it as is: InertiaPagination reads `meta` when the top level has no `current_page`.

```tsx
import type { LaravelResourcePaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

type User = { id: number; name: string };

export function UsersPager({ users }: { users: LaravelResourcePaginator<User> }) {
  return <InertiaPagination paginator={users} />;
}
```

### Keeping filters and search

By default the visit's URL is the paginator's `path` and the page parameter, so the current query string is dropped. Two props add to it:

- `preserveQuery` keeps every parameter in the current URL, such as `search`, `filter` or `sort`. Repeated keys, such as `tags[]=a&tags[]=b`, keep all their values. A current value replaces the path's value for the same key.
- `preserveParams` sets the given parameters on every visit, over the current query and the path.

The page parameter is set after the current query, then `preserveParams` last. So don't put the page parameter in `preserveParams`: it would replace the chosen page.

```tsx
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

type Order = { id: number; total: string };

export function OrdersPager({
  orders,
  status,
}: {
  orders: LaravelPaginator<Order>;
  status: string;
}) {
  // On /orders?search=ada&sort=date, page 3 visits /orders?search=ada&sort=date&page=3&status=paid
  return <InertiaPagination paginator={orders} preserveQuery preserveParams={{ status }} />;
}
```

### Partial reloads

`only` reloads just the named page props, so the rest of the page isn't sent again:

```tsx
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

export function UsersPager({ users }: { users: LaravelPaginator }) {
  return <InertiaPagination paginator={users} only={['users']} />;
}
```

### Scroll and state

`preserveScroll` and `preserveState` default to `true`, so the page stays where it is and local state, such as an open filter panel, survives. Set `preserveScroll={false}` to go back to the top after each visit, which suits a full page of new results.

### Custom page parameter

When the controller paginates with another parameter, such as `->paginate(15, pageName: 'usersPage')`, set `pageParam` to match:

```tsx
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

export function UsersPager({ users }: { users: LaravelPaginator }) {
  return <InertiaPagination paginator={users} pageParam="usersPage" />;
}
```

### Handling the change yourself

`onChange` replaces the visit: InertiaPagination calls it with the chosen page and doesn't navigate. Use it to visit with options it doesn't take, or to page client-side data:

```tsx
import { router } from '@inertiajs/react';
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

export function UsersPager({ users }: { users: LaravelPaginator }) {
  return (
    <InertiaPagination
      paginator={users}
      onChange={(page) => router.get(users.path, { page }, { replace: true, preserveScroll: true })}
    />
  );
}
```

### Showing a summary

Pagination's own props pass through. Give it `total`, `perPage` and `summary` to show "Showing 16–30 of 120":

```tsx
import type { LaravelPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaPagination } from '@artisanpack-ui/react-laravel/navigation';

export function UsersPager({ users }: { users: LaravelPaginator }) {
  return (
    <InertiaPagination paginator={users} total={users.total} perPage={users.per_page} summary />
  );
}
```

### Simple and cursor paginators

InertiaPagination needs `last_page`, so it works with `->paginate()` only. The results of `->simplePaginate()` and `->cursorPaginate()` have no page count. Type them with `LaravelSimplePaginator` and `LaravelCursorPaginator` and render previous and next links yourself:

```tsx
import type { LaravelCursorPaginator } from '@artisanpack-ui/react-laravel';
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';

type Post = { id: number; title: string };

export function PostsPager({ posts }: { posts: LaravelCursorPaginator<Post> }) {
  return (
    <nav aria-label="Pagination">
      {posts.prev_page_url ? (
        <InertiaLink href={posts.prev_page_url} preserveScroll>
          Previous
        </InertiaLink>
      ) : null}
      {posts.next_page_url ? (
        <InertiaLink href={posts.next_page_url} preserveScroll>
          Next
        </InertiaLink>
      ) : null}
    </nav>
  );
}
```

## Props

InertiaPagination takes every [Pagination prop](../navigation/pagination.md#props) except `page`, `pageCount` and `onPageChange`, which it sets from the paginator and its visit.

| Prop             | Type                                               | Default                            | Description                                                                                |
| ---------------- | -------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `paginator`      | `PaginatorPageInfo \| { meta: PaginatorPageInfo }` | —                                  | Required. A `->paginate()` result, or a resource collection with the details under `meta`. |
| `pageParam`      | `string`                                           | `'page'`                           | The query parameter that carries the page.                                                 |
| `preserveQuery`  | `boolean`                                          | `false`                            | Keeps the current URL's query parameters. Since 2.1.                                       |
| `preserveParams` | `Record<string, string \| number>`                 | —                                  | Parameters set on every visit, over the current query, the path and the page parameter.    |
| `preserveScroll` | `boolean`                                          | `true`                             | Inertia's `preserveScroll` for the visit.                                                  |
| `preserveState`  | `boolean`                                          | `true`                             | Inertia's `preserveState` for the visit.                                                   |
| `only`           | `string[]`                                         | —                                  | Inertia's `only`: reload just these page props.                                            |
| `onChange`       | `(page: number) => void`                           | —                                  | Called with the chosen page instead of visiting it.                                        |
| `total`          | `number`                                           | —                                  | Inherited. The list's item count, for the summary.                                         |
| `perPage`        | `number`                                           | `10`                               | Inherited. Items per page, for the summary.                                                |
| `siblings`       | `number`                                           | `1`                                | Inherited. Pages shown on each side of the current one.                                    |
| `summary`        | `boolean`                                          | `false`                            | Inherited. Shows the summary before the pages.                                             |
| `label`          | `string`                                           | `'Pagination'`                     | Inherited. The nav landmark's accessible name.                                             |
| `previousLabel`  | `string`                                           | `'Previous page'`                  | Inherited. The previous button's accessible name.                                          |
| `nextLabel`      | `string`                                           | `'Next page'`                      | Inherited. The next button's accessible name.                                              |
| `pageLabel`      | `string`                                           | `'Page {page}'`                    | Inherited. Each page button's accessible name.                                             |
| `summaryLabel`   | `string`                                           | `'Showing {from}–{to} of {total}'` | Inherited. The summary text; `'Page {page} of {pageCount}'` without a total.               |
| `classes`        | `PartClasses<PaginationPart>`                      | —                                  | Inherited. Extra classes per part.                                                         |

`PaginatorPageInfo` is `Pick<LaravelPaginator, 'current_page' | 'last_page' | 'path'>`, so any object with those three fields works. It isn't exported.

`className`, `ref` (the `<nav>`) and other native attributes go to Pagination, which puts them on the `<nav>`.

## Callbacks

| Callback   | Payload        | Description                                                                 |
| ---------- | -------------- | --------------------------------------------------------------------------- |
| `onChange` | `page: number` | A page, previous or next was chosen. Replaces the Inertia visit when given. |

The native `onChange` isn't available: the name is taken by this callback. The current page's button does nothing when clicked.

## Parts

InertiaPagination renders Pagination's parts unchanged. Pass extra classes with `classes`; see [Pagination parts](../navigation/pagination.md#parts).

## Translated text

The labels are Pagination's strings, translated by `TranslationProvider`; see [Pagination](../navigation/pagination.md) and [Translations](../../translations.md).

## Types

```ts
import type { InertiaPaginationProps } from '@artisanpack-ui/react-laravel/navigation';
import type {
  LaravelCursorPaginator,
  LaravelPaginator,
  LaravelResourcePaginator,
  LaravelSimplePaginator,
  PaginatorLink,
} from '@artisanpack-ui/react-laravel';
```

The paginator types are exported from the package root only. Each is generic over the row type `T`, which defaults to `unknown`.

| Type                          | Description                                                                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `InertiaPaginationProps`      | The component's props.                                                                                                                   |
| `LaravelPaginator<T>`         | A `->paginate()` result: `data`, `current_page`, `last_page`, `per_page`, `total`, `from`, `to`, the page URLs, `path` and `links`.      |
| `LaravelSimplePaginator<T>`   | A `->simplePaginate()` result: no `total`, `last_page` or `links`. `current_page_url` is optional (Laravel 12.15+). Since 2.1.           |
| `LaravelCursorPaginator<T>`   | A `->cursorPaginate()` result: `data`, `per_page`, `next_cursor`, `prev_cursor`, their URLs and `path`. Since 2.1.                       |
| `LaravelResourcePaginator<T>` | A paginated API resource collection: `data`, the page URLs in `links` and the rest in `meta`. Since 2.1.                                 |
| `PaginatorLink`               | One entry of `links`: `url`, `label`, `active`, and `page` (Laravel 12.23+; `null` for an ellipsis or a disabled previous or next link). |

## Accessibility

| Keys            | Action                                      |
| --------------- | ------------------------------------------- |
| `Tab`           | Moves through previous, the pages and next. |
| `Enter`/`Space` | Goes to the focused page.                   |

- A `<nav>` landmark named by `label`.
- The current page has `aria-current="page"`. Previous and next set `aria-disabled` at the ends.
- Each page button's accessible name comes from `pageLabel` ("Page 3"), so a screen reader hears more than a bare number.
- With the default `preserveScroll`, focus and scroll stay on the pagination after the visit. When the new results replace the whole page, consider `preserveScroll={false}` or moving focus to the list's heading.

## Related

- [Pagination in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/pagination): anatomy, tokens and live examples.
- [Pagination](../navigation/pagination.md), the component this wraps.
- [Table](../data/table.md) for the list it usually sits under.
- [Laravel and Inertia](../../laravel-inertia.md#types) for the paginator types.
