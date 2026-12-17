---
title: ErrorState
menu_order: 40
meta_description: The React ErrorState component. Explains what failed and how to recover, with variants, a status numeral, a reference code and focus handling.
---

# ErrorState

Explains what failed, what's safe and how to recover, in place of content that couldn't load. It renders a `<div role="alert">` with an icon tile or a large numeral, a heading, a description, a reference code and recovery actions. Use it for a failed request, an offline state, a missing page or a permission error. For a list of form errors, use [ValidationSummary](../form/validation-summary.md); for an inline message, use an [Alert](alert.md).

```ts
import { ErrorState } from '@artisanpack-ui/react/feedback';
// or
import { ErrorState } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { ErrorState } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function ListingsError({ onRetry }: { onRetry: () => void }) {
  return (
    <ErrorState
      title="We couldn't load your listings"
      description="Your listings are safe. Try again in a moment."
      code="REQ-4F2A"
      actions={<Button onClick={onRetry}>Try again</Button>}
    />
  );
}
```

### Variants

`variant` says what failed. It picks the tile's tint and the default icon.

| Variant     | Default visual      | Use it when                       |
| ----------- | ------------------- | --------------------------------- |
| `request`   | `server-crash` icon | A request failed.                 |
| `offline`   | `wifi-off` icon     | The connection dropped.           |
| `not-found` | `404` numeral       | The page or record doesn't exist. |
| `forbidden` | `lock` icon         | The person can't access it.       |

```tsx
import { ErrorState } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function MissingListing() {
  return (
    <ErrorState
      variant="not-found"
      title="This listing doesn't exist"
      description="It may have been removed or the link is wrong."
      actions={<Button href="/listings">Back to listings</Button>}
    />
  );
}
```

### Numeral and icon

`numeral` shows a large status number, such as `503`, in place of the default icon. An explicit `icon` (a registry name or a node) still shows alongside a numeral. `size="sm"` and `align="start"` work as on [EmptyState](empty-state.md).

```tsx
import { ErrorState } from '@artisanpack-ui/react/feedback';

export function Errors() {
  return (
    <>
      <ErrorState
        numeral="503"
        title="We're down for maintenance"
        description="Back by 04:00 UTC."
      />
      <ErrorState variant="offline" size="sm" align="start" title="You're offline" />
    </>
  );
}
```

### Full-page errors

On a full-page error, set `focusTitle` so focus moves to the title when it renders. The title gets `tabIndex={-1}` and shows the focus ring. Turning `focusTitle` on later focuses the title then.

```tsx
import { ErrorState } from '@artisanpack-ui/react/feedback';

export function NoAccess() {
  return (
    <ErrorState
      focusTitle
      headingLevel={1}
      variant="forbidden"
      title="You don't have access to this workspace"
      description="Ask a workspace owner to invite you."
    />
  );
}
```

`children` replace `description`, as on EmptyState.

## Props

| Prop           | Type                                                   | Default     | Description                                                                                       |
| -------------- | ------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------- |
| `variant`      | `'request' \| 'offline' \| 'not-found' \| 'forbidden'` | `'request'` | What failed. Picks the tint and default icon; `not-found` shows `404`. Emitted as `data-variant`. |
| `size`         | `'sm' \| 'md'`                                         | `'md'`      | `md` for a page or card, `sm` for a panel. Emitted as `data-size`.                                |
| `align`        | `'center' \| 'start'`                                  | `'center'`  | Centered, or aligned to the start edge. Emitted as `data-align`.                                  |
| `icon`         | `ReactNode`                                            | —           | An icon name from the icon registry, or a node. Set explicitly, it shows beside a numeral too.    |
| `numeral`      | `string`                                               | —           | A large status number, such as `'404'` or `'503'`, in place of the default icon.                  |
| `title`        | `ReactNode`                                            | —           | What failed, rendered as a heading.                                                               |
| `description`  | `ReactNode`                                            | —           | What's safe and what to do. `children` override it.                                               |
| `children`     | `ReactNode`                                            | —           | The description, in place of `description`.                                                       |
| `code`         | `string`                                               | —           | A reference people can quote to support.                                                          |
| `actions`      | `ReactNode`                                            | —           | Recovery buttons, such as Try again.                                                              |
| `headingLevel` | `number`                                               | `3`         | The title's heading level, clamped to 1–6.                                                        |
| `focusTitle`   | `boolean`                                              | `false`     | Moves focus to the title when it renders, for a full-page error.                                  |
| `classes`      | `Partial<Record<ErrorStatePart, string>>`              | —           | Extra classes per [part](#parts). `classes.root` merges with `className`.                         |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-error-state` class, and every part carries `data-scope="error-state"` and a `data-part` attribute you can also target in CSS.

| Part          | Element   | Description                                                                          |
| ------------- | --------- | ------------------------------------------------------------------------------------ |
| `root`        | `div`     | The error state, `.apui-error-state`, `role="alert"`.                                |
| `icon`        | `span`    | The icon tile. `aria-hidden`. Not rendered when a numeral replaces the default icon. |
| `numeral`     | `span`    | The large status number. Only rendered with `numeral` or the `not-found` variant.    |
| `title`       | `h1`–`h6` | The heading, at `headingLevel`. Carries `data-focus-title` with `focusTitle`.        |
| `description` | `div`     | The description. Only rendered when there is one.                                    |
| `code`        | `span`    | The reference code. Only rendered with `code`.                                       |
| `actions`     | `div`     | The actions row. Only rendered when there are actions.                               |

## Types

```ts
import type {
  ErrorStatePart,
  ErrorStateProps,
  ErrorStateVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type                | Description                                                                        |
| ------------------- | ---------------------------------------------------------------------------------- |
| `ErrorStateProps`   | The component's props.                                                             |
| `ErrorStateVariant` | `'request' \| 'offline' \| 'not-found' \| 'forbidden'`                             |
| `ErrorStatePart`    | `'root' \| 'icon' \| 'numeral' \| 'title' \| 'description' \| 'code' \| 'actions'` |

`size` and `align` use [`EmptyStateSize` and `EmptyStateAlign`](empty-state.md#types).

## Accessibility

| Keys  | Action                                                                            |
| ----- | --------------------------------------------------------------------------------- |
| `Tab` | Moves through the recovery actions. With `focusTitle`, focus starts on the title. |

- The root is `role="alert"`, so an error that replaces content is announced.
- On a full-page error, set `focusTitle` so focus moves to the title, which shows the focus ring.
- The title is a real heading. Set `headingLevel` so it fits the page outline.
- The icon tile is decorative (`aria-hidden`).
- Say what failed and what's safe, include a reference code people can quote, and don't blame the person.

## Related

- [ErrorState in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/error-state): anatomy, tokens and live examples.
- [EmptyState](empty-state.md) for lists and pages that are empty, not broken.
- [Alert](alert.md) for an inline message about a section.
- [ValidationSummary](../form/validation-summary.md) for a list of form errors.
- [Deprecated components](../deprecated.md) for migrating from `ErrorDisplay`.
