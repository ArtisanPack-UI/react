---
title: Drawer
menu_order: 90
meta_description: The React Drawer component. A panel that slides in from an edge, with sides, sizes, bottom sheets, controlled open state and every prop.
---

# Drawer

A panel that slides in from an edge of the screen, for filters, record details or secondary tasks. It renders an `<aside>` with the dialog role. While it's open, focus is trapped inside, page scroll is locked and the rest of the page is hidden from assistive technology. Escape, the close button and the backdrop close it, and focus returns to the trigger.

```ts
import { Drawer } from '@artisanpack-ui/react/layout';
// or
import { Drawer } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Button, Input } from '@artisanpack-ui/react/form';
import { Drawer } from '@artisanpack-ui/react/layout';

export function ListingFilters() {
  const [open, setOpen] = useState(false);

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
      trigger="Filters"
      title="Filters"
      description="218 properties match"
      footer={
        <>
          <Button variant="ghost" color="neutral">
            Reset
          </Button>
          <Button onClick={() => setOpen(false)}>Show 218 results</Button>
        </>
      }
    >
      <Input label="Location" leadingIcon="search" />
    </Drawer>
  );
}
```

`title`, `description`, `footer` and `trigger` are props that take any node; `children` is the body. The body and footer render only with content; the header renders when there's a title, a description or the close button.

### Opening without a trigger

`trigger` renders an outline neutral [Button](../form/button.md) that opens the drawer. Leave it out and set `open` from your own control instead:

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Drawer } from '@artisanpack-ui/react/layout';

export function ListingDetails() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Show details</Button>
      <Drawer open={open} onOpenChange={setOpen} title="Listing details">
        Three bedrooms, two baths, 1,850 sq ft.
      </Drawer>
    </>
  );
}
```

When you pass `open`, the drawer is controlled: it calls `onOpenChange` when it wants to open or close, and shows only what `open` says. Without it, the drawer keeps its own state, starting from `defaultOpen`.

### Sides

`side` picks the edge: `end` (the default) is on the right in left-to-right layouts and on the left in right-to-left ones, and `start` is the opposite. `bottom` is a full-width sheet with a drag handle.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Drawer } from '@artisanpack-ui/react/layout';

export function DrawerSides() {
  return (
    <>
      <Drawer side="start" trigger="Menu" title="Menu">
        Account, settings and help.
      </Drawer>
      <Drawer side="bottom" trigger="Share" title="Share listing">
        <Button variant="outline" color="neutral" leadingIcon="copy">
          Copy link
        </Button>
      </Drawer>
    </>
  );
}
```

### Sizes and surfaces

`size` sets the width of a start or end drawer: `sm` (320px), `md` (the `--apui-drawer-width` token, 400px) or `lg` (560px). `surface` is `overlay` (the default) or one of three glass levels: `glass-subtle` for chrome over imagery, `glass` for content and `glass-strong`, which blurs harder. Glass falls back to the overlay surface under reduced transparency and in high contrast mode.

```tsx
import { Drawer } from '@artisanpack-ui/react/layout';

export function WideDrawer() {
  return (
    <Drawer trigger="Activity" size="lg" surface="glass" title="Activity">
      Every change to this listing in the last 30 days.
    </Drawer>
  );
}
```

### Non-modal and in-place rendering

`modal={false}` drops the focus trap, scroll lock and `aria-modal`. `portal={false}` renders the backdrop and panel where the Drawer is declared instead of in a React portal at the end of `<body>`.

### Untitled drawers

The title names the panel. Without a title, pass an `aria-label`; it becomes the panel's accessible name.

## Props

| Prop           | Type                                                       | Default               | Description                                                                                                                 |
| -------------- | ---------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                                                  | —                     | Whether it's open (controlled). Pair it with `onOpenChange`. Emitted as `data-state` on every part.                         |
| `defaultOpen`  | `boolean`                                                  | `false`               | The initial state of an uncontrolled drawer.                                                                                |
| `onOpenChange` | `(open: boolean) => void`                                  | —                     | Called when the drawer opens or closes itself: the trigger, Escape, the backdrop or the close button.                       |
| `side`         | `'end' \| 'start' \| 'bottom'`                             | `'end'`               | The edge it slides in from. `end` and `start` follow the reading direction. Emitted as `data-side`.                         |
| `size`         | `'sm' \| 'md' \| 'lg'`                                     | `'md'`                | The width at the start or end side: 320px, `--apui-drawer-width` (400px) or 560px. Emitted as `data-size`.                  |
| `surface`      | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'` | `'overlay'`           | The panel's surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                                |
| `title`        | `ReactNode`                                                | —                     | The heading (an `<h2>`) and the panel's accessible name.                                                                    |
| `description`  | `ReactNode`                                                | —                     | Supporting text under the title, linked with `aria-describedby`.                                                            |
| `footer`       | `ReactNode`                                                | —                     | The actions row. Put the primary action here.                                                                               |
| `trigger`      | `ReactNode`                                                | —                     | Content for a trigger button that opens the drawer. Without it, open the drawer through `open`.                             |
| `modal`        | `boolean`                                                  | `true`                | Traps focus, locks scroll and hides the rest of the page from assistive technology. Sets `aria-modal`.                      |
| `portal`       | `boolean`                                                  | `true`                | Renders the backdrop and panel at the end of `<body>` in a React portal. Off renders them in place.                         |
| `hideClose`    | `boolean`                                                  | `false`               | Hides the close button in the header. Escape still closes the drawer.                                                       |
| `closeLabel`   | `string`                                                   | `'Close'`, translated | The close button's accessible name.                                                                                         |
| `classes`      | `Partial<Record<DrawerPart, string>>`                      | —                     | Extra classes per [part](#parts), such as `{ header: '…', body: '…' }`. `classes.root` (the panel) merges with `className`. |
| `children`     | `ReactNode`                                                | —                     | The body. The body part is omitted when it's empty.                                                                         |

`className`, `style`, `aria-label`, the `ref` and every other native attribute go to the panel (`.apui-drawer`, an `<aside>`), not the trigger. The panel renders, hidden, while the drawer is closed, so the ref is set even then. The native `title` attribute is replaced by the `title` prop.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

Setting `open` doesn't call `onOpenChange`. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback       | Payload   | Description                                                                     |
| -------------- | --------- | ------------------------------------------------------------------------------- |
| `onOpenChange` | `boolean` | The drawer opened or closed itself (trigger, Escape, backdrop or close button). |

Native listeners such as `onKeyDown` go to the panel, and run alongside the drawer's own.

## Parts

Pass extra classes to a part with `classes`. The panel is the root: it carries the `.apui-drawer` class. Every part carries a `data-part` attribute (with `data-scope="drawer"`) you can also target in CSS.

| Part           | Element  | Description                                                               |
| -------------- | -------- | ------------------------------------------------------------------------- |
| `trigger`      | `button` | The trigger [Button](../form/button.md). Only rendered with `trigger`.    |
| `backdrop`     | `div`    | The dimmed backdrop.                                                      |
| `positioner`   | `div`    | Places the panel at its side. Carries `data-side`.                        |
| `root`         | `aside`  | The panel, `.apui-drawer`, `role="dialog"`. Its `data-part` is `content`. |
| `handle`       | `div`    | The drag handle of a bottom sheet. `aria-hidden`.                         |
| `header`       | `div`    | The title, description and close button. Omitted when all are absent.     |
| `title`        | `h2`     | The title.                                                                |
| `description`  | `p`      | The description.                                                          |
| `closeTrigger` | `button` | The icon-only close [Button](../form/button.md).                          |
| `body`         | `div`    | The `children`.                                                           |
| `footer`       | `div`    | The actions row.                                                          |

## Translated text

| Prop         | Default English |
| ------------ | --------------- |
| `closeLabel` | `'Close'`       |

A prop you pass wins. Without it, the default goes through the nearest `TranslationProvider`, which translates it app-wide. See [Translations](../../translations.md).

## Types

```ts
import type {
  DrawerPart,
  DrawerProps,
  DrawerSide,
  DrawerSize,
  DrawerSurface,
} from '@artisanpack-ui/react/layout';
```

| Type            | Description                                                                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `DrawerProps`   | The component's props, including the native attributes of the panel.                                                                            |
| `DrawerSide`    | `'end' \| 'start' \| 'bottom'`                                                                                                                  |
| `DrawerSize`    | `'sm' \| 'md' \| 'lg'`                                                                                                                          |
| `DrawerSurface` | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                                                                      |
| `DrawerPart`    | `'root' \| 'trigger' \| 'backdrop' \| 'positioner' \| 'handle' \| 'header' \| 'title' \| 'description' \| 'closeTrigger' \| 'body' \| 'footer'` |

## Accessibility

| Keys               | Action                                                            |
| ------------------ | ----------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Moves between the controls inside; focus stays in a modal drawer. |
| `Escape`           | Closes the drawer and returns focus to the trigger.               |
| `Enter`, `Space`   | On the trigger, opens the drawer.                                 |

- Focus moves into the drawer on open and is trapped there while it's modal; it returns to the trigger on close.
- The title is linked with `aria-labelledby` and the description with `aria-describedby`. Give every drawer a title, or an `aria-label` when it has none.
- A modal drawer sets `aria-modal`, hides everything else from assistive technology and locks page scroll.
- The side follows the reading direction, and the slide-in comes from that edge. The animation is off under `prefers-reduced-motion`.
- The close button has an accessible name, "Close" by default (translated). Change it with `closeLabel`.
- Don't open a drawer from a drawer.

## Related

- [Drawer in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/drawer): anatomy, tokens and live examples.
- [Dialog](dialog.md) for a centered modal window.
- [AppShell](app-shell.md) for a persistent sidebar.
