---
title: Table
menu_order: 190
meta_description: The React Table component. Rows of data in real table markup, with sorting, row selection, expansion, pagination, loading and empty states.
---

# Table

Rows of structured data in real table markup. It renders a `<div class="apui-table">` with a toolbar (title and toolbar content), a scroll container around a native `<table>`, and a footer (footer content and [Pagination](../navigation/pagination.md)). Columns can sort, rows can be selected and expanded, and every cell can be drawn with a render prop. Loading shows skeleton rows, and no rows shows an empty state.

Table doesn't sort, filter or page your data itself: it reports what the user asked for, and you pass the rows to show. That works the same for data in memory and data from a server. Table is generic over the row type, so the render props receive your own row type.

```ts
import { Table, tableValue } from '@artisanpack-ui/react/data';
// or
import { Table, tableValue } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

interface Order {
  id: number;
  number: string;
  customer: { name: string; email: string };
  status: string;
  total: string;
}

const headers: TableColumn<Order>[] = [
  { key: 'number', label: 'Order' },
  { key: 'customer.name', label: 'Customer', secondary: 'customer.email' },
  { key: 'status', label: 'Status' },
  { key: 'total', label: 'Total', numeric: true },
];

const orders: Order[] = [
  {
    id: 1,
    number: '#1001',
    customer: { name: 'Olivia Rhye', email: 'olivia@example.com' },
    status: 'Paid',
    total: '$120.00',
  },
  {
    id: 2,
    number: '#1002',
    customer: { name: 'Phoenix Baker', email: 'phoenix@example.com' },
    status: 'Refunded',
    total: '$48.50',
  },
];

export function RecentOrders() {
  return <Table title="Recent orders" headers={headers} rows={orders} />;
}
```

Each row needs a unique key, read from `id` by default. Use `keyBy` with a dot path for another field.

### Columns

A column's `key` is a dot path into the row, such as `'customer.name'`. Cells show the value as text: strings, numbers and booleans are printed, anything else (objects, `null`) shows nothing unless you draw the cell yourself.

| Key         | Type                                                     | Description                                                                                   |
| ----------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `key`       | `string`                                                 | Required. Dot path to the row value, such as `'user.name'`. Also the column's id in the sort. |
| `label`     | `ReactNode`                                              | The header label. Defaults to the key.                                                        |
| `sortable`  | `boolean`                                                | Makes the header a sort button with `aria-sort`.                                              |
| `numeric`   | `boolean`                                                | End-aligns the column with tabular figures.                                                   |
| `hidden`    | `boolean`                                                | Leaves the column out.                                                                        |
| `secondary` | `string`                                                 | A second dot path, shown muted under the value as a two-line cell.                            |
| `class`     | `string`                                                 | Extra classes for the header cell.                                                            |
| `className` | `string`                                                 | Extra classes for the header cell. Both are applied.                                          |
| `render`    | `(value: unknown, row: Row, index: number) => ReactNode` | Draws the column's cells. The table's `renderCell` wins over it.                              |

### Sorting

A `sortable` column's header is a button. Clicking it calls `onSortChange` with the next sort: ascending first, then toggling between ascending and descending. Table keeps no sort of its own, so hold it in state, pass it back as `sortBy`, and sort the rows yourself. The sorted header carries `aria-sort` and an arrow icon.

```tsx
import { useMemo, useState } from 'react';
import { Table, type TableColumn, type TableSort } from '@artisanpack-ui/react/data';

interface Product {
  id: number;
  name: string;
  stock: number;
}

const headers: TableColumn<Product>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'stock', label: 'In stock', sortable: true, numeric: true },
];

const products: Product[] = [
  { id: 1, name: 'Mug', stock: 42 },
  { id: 2, name: 'Tote', stock: 7 },
  { id: 3, name: 'Cap', stock: 19 },
];

export function Products() {
  const [sortBy, setSortBy] = useState<TableSort>({ column: 'name', direction: 'asc' });

  const sorted = useMemo(() => {
    const factor = sortBy.direction === 'asc' ? 1 : -1;
    const column = sortBy.column as keyof Product;
    return [...products].sort(
      (a, b) =>
        String(a[column]).localeCompare(String(b[column]), undefined, { numeric: true }) * factor,
    );
  }, [sortBy]);

  return (
    <Table
      title="Products"
      headers={headers}
      rows={sorted}
      sortBy={sortBy}
      onSortChange={setSortBy}
    />
  );
}
```

For server-side sorting, fetch the rows in the new order in `onSortChange`.

### Selection

`selectable` adds a checkbox to each row and a select-all box to the header. `value` and `onValueChange` hold the selected keys. Select all only affects the rows on screen: keys from other pages stay selected, and the box is mixed (indeterminate) while some rows are selected. Selected rows carry `aria-selected="true"`.

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Table, type TableColumn, type TableKey } from '@artisanpack-ui/react/data';

const headers: TableColumn[] = [
  { key: 'number', label: 'Order' },
  { key: 'total', label: 'Total', numeric: true },
];

const orders = [
  { id: 1, number: '#1001', total: '$120.00' },
  { id: 2, number: '#1002', total: '$48.50' },
];

export function SelectableOrders() {
  const [selected, setSelected] = useState<TableKey[]>([]);

  return (
    <Table
      selectable
      value={selected}
      onValueChange={setSelected}
      title="Orders"
      headers={headers}
      rows={orders}
      toolbar={
        selected.length > 0 ? (
          <Button size="sm" color="error" variant="soft">
            Delete {selected.length}
          </Button>
        ) : null
      }
    />
  );
}
```

Without `value`, the table tracks the selection itself and still calls `onValueChange`. Keys are compared as strings, so `1` and `'1'` match.

### Row labels

Row checkboxes and expand buttons are named after the row: "Select {row}" and "Show details for {row}". By default `{row}` is the first column's text, or the row's key. `rowLabel` names rows yourself. A blank result falls back to the default.

```tsx
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

interface Order {
  id: number;
  number: string;
  total: string;
}

const headers: TableColumn<Order>[] = [{ key: 'total', label: 'Total', numeric: true }];
const orders: Order[] = [{ id: 1, number: '#1001', total: '$120.00' }];

export function LabeledRows() {
  return (
    <Table
      selectable
      headers={headers}
      rows={orders}
      rowLabel={(order) => `order ${order.number}`}
    />
  );
}
```

### Expansion

`expandable` adds an expand button to each row. An expanded row is followed by a full-width row with `renderExpansion`'s content. `expanded` and `onExpandedChange` hold the expanded keys. Without `expanded`, the table tracks them itself.

```tsx
import { useState } from 'react';
import { Table, type TableColumn, type TableKey } from '@artisanpack-ui/react/data';

interface Shipment {
  id: number;
  number: string;
  shippedTo: string;
  shippedAt: string;
}

const headers: TableColumn<Shipment>[] = [{ key: 'number', label: 'Order' }];
const shipments: Shipment[] = [
  { id: 1, number: '#1001', shippedTo: 'Olivia Rhye', shippedAt: 'May 3' },
];

export function Shipments() {
  const [expanded, setExpanded] = useState<TableKey[]>([]);

  return (
    <Table
      expandable
      expanded={expanded}
      onExpandedChange={setExpanded}
      headers={headers}
      rows={shipments}
      renderExpansion={(row) => (
        <p>
          Shipped to {row.shippedTo} on {row.shippedAt}.
        </p>
      )}
    />
  );
}
```

### Custom cells and headers

A column's `render` draws its cells. `renderCell` draws any cell and wins over `render`; return `undefined` to fall back to the column's `render` or the value. `renderHeader` draws a header's content: for a sortable column, it goes inside the sort button. [`tableValue`](#tablevalue) reads a dot path from a row.

```tsx
import { Badge, Table, tableValue, type TableColumn } from '@artisanpack-ui/react/data';

interface Order {
  id: number;
  status: string;
  customer: { id: number; name: string };
  total: string;
}

const headers: TableColumn<Order>[] = [
  {
    key: 'status',
    label: 'Status',
    render: (value) => (
      <Badge color={value === 'Paid' ? 'success' : 'neutral'}>{String(value)}</Badge>
    ),
  },
  { key: 'customer.name', label: 'Customer' },
  { key: 'total', label: 'Total', numeric: true },
];

const orders: Order[] = [
  { id: 1, status: 'Paid', customer: { id: 7, name: 'Olivia Rhye' }, total: '$120.00' },
];

export function LinkedOrders() {
  return (
    <Table
      headers={headers}
      rows={orders}
      renderCell={(row, column) =>
        column.key === 'customer.name' ? (
          <a href={`/customers/${row.customer.id}`}>{String(tableValue(row, column.key))}</a>
        ) : undefined
      }
      renderHeader={(column) => (column.key === 'total' ? 'Total (USD)' : column.label)}
    />
  );
}
```

### Row actions

`renderActions` adds a last, end-aligned column of controls per row. Its header is visually hidden and reads "Actions".

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

interface Order {
  id: number;
  number: string;
}

const headers: TableColumn<Order>[] = [{ key: 'number', label: 'Order' }];
const orders: Order[] = [{ id: 1, number: '#1001' }];

export function EditableOrders() {
  return (
    <Table
      headers={headers}
      rows={orders}
      renderActions={(row) => (
        <Button
          size="xs"
          variant="ghost"
          color="neutral"
          iconOnly
          leadingIcon="pencil"
          aria-label={`Edit ${row.number}`}
        />
      )}
    />
  );
}
```

### Clickable rows

With `onRowClick`, rows are clickable and carry `data-clickable`. Clicks on links, buttons, inputs, labels, selects and textareas inside the row are ignored, so they keep working. Rows aren't focusable, so also give each row a link or button that does the same thing for keyboard users.

```tsx
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

interface Order {
  id: number;
  number: string;
}

const orders: Order[] = [{ id: 1, number: '#1001' }];

const headers: TableColumn<Order>[] = [
  {
    key: 'number',
    label: 'Order',
    render: (value, row) => <a href={`/orders/${row.id}`}>{String(value)}</a>,
  },
];

export function ClickableOrders({ onOpen }: { onOpen: (order: Order) => void }) {
  return <Table headers={headers} rows={orders} onRowClick={(order) => onOpen(order)} />;
}
```

### Pagination

`pagination` takes [Pagination](../navigation/pagination.md)'s props, `onPageChange` included, and renders it at the end of the footer. `footer` adds content at the footer's start. Pass the current page's rows as `rows`.

```tsx
import { useState } from 'react';
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

const headers: TableColumn[] = [{ key: 'number', label: 'Order' }];
const allOrders = Array.from({ length: 42 }, (_, index) => ({
  id: index + 1,
  number: `#${1001 + index}`,
}));
const perPage = 10;

export function PagedOrders() {
  const [page, setPage] = useState(1);
  const visible = allOrders.slice((page - 1) * perPage, page * perPage);

  return (
    <Table
      headers={headers}
      rows={visible}
      footer="Prices include tax."
      pagination={{ page, perPage, total: allOrders.length, summary: true, onPageChange: setPage }}
    />
  );
}
```

### Loading and empty states

`loading` shows three skeleton rows and sets `aria-busy="true"` on the root. With no rows, the table shows an empty state with `emptyText` ("No records found."). `empty` replaces it, for example with an [EmptyState](../feedback/empty-state.md) that has an action.

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

const headers: TableColumn[] = [{ key: 'number', label: 'Order' }];

export function NoOrders({ fetching }: { fetching: boolean }) {
  return (
    <Table
      headers={headers}
      rows={[]}
      loading={fetching}
      empty={
        <EmptyState
          title="No orders yet"
          description="Orders show here once customers check out."
        />
      }
    />
  );
}
```

### Appearance

`density` sets row height, padding and type size. Unset, it follows the page's density. `surface` puts the table on a translucent glass level. `stickyHeader` (on by default) keeps the header row in view while the rows scroll. `hideHeaders` hides the header row visually but keeps it for screen readers.

```tsx
import { Table, type TableColumn } from '@artisanpack-ui/react/data';

const headers: TableColumn[] = [{ key: 'number', label: 'Order' }];
const orders = [{ id: 1, number: '#1001' }];

export function CompactOrders() {
  return (
    <Table
      density="compact"
      surface="glass"
      stickyHeader={false}
      label="Orders"
      headers={headers}
      rows={orders}
    />
  );
}
```

## Props

| Prop               | Type                                                               | Default                                | Description                                                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `headers`          | `TableColumn<Row>[]`                                               | —                                      | Required. The columns, in order. See [Columns](#columns).                                                                                                                                                     |
| `rows`             | `Row[]`                                                            | —                                      | Required. The rows to show.                                                                                                                                                                                   |
| `keyBy`            | `string`                                                           | `'id'`                                 | Dot path to each row's unique key.                                                                                                                                                                            |
| `rowLabel`         | `(row: Row) => string`                                             | the first column's text, or the key    | Names a row for the `{row}` in `selectRowLabel` and `expandLabel`. A blank result falls back to the default.                                                                                                  |
| `title`            | `ReactNode`                                                        | —                                      | The toolbar title, an `h3`. It names the table unless `label` is set.                                                                                                                                         |
| `label`            | `string`                                                           | —                                      | The table's accessible name (`aria-label` on the `<table>`), instead of the title. Translate it.                                                                                                              |
| `density`          | `'compact' \| 'default' \| 'comfortable'`                          | the page's density                     | Row height, padding and type size. Emitted as `data-density`.                                                                                                                                                 |
| `surface`          | `TableSurface`                                                     | `'default'`                            | The glass levels put the table on a translucent surface: `glass-subtle` for chrome, `glass` for content, `glass-strong` for overlays. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2. |
| `stickyHeader`     | `boolean`                                                          | `true`                                 | Keeps the header row in view while the rows scroll. Emitted as `data-sticky-header`.                                                                                                                          |
| `hideHeaders`      | `boolean`                                                          | `false`                                | Hides the header row visually. Screen readers still announce it.                                                                                                                                              |
| `selectable`       | `boolean`                                                          | `false`                                | Adds row checkboxes and a select-all box.                                                                                                                                                                     |
| `value`            | `TableKey[]`                                                       | —                                      | The selected keys. Controlled with `onValueChange`; uncontrolled when unset.                                                                                                                                  |
| `expandable`       | `boolean`                                                          | `false`                                | Adds an expand button to each row.                                                                                                                                                                            |
| `expanded`         | `TableKey[]`                                                       | —                                      | The expanded keys. Controlled with `onExpandedChange`; uncontrolled when unset.                                                                                                                               |
| `sortBy`           | `TableSort \| { key: string; direction: 'asc' \| 'desc' }`         | —                                      | The current sort. The sorted header carries `aria-sort`. The table never sorts rows itself. The 1.x `{ key, direction }` shape still works.                                                                   |
| `loading`          | `boolean`                                                          | `false`                                | Shows skeleton rows and sets `aria-busy`.                                                                                                                                                                     |
| `emptyText`        | `string`                                                           | `'No records found.'`, translated      | The empty state's title.                                                                                                                                                                                      |
| `empty`            | `ReactNode`                                                        | —                                      | Replaces the empty state when there are no rows.                                                                                                                                                              |
| `toolbar`          | `ReactNode`                                                        | —                                      | Toolbar content after the title, such as search or bulk actions.                                                                                                                                              |
| `footer`           | `ReactNode`                                                        | —                                      | Footer content at the start, before the pagination.                                                                                                                                                           |
| `pagination`       | `PaginationProps`                                                  | —                                      | Pagination's props, `onPageChange` included, rendered at the end of the footer.                                                                                                                               |
| `selectAllLabel`   | `string`                                                           | `'Select all'`, translated             | The select-all box's accessible name.                                                                                                                                                                         |
| `selectRowLabel`   | `string`                                                           | `'Select {row}'`, translated           | Each row box's accessible name. `{row}` is replaced.                                                                                                                                                          |
| `sortLabel`        | `string`                                                           | `'Sort by {column}'`, translated       | Each sort button's accessible name. `{column}` is replaced with the column's label (or key when the label isn't text).                                                                                        |
| `expandLabel`      | `string`                                                           | `'Show details for {row}'`, translated | Each expand button's accessible name. `{row}` is replaced.                                                                                                                                                    |
| `actionsLabel`     | `string`                                                           | `'Actions'`, translated                | The actions column's visually hidden header.                                                                                                                                                                  |
| `renderCell`       | `(row: Row, column: TableColumn<Row>, index: number) => ReactNode` | —                                      | Draws a cell. Return `undefined` to fall back to the column's `render` or the value.                                                                                                                          |
| `renderHeader`     | `(column: TableColumn<Row>) => ReactNode`                          | —                                      | Draws a header's content. Inside the sort button when the column is sortable.                                                                                                                                 |
| `renderActions`    | `(row: Row, index: number) => ReactNode`                           | —                                      | Draws row actions in a last, end-aligned column. The column only exists when this is set.                                                                                                                     |
| `renderExpansion`  | `(row: Row, index: number) => ReactNode`                           | —                                      | Draws an expanded row's content, in a full-width row under it.                                                                                                                                                |
| `onValueChange`    | `(keys: TableKey[]) => void`                                       | —                                      | The selection changed. See [Callbacks](#callbacks).                                                                                                                                                           |
| `onSortChange`     | `(sort: TableSort) => void`                                        | —                                      | A sort button was clicked.                                                                                                                                                                                    |
| `onExpandedChange` | `(keys: TableKey[]) => void`                                       | —                                      | A row was expanded or collapsed.                                                                                                                                                                              |
| `onRowClick`       | `(row: Row, index: number) => void`                                | —                                      | A row was clicked outside its controls. Rows are only clickable when this is set.                                                                                                                             |
| `classes`          | `Partial<Record<TablePart, string>>`                               | —                                      | Extra classes per [part](#parts), such as `{ cell: '…', headCell: '…' }`. `classes.root` is merged with `className`.                                                                                          |

Table also takes the deprecated props listed in [Deprecated props](#deprecated-props).

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`, not the `<table>`: name the table with `title` or `label`, not `aria-label`.

## Controlled and uncontrolled

| State     | Controlled | Uncontrolled | Change callback    | Payload      |
| --------- | ---------- | ------------ | ------------------ | ------------ |
| Selection | `value`    | —            | `onValueChange`    | `TableKey[]` |
| Expansion | `expanded` | —            | `onExpandedChange` | `TableKey[]` |
| Sort      | `sortBy`   | —            | `onSortChange`     | `TableSort`  |

There are no default props. Without `value` or `expanded`, the table keeps its own list, starting empty, and still calls the callback. The sort is always yours: without `sortBy`, no header shows a sort.

## Callbacks

| Callback           | Payload                   | Description                                                                          |
| ------------------ | ------------------------- | ------------------------------------------------------------------------------------ |
| `onValueChange`    | `keys: TableKey[]`        | The selection changed, by a row box or select all.                                   |
| `onSortChange`     | `sort: TableSort`         | A sort button was clicked. Carries the next sort: ascending first, then toggling.    |
| `onExpandedChange` | `keys: TableKey[]`        | A row was expanded or collapsed.                                                     |
| `onRowClick`       | `row: Row, index: number` | A row was clicked outside its links, buttons, inputs, labels, selects and textareas. |

`index` is the row's position in `rows`. DOM listeners pass through to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-table` class, and every other part carries `data-scope="table"` and a `data-part` attribute you can also target in CSS. Two parts use kebab-case there: `headCell` is `data-part="head-cell"` and `expandTrigger` is `data-part="expand-trigger"`.

| Part            | Element      | Description                                                                                                   |
| --------------- | ------------ | ------------------------------------------------------------------------------------------------------------- |
| `root`          | `div`        | The frame, `.apui-table`.                                                                                     |
| `toolbar`       | `div`        | The title and toolbar content. Only rendered with either.                                                     |
| `title`         | `h3`         | The title. Its id names the table.                                                                            |
| `scroll`        | `div`        | The scroll container around the table.                                                                        |
| `table`         | `table`      | The native table.                                                                                             |
| `headCell`      | `th`         | A column header, with `aria-sort` when sortable and `data-numeric` when numeric. Also the actions header.     |
| `sort`          | `button`     | A sortable header's button.                                                                                   |
| `row`           | `tr`         | A body row, with `aria-selected` when selectable and `data-clickable` when clickable. Also the skeleton rows. |
| `cell`          | `td`         | A body cell, with `data-numeric` when numeric. The actions cell carries `data-actions`.                       |
| `select`        | `th` or `td` | The select-all or row checkbox cell.                                                                          |
| `expandTrigger` | `button`     | A row's expand button.                                                                                        |
| `expansion`     | `tr`         | The full-width row under an expanded row.                                                                     |
| `primary`       | `span`       | The value in a two-line cell.                                                                                 |
| `secondary`     | `span`       | The muted second line in a two-line cell.                                                                     |
| `footer`        | `div`        | The footer content and pagination. Only rendered with either.                                                 |

## Functions

### tableValue

```ts
function tableValue(row: unknown, path: string): unknown;
```

Reads a dot path from a row, the way the table reads a column's `key`, `secondary` and `keyBy`. Returns `undefined` when any step is missing.

```ts
import { tableValue } from '@artisanpack-ui/react/data';

tableValue({ customer: { name: 'Olivia Rhye' } }, 'customer.name'); // 'Olivia Rhye'
tableValue({ customer: null }, 'customer.name'); // undefined
```

## Translated text

These defaults go through the [`TranslationProvider`](../../translations.md), so a catalogue translates them app-wide. The props win over the catalogue.

| Prop             | Default English          |
| ---------------- | ------------------------ |
| `emptyText`      | "No records found."      |
| `selectAllLabel` | "Select all"             |
| `selectRowLabel` | "Select {row}"           |
| `sortLabel`      | "Sort by {column}"       |
| `expandLabel`    | "Show details for {row}" |
| `actionsLabel`   | "Actions"                |

## Deprecated props

These 1.x props still work so older code keeps running. Move to the replacements.

| Prop                 | Type                                                          | Replacement                                                                         |
| -------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `compact`            | `boolean`                                                     | `density="compact"`. Used only when `density` isn't set.                            |
| `noHeaders`          | `boolean`                                                     | `hideHeaders`.                                                                      |
| `containerClassName` | `string`                                                      | `classes.scroll`. Added to the scroll part.                                         |
| `selectedKeys`       | `Set<TableKey>`                                               | `value`. Used only when `value` isn't set.                                          |
| `onSelectionChange`  | `(keys: Set<TableKey>) => void`                               | `onValueChange`. Still called on every selection change.                            |
| `onSort`             | `(sort: { key: string; direction: 'asc' \| 'desc' }) => void` | `onSortChange`, which receives `{ column, direction }`. Still called on every sort. |
| `striped`            | `boolean`                                                     | None. Stripes are no longer drawn. Use a [Badge](badge.md) for status. Ignored.     |
| `hoverable`          | `boolean`                                                     | None. Rows always tint on hover. Ignored.                                           |
| `size`               | `string`                                                      | `density`. Ignored.                                                                 |
| `selectableKey`      | `string`                                                      | `keyBy`. Ignored.                                                                   |
| `expandableKey`      | `string`                                                      | `keyBy`. Ignored.                                                                   |

`sortBy` also still takes the 1.x `{ key, direction }` shape.

## Deprecated types

| Type              | Replacement   |
| ----------------- | ------------- |
| `TableHeader`     | `TableColumn` |
| `TableSortConfig` | `TableSort`   |

## Types

```ts
import type {
  TableColumn,
  TableHeader,
  TableKey,
  TablePart,
  TableProps,
  TableSort,
  TableSortConfig,
  TableSurface,
} from '@artisanpack-ui/react/data';
```

| Type              | Description                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `TableProps`      | The component's props, generic over the row type: `TableProps<Row>`.                                |
| `TableColumn`     | A column, generic over the row type. See [Columns](#columns).                                       |
| `TableKey`        | `string \| number`, a row key.                                                                      |
| `TableSort`       | `{ column: string; direction: 'asc' \| 'desc' }`                                                    |
| `TablePart`       | The 15 part names listed in [Parts](#parts).                                                        |
| `TableHeader`     | Deprecated. The same as `TableColumn`.                                                              |
| `TableSortConfig` | Deprecated. The same as `TableSort`.                                                                |
| `TableSurface`    | `'default' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`, the `surface` prop's values. Since 2.2. |

## Accessibility

| Keys             | Action                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`            | Moves through the select-all box, the sort buttons, then each row's box, expand button, and the links and buttons in its cells. |
| `Enter`, `Space` | On a sort button, sorts by that column (ascending, then toggling). On an expand button, shows or hides the row's expansion.     |
| `Space`          | On a checkbox, selects or clears the row, or every row on screen for select all.                                                |

- Real table markup: a `<table>` with `<thead>` and `<tbody>`, and header cells with `scope="col"`.
- The table is named by its title (`aria-labelledby`) or `label` (`aria-label`). Give a table without a title a `label`.
- A sortable header carries `aria-sort` (`ascending`, `descending` or `none`) and holds a button named by `sortLabel`. The icon is decorative.
- Row boxes are named by `selectRowLabel` and selected rows carry `aria-selected="true"`. The select-all box is named by `selectAllLabel` and is mixed while some rows are selected. Use `rowLabel` when the first column doesn't name the row well.
- Expand buttons are named by `expandLabel` and carry `aria-expanded`, and `aria-controls` while expanded. The chevron mirrors in RTL.
- While loading, the root carries `aria-busy="true"` and the skeleton rows are `aria-hidden`.
- Clickable rows aren't focusable. Put a link or button in the row for keyboard and screen reader users.
- Focus is visible on every control. Numbers end-align with tabular figures. Show status with a Badge, never a whole-row color.

## Related

- [Table in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/table): anatomy, tokens and live examples.
- [Pagination](../navigation/pagination.md), rendered in the footer.
- [Checkbox](../form/checkbox.md), used for row selection.
- [EmptyState](../feedback/empty-state.md) for a richer empty state.
- [Badge](badge.md) for status cells.
