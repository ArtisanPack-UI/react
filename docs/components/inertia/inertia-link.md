---
title: InertiaLink
menu_order: 50
meta_description: The React InertiaLink component. Inertia's Link with icons, a loading state and optional design-system Button styling.
---

# InertiaLink

Inertia's `<Link>` with icons, a loading state and, with `asButton`, the design-system [Button](../form/button.md) look. It takes all of Inertia's Link props, so it makes an Inertia visit with any method and visit option. Use it for links between pages of an Inertia app, and with `asButton` for a call to action that navigates, such as "New user".

```ts
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';
// or
import { InertiaLink } from '@artisanpack-ui/react-laravel';
```

## Usage

```tsx
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';

export function Nav() {
  return (
    <p>
      Back to the <InertiaLink href="/dashboard">dashboard</InertiaLink>.
    </p>
  );
}
```

Without `asButton` it's a plain link with no classes of its own. Style it yourself, or see [Link](../navigation/link.md) for the design-system link styles on a plain anchor.

### As a button

`asButton` renders the Button markup on the link: `.apui-button` with `data-variant`, `data-color` and `data-size`, and the Button's `icon`, `label`, `iconEnd` and `spinner` parts. `@artisanpack-ui/css` styles it like a [Button](../form/button.md), and it still navigates with Inertia.

```tsx
import { Icon } from '@artisanpack-ui/react';
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';

export function UsersToolbar() {
  return (
    <>
      <InertiaLink href="/users/create" asButton color="primary" icon={<Icon name="plus" />}>
        New user
      </InertiaLink>
      <InertiaLink href="/users/export" asButton variant="outline" color="neutral" size="sm">
        Export
      </InertiaLink>
    </>
  );
}
```

`color` defaults to `'primary'`, `variant` to `'solid'` and `size` to `'md'`. The 1.x colors `'ghost'` and `'outline'` still work: they give a neutral ghost or outline button. An explicit `variant` wins over the one they imply.

### Loading

`loading` shows a spinner, sets `aria-busy` and `aria-disabled`, takes the link out of the Tab order and ignores clicks. On a plain link the spinner takes the icon's place; with `asButton` it's the Button's `spinner` part.

```tsx
import { useState } from 'react';
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';

export function SettingsLink() {
  const [isNavigating, setIsNavigating] = useState(false);

  return (
    <InertiaLink
      href="/settings"
      asButton
      variant="outline"
      color="neutral"
      loading={isNavigating}
      onStart={() => setIsNavigating(true)}
      onFinish={() => setIsNavigating(false)}
    >
      Settings
    </InertiaLink>
  );
}
```

### Visit options

Every Inertia Link prop passes through: `method`, `data`, `headers`, `replace`, `preserveScroll`, `preserveState`, `only`, `except`, `prefetch`, `as`, the visit callbacks and the rest. For a non-GET visit, such as signing out, render a button with Inertia's `as`:

```tsx
import { InertiaLink } from '@artisanpack-ui/react-laravel/navigation';

export function SignOut() {
  return (
    <InertiaLink href="/logout" method="post" as="button" asButton variant="ghost" color="neutral">
      Sign out
    </InertiaLink>
  );
}
```

## Props

InertiaLink takes every prop of [Inertia's `Link`](https://inertiajs.com/links) except `size` and `color`, which it replaces with the Button's. It doesn't take the design-system [Link](../navigation/link.md)'s props (`tone`, `standalone`, `external`, `leadingIcon`, …).

| Prop        | Type                                                  | Default     | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ----------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `href`      | `string \| UrlMethodPair`                             | —           | Inertia's. Where the visit goes: a URL, or a `{ url, method }` pair such as a Wayfinder route. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used. A `mailto`, `tel` or `sms` URL renders a plain anchor, without Inertia, so the browser opens the mail, phone or messaging app; Inertia's visit options don't apply to it. An `http` or `https` URL needs its `//host` (`https://example.com`). With any other `href` it renders an anchor without an `href`, which doesn't navigate: another scheme, such as `javascript:`; a URL Inertia would rewrite into another scheme or host, in any Inertia 2.x or 3.x release, such as `foo/../javascript:alert(1)`, `../javascript:alert(1)` (before Inertia 2.0.15), `HTTPS://evil.com/javascript:alert(1)` (Inertia 2.0.8 and earlier) or `https:/javascript:alert(1)`; or a URL that doesn't parse, such as `https://exa mple.com`. |
| `asButton`  | `boolean`                                             | `false`     | Renders the design-system Button markup on the link.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `color`     | `InertiaLinkColor`                                    | `'primary'` | The Button color, with `asButton`: a `ButtonColor`, or the 1.x `'ghost'` and `'outline'` (a neutral ghost or outline button).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `variant`   | `'solid' \| 'soft' \| 'outline' \| 'ghost' \| 'link'` | `'solid'`   | The Button treatment, with `asButton`. Wins over the variant `'ghost'` or `'outline'` color implies.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `size`      | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                | `'md'`      | The Button height, with `asButton`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `icon`      | `ReactNode`                                           | —           | An icon node before the label.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `iconRight` | `ReactNode`                                           | —           | An icon node after the label.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `loading`   | `boolean`                                             | `false`     | Shows a spinner, sets `aria-busy` and `aria-disabled`, removes the link from the Tab order and ignores clicks.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `children`  | `ReactNode`                                           | —           | The link text. With `asButton` it's wrapped in the Button's `label` part.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

`className` goes to the rendered element, after `apui-button` with `asButton`. The ref points at the `<a>` (or the element Inertia's `as` renders). Other attributes (`aria-*`, `data-*`, `target`) and Inertia's props go to Inertia's Link. Since they're spread last, an explicit `tabIndex`, `aria-busy` or `aria-disabled` overrides the ones `loading` sets.

## Callbacks

InertiaLink has no callbacks of its own. `onClick` runs as usual, except while `loading`, when the click is prevented, stopped and not passed on. Inertia's visit callbacks (`onBefore`, `onStart`, `onProgress`, `onSuccess`, `onError`, `onFinish`, `onCancel`) pass through to Inertia's Link.

## Parts

Without `asButton`, InertiaLink has no parts: the icons are `<span aria-hidden="true">` before and after the children, and the loading spinner is a [Loading](../feedback/loading.md) spinner.

With `asButton`, the root has the `.apui-button` class and the Button's parts:

| Part      | Element  | Description                                                  |
| --------- | -------- | ------------------------------------------------------------ |
| `root`    | `<a>`    | The link, with `data-variant`, `data-color` and `data-size`. |
| `icon`    | `<span>` | The `icon` node. Hidden from screen readers.                 |
| `label`   | `<span>` | The children.                                                |
| `iconEnd` | `<span>` | The `iconRight` node. Hidden from screen readers.            |
| `spinner` | `<span>` | Shown while `loading`. Hidden from screen readers.           |

Each part carries `data-scope="button"` and `data-part`. InertiaLink has no `classes` prop: target the parts with `[data-part]` selectors, and the root with `className`.

## Types

```ts
import type { InertiaLinkColor, InertiaLinkProps } from '@artisanpack-ui/react-laravel/navigation';
```

| Type               | Description                                                      |
| ------------------ | ---------------------------------------------------------------- |
| `InertiaLinkProps` | The component's props: Inertia's Link props, and the ones above. |
| `InertiaLinkColor` | `ButtonColor \| 'ghost' \| 'outline'`: the colors `color` takes. |

`ButtonColor`, `ButtonVariant` and `ButtonSize` are exported from `@artisanpack-ui/react/form`.

## Accessibility

| Keys    | Action                                                  |
| ------- | ------------------------------------------------------- |
| `Enter` | Follows the link. With `as="button"`, `Space` does too. |

- A link, even with `asButton`. Use it to go somewhere; use a [Button](../form/button.md) for actions that stay on the page.
- While `loading`, it sets `aria-busy` and `aria-disabled` and leaves the Tab order, so it isn't followed twice. The spinner is hidden from screen readers; the link keeps its name.
- Icons are hidden from screen readers. An icon-only link needs an `aria-label`.
- With `as="button"`, Inertia renders a `<button>`, so `Space` activates it.

## Related

- [Button in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/button): the markup `asButton` renders.
- [Link in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/link) and [Link](../navigation/link.md), the design-system link.
- [Button](../form/button.md) for the colors, variants and sizes.
- [InertiaMenu](inertia-menu.md) and [InertiaBreadcrumbs](inertia-breadcrumbs.md) for navigation lists.
