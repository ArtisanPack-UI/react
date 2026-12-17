---
title: Laravel and Inertia
menu_order: 53
---

# Laravel and Inertia

`@artisanpack-ui/react-laravel` connects the components to a Laravel app built with [Inertia](https://inertiajs.com/): navigation through Inertia's router, form helpers on Inertia's `useForm`, the signed-in user from shared props, and Laravel's flash messages.

## Install

```bash
npm install @artisanpack-ui/react @artisanpack-ui/css @artisanpack-ui/react-laravel @inertiajs/react
```

It supports `@inertiajs/react` 2 and 3, and React 18 and 19.

## Set up

1. Load the CSS once, in your Inertia entry (usually `resources/js/app.tsx`) or your Tailwind stylesheet, as in [Getting Started](getting-started.md).
2. Apply the theme before the first paint. In an Inertia app the `<head>` is your Blade root view, where a React component can't render. Put the script there: if the app also uses Livewire UI Components, the `@apuiThemeScript` directive outputs the same script as `ThemeScript`; otherwise inline the output of `themeScript()` from `@artisanpack-ui/behavior`. See [Themes](https://docs.artisanpackui.dev/documentation/design-system/theming/themes).

The components and hooks are exported from the package root, and from the subpaths `/navigation`, `/form`, `/layout`, `/auth` and `/feedback`. The [types](#types) (`SharedPageProps`, `LaravelPaginator`, …) are exported from the package root only.

## Navigation

These wrap the design system components and navigate with Inertia instead of a full page load. Each has its own page with every prop:

- [InertiaMenu](components/inertia/inertia-menu.md): a Menu built from items with an `href`. Pass the current page's `key` as `activeKey` to mark it with `aria-current="page"`.
- [InertiaBreadcrumbs](components/inertia/inertia-breadcrumbs.md): Breadcrumbs whose items take an `href`.
- [InertiaPagination](components/inertia/inertia-pagination.md): Pagination driven by a Laravel paginator or a paginated resource collection, visiting the new page with `router.get()`.
- [InertiaLink](components/inertia/inertia-link.md): Inertia's `Link` with icons, a loading state and optional Button styling.

```tsx
import {
  InertiaMenu,
  InertiaPagination,
  type LaravelPaginator,
} from '@artisanpack-ui/react-laravel';

export function UsersNav({ users }: { users: LaravelPaginator<{ id: number; name: string }> }) {
  return (
    <>
      <InertiaMenu
        label="Main"
        activeKey="users"
        items={[
          { key: 'dashboard', label: 'Dashboard', href: '/dashboard', icon: 'house' },
          { key: 'users', label: 'Users', href: '/users' },
        ]}
      />
      <InertiaPagination paginator={users} only={['users']} preserveQuery />
    </>
  );
}
```

## Forms

`useInertiaForm` wraps Inertia's `useForm` and adds helpers that return props for the form components:

```tsx
import { useInertiaForm } from '@artisanpack-ui/react-laravel';
import { Button, Checkbox, Form, Input, ValidationSummary } from '@artisanpack-ui/react';

export default function CreateUser() {
  const { form, field, checkbox, post } = useInertiaForm({ name: '', email: '', active: true });

  return (
    <Form
      aria-label="Create user"
      onSubmit={(event) => {
        event.preventDefault();
        post('/users');
      }}
      actions={
        <Button type="submit" color="primary" loading={form.processing}>
          Create user
        </Button>
      }
    >
      <ValidationSummary errors={form.errors} />
      <Input label="Name" {...field('name')} />
      <Input label="Email" type="email" {...field('email')} />
      <Checkbox label="Active" {...checkbox('active')} />
    </Form>
  );
}
```

| Returns                           | What it is                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `form`                            | Inertia's form object: `data`, `errors`, `processing`, `setData` and the rest.                                                |
| `field(name)`                     | `name`, `value`, `error` and a native `onChange` (plus `onBlur` with Precognition), for Input, Password, Textarea and Select. |
| `checkbox(name)`                  | `name`, `checked`, `error` and a native `onChange`, for Checkbox and Toggle.                                                  |
| `post`, `put`, `patch`, `destroy` | Submit to a URL, with Inertia's visit options.                                                                                |

`useInertiaForm('key', data)` takes a remember key first, like `useForm`.

`field()` keeps a number field a number: when the field's current value is a number, its `onChange` converts the control's text. An empty control stores `''`, so the field can be cleared, and text that isn't a number is stored as typed. The conversion follows the current value, so a field that starts as `''` or `null`, or has just been cleared, stores strings. Give number fields a numeric starting value, or convert on submit.

Once the form uses [Laravel Precognition](https://laravel.com/docs/precognition) (`form.withPrecognition(method, url)`), `field()` also returns an `onBlur` that validates the field on the server with `form.validate(name)`. Without Precognition there's no `onBlur`.

The `error` from a helper is Laravel's validation message for that field, so it shows under the field after a failed submit. `ValidationSummary` takes the same `form.errors` map and links each message to the field with that `name`.

For components without a native `onChange` to bind, such as Combobox, DatePicker or Range, set the value yourself:

```tsx
<DatePicker
  label="Starts on"
  value={form.data.starts_on}
  onValueChange={(value) => form.setData('starts_on', value as string)}
  error={form.errors.starts_on}
/>
```

[InertiaForm](components/inertia/inertia-form.md) renders a plain `<form>` that submits `form` to a `url` and provides it to its children through `useFormContext()`; `FormContextProvider` provides a form without the `<form>` element. Use the [Form](components/form/form-component.md) component, as above, when you want its field spacing and actions row.

## Layouts

`createLayout(Layout, props?)` turns a layout component into an Inertia persistent layout, and [AppLayout](components/inertia/app-layout.md) is a minimal one that sets the page title:

```tsx
import { AppLayout, createLayout } from '@artisanpack-ui/react-laravel';

function Dashboard() {
  return <h1>Dashboard</h1>;
}

Dashboard.layout = createLayout(AppLayout, { title: 'Dashboard' });
```

For an application frame with a sidebar and a top bar, use [AppShell](components/layout/app-shell.md) in your own layout component.

## Auth

`useAuth()` reads `auth.user` from Inertia's shared props and returns a `UseAuthReturn`:

| Key               | Type               | What it is                                       |
| ----------------- | ------------------ | ------------------------------------------------ |
| `user`            | `AuthUser \| null` | The signed-in user, or `null` for a guest.       |
| `isAuthenticated` | `boolean`          | Whether a user is signed in.                     |
| `auth`            | `AuthProps`        | The whole `auth` prop, for extra keys you share. |

```tsx
import { useAuth } from '@artisanpack-ui/react-laravel';
import { UserMenu } from '@artisanpack-ui/react';

function AccountMenu() {
  const { user } = useAuth();

  if (!user) return null;

  return <UserMenu user={{ name: user.name, email: user.email }} />;
}
```

To render something only for a signed-in user, or only for a guest, wrap it in [AuthGuard](components/inertia/auth-guard.md).

Share the user from Laravel's `HandleInertiaRequests` middleware as `auth.user`.

## Flash messages

[InertiaToastProvider](components/inertia/inertia-toast-provider.md) renders its children and a [Toaster](components/feedback/toast.md), and shows Laravel's `success`, `error`, `warning` and `info` flash messages in it as toasts, once per Inertia visit. Put it in your layout:

```tsx
import type { ReactNode } from 'react';
import { InertiaToastProvider } from '@artisanpack-ui/react-laravel';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <InertiaToastProvider placement="top-end" duration={5000}>
      <main>{children}</main>
    </InertiaToastProvider>
  );
}
```

```php
return redirect()->route('dashboard')->with('success', 'Profile updated.');
```

Without the provider, call `useFlashMessages(options?)` in a component and render a `Toaster` yourself:

```tsx
import { Toaster } from '@artisanpack-ui/react';
import { useFlashMessages } from '@artisanpack-ui/react-laravel';

export function FlashToasts() {
  useFlashMessages({ duration: 5000 });
  return <Toaster />;
}
```

`useFlashMessages` takes `UseFlashMessagesOptions`:

| Option     | Type              | Default                | What it does                                                                           |
| ---------- | ----------------- | ---------------------- | -------------------------------------------------------------------------------------- |
| `toaster`  | `ToasterInstance` | the default `toast`    | A toaster from `createToaster()`, for apps that keep flash toasts in their own region. |
| `duration` | `number`          | the toaster's duration | Milliseconds before each toast dismisses itself. `0` keeps them.                       |

`FLASH_TYPES` is the list of keys it reads, in order: `['success', 'error', 'warning', 'info']`. Each shows in the toast color of the same name. `FlashType` is one of those keys.

Share the messages from `HandleInertiaRequests` as `flash`.

## Types

| Type                                   | Shape                                                                                                                                                           |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SharedPageProps`                      | `auth`, `flash` and `errors`. Extend it with module augmentation for your own shared props.                                                                     |
| `AuthProps`, `AuthUser`                | `{ user }`, and a user with `id`, `name` and `email`.                                                                                                           |
| `FlashMessages`                        | `success`, `error`, `warning` and `info`.                                                                                                                       |
| `LaravelPaginator<T>`, `PaginatorLink` | The JSON of a `->paginate()` result. `PaginatorLink` has the optional `page` number Laravel 12.23 and later sends.                                              |
| `LaravelSimplePaginator<T>`            | The JSON of a `->simplePaginate()` result: no total, last page or numbered links. `current_page_url` is optional, since Laravel sends it from 12.15. Since 2.1. |
| `LaravelCursorPaginator<T>`            | The JSON of a `->cursorPaginate()` result: `next_cursor`, `prev_cursor` and their URLs. Since 2.1.                                                              |
| `LaravelResourcePaginator<T>`          | A paginated API resource collection: `data`, the page URLs in `links` and the rest in `meta`. Since 2.1.                                                        |

```ts
declare module '@artisanpack-ui/react-laravel' {
  interface SharedPageProps {
    locale: string;
  }
}
```

The hooks' types:

| Type                      | Shape                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `InertiaFormHelpers<T>`   | What `useInertiaForm` returns: `form`, `field`, `checkbox`, `post`, `put`, `patch` and `destroy`, as in [Forms](#forms). |
| `UseAuthReturn`           | What `useAuth` returns: `user`, `isAuthenticated` and `auth`, as in [Auth](#auth).                                       |
| `UseFlashMessagesOptions` | The options of `useFlashMessages`: `toaster` and `duration`.                                                             |
| `FlashType`               | `'success' \| 'error' \| 'warning' \| 'info'`, one entry of `FLASH_TYPES`.                                               |

Each component's props and item types are on its page under [Inertia components](components/inertia.md).
