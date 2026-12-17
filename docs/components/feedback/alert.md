---
title: Alert
menu_order: 10
meta_description: The React Alert component. Inline status messages with colors, variants, glass surfaces, actions and a dismiss button, with every prop and part.
---

# Alert

An inline message about the state of a page or section. It renders a `<div>` with a status icon, a title, a description, optional actions and an optional close button. Use it for messages that belong to the content around them, such as a failed save or a billing warning. For brief, non-blocking confirmations, use a [Toast](toast.md).

```ts
import { Alert } from '@artisanpack-ui/react/feedback';
// or
import { Alert } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';

export function PublishedNotice() {
  return (
    <Alert
      color="success"
      title="Listing published"
      description="Cedarwood Estates is now visible in search."
    />
  );
}
```

### Colors and variants

`color` sets the status and picks the default icon: `success` shows `circle-check`, `warning` shows `triangle-alert`, `error` shows `circle-alert`, and every other color shows `info`. `variant` sets the treatment: `soft` tints the background, `outline` suits dense forms, and `solid` is for blocking failures.

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';

export function Alerts() {
  return (
    <>
      <Alert color="info" title="Scheduled maintenance" description="Sunday, 02:00–04:00 UTC." />
      <Alert color="warning" variant="outline" title="Storage almost full" />
      <Alert
        color="error"
        variant="solid"
        title="Payment failed"
        description="Update your card to keep publishing."
      />
    </>
  );
}
```

An `error` alert has `role="alert"`, so screen readers announce it at once. Every other color has `role="status"`.

### Children, icons and actions

`children` replace `description`, so you can write the body as JSX. `actions` takes buttons or links for the row under the text. `icon` takes a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or a node for your own SVG.

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function TrialNotice() {
  return (
    <Alert
      color="warning"
      icon="clock"
      title="Your trial ends in 3 days"
      actions={
        <>
          <Button size="sm" href="/billing">
            Add payment method
          </Button>
          <Button size="sm" variant="ghost" color="neutral">
            Remind me later
          </Button>
        </>
      }
    >
      Add a payment method to keep your listings <strong>live</strong>.
    </Alert>
  );
}
```

### Dismissible

`dismissible` adds a close button. Pressing it hides the alert with the `hidden` attribute and calls `onOpenChange(false)`. The alert keeps this state itself and has no `open` prop, so to show it again, remount it (for example with a new `key`), or render it conditionally from your own state.

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';

export function ImportTip() {
  return (
    <Alert
      dismissible
      color="info"
      title="Import your listings"
      description="Upload a CSV to add many listings at once."
      onOpenChange={() => localStorage.setItem('hide-import-tip', '1')}
    />
  );
}
```

### Glass surfaces

`surface` renders the alert on one of the three glass levels, for alerts that sit over imagery: `glass-subtle` for chrome, `glass` for content and `glass-strong` for overlays. Glass falls back to a solid surface under reduced transparency and in high contrast.

```tsx
import { Alert } from '@artisanpack-ui/react/feedback';

export function PreviewNotice() {
  return <Alert surface="glass" title="Preview mode" description="Changes aren't saved." />;
}
```

## Props

| Prop           | Type                                                                                               | Default                  | Description                                                                                                     |
| -------------- | -------------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `title`        | `ReactNode`                                                                                        | —                        | The headline: what happened.                                                                                    |
| `description`  | `ReactNode`                                                                                        | —                        | Supporting text: what to do next. `children` override it.                                                       |
| `children`     | `ReactNode`                                                                                        | —                        | The description, in place of `description`.                                                                     |
| `color`        | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'neutral'`              | The status. `error` sets `role="alert"`; every other color sets `role="status"`. Emitted as `data-color`.       |
| `variant`      | `'soft' \| 'outline' \| 'solid'`                                                                   | `'soft'`                 | The visual treatment. Emitted as `data-variant`.                                                                |
| `surface`      | `'default' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                                         | `'default'`              | The alert's surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                    |
| `icon`         | `ReactNode`                                                                                        | —                        | An icon name from the icon registry, or a node. Defaults to the color's status icon.                            |
| `actions`      | `ReactNode`                                                                                        | —                        | Buttons or links under the text.                                                                                |
| `dismissible`  | `boolean`                                                                                          | `false`                  | Adds a close button that hides the alert and calls `onOpenChange(false)`.                                       |
| `closeLabel`   | `string`                                                                                           | `'Dismiss'` (translated) | The close button's accessible name.                                                                             |
| `onOpenChange` | `(open: boolean) => void`                                                                          | —                        | Called with `false` when the close button is pressed. The alert has already hidden itself.                      |
| `classes`      | `Partial<Record<AlertPart, string>>`                                                               | —                        | Extra classes per [part](#parts), such as `{ title: 'font-semibold' }`. `classes.root` merges with `className`. |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root. `hidden` is respected: a dismissed alert stays hidden whatever you pass, and `hidden` hides one that hasn't been dismissed.

## Callbacks

| Callback       | Payload         | Description                                                                        |
| -------------- | --------------- | ---------------------------------------------------------------------------------- |
| `onOpenChange` | `open: boolean` | The close button was pressed. Always `false`; the alert has already hidden itself. |

DOM listeners such as `onClick` and `onKeyDown` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-alert` class, and every part carries `data-scope="alert"` and a `data-part` attribute you can also target in CSS.

| Part           | Element  | Description                                                                                           |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `root`         | `div`    | The alert, `.apui-alert`.                                                                             |
| `icon`         | `span`   | The status icon. `aria-hidden`.                                                                       |
| `title`        | `p`      | The headline. Only rendered when there is a title.                                                    |
| `description`  | `div`    | The supporting text. Only rendered when there is a description or `children`.                         |
| `actions`      | `div`    | The actions row. Only rendered when there are actions.                                                |
| `closeTrigger` | `button` | The close [Button](../form/button.md), `data-part="close-trigger"`. Only rendered when `dismissible`. |

## Translated text

| Text                     | Default English | Override     |
| ------------------------ | --------------- | ------------ |
| The close button's label | `Dismiss`       | `closeLabel` |

[`TranslationProvider`](../../translations.md) translates the default app-wide. A prop you pass wins over the catalogue.

## Types

```ts
import type {
  AlertColor,
  AlertPart,
  AlertProps,
  AlertSurface,
  AlertVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type           | Description                                                                   |
| -------------- | ----------------------------------------------------------------------------- |
| `AlertProps`   | The component's props.                                                        |
| `AlertColor`   | The eight semantic colors.                                                    |
| `AlertVariant` | `'soft' \| 'outline' \| 'solid'`                                              |
| `AlertSurface` | `'default' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`                    |
| `AlertPart`    | `'root' \| 'icon' \| 'title' \| 'description' \| 'actions' \| 'closeTrigger'` |

## Accessibility

| Keys              | Action                                          |
| ----------------- | ----------------------------------------------- |
| `Tab`             | Moves through the actions and the close button. |
| `Enter` / `Space` | On the close button, dismisses the alert.       |

- Errors are `role="alert"` and announced at once; every other color is `role="status"` and announced politely.
- The icon is decorative (`aria-hidden`). The title and description carry the meaning, never color alone. There's no colored side border.
- The close button has an accessible name, `Dismiss` by default. Change it with `closeLabel`.
- Text keeps a 4.5:1 contrast ratio on every variant and surface, in every theme. In high contrast the soft alert gets an edge.
- The icon, actions and close button mirror in right-to-left layouts.
- Dismissing removes the focused close button. Move focus somewhere sensible in `onOpenChange`.

## Related

- [Alert in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/alert): anatomy, tokens and live examples.
- [Toast](toast.md) for brief, non-blocking messages.
- [ErrorState](error-state.md) for content that failed to load.
- [ValidationSummary](../form/validation-summary.md) for a list of form errors.
- [Deprecated components](../deprecated.md) for migrating from `ErrorDisplay`.
