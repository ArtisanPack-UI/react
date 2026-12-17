---
title: Inertia
menu_order: 80
meta_description: The Inertia.js components in @artisanpack-ui/react-laravel. Navigation through Inertia's router, forms, a layout, an auth guard and flash toasts.
---

# Inertia

`@artisanpack-ui/react-laravel` wraps the components for a Laravel app running Inertia.js. The navigation wrappers visit pages with Inertia's router instead of a full page load, and the rest connect forms, layouts, the signed-in user and Laravel's flash messages to Inertia.

```bash
npm install @artisanpack-ui/react @artisanpack-ui/css @artisanpack-ui/react-laravel @inertiajs/react
```

Each component is exported from the package root and from its subpath: `/navigation`, `/form`, `/layout`, `/auth` or `/feedback`. For setup, the shared props they read, the hooks (`useInertiaForm`, `useAuth`, `useFlashMessages` and `FLASH_TYPES`) and the Laravel types, see [Laravel and Inertia](../laravel-inertia.md).

## Navigation

- [InertiaLink](inertia/inertia-link.md): Inertia's Link with icons, a loading state and optional Button styling.
- [InertiaMenu](inertia/inertia-menu.md): [Menu](navigation/menu.md) whose links are Inertia Links, with an active key.
- [InertiaBreadcrumbs](inertia/inertia-breadcrumbs.md): [Breadcrumbs](navigation/breadcrumbs.md) whose links are Inertia Links.
- [InertiaPagination](inertia/inertia-pagination.md): [Pagination](navigation/pagination.md) driven by a Laravel paginator, visiting pages with Inertia.

## Forms

- [InertiaForm](inertia/inertia-form.md): a `<form>` that submits an Inertia form and shares it through `useFormContext`.

## Layout and auth

- [AppLayout](inertia/app-layout.md): a minimal persistent layout that sets the title, with `createLayout`.
- [AuthGuard](inertia/auth-guard.md): renders its children only for a signed-in user, or only for a guest.

## Feedback

- [InertiaToastProvider](inertia/inertia-toast-provider.md): a [Toaster](feedback/toast.md) that shows Laravel's flash messages as toasts.

## How the wrappers work

InertiaMenu, InertiaBreadcrumbs and InertiaPagination take every prop of the component they wrap, except the ones they set themselves: `items` takes a shape with a plain `href`, and InertiaPagination sets `page`, `pageCount` and `onPageChange` from the paginator. `className`, `ref` and native attributes go to the wrapped component's root, and its parts, `classes` and translated labels are unchanged. InertiaToastProvider takes every Toaster prop.

The field components need no wrappers: spread `field()` and `checkbox()` from [`useInertiaForm`](../laravel-inertia.md#forms) onto [Input](form/input.md), [Checkbox](form/checkbox.md) and the other fields to bind their value and Laravel's error.
