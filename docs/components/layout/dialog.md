---
title: Dialog
menu_order: 70
meta_description: The React Dialog component. A modal window with focus trap, controlled open state, confirmations and every prop, callback and part.
---

# Dialog

A modal window for a focused task or a confirmation. While it's open, focus is trapped inside, page scroll is locked and the rest of the page is hidden from assistive technology. Escape, the close button and (for a modal dialog) the backdrop close it, and focus returns to the trigger. It replaces the deprecated `Modal`.

```ts
import { Dialog } from '@artisanpack-ui/react/layout';
// or
import { Dialog } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Button, Input } from '@artisanpack-ui/react/form';
import { Dialog } from '@artisanpack-ui/react/layout';

export function InviteMember() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger="Invite member"
      title="Invite member"
      description="They'll get an email with a link to join the project."
      footer={
        <>
          <Button variant="outline" color="neutral" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>Send invite</Button>
        </>
      }
    >
      <Input type="email" label="Email" />
    </Dialog>
  );
}
```

`title`, `description`, `icon`, `footer` and `trigger` are props that take any node; `children` is the body. The header, body and footer each render only with content.

### Opening without a trigger

`trigger` renders an outline neutral [Button](../form/button.md) that opens the dialog. Leave it out to open the dialog from anywhere by setting `open`:

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Dialog } from '@artisanpack-ui/react/layout';

export function EditProfile() {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <Button onClick={() => setEditing(true)}>Edit profile</Button>
      <Dialog open={editing} onOpenChange={setEditing} title="Edit profile">
        Your name, photo and time zone.
      </Dialog>
    </>
  );
}
```

### Controlled and uncontrolled

When you pass `open`, the dialog is controlled: it calls `onOpenChange` when it wants to open or close, and shows only what `open` says. A parent that ignores the change keeps the dialog where it is. Without `open`, the dialog keeps its own state, starting from `defaultOpen`, and still calls `onOpenChange`.

### Confirmations

Use `role="alertdialog"` for confirmations that interrupt. The backdrop doesn't close an alert dialog, and focus starts on the close button. `color` tints the header `icon`.

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';
import { Dialog } from '@artisanpack-ui/react/layout';

export function DeleteListing({ onDelete }: { onDelete: () => void }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Button color="error" variant="soft" onClick={() => setConfirmOpen(true)}>
        Delete listing
      </Button>
      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        role="alertdialog"
        size="sm"
        color="error"
        icon="trash"
        title="Delete Cedarwood Estates?"
        description="The listing and its 3 open offers will be removed. This can't be undone."
        footer={
          <>
            <Button variant="outline" color="neutral" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              color="error"
              onClick={() => {
                setConfirmOpen(false);
                onDelete();
              }}
            >
              Delete listing
            </Button>
          </>
        }
      />
    </>
  );
}
```

### Sizes and surfaces

`size` sets the panel's width: `sm` (360px), `md` (the `--apui-dialog-width` token, 480px) or `lg` (640px). `surface` is `overlay` (the default) or one of three glass levels: `glass-subtle` for chrome over imagery, `glass` for content and `glass-strong`, which blurs harder. Glass falls back to the overlay surface under reduced transparency and in high contrast mode.

```tsx
import { Dialog } from '@artisanpack-ui/react/layout';

export function ActivityDialog() {
  return (
    <Dialog trigger="Activity" size="lg" surface="glass" title="Activity">
      Every change to this listing in the last 30 days.
    </Dialog>
  );
}
```

### Non-modal and in-place rendering

`modal={false}` drops the focus trap, scroll lock and `aria-modal`, and clicking outside no longer closes it. `portal={false}` renders the backdrop and panel where the Dialog is declared instead of in a React portal at the end of `<body>`.

### Untitled dialogs

The title names the panel. Without a title, pass an `aria-label`; it becomes the panel's accessible name.

```tsx
import { useState } from 'react';
import { Dialog } from '@artisanpack-ui/react/layout';

export function ImagePreview() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger="Preview"
      aria-label="Image preview"
      hideClose
    >
      <img src="/images/q3.jpg" alt="Revenue chart for Q3" />
    </Dialog>
  );
}
```

## Props

| Prop           | Type                                                                                               | Default               | Description                                                                                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                                                                                          | —                     | Whether it's open (controlled). Pair it with `onOpenChange`. Emitted as `data-state` on every part.                                                                               |
| `defaultOpen`  | `boolean`                                                                                          | `false`               | The initial state of an uncontrolled dialog.                                                                                                                                      |
| `onOpenChange` | `(open: boolean) => void`                                                                          | —                     | Called when the dialog opens or closes itself: the trigger, Escape, the backdrop (modal dialogs only) or the close button.                                                        |
| `size`         | `'sm' \| 'md' \| 'lg'`                                                                             | `'md'`                | The panel's width: 360px, `--apui-dialog-width` (480px) or 640px. Emitted as `data-size`.                                                                                         |
| `role`         | `'dialog' \| 'alertdialog'`                                                                        | `'dialog'`            | `alertdialog` for interrupting confirmations: the backdrop doesn't close it, and focus starts on the close button.                                                                |
| `surface`      | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                         | `'overlay'`           | The panel's surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                                                                                      |
| `color`        | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | —                     | Tints the header icon, for confirmations. Emitted as `data-color`.                                                                                                                |
| `icon`         | `ReactNode`                                                                                        | —                     | An icon name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or your own node, shown in a tinted circle before the title. |
| `title`        | `ReactNode`                                                                                        | —                     | The heading (an `<h2>`) and the panel's accessible name.                                                                                                                          |
| `description`  | `ReactNode`                                                                                        | —                     | Supporting text under the title, linked with `aria-describedby`.                                                                                                                  |
| `footer`       | `ReactNode`                                                                                        | —                     | The actions row. Name the confirm action ("Delete listing"), not "OK".                                                                                                            |
| `trigger`      | `ReactNode`                                                                                        | —                     | Content for a trigger button that opens the dialog. Without it, open the dialog through `open`.                                                                                   |
| `modal`        | `boolean`                                                                                          | `true`                | Traps focus, locks scroll and hides the rest of the page from assistive technology. Sets `aria-modal`.                                                                            |
| `portal`       | `boolean`                                                                                          | `true`                | Renders the backdrop and panel at the end of `<body>` in a React portal. Off renders them in place.                                                                               |
| `hideClose`    | `boolean`                                                                                          | `false`               | Hides the close button in the header. Escape still closes the dialog.                                                                                                             |
| `closeLabel`   | `string`                                                                                           | `'Close'`, translated | The close button's accessible name.                                                                                                                                               |
| `classes`      | `Partial<Record<DialogPart, string>>`                                                              | —                     | Extra classes per [part](#parts), such as `{ header: '…', body: '…' }`. `classes.root` (the panel) merges with `className`.                                                       |
| `children`     | `ReactNode`                                                                                        | —                     | The body. The body part is omitted when it's empty.                                                                                                                               |

`className`, `style`, `aria-label`, the `ref` and every other native `<div>` attribute go to the panel (`.apui-dialog`), not the trigger. The panel renders, hidden, while the dialog is closed, so the ref is set even then. The native `title` and `role` attributes are replaced by the props of the same name.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

Setting `open` doesn't call `onOpenChange`. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback       | Payload   | Description                                                                                       |
| -------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `onOpenChange` | `boolean` | The dialog opened or closed itself (trigger, Escape, backdrop on modal dialogs, or close button). |

Native listeners such as `onKeyDown` go to the panel, and run alongside the dialog's own.

## Parts

Pass extra classes to a part with `classes`. The panel is the root: it carries the `.apui-dialog` class. The other parts carry a `data-part` attribute (with `data-scope="dialog"`), so you can also target them in CSS.

| Part           | Element  | Description                                                                                       |
| -------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `trigger`      | `button` | The trigger [Button](../form/button.md). Only rendered with `trigger`.                            |
| `backdrop`     | `div`    | The dimmed backdrop.                                                                              |
| `positioner`   | `div`    | Centers the panel.                                                                                |
| `root`         | `div`    | The panel, `.apui-dialog`, `role="dialog"` or `role="alertdialog"`. Its `data-part` is `content`. |
| `header`       | `div`    | The icon, title, description and close button. Omitted when all are absent.                       |
| `icon`         | `span`   | The tinted header icon. `aria-hidden`.                                                            |
| `title`        | `h2`     | The title.                                                                                        |
| `description`  | `p`      | The description.                                                                                  |
| `closeTrigger` | `button` | The icon-only close [Button](../form/button.md).                                                  |
| `body`         | `div`    | The `children`.                                                                                   |
| `footer`       | `div`    | The actions row.                                                                                  |

## Translated text

| Prop         | Default English |
| ------------ | --------------- |
| `closeLabel` | `'Close'`       |

A prop you pass wins. Without it, the default goes through the nearest `TranslationProvider`, which translates it app-wide. See [Translations](../../translations.md).

## Types

```ts
import type {
  DialogColor,
  DialogPart,
  DialogProps,
  DialogRole,
  DialogSize,
  DialogSurface,
} from '@artisanpack-ui/react/layout';
```

| Type            | Description                                                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `DialogProps`   | The component's props, including the native `<div>` attributes of the panel.                                                                  |
| `DialogSize`    | `'sm' \| 'md' \| 'lg'`                                                                                                                        |
| `DialogRole`    | `'dialog' \| 'alertdialog'`                                                                                                                   |
| `DialogSurface` | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                                                                    |
| `DialogColor`   | The eight semantic colors: `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'`.                |
| `DialogPart`    | `'root' \| 'trigger' \| 'backdrop' \| 'positioner' \| 'header' \| 'icon' \| 'title' \| 'description' \| 'closeTrigger' \| 'body' \| 'footer'` |

## Accessibility

| Keys               | Action                                                        |
| ------------------ | ------------------------------------------------------------- |
| `Tab`, `Shift+Tab` | Moves between the controls inside; focus stays in the dialog. |
| `Escape`           | Closes the dialog and returns focus to the trigger.           |
| `Enter`, `Space`   | On the trigger, opens the dialog.                             |

- Focus moves into the dialog on open and is trapped there while it's modal; it returns to the trigger on close.
- The title is linked with `aria-labelledby` and the description with `aria-describedby`. Give every dialog a title, or an `aria-label` when it has none.
- A modal dialog sets `aria-modal`, hides everything else from assistive technology and locks page scroll.
- Destructive confirmations use `role="alertdialog"`: the backdrop doesn't close them.
- The close button has an accessible name, "Close" by default (translated). Change it with `closeLabel`.
- Text keeps 4.5:1 and the panel's edge 3:1 on every surface, glass included. Glass falls back to the overlay surface under `prefers-reduced-transparency` and in high contrast mode.

## Related

- [Dialog in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/dialog): anatomy, tokens and live examples.
- [Drawer](drawer.md) for a panel that slides in from an edge.
- [Popover](popover.md) for non-modal content anchored to a trigger.
- [Deprecated components](../deprecated.md) for migrating from `Modal`.
