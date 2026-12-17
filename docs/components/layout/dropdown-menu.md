---
title: DropdownMenu
menu_order: 100
meta_description: The React DropdownMenu component with DropdownMenuItem, Group and Separator. Action, checkbox and radio items, with every prop and callback.
---

# DropdownMenu

A list of actions or options anchored to a trigger button. It holds action, checkbox and radio items, in groups with labels. The arrow keys move between items, typeahead jumps to an item, and Escape closes the menu and returns focus to the trigger. It replaces the deprecated `Dropdown` and `DropdownItem`.

```ts
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@artisanpack-ui/react/layout';
// or
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@artisanpack-ui/react';
```

## Usage

```tsx
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@artisanpack-ui/react/layout';

export function ListingOptions({ run }: { run: (action: string) => void }) {
  return (
    <DropdownMenu label="Options" onSelect={run}>
      <DropdownMenuGroup label="Listing">
        <DropdownMenuItem value="edit" icon="pencil" shortcut="E">
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem value="duplicate" icon="copy">
          Duplicate
        </DropdownMenuItem>
        <DropdownMenuItem value="archive" disabled>
          Archive
        </DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem value="delete" icon="trash" color="error">
        Delete
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
```

The trigger is an outline neutral [Button](../form/button.md) with a chevron, and `label` is its content. Choosing an action item, by click or with `Enter`, calls the item's `onSelect` and then the menu's with its value, and closes the menu.

### Per-item callbacks

Each `DropdownMenuItem` takes its own `onSelect`, called with its value before the menu's. Use it when an item's action doesn't fit a shared handler. Native listeners such as `onClick` also go to the item element, but `onSelect` is the one to use for the action.

```tsx
import { DropdownMenu, DropdownMenuItem } from '@artisanpack-ui/react/layout';

export function RowActions({ onEdit, onShare }: { onEdit: () => void; onShare: () => void }) {
  return (
    <DropdownMenu label="Actions">
      <DropdownMenuItem value="edit" onSelect={onEdit}>
        Edit
      </DropdownMenuItem>
      <DropdownMenuItem value="share" onSelect={onShare}>
        Share
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
```

### Checkbox and radio items

Set `type="checkbox"` or `type="radio"` on an item. These items don't call `onSelect`. Choosing one calls the item's `onCheckedChange` with the next checked state, and the menu's `onCheckedChange` with `{ value, checked }`. The checked state stays yours to set through `checked`.

```tsx
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@artisanpack-ui/react/layout';

export function ViewOptions() {
  const [showGrid, setShowGrid] = useState(true);
  const [sort, setSort] = useState('newest');

  return (
    <DropdownMenu label="View" align="end">
      <DropdownMenuItem
        type="checkbox"
        value="grid"
        checked={showGrid}
        onCheckedChange={setShowGrid}
      >
        Show grid
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuGroup label="Sort by">
        <DropdownMenuItem
          type="radio"
          value="newest"
          checked={sort === 'newest'}
          onCheckedChange={(checked) => checked && setSort('newest')}
        >
          Newest
        </DropdownMenuItem>
        <DropdownMenuItem
          type="radio"
          value="price"
          checked={sort === 'price'}
          onCheckedChange={(checked) => checked && setSort('price')}
        >
          Price
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenu>
  );
}
```

### Items as data

`items` renders the same children from an array of entries: action items (the default type), checkbox and radio items, separators and groups. Data entries render before any composed children. Report choices through the menu's `onSelect` and `onCheckedChange`, since data entries have no callbacks of their own.

```tsx
import { useState } from 'react';
import { DropdownMenu, type DropdownMenuItemData } from '@artisanpack-ui/react/layout';

export function SortMenu({ onEdit }: { onEdit: () => void }) {
  const [sort, setSort] = useState('newest');

  const items: DropdownMenuItemData[] = [
    { value: 'edit', label: 'Edit', icon: 'pencil', shortcut: 'E' },
    { type: 'separator' },
    {
      type: 'group',
      label: 'Sort by',
      items: [
        { type: 'radio', value: 'newest', label: 'Newest', checked: sort === 'newest' },
        { type: 'radio', value: 'price', label: 'Price', checked: sort === 'price' },
      ],
    },
  ];

  return (
    <DropdownMenu
      label="Options"
      items={items}
      onSelect={(value) => value === 'edit' && onEdit()}
      onCheckedChange={({ value, checked }) => checked && setSort(value)}
    />
  );
}
```

### Icon-only trigger

Native attributes go to the panel, not the trigger, so name an icon-only trigger with visually hidden text in `label`:

```tsx
import { DropdownMenu, DropdownMenuItem } from '@artisanpack-ui/react/layout';
import { Icon } from '@artisanpack-ui/react/utility';

export function MoreActions() {
  return (
    <DropdownMenu
      label={
        <>
          <Icon name="ellipsis" />
          <span className="apui-sr-only">More actions</span>
        </>
      }
    >
      <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
    </DropdownMenu>
  );
}
```

### Alignment, surface and portal

`align` picks which edge of the menu lines up with the trigger: `start`, `center` or `end`. Start and end follow the text direction. `surface` is `overlay` (the default) or one of three glass levels: `glass-subtle`, `glass` and `glass-strong`. Glass falls back to overlay under reduced transparency and in high contrast mode. `portal={false}` renders the panel in place instead of in a React portal at the end of `<body>`.

### Controlled open state

`open` and `onOpenChange` control whether the menu is open. When you pass `open`, the menu calls `onOpenChange` when it wants to open or close, and shows only what `open` says. Without it, the menu keeps its own state, starting from `defaultOpen`.

```tsx
import { useState } from 'react';
import { DropdownMenu, DropdownMenuItem } from '@artisanpack-ui/react/layout';

export function TrackedMenu() {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu label="Options" open={open} onOpenChange={setOpen}>
      <DropdownMenuItem value="edit">Edit</DropdownMenuItem>
    </DropdownMenu>
  );
}
```

## Props

| Prop              | Type                                                       | Default     | Description                                                                                                                                                                          |
| ----------------- | ---------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `label`           | `ReactNode`                                                | —           | The trigger button's content.                                                                                                                                                        |
| `items`           | `DropdownMenuItemData[]`                                   | —           | Entries as data, rendered before `children`.                                                                                                                                         |
| `open`            | `boolean`                                                  | —           | Whether the menu is open (controlled). Pair it with `onOpenChange`. Emitted as `data-state` on every part.                                                                           |
| `defaultOpen`     | `boolean`                                                  | `false`     | The initial state of an uncontrolled menu.                                                                                                                                           |
| `onOpenChange`    | `(open: boolean) => void`                                  | —           | Called when the menu opens or closes itself: the trigger, Escape, an outside click or a choice.                                                                                      |
| `onSelect`        | `(value: string) => void`                                  | —           | Called with an action item's value when it's chosen, by click or `Enter`.                                                                                                            |
| `onCheckedChange` | `(change: DropdownMenuCheckedChange) => void`              | —           | Called with `{ value, checked }` when a checkbox or radio item is chosen.                                                                                                            |
| `align`           | `'start' \| 'center' \| 'end'`                             | `'start'`   | The menu edge that lines up with the trigger's. Start and end follow the text direction. Emitted as `data-align`.                                                                    |
| `surface`         | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'` | `'overlay'` | The panel's surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                                                                                         |
| `portal`          | `boolean`                                                  | `true`      | Renders the panel at the end of `<body>` in a React portal. Off renders it in place.                                                                                                 |
| `classes`         | `Partial<Record<DropdownMenuPart, string>>`                | —           | Extra classes per [part](#parts), such as `{ trigger: '…', item: '…' }`. Applies to the items, groups and separators inside too. `classes.root` (the panel) merges with `className`. |
| `children`        | `ReactNode`                                                | —           | `DropdownMenuItem`, `DropdownMenuGroup` and `DropdownMenuSeparator` elements, rendered after `items`.                                                                                |

`className`, `style`, the `ref` and every other native `<div>` attribute go to the panel (`.apui-dropdown-menu`), not the trigger. The panel renders, hidden, while the menu is closed, so the ref is set even then. The native `onSelect` attribute is replaced by the `onSelect` prop.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

Setting `open` doesn't call `onOpenChange`. A checkbox or radio item's `checked` is always yours to set; the menu never changes it. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback          | Payload                     | Description                                                                                        |
| ----------------- | --------------------------- | -------------------------------------------------------------------------------------------------- |
| `onOpenChange`    | `boolean`                   | The menu opened or closed itself (trigger, Escape, outside click, a choice).                       |
| `onSelect`        | `string`                    | An action item was chosen. Carries its value. Not called for checkbox or radio items.              |
| `onCheckedChange` | `DropdownMenuCheckedChange` | A checkbox or radio item was chosen. Carries `{ value, checked }`, `checked` being the next state. |

Native listeners such as `onKeyDown` go to the panel.

## Parts

Pass extra classes to a part with `classes` on the DropdownMenu. The panel is the root: it carries the `.apui-dropdown-menu` class. The other parts carry a `data-part` attribute (with `data-scope="dropdown-menu"`), so you can also target them in CSS.

| Part             | Element  | Description                                                                    |
| ---------------- | -------- | ------------------------------------------------------------------------------ |
| `trigger`        | `button` | The trigger [Button](../form/button.md).                                       |
| `positioner`     | `div`    | Positions the panel next to the trigger.                                       |
| `root`           | `div`    | The panel, `.apui-dropdown-menu`, `role="menu"`. Its `data-part` is `content`. |
| `itemGroup`      | `div`    | A group of items.                                                              |
| `itemGroupLabel` | `div`    | A group's label.                                                               |
| `item`           | `div`    | An item, `role="menuitem"`, `menuitemcheckbox` or `menuitemradio`.             |
| `itemIndicator`  | `span`   | The check mark of a checkbox or radio item.                                    |
| `icon`           | `span`   | The item's icon. `aria-hidden`.                                                |
| `itemText`       | `span`   | The item's label.                                                              |
| `shortcut`       | `kbd`    | The item's keyboard shortcut.                                                  |
| `separator`      | `hr`     | A rule between items.                                                          |

## DropdownMenuItem

An action, checkbox or radio item. `children` is its label. It must be inside a `DropdownMenu`, or it throws. `className`, `style`, the `ref` and other native `<div>` attributes and listeners go to the item element.

### DropdownMenuItem props

| Prop              | Type                              | Default  | Description                                                                                                                                              |
| ----------------- | --------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`           | `string`                          | —        | Required. The value that `onSelect` and `onCheckedChange` report. Unique within the menu.                                                                |
| `type`            | `'item' \| 'checkbox' \| 'radio'` | `'item'` | An action item, or a checkbox or radio item.                                                                                                             |
| `checked`         | `boolean`                         | `false`  | Whether a checkbox or radio item is checked. Stays yours to set.                                                                                         |
| `icon`            | `ReactNode`                       | —        | An icon name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or your own node, before the label. |
| `shortcut`        | `ReactNode`                       | —        | A keyboard shortcut shown at the end, in a `<kbd>`. Display only; it doesn't bind the key.                                                               |
| `color`           | `'error'`                         | —        | Marks a destructive item. Put it last, after a separator. Emitted as `data-color`.                                                                       |
| `disabled`        | `boolean`                         | `false`  | Skipped by the arrow keys and can't be chosen.                                                                                                           |
| `onSelect`        | `(value: string) => void`         | —        | Called with the value when this action item is chosen, before the menu's `onSelect`.                                                                     |
| `onCheckedChange` | `(checked: boolean) => void`      | —        | Called with the next checked state when this checkbox or radio item is chosen, before the menu's `onCheckedChange`.                                      |
| `children`        | `ReactNode`                       | —        | The label.                                                                                                                                               |

## DropdownMenuGroup

A group of items, labelled by `label` for assistive technology. It must be inside a `DropdownMenu`, or it throws. `children` are its items. `className`, `style`, the `ref` and other native `<div>` attributes go to the group's `<div>`.

### DropdownMenuGroup props

| Prop       | Type        | Default | Description                                                                                                            |
| ---------- | ----------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `label`    | `ReactNode` | —       | The group's visible label, linked with `aria-labelledby`. Without it, pass your own `aria-labelledby` or `aria-label`. |
| `children` | `ReactNode` | —       | The group's items.                                                                                                     |

## DropdownMenuSeparator

A rule between items, rendered as an `<hr>`. It must be inside a `DropdownMenu`, or it throws. It has no props of its own: `className`, `style`, the `ref` and other native `<hr>` attributes go to the rule.

## Types

```ts
import type {
  DropdownMenuActionItemData,
  DropdownMenuAlign,
  DropdownMenuCheckedChange,
  DropdownMenuGroupData,
  DropdownMenuGroupProps,
  DropdownMenuItemData,
  DropdownMenuItemProps,
  DropdownMenuItemType,
  DropdownMenuOptionItemData,
  DropdownMenuPart,
  DropdownMenuProps,
  DropdownMenuSeparatorData,
  DropdownMenuSeparatorProps,
  DropdownMenuSurface,
} from '@artisanpack-ui/react/layout';
```

| Type                         | Description                                                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DropdownMenuProps`          | The DropdownMenu's props, including the native `<div>` attributes of the panel.                                                                            |
| `DropdownMenuItemProps`      | The DropdownMenuItem's props.                                                                                                                              |
| `DropdownMenuGroupProps`     | The DropdownMenuGroup's props.                                                                                                                             |
| `DropdownMenuSeparatorProps` | The DropdownMenuSeparator's props: the native `<hr>` attributes.                                                                                           |
| `DropdownMenuItemData`       | One entry of `items`: an action, option, separator or group entry.                                                                                         |
| `DropdownMenuActionItemData` | `{ type?: 'item', value, label, icon?, shortcut?, color?: 'error', disabled? }`                                                                            |
| `DropdownMenuOptionItemData` | `{ type: 'checkbox' \| 'radio', value, label, checked?, icon?, shortcut?, disabled? }`                                                                     |
| `DropdownMenuSeparatorData`  | `{ type: 'separator' }`                                                                                                                                    |
| `DropdownMenuGroupData`      | `{ type: 'group', label?, items: DropdownMenuItemData[] }`                                                                                                 |
| `DropdownMenuCheckedChange`  | The menu's `onCheckedChange` payload: `{ value: string, checked: boolean }`.                                                                               |
| `DropdownMenuItemType`       | `'item' \| 'checkbox' \| 'radio'`                                                                                                                          |
| `DropdownMenuAlign`          | `'start' \| 'center' \| 'end'`                                                                                                                             |
| `DropdownMenuSurface`        | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                                                                                 |
| `DropdownMenuPart`           | `'root' \| 'trigger' \| 'positioner' \| 'itemGroup' \| 'itemGroupLabel' \| 'item' \| 'icon' \| 'itemText' \| 'shortcut' \| 'itemIndicator' \| 'separator'` |

## Accessibility

| Keys                          | Action                                                                    |
| ----------------------------- | ------------------------------------------------------------------------- |
| `Enter`, `Space`, `ArrowDown` | On the trigger, opens the menu on the first item.                         |
| `ArrowUp`                     | On the trigger, opens the menu on the last item.                          |
| `ArrowDown`, `ArrowUp`        | Moves to the next or previous item, skipping disabled ones.               |
| `Home`, `End`                 | Moves to the first or last item.                                          |
| `A`–`Z`                       | Typeahead: moves to the next item whose label starts with the typed text. |
| `Enter`, `Space`              | Chooses the item; a checkbox or radio item toggles.                       |
| `Escape`                      | Closes the menu and returns focus to the trigger.                         |
| `Tab`                         | Closes the menu and moves on.                                             |

- The panel has `role="menu"`, with `menuitem`, `menuitemcheckbox` and `menuitemradio` items; checked items set `aria-checked`.
- The trigger sets `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`.
- Focus moves into the menu on open and returns to the trigger when it closes.
- Disabled items set `aria-disabled` and are skipped by the arrow keys.
- Groups are labelled by their label with `aria-labelledby`.
- An icon-only trigger needs visually hidden text in `label`.
- Destructive items keep 4.5:1 contrast on the overlay surface; put them last, after a separator.
- The panel opens below the trigger at its start edge, mirrors in right-to-left layouts, and flips when there's no room.

## Related

- [DropdownMenu in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/dropdown-menu): anatomy, tokens and live examples.
- [UserMenu](user-menu.md) for the account menu.
- [Popover](popover.md) for non-menu content anchored to a trigger.
- [Menu](../navigation/menu.md) for navigation lists.
- [Deprecated components](../deprecated.md) for migrating from `Dropdown` and `DropdownItem`.
