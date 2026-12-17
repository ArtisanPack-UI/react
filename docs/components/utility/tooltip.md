---
title: Tooltip
menu_order: 70
meta_description: The React Tooltip component. A short label on hover and keyboard focus, with placement, delay, shortcuts and controlled open state, with every prop and part.
---

# Tooltip

Shows a short label on hover and keyboard focus. Its child is the trigger: while the label shows, it describes the trigger with `aria-describedby`. The label is hoverable, and Escape hides it. Use it to add a hint, such as an icon button's shortcut. For interactive content, use a [Popover](../layout/popover.md).

```ts
import { Tooltip } from '@artisanpack-ui/react/utility';
// or
import { Tooltip } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Tooltip } from '@artisanpack-ui/react/utility';

export function EditButton() {
  return (
    <Tooltip content="Edit" shortcut="E">
      <Button variant="outline" color="neutral" iconOnly leadingIcon="pencil" aria-label="Edit" />
    </Tooltip>
  );
}
```

The trigger keeps its own `aria-label`: a tooltip describes a control, it never names it.

### The trigger

Pass one element as `children`, such as a button or a link, or a component that passes its props through to its element. The trigger's props are merged onto it: its own handlers still run, its classes are kept, its `id` is kept, and its own `aria-describedby` is joined with the tooltip's. Text, a fragment or a list is wrapped in a focusable `<span>`, so keyboard users can reach it too.

```tsx
import { Tooltip } from '@artisanpack-ui/react/utility';

export function RentNote() {
  return (
    <p>
      Rent is shown <Tooltip content="Before utilities and fees">per month</Tooltip>.
    </p>
  );
}
```

### Placement and size

`placement` puts the label on the trigger's `top` (the default), `bottom`, `start` or `end` side, centered. `start` and `end` follow the reading direction, and the label flips to stay in the viewport. `size="lg"` fits a sentence or two at body size.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Tooltip } from '@artisanpack-ui/react/utility';

export function ConversionInfo() {
  return (
    <Tooltip
      size="lg"
      placement="end"
      content="Conversion is completed deals divided by unique visits in the period."
    >
      <Button
        variant="ghost"
        color="neutral"
        iconOnly
        leadingIcon="info"
        aria-label="About conversion"
      />
    </Tooltip>
  );
}
```

### Delay

The label shows after the pointer rests on the trigger for `delay` milliseconds (default `400`). Keyboard focus shows it at once.

### Shortcuts

`shortcut` shows keys after the label, as keys joined with `+`, such as `'⌘+K'`. A lone `+` is a key, and so is a trailing one (`'Ctrl++'`). Keys are shown as given; for platform-aware keys in running text, use [Kbd](kbd.md).

### Formatted content

`content` takes any React node, so it can hold inline formatting. Keep it to text: no links or buttons.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Tooltip } from '@artisanpack-ui/react/utility';

export function PublishButton() {
  return (
    <Tooltip
      content={
        <>
          Publishes to <strong>3 channels</strong>
        </>
      }
    >
      <Button size="sm">Publish</Button>
    </Tooltip>
  );
}
```

### Controlled

Pass `open` to control the label: `true` shows it and `false` hides it, whatever the pointer and focus do. Pair it with `onOpenChange` to follow the label's own changes. Leave `open` out to let hover and focus show it.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Tooltip } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function AnnouncedFeature() {
  const [open, setOpen] = useState(true);

  return (
    <Tooltip content="New: bulk edit" placement="bottom" open={open} onOpenChange={setOpen}>
      <Button size="sm">Edit</Button>
    </Tooltip>
  );
}
```

## Props

| Prop           | Type                                    | Default | Description                                                                                                                          |
| -------------- | --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `content`      | `ReactNode`                             | —       | The label: text and inline formatting only. Required. It describes the trigger (`aria-describedby`).                                 |
| `children`     | `ReactNode`                             | —       | The trigger: one element, which keeps its own `id`. Text is wrapped in a focusable `<span>`. Required.                               |
| `placement`    | `'top' \| 'bottom' \| 'start' \| 'end'` | `'top'` | The trigger's side the label sits on, centered. Emitted as `data-placement`; the side it settled on, after flipping, is `data-side`. |
| `delay`        | `number`                                | `400`   | Milliseconds the pointer rests on the trigger before the label shows. Focus shows it at once.                                        |
| `size`         | `'md' \| 'lg'`                          | `'md'`  | `lg` for a sentence or two, at body size. Emitted as `data-size`.                                                                    |
| `shortcut`     | `string`                                | —       | A keyboard shortcut shown after the label, as keys joined with `+` (`⌘+K`).                                                          |
| `open`         | `boolean`                               | —       | Controls the label: `true` shows it and `false` hides it. Leave it out to let hover and focus show it.                               |
| `defaultOpen`  | `boolean`                               | `false` | The initial state of an uncontrolled tooltip.                                                                                        |
| `onOpenChange` | `(open: boolean) => void`               | —       | Called when the label shows or hides itself. See [Callbacks](#callbacks).                                                            |
| `disabled`     | `boolean`                               | `false` | Never shows the label. Emitted as `data-disabled`.                                                                                   |
| `portal`       | `boolean`                               | `true`  | Renders the label at the end of `<body>` (a React portal). Off renders it in place.                                                  |
| `classes`      | `Partial<Record<TooltipPart, string>>`  | —       | Extra classes per [part](#parts), such as `{ kbd: 'font-mono' }`. `classes.root` (the label) merges with `className`.                |

`className`, `ref` and every other native `<div>` attribute go to the label (`.apui-tooltip`), not the trigger. Put the trigger's attributes on the element you pass as `children`.

With `portal` on (the default), the label renders nothing on the server and during hydration, and appears once the component has mounted. See [Server Rendering](../../server-rendering.md).

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

## Callbacks

| Callback       | Payload         | Description                                                                                   |
| -------------- | --------------- | --------------------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The label showed or hid itself: hover, focus, blur or Escape. Setting `open` doesn't call it. |

DOM listeners you pass to Tooltip go to the label. Listeners on the trigger element run alongside the tooltip's own.

## Parts

Pass extra classes to a part with `classes`. The label carries `.apui-tooltip`, and the parts carry `data-scope="tooltip"` and a `data-part` attribute, so you can also target them in CSS.

| Part         | Element      | Description                                                                                                               |
| ------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `root`       | `div`        | The label, `.apui-tooltip`, `role="tooltip"`. It's the behavior's content part, so it also carries `data-part="content"`. |
| `trigger`    | Your element | The element you pass as `children`, or the wrapping `<span>`.                                                             |
| `positioner` | `div`        | Places the label against the trigger.                                                                                     |
| `arrow`      | `span`       | The arrow pointing at the trigger. `aria-hidden`.                                                                         |
| `kbd`        | `kbd`        | One shortcut key.                                                                                                         |

## Types

```ts
import type {
  TooltipPart,
  TooltipPlacement,
  TooltipProps,
  TooltipSize,
} from '@artisanpack-ui/react/utility';
```

| Type               | Description                                               |
| ------------------ | --------------------------------------------------------- |
| `TooltipProps`     | The component's props.                                    |
| `TooltipPlacement` | `'top' \| 'bottom' \| 'start' \| 'end'`                   |
| `TooltipSize`      | `'md' \| 'lg'`                                            |
| `TooltipPart`      | `'root' \| 'trigger' \| 'positioner' \| 'arrow' \| 'kbd'` |

## Accessibility

| Keys     | Action                                        |
| -------- | --------------------------------------------- |
| `Tab`    | Focusing the trigger shows the label at once. |
| `Escape` | Hides the label. Focus stays on the trigger.  |

- Shown on hover and keyboard focus, dismissible with Escape without moving focus or the pointer, and hoverable, so the pointer can move onto it (WCAG 1.4.13).
- The label is `role="tooltip"` and is linked to the trigger with `aria-describedby` while it shows.
- Never the only name of an icon button: the button keeps its own `aria-label`.
- No links, buttons or other interactive content in the label. Use a [Popover](../layout/popover.md).
- Text keeps 4.5:1 on the inverse surface in every theme, and the label has a visible edge in forced colors.
- `start` and `end` follow the reading direction, and the label flips to stay in the viewport.

## Related

- [Tooltip in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/tooltip): anatomy, tokens and live examples.
- [Popover](../layout/popover.md) for interactive content in an overlay.
- [Kbd](kbd.md) for shortcuts in running text.
- [TruncateMiddle](truncate-middle.md), which shows a cut value in a tooltip of its own.
