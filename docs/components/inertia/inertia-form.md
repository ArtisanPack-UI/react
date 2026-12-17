---
title: InertiaForm
menu_order: 40
meta_description: The React InertiaForm component. A form that submits an Inertia form object to a URL and shares it with fields through useFormContext.
---

# InertiaForm

A `<form>` that submits an Inertia form object to a URL, with the method you choose, when it's submitted. It also provides the form to every component inside it through `useFormContext()`, so a submit button or a field component can read `processing`, `data` and `errors` without props. Use it with [`useInertiaForm`](../../laravel-inertia.md#forms) or Inertia's `useForm`.

```ts
import {
  FormContextProvider,
  InertiaForm,
  useFormContext,
} from '@artisanpack-ui/react-laravel/form';
// or
import { FormContextProvider, InertiaForm, useFormContext } from '@artisanpack-ui/react-laravel';
```

## Usage

```tsx
import { Button, Checkbox, Input } from '@artisanpack-ui/react';
import { InertiaForm, useInertiaForm } from '@artisanpack-ui/react-laravel/form';

export default function CreateUser() {
  const { form, field, checkbox } = useInertiaForm({ name: '', email: '', active: true });

  return (
    <InertiaForm form={form} url="/users" method="post" onSuccess={() => form.reset()}>
      <Input label="Name" {...field('name')} />
      <Input label="Email" type="email" {...field('email')} />
      <Checkbox label="Active" {...checkbox('active')} />
      <Button type="submit" color="primary" loading={form.processing}>
        Create user
      </Button>
    </InertiaForm>
  );
}
```

On submit, InertiaForm prevents the browser's submit and calls `form[method](url, options)`. Laravel's validation errors land in `form.errors`, which the `field()` and `checkbox()` helpers pass to each field as `error`.

InertiaForm renders a plain `<form>` with no styles. For the design system's field spacing and actions row, use the design-system [Form](../form/form-component.md) and submit with the helpers' `post`, `put`, `patch` or `destroy`, as shown in [Laravel and Inertia](../../laravel-inertia.md#forms).

### Methods

`method` is `'post'` by default. `'put'`, `'patch'` and `'delete'` call the form's method of the same name, and `'get'` submits the data as a query string, which suits a search or filter form:

```tsx
import { Button, Input } from '@artisanpack-ui/react';
import { InertiaForm, useInertiaForm } from '@artisanpack-ui/react-laravel/form';

export function UserSearch() {
  const { form, field } = useInertiaForm({ search: '' });

  return (
    <InertiaForm form={form} url="/users" method="get" preserveState preserveScroll>
      <Input label="Search users" type="search" {...field('search')} />
      <Button type="submit">Search</Button>
    </InertiaForm>
  );
}
```

### Confirming before submit

`onBefore` runs first. Return `false` to cancel the submit:

```tsx
import { Button } from '@artisanpack-ui/react';
import { InertiaForm, useInertiaForm } from '@artisanpack-ui/react-laravel/form';

export function DeleteUser({ id }: { id: number }) {
  const { form } = useInertiaForm({});

  return (
    <InertiaForm
      form={form}
      url={`/users/${id}`}
      method="delete"
      onBefore={() => window.confirm('Delete this user?')}
    >
      <Button type="submit" color="error" loading={form.processing}>
        Delete user
      </Button>
    </InertiaForm>
  );
}
```

### Reading the form in children

Any component inside InertiaForm can read the form with `useFormContext()`, typed with the form's data shape:

```tsx
import type { ReactNode } from 'react';
import { Button } from '@artisanpack-ui/react';
import { useFormContext } from '@artisanpack-ui/react-laravel/form';

export function SubmitButton({ children }: { children: ReactNode }) {
  const form = useFormContext<{ name: string; email: string }>();

  return (
    <Button type="submit" color="primary" loading={form.processing} disabled={!form.isDirty}>
      {children}
    </Button>
  );
}
```

### Providing a form without the form element

`FormContextProvider` provides a form to `useFormContext()` without rendering a `<form>`, for a layout where you submit some other way, such as inside the design-system Form:

```tsx
import { Button, Form, Input } from '@artisanpack-ui/react';
import { FormContextProvider, useInertiaForm } from '@artisanpack-ui/react-laravel/form';

export default function EditProfile() {
  const { form, field, put } = useInertiaForm({ name: '' });

  return (
    <FormContextProvider form={form}>
      <Form
        aria-label="Edit profile"
        onSubmit={(event) => {
          event.preventDefault();
          put('/profile');
        }}
        actions={
          <Button type="submit" color="primary" loading={form.processing}>
            Save
          </Button>
        }
      >
        <Input label="Name" {...field('name')} />
      </Form>
    </FormContextProvider>
  );
}
```

## Props

| Prop             | Type                                              | Default           | Description                                                                       |
| ---------------- | ------------------------------------------------- | ----------------- | --------------------------------------------------------------------------------- |
| `form`           | `InertiaFormProps<TForm>`                         | —                 | Required. The form object, from `useInertiaForm().form` or Inertia's `useForm()`. |
| `url`            | `string`                                          | —                 | Required. Where the form submits.                                                 |
| `method`         | `'get' \| 'post' \| 'put' \| 'patch' \| 'delete'` | `'post'`          | The form method to call.                                                          |
| `preserveScroll` | `boolean`                                         | Inertia's default | Inertia's `preserveScroll` for the visit.                                         |
| `preserveState`  | `boolean`                                         | Inertia's default | Inertia's `preserveState` for the visit.                                          |
| `onBefore`       | `() => boolean \| void`                           | —                 | Runs before the submit. Return `false` to cancel it.                              |
| `onSuccess`      | `() => void`                                      | —                 | The visit succeeded.                                                              |
| `onError`        | `(errors: Record<string, string>) => void`        | —                 | The visit failed validation.                                                      |
| `children`       | `ReactNode`                                       | —                 | Required. The form's fields and buttons.                                          |
| `className`      | `string`                                          | —                 | Classes for the `<form>`.                                                         |

InertiaForm takes no other attributes and doesn't forward a ref: `aria-label`, `id`, `noValidate` and the rest can't be set on its `<form>`. Use `FormContextProvider` around your own `<form>` or the design-system Form when you need them.

## Callbacks

| Callback    | Payload                  | Description                                                                                |
| ----------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| `onBefore`  | —                        | Called on submit, before the visit. Returning `false` cancels the submit.                  |
| `onSuccess` | —                        | Inertia's `onSuccess` for the visit. The page response isn't passed on.                    |
| `onError`   | `Record<string, string>` | Inertia's `onError`: the validation errors, keyed by field. They're also in `form.errors`. |

Inertia's other visit options, such as `onFinish`, `onProgress` or `only`, aren't available on InertiaForm. Call the form's methods yourself, or the helpers from `useInertiaForm`, when you need them.

## FormContextProvider

Provides an Inertia form to `useFormContext()` in its children. InertiaForm renders one around its `<form>`.

### FormContextProvider props

| Prop       | Type                      | Default | Description                                  |
| ---------- | ------------------------- | ------- | -------------------------------------------- |
| `form`     | `InertiaFormProps<TForm>` | —       | Required. The form object to provide.        |
| `children` | `ReactNode`               | —       | Required. The components that read the form. |

It renders no element of its own.

## Functions

### useFormContext

```ts
function useFormContext<TForm extends Record<string, any>>(): InertiaFormProps<TForm>;
```

Returns the form object from the nearest InertiaForm or FormContextProvider: Inertia's `data`, `errors`, `processing`, `isDirty`, `setData`, `reset` and the rest. `TForm` types `data` and `errors`; it isn't checked against the provided form.

It throws `useFormContext must be used within an <InertiaForm> component` when there's no InertiaForm or FormContextProvider above it.

## Types

```ts
import type {
  FormContextProviderProps,
  InertiaFormComponentProps,
  InertiaFormHelpers,
} from '@artisanpack-ui/react-laravel/form';
```

| Type                               | Description                                                                                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InertiaFormComponentProps<TForm>` | InertiaForm's props.                                                                                                                                           |
| `FormContextProviderProps<TForm>`  | FormContextProvider's props: `form` and `children`.                                                                                                            |
| `InertiaFormHelpers<TForm>`        | What `useInertiaForm()` returns: `form`, `field`, `checkbox`, `post`, `put`, `patch` and `destroy`. See [Laravel and Inertia](../../laravel-inertia.md#forms). |

`InertiaFormProps<TForm>` is Inertia's own type, from `@inertiajs/react`.

## Accessibility

- InertiaForm renders a native `<form>`, so `Enter` in a text field submits it, as in any form.
- It can't take an accessible name. A form landmark needs one, so name the form with a heading on the page, or use FormContextProvider with your own `<form aria-label>` or the design-system [Form](../form/form-component.md) when the page has several forms.
- Show `processing` on the submit button with `loading`, which sets `aria-busy` and shows a spinner. See [Button](../form/button.md).
- Field errors come from Laravel through `form.errors`. Pass them to each field's `error` (the `field()` helper does), and list them with a [ValidationSummary](../form/validation-summary.md) on long forms.

## Related

- [Form in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/form): the form layout and validation pattern.
- [Laravel and Inertia](../../laravel-inertia.md#forms) for `useInertiaForm`, its helpers and Precognition.
- [Form](../form/form-component.md), [Input](../form/input.md) and [ValidationSummary](../form/validation-summary.md).
