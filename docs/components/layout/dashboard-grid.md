---
title: DashboardGrid
menu_order: 50
meta_description: The React DashboardGrid component. A dashboard people arrange themselves, with keyboard and pointer moves, named sizes and a stored layout.
---

# DashboardGrid

A dashboard people arrange themselves. [DashboardWidget](dashboard-widget.md)s sit on a grid of columns and rows, and in edit mode they're moved, resized and removed with the mouse, touch or the keyboard, snapping to named sizes. One layout is stored, for the widest grid; narrower grids show the widgets in reading order. Use it for a home dashboard that each user can arrange; for a report whose widgets stay put, use [WidgetFrame](widget-frame.md) in a [Grid](grid.md).

**Since:** 2.2.

```ts
import { DashboardGrid, DashboardWidget } from '@artisanpack-ui/react/layout';
// or
import { DashboardGrid, DashboardWidget } from '@artisanpack-ui/react';
```

## Usage

DashboardGrid is controlled: `layout` comes in, and `onLayoutChange` reports each drop, resize or removal for you to store and pass back.

```tsx
import { useState } from 'react';
import { Stat } from '@artisanpack-ui/react/data';
import { Button } from '@artisanpack-ui/react/form';
import { DashboardGrid, DashboardWidget, type DashboardLayout } from '@artisanpack-ui/react/layout';

const widgets = [
  { id: 'revenue', title: 'Revenue', description: 'This month', value: '$48,200' },
  { id: 'orders', title: 'Orders', description: 'This month', value: '1,284' },
  { id: 'visitors', title: 'Visitors', description: 'Last 7 days', value: '18,930' },
];

export function StoreDashboard() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'revenue', x: 0, y: 0, w: 4, h: 4, size: 'm' },
    { id: 'orders', x: 4, y: 0, w: 4, h: 4, size: 'm' },
    { id: 'visitors', x: 8, y: 0, w: 4, h: 4, size: 'm' },
  ]);
  const [editing, setEditing] = useState(false);

  return (
    <>
      <Button variant={editing ? 'solid' : 'outline'} onClick={() => setEditing(!editing)}>
        {editing ? 'Done' : 'Edit dashboard'}
      </Button>
      <DashboardGrid
        layout={layout}
        onLayoutChange={setLayout}
        editing={editing}
        label="Store overview"
      >
        {widgets
          .filter((widget) => layout.some((item) => item.id === widget.id))
          .map((widget) => (
            <DashboardWidget
              key={widget.id}
              widgetId={widget.id}
              title={widget.title}
              description={widget.description}
            >
              <Stat value={widget.value} />
            </DashboardWidget>
          ))}
      </DashboardGrid>
    </>
  );
}
```

Each `DashboardWidget` is matched to its layout item by `widgetId`, and the grid renders the widgets in reading order (by row, then column) whatever order you pass them in, so the tab order follows the screen. Only children whose `widgetId` is in the layout are list items; children wrapped in a Fragment count as direct children. Every other child, such as a note, renders after the list, outside it, even if it has a `widgetId` of its own. A DashboardWidget there renders nothing and logs a warning in development: that's a widget whose item was removed from the layout, or a second widget with the same id.

### The layout

Each layout item is `{ id, x, y, w, h, size }`, in cells, zero-based, with `x` counted from the inline start (it mirrors in right-to-left layouts). Store the layout `onLayoutChange` reports, for example per user on the server, and pass it back in. The grid normalizes what it gets: spans are kept inside the columns, duplicate ids are dropped and overlaps are pushed down.

A change you don't take is undone: if `onLayoutChange` doesn't lead to a new `layout`, the widgets go back where the prop says. That's how you decline a move or a removal.

### Edit mode

`editing` shows each widget's grip, size chip, remove button and resize handle, and makes the widgets' content inert, so a drag never clicks a chart. Outside edit mode the dashboard is read-only, and the keyboard does nothing to it.

In edit mode a widget moves without dragging too: click its grip to pick it up, then click a cell to put it there. The size chip is a button that steps to the next size the widget supports. On touch, a long press picks a widget up, so a swipe still scrolls.

### Removing widgets

The remove button and the Delete key call `onRemove` with the widget's id, just before `onLayoutChange` reports the layout without it. Render the widgets from the layout you store, as in the example above, rather than dropping one in `onRemove`: then a removal you decline keeps its widget. Use `onRemove` for side effects, such as cleaning up the widget's data once you've accepted the change. Set `removable={false}` on a widget the dashboard always has.

```tsx
import { useState } from 'react';
import { Stat } from '@artisanpack-ui/react/data';
import { DashboardGrid, DashboardWidget, type DashboardLayout } from '@artisanpack-ui/react/layout';

export function ConfirmedRemoval() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'revenue', x: 0, y: 0, w: 6, h: 4, size: 'l' },
    { id: 'orders', x: 6, y: 0, w: 6, h: 4, size: 'l' },
  ]);

  return (
    <DashboardGrid
      layout={layout}
      editing
      label="Store overview"
      onLayoutChange={(next, change) => {
        if (change.type === 'remove' && !window.confirm('Remove this widget?')) return;
        setLayout(next);
      }}
    >
      {layout.some((item) => item.id === 'revenue') ? (
        <DashboardWidget widgetId="revenue" title="Revenue" removable={false}>
          <Stat value="$48,200" />
        </DashboardWidget>
      ) : null}
      {layout.some((item) => item.id === 'orders') ? (
        <DashboardWidget widgetId="orders" title="Orders">
          <Stat value="1,284" />
        </DashboardWidget>
      ) : null}
    </DashboardGrid>
  );
}
```

### Sizes

Widgets snap to named sizes. The defaults are S 3×2, M 4×4, L 6×4 and XL 12×4 (columns × rows), labelled Small, Medium, Large and Extra large. Pass your own as `sizes`, smallest first, and list the ones each widget supports in its `sizes`. Shift and the arrow keys step through a widget's sizes, and the resize handle snaps to the nearest one.

```tsx
import { useState } from 'react';
import { Stat } from '@artisanpack-ui/react/data';
import {
  DashboardGrid,
  DashboardWidget,
  type DashboardLayout,
  type DashboardSize,
} from '@artisanpack-ui/react/layout';

const sizes: DashboardSize[] = [
  { name: 'tile', w: 3, h: 2, label: 'Tile' },
  { name: 'card', w: 6, h: 3, label: 'Card' },
  { name: 'wide', w: 12, h: 4, label: 'Full width' },
];

export function AnalyticsDashboard() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'sessions', x: 0, y: 0, w: 3, h: 2, size: 'tile' },
    { id: 'conversion', x: 3, y: 0, w: 6, h: 3, size: 'card' },
  ]);

  return (
    <DashboardGrid
      layout={layout}
      onLayoutChange={setLayout}
      editing
      sizes={sizes}
      label="Analytics"
    >
      <DashboardWidget
        widgetId="sessions"
        title="Sessions"
        sizes={['tile', 'card']}
        removable={false}
      >
        <Stat value="18,930" />
      </DashboardWidget>
      <DashboardWidget
        widgetId="conversion"
        title="Conversion"
        sizes={['card', 'wide']}
        removable={false}
      >
        <Stat value="3.4%" change={0.6} />
      </DashboardWidget>
    </DashboardGrid>
  );
}
```

### Columns

The widest grid has `columns` columns (12 by default), and the stored layout uses them. If you change `columns`, set the `--apui-dashboard-columns` custom property to the same number. The container's width picks the column count: under 64rem the grid uses `--apui-dashboard-columns-md` (6) and under 36rem `--apui-dashboard-columns-sm` (1). In a narrower grid a move changes the widget's place in the reading order, and that's packed back into the wide layout.

### Announcements

Each step of a move (pick-up, each cell or place, each size, the edge, the drop, a cancel and a removal) is announced through the page's [Announcer](../feedback/announcer.md) when there is one. Without an Announcer, the drag-and-drop engine's own polite live region speaks, so a page never has two regions saying it.

## Props

| Prop             | Type                                                               | Default                                  | Description                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `layout`         | `readonly Partial<DashboardItem>[]`                                | —                                        | Required. Where each widget sits in the widest grid. Store it as `onLayoutChange` reports it.                                                                                 |
| `onLayoutChange` | `(layout: DashboardLayout, change: DashboardLayoutChange) => void` | —                                        | Called after a widget is dropped, resized or removed, with the new layout and what changed.                                                                                   |
| `onRemove`       | `(id: string) => void`                                             | —                                        | Called with a widget's id when its remove button or the Delete key removes it, just before `onLayoutChange`.                                                                  |
| `editing`        | `boolean`                                                          | `false`                                  | Edit mode: shows the edit tools and makes the widgets' content inert. Emitted as `data-editing`.                                                                              |
| `columns`        | `number`                                                           | `12`                                     | The widest grid's columns, which the layout uses. Set `--apui-dashboard-columns` to the same number.                                                                          |
| `sizes`          | `readonly DashboardSize[]`                                         | S 3×2, M 4×4, L 6×4, XL 12×4, translated | The named sizes widgets snap to, smallest first.                                                                                                                              |
| `label`          | `string`                                                           | `'Dashboard'`, translated                | The grid's accessible name. It's a list of widgets.                                                                                                                           |
| `strings`        | `DashboardGridStrings`                                             | —                                        | Replacement strings for the edit tools' names, the instructions and the announcements. Keys left out keep their translated defaults. See [Translated text](#translated-text). |
| `classes`        | `Partial<Record<DashboardGridPart, string>>`                       | —                                        | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                                                     |
| `children`       | `ReactNode`                                                        | —                                        | The `DashboardWidget`s, one per layout item, matched by `widgetId`. Any order.                                                                                                |

`className`, `style`, the `ref` and other native `<div>` attributes go to the root `<div>`. A callback `ref` can be an inline function: a new one on each render doesn't interrupt a drag or a widget held from the keyboard.

## Controlled and uncontrolled

| Value prop | Default prop | Change callback  | Payload                                                    |
| ---------- | ------------ | ---------------- | ---------------------------------------------------------- |
| `layout`   | —            | `onLayoutChange` | `(layout: DashboardLayout, change: DashboardLayoutChange)` |

DashboardGrid is always controlled. Nothing is reported while a widget is held; a change you don't pass back is undone.

## Callbacks

| Callback         | Payload                                                    | Description                                                                                                                            |
| ---------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `onLayoutChange` | `(layout: DashboardLayout, change: DashboardLayoutChange)` | A widget was dropped, resized or removed. `change` is `{ type: 'move' \| 'resize' \| 'remove', id, method: 'pointer' \| 'keyboard' }`. |
| `onRemove`       | `string`                                                   | A widget's remove button or the Delete key removed it. Carries its id. `onLayoutChange` follows.                                       |

Native listeners such as `onKeyDown` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-dashboard-grid` class, and every part carries a `data-part` attribute (with `data-scope="dashboard-grid"`) you can also target in CSS.

| Part      | Element | Description                                                                                                                        |
| --------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `root`    | `div`   | The container, `.apui-dashboard-grid`. Its width picks the column count. Carries `data-editing` and, during a move, `data-moving`. |
| `grid`    | `div`   | The CSS grid, `role="list"`, named by `label`. Holds the widgets in reading order, then the preview.                               |
| `preview` | `div`   | Where a dragged widget will land: a dashed outline. Hidden and `aria-hidden` unless a pointer drag is under way.                   |

In edit mode the root also holds the visually hidden instructions that describe every grip.

## Functions

### dashboardGridStrings

```ts
function dashboardGridStrings(t: TranslateFunction): DashboardGridStringSet;
```

Returns DashboardGrid's built-in strings passed through a translator, such as the `t` from [`useTranslator()`](../../translations.md#translating-your-own-text), with every key filled. The placeholders are left for the grid to fill. DashboardGrid calls it itself; use it to start from the translated defaults when you replace some of them.

```tsx
import { useTranslator } from '@artisanpack-ui/react';
import {
  DashboardGrid,
  dashboardGridStrings,
  type DashboardGridProps,
} from '@artisanpack-ui/react/layout';

export function TranslatedGrid(props: DashboardGridProps) {
  const { t } = useTranslator();
  const strings = { ...dashboardGridStrings(t), grip: t('Drag {name}') };

  return <DashboardGrid {...props} strings={{ ...strings, ...props.strings }} />;
}
```

## Translated text

| Text                   | Default English                                                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                | `'Dashboard'`                                                                                                                                                                    |
| `sizes` labels         | `'Small'`, `'Medium'`, `'Large'`, `'Extra large'`                                                                                                                                |
| `strings.grip`         | `'Move {name}'`                                                                                                                                                                  |
| `strings.remove`       | `'Remove {name}'`                                                                                                                                                                |
| `strings.sizeButton`   | `'Change size of {name}, now {size}'`                                                                                                                                            |
| `strings.instructions` | `'Press Space or Enter, or click, to pick up. Arrow keys move, Shift and arrow keys resize, Space or Enter drops, Escape cancels, Delete removes. Or click where it should go.'` |
| `strings.grabbed`      | `'{name} picked up, row {row}, column {column}.'`                                                                                                                                |
| `strings.grabbedOrder` | `'{name} picked up, position {position} of {count}.'`                                                                                                                            |
| `strings.moved`        | `'{name}, row {row}, column {column}.'`                                                                                                                                          |
| `strings.movedOrder`   | `'{name}, position {position} of {count}.'`                                                                                                                                      |
| `strings.resized`      | `'{name}, {size}, {columns} by {rows}.'`                                                                                                                                         |
| `strings.limit`        | `"{name} can't go further."`                                                                                                                                                     |
| `strings.dropped`      | `'{name} dropped, row {row}, column {column}.'`                                                                                                                                  |
| `strings.droppedOrder` | `'{name} dropped, position {position} of {count}.'`                                                                                                                              |
| `strings.cancelled`    | `'{name} is back where it was.'`                                                                                                                                                 |
| `strings.removed`      | `'{name} removed.'`                                                                                                                                                              |

`{name}` is the widget's title, `{row}` and `{column}` its one-based cell, `{position}` of `{count}` its place in a narrower grid, `{size}` the size's label and `{columns}` by `{rows}` its span. Leave the placeholders in your replacements; the grid fills them.

A prop you pass wins, key by key. Without it, the defaults go through the nearest `TranslationProvider`, which translates them app-wide. See [Translations](../../translations.md). The DashboardWidgets inside take their names and instructions from the grid.

## Types

```ts
import type {
  DashboardGridPart,
  DashboardGridProps,
  DashboardGridStrings,
  DashboardGridStringSet,
  DashboardItem,
  DashboardLayout,
  DashboardLayoutChange,
  DashboardSize,
} from '@artisanpack-ui/react/layout';
```

| Type                     | Description                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `DashboardGridProps`     | The component's props, including the native `<div>` attributes.                                                       |
| `DashboardItem`          | One widget's place in the widest grid: `{ id: string, x: number, y: number, w: number, h: number, size?: string }`.   |
| `DashboardLayout`        | `DashboardItem[]`: one item per widget, for the widest grid.                                                          |
| `DashboardLayoutChange`  | What changed: `{ type: 'move' \| 'resize' \| 'remove', id: string, method: 'pointer' \| 'keyboard' }`.                |
| `DashboardSize`          | A named size: `{ name: string, w: number, h: number, label?: string }`. `label` defaults to `name`.                   |
| `DashboardGridStrings`   | Replacement strings, by key: `Partial<Record<'grip' \| 'remove' \| 'sizeButton' \| 'instructions' \| …, string>>`.    |
| `DashboardGridStringSet` | `Required<DashboardGridStrings>`: every string, filled. What [`dashboardGridStrings`](#dashboardgridstrings) returns. |
| `DashboardGridPart`      | `'root' \| 'grid' \| 'preview'`                                                                                       |

## Accessibility

| Keys                                              | Action                                                                                                                                                    |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Space`, `Enter`                                  | On a widget's grip in edit mode, picks it up; again, drops it and reports the layout. Focus stays on the grip.                                            |
| `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown` | While a widget is held, moves it one cell in the widest grid (pushing what it lands on down), or one place in the reading order in a narrower grid.       |
| `Shift+Arrow keys`                                | While a widget is held, steps to the next larger (`ArrowRight` in left-to-right layouts, `ArrowDown`) or smaller (`ArrowLeft`, `ArrowUp`) supported size. |
| `Escape`                                          | Cancels the move and puts the widget back.                                                                                                                |
| `Delete`, `Backspace`                             | On a grip in edit mode, removes the widget when it's removable; focus moves to the next widget's grip.                                                    |

- The grid is a list named by `label`, and each widget a list item named by its title. Widgets render in reading order, so the tab order follows the screen at every width.
- Every move works without dragging: the grip is a button named "Move {title}", described by the instructions, and `aria-pressed` while held from the keyboard.
- Every drag has a single-pointer alternative (WCAG 2.5.7), which touch screen readers can use too: click the grip, then a cell, and click the size chip to step the size.
- Each step is announced through the page's Announcer, or else the drag-and-drop engine's polite live region.
- A held widget is let go, and that's announced, when focus leaves it for nothing; Escape lets go wherever focus is.
- `ArrowLeft` and `ArrowRight` follow the text direction: in right-to-left layouts, `ArrowRight` moves toward the start. Columns count from the inline start.
- While editing, the widgets' content is inert, so the tab order is only the edit tools.
- The grip, remove button and resize handle are at least 24px, and 44px in comfortable density.
- With reduced motion, the held widget doesn't lift or follow the pointer, and pushed widgets don't glide.
- A held widget is marked by its edge and its pressed grip, not by color alone; in forced colors both use `Highlight`.

## Related

- [DashboardGrid in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/dashboard-grid): anatomy, tokens and live examples.
- [DashboardWidget](dashboard-widget.md), the frame of each widget.
- [WidgetFrame](widget-frame.md) for a report widget whose place is fixed.
- [Announcer](../feedback/announcer.md), which speaks the moves.
- [Stat](../data/stat.md) and [Chart](../data/chart.md) for widget content.
