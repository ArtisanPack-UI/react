---
title: Toast
menu_order: 100
meta_description: The React Toast, Toaster, toast and createToaster API. Timed, stacked notifications created from data, with every prop, option and method.
---

# Toast

A brief, non-blocking message, such as "Listing saved". Render one `Toaster` on the page, then show toasts from data with `toast.create()`. They stack at the bottom end of the viewport, time out after 5 seconds (paused on hover and focus), and a toast with an action stays until it's used or closed. Rendered on its own, a `Toast` is static: use that for docs, an inline status or a test fixture.

Toasts are never the only place an error is reported. For blocking errors, use an [Alert](alert.md).

```ts
import { Toast, Toaster, createToaster, toast } from '@artisanpack-ui/react/feedback';
// or
import { Toast, Toaster, createToaster, toast } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Toaster, toast } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function App() {
  return (
    <>
      <Button
        onClick={() =>
          toast.create({ title: 'Listing saved', description: 'Live now.', color: 'success' })
        }
      >
        Save
      </Button>
      <Toaster />
    </>
  );
}
```

Render the `Toaster` once, usually in your root layout. `toast` is a module-level object, so you can call `toast.create()` from any component, hook, store or plain module, including code outside React. Toasts created before the `Toaster` mounts wait in the store and show as soon as it does.

### Colors and variants

`color` tints the icon and picks the default status icon. An `error` toast is `role="alert"` and announced at once; every other color is announced politely by the region. `variant: 'inverse'` uses the inverse surface for a toast that must stand out, and `surface` renders it on one of the glass levels (`glass-subtle`, `glass`, `glass-strong`).

```ts
import { toast } from '@artisanpack-ui/react/feedback';

toast.create({ title: 'Upload failed', description: 'The file is over 10 MB.', color: 'error' });
toast.create({ title: 'Storage almost full', color: 'warning', variant: 'inverse' });
toast.create({ title: 'Theme updated', surface: 'glass', icon: 'contrast' });
```

### Actions

A toast takes one action button. Pressing it runs `onClick` and dismisses the toast. A toast with an action doesn't dismiss itself, so people have time to use it.

```ts
import { toast } from '@artisanpack-ui/react/feedback';

declare function restoreListing(): void;

toast.create({
  title: 'Listing archived',
  description: 'Cedarwood Estates is hidden from search.',
  action: { label: 'Undo', onClick: () => restoreListing() },
});
```

### Duration

`duration` is the number of milliseconds before the toast dismisses itself. The timer pauses while the region is hovered or focused. `0` keeps the toast until it's closed. Without `duration`, the `Toaster`'s `duration` applies (5000 by default).

```ts
import { toast } from '@artisanpack-ui/react/feedback';

toast.create({ title: 'Copied', duration: 2000 });
toast.create({ title: 'Your export is ready', duration: 0 });
```

`hideClose: true` hides the close button. Keep it for toasts that time out; a sticky toast without a close button can only be dismissed by its action or `Escape`.

### Updating and dismissing

`create()` returns the toast's id. Pass it to `update()` to change the toast in place; only the options you give change, and the toast keeps the duration it was created with unless you pass a new one. Creating a toast with the id of one that's showing updates that toast instead of adding another.

```ts
import { toast } from '@artisanpack-ui/react/feedback';

declare function uploadPhotos(): Promise<void>;

export async function upload() {
  const id = toast.create({ title: 'Uploading photos…', duration: 0, hideClose: true });

  try {
    await uploadPhotos();
    toast.update(id, {
      title: 'Photos uploaded',
      color: 'success',
      duration: 4000,
      hideClose: false,
    });
  } catch {
    toast.update(id, { title: 'Upload failed', color: 'error', hideClose: false });
  }
}
```

There's no promise helper; the pattern above covers loading, success and failure. `dismiss(id)` closes one toast with its exit transition and `remove(id)` drops it at once. Call either without an id to clear every toast.

```ts
import { toast } from '@artisanpack-ui/react/feedback';

const id = toast.create({ title: 'Draft saved' });
toast.dismiss(id);
toast.dismiss();
```

### Placement and region options

The `Toaster` props set the region's placement and defaults. `start` and `end` follow the text direction, so `bottom-end` is the bottom right in a left-to-right layout and the bottom left in a right-to-left one.

```tsx
import { Toaster } from '@artisanpack-ui/react/feedback';

export function Notifications() {
  return <Toaster placement="top-end" max={3} duration={8000} offsets="24px" />;
}
```

The options apply while the `Toaster` is mounted and follow its props when they change. Unmounting it restores the previous settings. A `Toaster` without `duration` leaves the current default duration alone.

### One region per toaster

Only one `Toaster` renders a given toaster. If you render a second `Toaster` for the same toaster, it renders nothing, with a development warning, while the first is mounted, and takes over when the first unmounts. So each toast appears once. The `Toaster` claims its toaster in a layout effect on the client, so server rendering is safe: nothing renders on the server.

### Separate toasters

`createToaster()` makes an independent toaster, for example a second region in an editor pane. Render it with the `toaster` prop and call its methods instead of `toast`'s. Give it a different `placement` from the default region: Zag keys a region by its placement.

```tsx
import { Toaster, createToaster } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

const editorToasts = createToaster({ placement: 'top', max: 2, hotkey: ['altKey', 'KeyE'] });

export function Editor() {
  return (
    <>
      <Button onClick={() => editorToasts.create({ title: 'Draft saved' })}>Save draft</Button>
      <Toaster toaster={editorToasts} label="Editor notifications" />
    </>
  );
}
```

A custom toaster takes its duration from `createToaster()`; the `Toaster`'s `duration` prop applies only to the default `toast`. `placement`, `max`, `gap` and `offsets` on the `Toaster` still override the custom toaster's own while it's mounted. `toast.create()` never reaches a custom toaster.

### A standalone toast

On its own, `Toast` renders the same markup with no timer and no region, on the server too. Its close button calls `onOpenChange(false)`; hiding it is up to you. `actions` takes any nodes.

```tsx
import { useState } from 'react';
import { Toast } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function ArchivedNotice() {
  const [open, setOpen] = useState(true);

  return open ? (
    <Toast
      variant="inverse"
      title="Listing archived"
      onOpenChange={setOpen}
      actions={
        <Button size="sm" variant="outline" color="neutral">
          Undo
        </Button>
      }
    />
  ) : null;
}
```

## Props

The props of the standalone `Toast`. For timed toasts, see [Toast options](#toast-options).

| Prop           | Type                                                                                               | Default                               | Description                                                                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `ReactNode`                                                                                        | —                                     | The message, linked with `aria-labelledby`.                                                                                                                               |
| `description`  | `ReactNode`                                                                                        | —                                     | Supporting text, linked with `aria-describedby`.                                                                                                                          |
| `color`        | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'neutral'`                           | Tints the icon. `error` makes the toast `role="alert"`. Emitted as `data-color`.                                                                                          |
| `variant`      | `'default' \| 'inverse'`                                                                           | `'default'`                           | `inverse` uses the inverse surface. Emitted as `data-variant`.                                                                                                            |
| `surface`      | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                         | `'overlay'`                           | The toast's surface. Glass falls back to overlay under reduced transparency and in high contrast. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2. |
| `icon`         | `ReactNode`                                                                                        | —                                     | An icon name from the icon registry, or a node. Defaults to the color's status icon: `circle-check`, `triangle-alert`, `circle-alert` or `info`.                          |
| `actions`      | `ReactNode`                                                                                        | —                                     | Buttons under the text, such as Undo.                                                                                                                                     |
| `hideClose`    | `boolean`                                                                                          | `false`                               | Hides the close button.                                                                                                                                                   |
| `closeLabel`   | `string`                                                                                           | `'Dismiss notification'` (translated) | The close button's accessible name.                                                                                                                                       |
| `onOpenChange` | `(open: boolean) => void`                                                                          | —                                     | Called with `false` when the close button is pressed. Hiding the toast is the owner's job.                                                                                |
| `classes`      | `Partial<Record<ToastPart, string>>`                                                               | —                                     | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                                                                 |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. The toast's own `id`, `role`, `aria-labelledby` and `aria-describedby` are set after yours, so passing those has no effect.

## Callbacks

| Callback       | Payload         | Description                                                                                 |
| -------------- | --------------- | ------------------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The close button was pressed. Always `false`. Hiding a standalone toast is the owner's job. |

DOM listeners such as `onClick` go to the root `<div>`. Toasts in a `Toaster` have no callbacks of their own: use the action's `onClick`.

## Parts

Pass extra classes to a part with `classes`, on `Toast` or on `Toaster` for every toast it shows. The root carries the `.apui-toast` class, and every part carries `data-scope="toast"` and a `data-part` attribute you can also target in CSS.

| Part           | Element  | Description                                                                |
| -------------- | -------- | -------------------------------------------------------------------------- |
| `root`         | `div`    | The toast, `.apui-toast`. `role="status"`, or `role="alert"` for an error. |
| `icon`         | `span`   | The status icon. `aria-hidden`.                                            |
| `title`        | `p`      | The message. Only rendered when there is a title.                          |
| `description`  | `p`      | The supporting text. Only rendered when there is a description.            |
| `actions`      | `div`    | The actions row. Only rendered when there are actions.                     |
| `closeTrigger` | `button` | The close [Button](../form/button.md), `data-part="close-trigger"`.        |

In a `Toaster`, the action is a [Button](../form/button.md) with `data-part="action-trigger"` inside the `actions` part. It takes no classes; target it in CSS.

## Toaster

The toast region: a labelled `aria-live` landmark at the end of `document.body` (a portal) that shows a toaster's toasts, newest first, stacked and timed, paused on hover and focus.

### Toaster props

| Prop         | Type                                                                              | Default                               | Description                                                                                                  |
| ------------ | --------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `placement`  | `'top-start' \| 'top' \| 'top-end' \| 'bottom-start' \| 'bottom' \| 'bottom-end'` | `'bottom-end'`                        | Where the region sits. `start` and `end` follow the text direction.                                          |
| `max`        | `number`                                                                          | `5`                                   | At most this many toasts show at once; the rest queue.                                                       |
| `gap`        | `number`                                                                          | `8`                                   | Space between toasts, in px.                                                                                 |
| `duration`   | `number`                                                                          | `5000`                                | Milliseconds before a toast without its own `duration` dismisses itself. `0` keeps it. Default `toast` only. |
| `offsets`    | `string`                                                                          | `'16px'`                              | Distance from the viewport edge.                                                                             |
| `toaster`    | `ToasterInstance`                                                                 | `toast`                               | A toaster from `createToaster()` to render instead of the default.                                           |
| `label`      | `string`                                                                          | `'Notifications'` (translated)        | The region's accessible name.                                                                                |
| `closeLabel` | `string`                                                                          | `'Dismiss notification'` (translated) | Each toast's close button name.                                                                              |
| `classes`    | `Partial<Record<ToastPart, string>>`                                              | —                                     | Extra classes for each toast's [parts](#parts).                                                              |

`className`, `style` and every other native `<div>` attribute go to the region. `Toaster` doesn't forward a ref and takes no `children`; each toast's content comes from its data.

### Toaster parts

| Part    | Element | Description                                                                                                                                         |
| ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `group` | `div`   | The region, `data-scope="toast"` `data-part="group"`, `role="region"` with `aria-live="polite"` and `label` as its name. Style it with `className`. |

Each toast inside it uses the [Toast parts](#parts).

## toast

The default toaster, a `ToasterInstance`. A `Toaster` without a `toaster` prop renders it.

| Member    | Signature                                       | Description                                                                                                                                   |
| --------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `create`  | `(options: ToastOptions) => string`             | Adds a toast and returns its id. Without `duration`, it takes the `Toaster`'s. With the id of a toast that's showing, updates that toast.     |
| `update`  | `(id: string, options: ToastOptions) => string` | Updates a toast in place. Only the options given change; `color`, `variant`, `surface` and `icon` merge with the toast's own. Returns the id. |
| `dismiss` | `(id?: string) => void`                         | Dismisses one toast with its exit transition, or every toast without an id.                                                                   |
| `remove`  | `(id?: string) => void`                         | Removes one toast at once, without the exit transition, or every toast without an id.                                                         |
| `store`   | `ToastStore` (read-only)                        | The underlying Zag toast store. For advanced use, such as reading the visible toasts.                                                         |

```ts
import { toast } from '@artisanpack-ui/react/feedback';

const id = toast.create({ title: 'Listing saved', color: 'success' });
toast.update(id, { description: 'Live now.' });
toast.dismiss(id);
```

## createToaster

```ts
function createToaster(options?: ToasterOptions): ToasterInstance;
```

Creates an independent toaster with the same `create`, `update`, `dismiss`, `remove` and `store` members as `toast`. Render it with `<Toaster toaster={…} />`. It's re-exported from `@artisanpack-ui/behavior/react`.

| Option      | Type                                                                              | Default              | Description                                                                             |
| ----------- | --------------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------- |
| `placement` | `'top-start' \| 'top' \| 'top-end' \| 'bottom-start' \| 'bottom' \| 'bottom-end'` | `'bottom-end'`       | Where the region sits.                                                                  |
| `max`       | `number`                                                                          | `5`                  | At most this many show at once; the rest queue.                                         |
| `gap`       | `number`                                                                          | `8`                  | Space between toasts, in px.                                                            |
| `offsets`   | `string`                                                                          | `'16px'`             | Distance from the viewport edge.                                                        |
| `duration`  | `number`                                                                          | `5000`               | Milliseconds before a toast without its own `duration` dismisses itself.                |
| `hotkey`    | `string[]`                                                                        | `['altKey', 'KeyT']` | Keys that move focus to the region. Only settable here; `Toaster` has no `hotkey` prop. |

Returns a `ToasterInstance`. Create it at module level (or once, with `useState`), not on every render.

## Toast options

What `toast.create()` and `update()` take (`ToastOptions`).

| Option        | Type                                                                                               | Default                | Description                                                                                                     |
| ------------- | -------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                                                                                           | generated              | Reusing the id of a showing toast updates it instead of adding one.                                             |
| `title`       | `string`                                                                                           | —                      | The message.                                                                                                    |
| `description` | `string`                                                                                           | —                      | Supporting text.                                                                                                |
| `color`       | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'neutral'`            | Tints the icon. `error` makes the toast an alert. `success`, `warning` and `error` also set the queue priority. |
| `variant`     | `'default' \| 'inverse'`                                                                           | `'default'`            | `inverse` uses the inverse surface.                                                                             |
| `surface`     | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                         | `'overlay'`            | The toast's surface.                                                                                            |
| `icon`        | `string`                                                                                           | —                      | An icon name from the icon registry. Defaults to the color's status icon.                                       |
| `duration`    | `number`                                                                                           | the toaster's (`5000`) | Milliseconds before it dismisses itself, paused on hover and focus. `0` keeps it.                               |
| `action`      | `{ label: string; onClick?: () => void }`                                                          | —                      | One action button. Pressing it runs `onClick` and dismisses the toast. A toast with an action never times out.  |
| `hideClose`   | `boolean`                                                                                          | `false`                | Hides the close button.                                                                                         |

Titles and descriptions created from data are strings. For rich content, render a standalone `Toast`.

## Translated text

| Text                      | Default English        | Override                             |
| ------------------------- | ---------------------- | ------------------------------------ |
| The region's name         | `Notifications`        | `Toaster`'s `label`                  |
| Each toast's close button | `Dismiss notification` | `closeLabel` on `Toast` or `Toaster` |

[`TranslationProvider`](../../translations.md) translates the defaults app-wide. A prop you pass wins over the catalogue. Toast titles and descriptions are your own text; translate them before you create the toast.

## Types

```ts
import type {
  ToastColor,
  ToasterInstance,
  ToasterOptions,
  ToasterProps,
  ToastOptions,
  ToastPart,
  ToastPlacement,
  ToastProps,
  ToastSurface,
  ToastVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type              | Description                                                                   |
| ----------------- | ----------------------------------------------------------------------------- |
| `ToastProps`      | The standalone `Toast`'s props.                                               |
| `ToastColor`      | The eight semantic colors.                                                    |
| `ToastVariant`    | `'default' \| 'inverse'`                                                      |
| `ToastSurface`    | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                    |
| `ToastPart`       | `'root' \| 'icon' \| 'title' \| 'description' \| 'actions' \| 'closeTrigger'` |
| `ToasterProps`    | The `Toaster`'s props.                                                        |
| `ToastPlacement`  | The six placements.                                                           |
| `ToasterInstance` | A toaster: `toast`, or the return value of `createToaster()`.                 |
| `ToasterOptions`  | The options `createToaster()` takes.                                          |
| `ToastOptions`    | One toast as data, as `create()` and `update()` take it.                      |

## Accessibility

| Keys        | Action                                                                            |
| ----------- | --------------------------------------------------------------------------------- |
| `Alt` + `T` | Moves focus to the toaster's region (change it with `createToaster({ hotkey })`). |
| `Tab`       | Moves through the toasts' actions and close buttons.                              |
| `Escape`    | On a toast in a `Toaster`, dismisses it.                                          |

- The region is a labelled landmark (`role="region"`, "Notifications" by default) with `aria-live="polite"`. An error toast is `role="alert"` and announced at once.
- A toast times out after its duration, paused while the region is hovered or focused. `duration: 0` keeps it.
- Toasts with actions don't dismiss themselves, so people have time to use them (WCAG 2.2.1).
- Never report an error only in a toast. Blocking errors belong in an [Alert](alert.md).
- The close button has an accessible name, "Dismiss notification" by default. Change it with `closeLabel`.
- Text keeps a 4.5:1 contrast ratio on the overlay, inverse and glass surfaces.
- The region sits at the bottom end of the viewport and mirrors in right-to-left layouts.

## Related

- [Toast in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/toast): anatomy, tokens and live examples.
- [Alert](alert.md) for messages that belong in the page.
- [Announcer](announcer.md) for status messages with no visible toast.
- [Hooks and Utilities](../../utilities.md#toasts) for the toast functions at a glance.
- [Deprecated components](../deprecated.md) for migrating from `ToastProvider`, `ToastMessage` and `useToast`.
