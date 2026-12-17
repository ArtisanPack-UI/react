---
title: DashboardWidget
menu_order: 60
meta_description: The React DashboardWidget component. A widget's frame on a DashboardGrid, with loading, empty and error states and edit tools.
---

# DashboardWidget

A widget's frame on a [DashboardGrid](dashboard-grid.md): a card with a header (title, description and actions), a body and a footer, with a loading, empty or error state. In edit mode it adds a grip, a size chip, a remove button and a resize handle. Inside a DashboardGrid it reads edit mode, its place, its size and its strings from the grid, and the grid handles the edit tools. For a report widget whose place is fixed, use [WidgetFrame](widget-frame.md).

**Since:** 2.2.

```ts
import { DashboardWidget } from '@artisanpack-ui/react/layout';
// or
import { DashboardWidget } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Stat } from '@artisanpack-ui/react/data';
import { DashboardGrid, DashboardWidget, type DashboardLayout } from '@artisanpack-ui/react/layout';

export function RevenueDashboard() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'revenue', x: 0, y: 0, w: 4, h: 4, size: 'm' },
  ]);

  return (
    <DashboardGrid layout={layout} onLayoutChange={setLayout} label="Store overview">
      <DashboardWidget
        widgetId="revenue"
        title="Revenue"
        description="This month"
        footer="Updated 2 minutes ago"
      >
        <Stat value="$48,200" change={12} />
      </DashboardWidget>
    </DashboardGrid>
  );
}
```

`widgetId` matches the widget to its item in the grid's `layout`. `title` is plain text, because it also names the grip, the size chip and the remove button, and the announcements use it.

### Actions and footer

`actions` sits at the end of the header and stays usable in edit mode, so it suits a [DropdownMenu](dropdown-menu.md) of the widget's actions. `footer` takes any node, such as an update time or a link to the full report.

```tsx
import { Stat } from '@artisanpack-ui/react/data';
import { DashboardWidget, DropdownMenu, DropdownMenuItem } from '@artisanpack-ui/react/layout';
import { Link } from '@artisanpack-ui/react/navigation';

export function RevenueWidget() {
  return (
    <DashboardWidget
      widgetId="revenue"
      title="Revenue"
      actions={
        <DropdownMenu label="Revenue actions">
          <DropdownMenuItem value="export">Export CSV</DropdownMenuItem>
        </DropdownMenu>
      }
      footer={<Link href="/reports/revenue">Full report</Link>}
    >
      <Stat value="$48,200" />
    </DashboardWidget>
  );
}
```

### Loading, empty and error states

`loading` shows skeleton lines in the body and sets `aria-busy` on the root. `error` shows its message in the body with an alert icon; `errorState` replaces the message, for example with an [Alert](../feedback/alert.md) that has a retry button. `empty` shows `emptyText` ("Nothing to show yet." by default), or `emptyState` in its place, such as an [EmptyState](../feedback/empty-state.md). A state replaces `children`; loading wins over error, and error over empty.

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';
import { DashboardWidget } from '@artisanpack-ui/react/layout';

export function WidgetStates() {
  return (
    <>
      <DashboardWidget widgetId="orders" title="Orders" loading />
      <DashboardWidget widgetId="visitors" title="Visitors" empty emptyText="No visits yet." />
      <DashboardWidget
        widgetId="revenue"
        title="Revenue"
        error="Couldn't load revenue."
        errorState={<Alert color="error" title="Couldn't load revenue." />}
      />
    </>
  );
}
```

### Sizes

`sizes` lists the names of the grid's sizes this widget supports, such as `['s', 'm']`. Without it, the widget supports them all. The size chip shows the widget's size from the layout, or the smallest size it supports when the layout names none.

### On its own

Outside a DashboardGrid, a widget is a named group rather than a list item, and `editing` shows its edit tools. Inside a grid, `editing` is ignored and the grid's edit mode wins.

## Props

| Prop           | Type                                           | Default                              | Description                                                                                                        |
| -------------- | ---------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `widgetId`     | `string`                                       | —                                    | Required. The widget's id in the grid's layout. Rendered as `data-widget-id`.                                      |
| `title`        | `string`                                       | —                                    | Required. The widget's name. It names the widget, its grip ("Move Revenue") and its remove button.                 |
| `description`  | `string`                                       | —                                    | A line under the title, such as "This month".                                                                      |
| `sizes`        | `readonly string[]`                            | —                                    | The names of the grid's sizes this widget supports. Emitted as `data-sizes`. Unset, it supports them all.          |
| `editing`      | `boolean`                                      | `false`                              | Shows the edit tools. Inside a DashboardGrid it follows the grid's `editing`; set it only for a widget on its own. |
| `removable`    | `boolean`                                      | `true`                               | In edit mode, shows the remove button and lets Delete remove the widget.                                           |
| `loading`      | `boolean`                                      | `false`                              | Shows the loading state in the body and sets `aria-busy` on the root. Emitted as `data-loading`.                   |
| `loadingLabel` | `string`                                       | `'Loading'`, translated              | The loading state's visually hidden text.                                                                          |
| `empty`        | `boolean`                                      | `false`                              | Shows the empty state in the body: `emptyState`, or `emptyText`.                                                   |
| `emptyText`    | `string`                                       | `'Nothing to show yet.'`, translated | The empty state's text.                                                                                            |
| `error`        | `string`                                       | —                                    | Shows the error state in the body with this message.                                                               |
| `actions`      | `ReactNode`                                    | —                                    | Content at the end of the header, such as a DropdownMenu. It stays usable in edit mode.                            |
| `footer`       | `ReactNode`                                    | —                                    | Content in the footer, such as "Updated 2 minutes ago".                                                            |
| `emptyState`   | `ReactNode`                                    | —                                    | The empty state's content, such as an EmptyState. Replaces `emptyText`.                                            |
| `errorState`   | `ReactNode`                                    | —                                    | The error state's content, such as an Alert with a retry button. Replaces the `error` message.                     |
| `classes`      | `Partial<Record<DashboardWidgetPart, string>>` | —                                    | Extra classes per [part](#parts). `classes.root` merges with `className`.                                          |
| `children`     | `ReactNode`                                    | —                                    | The widget's content: a Stat, a Chart, a Table, a list. Replaced by a loading, error or empty state.               |

`className`, `style`, the `ref` and other native `<div>` attributes go to the root `<div>`. Inside a grid, a `style` you pass merges after the grid's position custom properties. The native `title` attribute is replaced by the `title` prop.

## Callbacks

DashboardWidget has no callbacks of its own: the grid's `onLayoutChange` and `onRemove` report what happens to it. Native listeners such as `onClick` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-dashboard-widget` class, and every part carries a `data-part` attribute (with `data-scope="dashboard-widget"`) you can also target in CSS.

| Part          | Element  | Description                                                                                                                                                                                                 |
| ------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `root`        | `div`    | The frame, `.apui-dashboard-widget`, `role="listitem"` in a grid or `role="group"` on its own. Carries `data-size`, `data-sizes` and, while it's moved, `data-grabbed`, `data-dragging` or `data-resizing`. |
| `header`      | `div`    | The top row: grip, titles, size chip, actions and remove. In edit mode it's also a drag handle, except over its buttons and actions.                                                                        |
| `grip`        | `button` | The move handle, in edit mode. Named "Move {title}" and described by the instructions.                                                                                                                      |
| `titleGroup`  | `div`    | The title and description.                                                                                                                                                                                  |
| `title`       | `h3`     | The widget's title. Names the root.                                                                                                                                                                         |
| `description` | `p`      | The line under the title.                                                                                                                                                                                   |
| `sizeChip`    | `button` | The current size's label, in edit mode. Steps to the next supported size, wrapping to the smallest.                                                                                                         |
| `actions`     | `div`    | The `actions` content.                                                                                                                                                                                      |
| `remove`      | `button` | Removes the widget, in edit mode when it's removable. Named "Remove {title}".                                                                                                                               |
| `body`        | `div`    | The content. Inert in edit mode; scrolls when the content is taller than the widget.                                                                                                                        |
| `state`       | `div`    | The loading, empty or error state in place of the content, with `data-state`.                                                                                                                               |
| `footer`      | `div`    | The `footer` content.                                                                                                                                                                                       |
| `resize`      | `span`   | The resize handle in the end corner, in edit mode. `aria-hidden`.                                                                                                                                           |

## Translated text

| Text           | Default English          |
| -------------- | ------------------------ |
| `emptyText`    | `'Nothing to show yet.'` |
| `loadingLabel` | `'Loading'`              |

The grip, size chip and remove button names and the instructions come from the grid's `strings` (see [DashboardGrid](dashboard-grid.md#translated-text)); a widget on its own uses their defaults. A prop you pass wins. Without it, the defaults go through the nearest `TranslationProvider`, which translates them app-wide. See [Translations](../../translations.md).

## Types

```ts
import type { DashboardWidgetPart, DashboardWidgetProps } from '@artisanpack-ui/react/layout';
```

| Type                   | Description                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DashboardWidgetProps` | The component's props, including the native `<div>` attributes.                                                                                                |
| `DashboardWidgetPart`  | `'root' \| 'header' \| 'grip' \| 'titleGroup' \| 'title' \| 'description' \| 'sizeChip' \| 'actions' \| 'remove' \| 'body' \| 'state' \| 'footer' \| 'resize'` |

## Accessibility

The grid owns the keyboard: see [DashboardGrid](dashboard-grid.md#accessibility) for moving, resizing and removing from the grip.

- In a grid, the root is a list item labelled by its title; on its own, it's a group labelled by its title.
- The grip, the size chip and the remove button are buttons named after the title. The resize handle is `aria-hidden`, since Shift and the arrow keys resize from the grip and the size chip steps the size.
- In edit mode the body is inert, so a drag never clicks the content and the tab order is only the edit tools.
- Loading sets `aria-busy` on the root and adds hidden "Loading" text. The empty and error states are text, never color alone, and the error keeps 4.5:1 contrast.
- The grip, size chip, remove button and resize handle are at least 24px, and 44px in comfortable density.

## Related

- [DashboardWidget in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/dashboard-widget): anatomy, tokens and live examples.
- [DashboardGrid](dashboard-grid.md), which arranges the widgets.
- [WidgetFrame](widget-frame.md) for a report widget whose place is fixed.
- [Card](card.md) for a plain container.
