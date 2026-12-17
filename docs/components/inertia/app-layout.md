---
title: AppLayout
menu_order: 10
meta_description: The React AppLayout component. A minimal Inertia page layout that sets the title with Head and renders a header, main and footer.
---

# AppLayout

A minimal page layout for Inertia pages. It sets the document title through Inertia's `<Head>`, then renders the `header` node, your page inside a `<main>`, and the `footer` node. Use it, or your own layout component, with `createLayout` as an Inertia persistent layout.

```ts
import { AppLayout, createLayout } from '@artisanpack-ui/react-laravel/layout';
// or
import { AppLayout, createLayout } from '@artisanpack-ui/react-laravel';
```

## Usage

```tsx
import { Navbar } from '@artisanpack-ui/react';
import { AppLayout } from '@artisanpack-ui/react-laravel/layout';

export default function Dashboard() {
  return (
    <AppLayout
      title="Dashboard"
      header={<Navbar label="Main" />}
      footer={<footer>© Acme</footer>}
      className="dashboard"
    >
      <h1>Dashboard</h1>
    </AppLayout>
  );
}
```

AppLayout renders no wrapper element and no styles of its own: the header, `<main>` and footer are siblings in the parent. Lay them out with your own CSS, or wrap AppLayout in a [Stack](../layout/stack.md).

### As a persistent layout

Inertia keeps a page's `layout` mounted between visits, so the header, menus and their state survive navigation. `createLayout` builds the layout function from a component and its props:

```tsx
import { AppLayout, createLayout } from '@artisanpack-ui/react-laravel/layout';

function Dashboard() {
  return <h1>Dashboard</h1>;
}

Dashboard.layout = createLayout(AppLayout, { title: 'Dashboard' });

export default Dashboard;
```

That's the same as writing the function yourself:

```tsx
import type { ReactNode } from 'react';
import { AppLayout } from '@artisanpack-ui/react-laravel/layout';

function Dashboard() {
  return <h1>Dashboard</h1>;
}

Dashboard.layout = (page: ReactNode) => <AppLayout title="Dashboard">{page}</AppLayout>;

export default Dashboard;
```

In a layout shared by several pages, the `title` you pass to `createLayout` is the same on every page. Set each page's own title with Inertia's `<Head>` in the page instead:

```tsx
import { Head } from '@inertiajs/react';
import { AppLayout, createLayout } from '@artisanpack-ui/react-laravel/layout';

function Users() {
  return (
    <>
      <Head title="Users" />
      <h1>Users</h1>
    </>
  );
}

Users.layout = createLayout(AppLayout);

export default Users;
```

### Your own layout component

`createLayout` takes any component with a `children` prop, and its props without `children`. Pass an array for nested layouts; Inertia renders them outermost first:

```tsx
import type { ReactNode } from 'react';
import { AppLayout, createLayout, InertiaMenu } from '@artisanpack-ui/react-laravel';

function AdminFrame({ children }: { children: ReactNode }) {
  return (
    <div className="admin">
      <InertiaMenu
        label="Admin"
        items={[{ key: 'settings', label: 'Settings', href: '/settings' }]}
      />
      <div>{children}</div>
    </div>
  );
}

function Settings() {
  return <h1>Settings</h1>;
}

Settings.layout = [createLayout(AppLayout, { title: 'Admin' }), createLayout(AdminFrame)];

export default Settings;
```

For an application frame with a sidebar and a top bar, use [AppShell](../layout/app-shell.md) in your own layout component instead of AppLayout. AppShell renders its own `<main>`, so don't nest one in the other.

## Props

| Prop        | Type        | Default | Description                                                                 |
| ----------- | ----------- | ------- | --------------------------------------------------------------------------- |
| `children`  | `ReactNode` | —       | Required. The page content, rendered inside `<main>`.                       |
| `title`     | `string`    | —       | The document title, set with Inertia's `<Head>`. Nothing is set without it. |
| `header`    | `ReactNode` | —       | Rendered before `<main>`, such as a [Navbar](../navigation/navbar.md).      |
| `footer`    | `ReactNode` | —       | Rendered after `<main>`.                                                    |
| `className` | `string`    | —       | Classes for the `<main>` element.                                           |

AppLayout takes no other attributes and doesn't forward a ref: there's no root element to put them on.

## Functions

### createLayout

```ts
function createLayout<P extends { children: ReactNode }>(
  Layout: ComponentType<P>,
  props?: Omit<P, 'children'>,
): ((page: ReactNode) => ReactNode) & { displayName?: string };
```

Returns an Inertia layout function that renders `<Layout {...props}>{page}</Layout>`.

| Parameter | Type                  | Description                                           |
| --------- | --------------------- | ----------------------------------------------------- |
| `Layout`  | `ComponentType<P>`    | The layout component. It must take `children`.        |
| `props`   | `Omit<P, 'children'>` | Optional. The layout's props, the same on every page. |

The returned function's `displayName` is `createLayout(<Layout name>)`, for React DevTools. Assign it, or an array of them, to a page component's `layout`.

## Types

```ts
import type { AppLayoutProps } from '@artisanpack-ui/react-laravel/layout';
```

| Type             | Description                                                                     |
| ---------------- | ------------------------------------------------------------------------------- |
| `AppLayoutProps` | The component's props: `title`, `header`, `footer`, `children` and `className`. |

## Accessibility

- The page renders in a `<main>` landmark. Don't add another `<main>` inside it.
- Put a `<header>` or [Navbar](../navigation/navbar.md) in `header` and a `<footer>` in `footer`, so they become landmarks too.
- Give every page a title, with `title` or Inertia's `<Head>`, so the document title names the page.
- Reading order is source order: header, main, footer.

## Related

- [AppShell in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/app-shell): the application frame for pages with a sidebar.
- [AppShell](../layout/app-shell.md), an application frame to use instead of AppLayout, and [Stack](../layout/stack.md).
- [InertiaToastProvider](inertia-toast-provider.md), often rendered in the layout.
- [Laravel and Inertia](../../laravel-inertia.md#layouts) for setup.
