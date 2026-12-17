---
title: AuthGuard
menu_order: 20
meta_description: The React AuthGuard component. Renders its children only for a signed-in user, or only for a guest, from Inertia's shared auth props.
---

# AuthGuard

Renders its children only when a user is signed in, or only for a guest with `guest`, and a `fallback` otherwise. It reads the user from Inertia's shared `auth.user` prop with [`useAuth`](../../laravel-inertia.md#auth). Use it to show or hide parts of a page, such as an account menu or a sign-in link.

```ts
import { AuthGuard } from '@artisanpack-ui/react-laravel/auth';
// or
import { AuthGuard } from '@artisanpack-ui/react-laravel';
```

> **Note:** AuthGuard only hides markup. It isn't access control: protect routes and data with Laravel's `auth` middleware and policies.

## Usage

Share the user from Laravel's `HandleInertiaRequests` middleware as `auth.user`:

```php
public function share(Request $request): array
{
    return [
        ...parent::share($request),
        'auth' => ['user' => $request->user()],
    ];
}
```

Then wrap what only signed-in users see:

```tsx
import { AuthGuard, InertiaLink, useAuth } from '@artisanpack-ui/react-laravel';

function Greeting() {
  const { user } = useAuth();
  return <p>Welcome back, {user?.name}.</p>;
}

export function Header() {
  return (
    <AuthGuard fallback={<InertiaLink href="/login">Log in</InertiaLink>}>
      <Greeting />
    </AuthGuard>
  );
}
```

Read the user inside a child component, as `Greeting` does. The parent builds AuthGuard's children before the guard decides what to render, so `user.name` in the parent throws for a guest, whose `user` is `null`.

### Guest content

`guest` inverts the guard: the children render only when nobody is signed in, and `fallback` renders for a signed-in user.

```tsx
import { AuthGuard, InertiaLink } from '@artisanpack-ui/react-laravel';

export function SignInLinks() {
  return (
    <AuthGuard guest>
      <InertiaLink href="/login">Log in</InertiaLink>
      <InertiaLink href="/register">Register</InertiaLink>
    </AuthGuard>
  );
}
```

### Signed-in check

A user is signed in when `auth.user` is neither `null` nor `undefined`. A page without an `auth` prop counts as a guest.

## Props

| Prop       | Type        | Default | Description                                                           |
| ---------- | ----------- | ------- | --------------------------------------------------------------------- |
| `children` | `ReactNode` | —       | Required. Rendered for a signed-in user, or for a guest with `guest`. |
| `fallback` | `ReactNode` | `null`  | Rendered when the children aren't.                                    |
| `guest`    | `boolean`   | `false` | Inverts the guard: renders `children` only when no user is signed in. |

AuthGuard renders no element of its own, so it takes no `className`, other attributes or ref.

## Types

```ts
import type { AuthGuardProps } from '@artisanpack-ui/react-laravel/auth';
```

| Type             | Description                                                |
| ---------------- | ---------------------------------------------------------- |
| `AuthGuardProps` | The component's props: `children`, `fallback` and `guest`. |

`useAuth()` returns a `UseAuthReturn`: `{ user, isAuthenticated, auth }`. It and the shared-prop types `AuthProps`, `AuthUser` and `SharedPageProps` are exported from the package root; see [Laravel and Inertia](../../laravel-inertia.md#types).

## Accessibility

- AuthGuard adds no markup or roles; what it renders is announced as the children or the fallback are.
- Content that appears or disappears after a visit isn't announced. Put status changes, such as "You're signed out", in a [toast](../feedback/toast.md) or an [Alert](../feedback/alert.md).

## Related

- [Laravel and Inertia](../../laravel-inertia.md#auth) for `useAuth()` and sharing the user.
- [UserMenu](../layout/user-menu.md) for the signed-in user's menu.
- [InertiaLink](inertia-link.md) for sign-in and sign-out links.
