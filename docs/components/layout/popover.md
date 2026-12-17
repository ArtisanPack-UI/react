---
title: Popover
menu_order: 150
meta_description: The React Popover component. An anchored, non-modal panel for a short task tied to one control, with a title, actions and placement.
---

# Popover

An anchored, non-modal panel for a short task tied to one control, such as sharing a link or renaming an item. Focus moves into the panel when it opens and returns to the trigger when it closes, and the rest of the page stays usable. For a longer task, use a [Dialog](dialog.md) or a [Drawer](drawer.md).

```ts
import { Popover } from '@artisanpack-ui/react/layout';
// or
import { Popover } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Button, Input } from '@artisanpack-ui/react/form';
import { Popover } from '@artisanpack-ui/react/layout';

export function ShareReport() {
  return (
    <Popover
      trigger="Share"
      title="Share report"
      actions={
        <Button size="sm" leadingIcon="copy">
          Copy link
        </Button>
      }
    >
      <Input label="Link" readOnly value="horizon.app/r/q4-income" />
    </Popover>
  );
}
```

Text in `trigger` renders an outline neutral [Button](../form/button.md) that opens and closes the popover. `children` are the body.

### Your own trigger

When `trigger` is a single element, that element becomes the trigger itself: the popover adds its trigger attributes and handlers to it instead of wrapping it. The element keeps its own id, classes and handlers, and its `aria-describedby` ids are joined with the popover's. Text, fragments and arrays render the outline Button instead.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Popover } from '@artisanpack-ui/react/layout';

export function VisitsHelp() {
  return (
    <Popover
      placement="top"
      title="What counts as a visit?"
      trigger={
        <Button
          variant="ghost"
          color="neutral"
          size="sm"
          iconOnly
          leadingIcon="info"
          aria-label="About visits"
        />
      }
    >
      <p>A unique person who opened the listing for at least 5 seconds, counted once a day.</p>
    </Popover>
  );
}
```

### Placement and arrow

`placement` sets the trigger's side the panel sits on: `top`, `bottom` (the default), `start` or `end`. Start and end follow the reading direction. The panel lines up with the trigger's start edge and flips to stay in the viewport; the side it settled on is emitted as `data-side`. `arrow={false}` drops the arrow.

```tsx
import { Checkbox } from '@artisanpack-ui/react/form';
import { Popover } from '@artisanpack-ui/react/layout';

export function Filters() {
  return (
    <Popover trigger="Filters" placement="end" arrow={false} aria-label="Filters">
      <Checkbox label="Only open listings" />
    </Popover>
  );
}
```

### Controlled open state

Pass `open` and `onOpenChange` to control the popover, or `defaultOpen` to let it keep its own state. A controlled popover shows exactly what `open` says, so close it yourself after an action.

```tsx
import { useState } from 'react';
import { Button, Input } from '@artisanpack-ui/react/form';
import { Popover } from '@artisanpack-ui/react/layout';

export function RenameListing() {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="Rename"
      title="Rename listing"
      actions={
        <Button size="sm" onClick={() => setOpen(false)}>
          Save
        </Button>
      }
    >
      <Input label="Name" defaultValue="Lakeview Lofts" />
    </Popover>
  );
}
```

### Rendering in place

By default the panel renders at the end of `<body>` through a React portal, so overflow and stacking on its ancestors don't clip it. `portal={false}` renders it in place, next to the trigger. The panel is in the DOM (hidden) while the popover is closed.

## Props

| Prop           | Type                                    | Default    | Description                                                                                                                |
| -------------- | --------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                               | —          | Whether it's open (controlled). Pair it with `onOpenChange`. Emitted as `data-state`.                                      |
| `defaultOpen`  | `boolean`                               | `false`    | The initial state of an uncontrolled popover.                                                                              |
| `onOpenChange` | `(open: boolean) => void`               | —          | Called when the popover opens or closes itself. Setting `open` doesn't call it.                                            |
| `trigger`      | `ReactNode`                             | —          | The control that opens it. Text renders an outline Button; a single element becomes the trigger itself.                    |
| `placement`    | `'top' \| 'bottom' \| 'start' \| 'end'` | `'bottom'` | The trigger's side the panel sits on. Emitted as `data-placement`; the side after flipping is `data-side`.                 |
| `arrow`        | `boolean`                               | `true`     | Draws the arrow that points at the trigger.                                                                                |
| `title`        | `ReactNode`                             | —          | The heading (an `<h3>`) and the panel's accessible name. Without one, give the popover an `aria-label`.                    |
| `children`     | `ReactNode`                             | —          | The body. The body part is left out when this is empty.                                                                    |
| `actions`      | `ReactNode`                             | —          | A row of actions at the end of the panel.                                                                                  |
| `portal`       | `boolean`                               | `true`     | Renders the panel at the end of `<body>` through a React portal. Off renders it in place.                                  |
| `classes`      | `Partial<Record<PopoverPart, string>>`  | —          | Extra classes per [part](#parts), such as `{ title: '…', body: '…' }`. `classes.root` (the panel) merges with `className`. |

`className`, `style`, `ref`, `aria-label` and every other native `<div>` attribute go to the panel (`.apui-popover`), not the trigger. The ref points at the panel, which is rendered (hidden) while the popover is closed. The native `title` attribute isn't available, because `title` is the heading.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload                           |
| ---------- | ------------- | --------------- | --------------------------------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean`, whether it's now open. |

## Callbacks

| Callback       | Payload   | Description                                                                     |
| -------------- | --------- | ------------------------------------------------------------------------------- |
| `onOpenChange` | `boolean` | The popover opened or closed itself: the trigger, `Escape` or an outside click. |

DOM listeners such as `onKeyDown` go to the panel, merged with the popover's own handlers. Listeners on your own trigger element run alongside the popover's.

## Parts

Pass extra classes to a part with `classes`. The panel carries the component's `.apui-popover` class, and every part carries `data-scope="popover"` and a `data-part` attribute, so you can also target them in CSS.

| Part         | Element                  | Description                                                                |
| ------------ | ------------------------ | -------------------------------------------------------------------------- |
| `trigger`    | `button` or your element | The trigger.                                                               |
| `positioner` | `div`                    | Positions the panel next to the trigger.                                   |
| `root`       | `div`                    | The panel, `.apui-popover`, `role="dialog"`. Its `data-part` is `content`. |
| `arrow`      | `span`                   | The arrow. `aria-hidden`.                                                  |
| `title`      | `h3`                     | The title.                                                                 |
| `body`       | `div`                    | The `children`.                                                            |
| `actions`    | `div`                    | The actions row.                                                           |

## Types

```ts
import type { PopoverPart, PopoverPlacement, PopoverProps } from '@artisanpack-ui/react/layout';
```

| Type               | Description                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `PopoverProps`     | The component's props.                                                             |
| `PopoverPlacement` | `'top' \| 'bottom' \| 'start' \| 'end'`                                            |
| `PopoverPart`      | `'root' \| 'trigger' \| 'positioner' \| 'arrow' \| 'title' \| 'body' \| 'actions'` |

## Accessibility

| Keys               | Action                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| `Enter`, `Space`   | On the trigger, opens or closes the popover; focus moves to its first control.                                 |
| `Tab`, `Shift+Tab` | Moves between the controls inside. Past the last one, focus moves on after the trigger and the popover closes. |
| `Escape`           | Closes the popover and returns focus to the trigger.                                                           |

- The panel is `role="dialog"`, labeled by its title or an `aria-label`, and isn't modal: the page stays usable.
- The trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. An icon-only trigger needs an `aria-label`.
- `start` and `end` follow the reading direction, and the panel flips to stay in the viewport.
- Keep it to a short task. Don't put a long form in a popover; use a [Dialog](dialog.md) or a [Drawer](drawer.md).

## Related

- [Popover in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/popover): anatomy, tokens and live examples.
- [Tooltip](../utility/tooltip.md) for a short, non-interactive hint.
- [DropdownMenu](dropdown-menu.md) for a list of actions.
- [Dialog](dialog.md) for a modal task.
- [React conventions](../../components.md#react-conventions) for controlled and uncontrolled state.
