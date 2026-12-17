---
title: Form
menu_order: 120
meta_description: The React Form component. A native form that stacks its fields with the field gap and ends with an actions row, with every prop and part.
---

# Form

A native `<form>` that stacks its fields with the field gap and ends with an actions row aligned to the end. Because it's a real form, Enter in a field submits it and the browser's validation runs unless you set `noValidate`. Use it around any set of fields with a submit button.

```ts
import { Form } from '@artisanpack-ui/react/form';
// or
import { Form } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState, type FormEvent } from 'react';
import { Button, Form, Input, Textarea } from '@artisanpack-ui/react/form';

export function InviteForm() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const invite = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // …
  };

  return (
    <Form
      aria-label="Invite member"
      onSubmit={invite}
      actions={
        <>
          <Button variant="ghost" color="neutral">
            Cancel
          </Button>
          <Button type="submit">Send invite</Button>
        </>
      }
    >
      <Input label="Email" type="email" required value={email} onValueChange={setEmail} />
      <Textarea label="Message" rows={3} value={message} onValueChange={setMessage} />
    </Form>
  );
}
```

Handle the native `onSubmit` and call `event.preventDefault()` to stop the page from navigating. Put the primary action last in `actions` and make it a `type="submit"` [Button](button.md).

### Posting to the server

Without an `onSubmit` handler, the form submits natively. Attributes such as `action` and `method` go to the `<form>`, and every field with a `name` is posted.

```tsx
import { Button, Form, Input } from '@artisanpack-ui/react/form';

export function CreateListing() {
  return (
    <Form action="/listings" method="post" actions={<Button type="submit">Create listing</Button>}>
      <Input label="Title" name="title" required />
    </Form>
  );
}
```

For Inertia forms, see [Laravel and Inertia](../../laravel-inertia.md#forms).

### Divided actions and validation

`divided` puts an edge above the actions row. After a failed submit, put a [ValidationSummary](validation-summary.md) at the top and keep each field's own error.

```tsx
import { useState, type FormEvent } from 'react';
import { Button, Form, Input, ValidationSummary } from '@artisanpack-ui/react/form';

export function ListingForm() {
  const [postalCode, setPostalCode] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors(/^\d{5}$/.test(postalCode) ? {} : { 'postal-code': 'Postal codes have 5 digits.' });
  };

  return (
    <Form
      aria-label="Listing"
      divided
      noValidate
      onSubmit={publish}
      actions={<Button type="submit">Publish listing</Button>}
    >
      <ValidationSummary errors={errors} />
      <Input
        id="postal-code"
        label="Postal code"
        value={postalCode}
        onValueChange={setPostalCode}
        error={errors['postal-code']}
      />
    </Form>
  );
}
```

`actions` takes any node, including plain text for a note at the end of the form. The actions row isn't rendered when `actions` is empty.

## Props

| Prop       | Type                                | Default | Description                                                                                                            |
| ---------- | ----------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------- |
| `children` | `ReactNode`                         | —       | The fields.                                                                                                            |
| `actions`  | `ReactNode`                         | —       | The actions row at the end of the form, such as Cancel and Submit buttons, primary action last.                        |
| `divided`  | `boolean`                           | `false` | Separates the actions row with an edge above it. Emitted as `data-divided`.                                            |
| `classes`  | `Partial<Record<FormPart, string>>` | —       | Extra classes per [part](#parts), such as `{ actions: 'justify-between' }`. `classes.root` is merged with `className`. |

`className`, `style` and every other native `<form>` attribute, including `action`, `method`, `noValidate`, `aria-label` and listeners such as `onSubmit` and `onReset`, go to the `<form>`. The `ref` points at the `<form>`.

## Callbacks

Form has no callbacks of its own. Native events such as `onSubmit` and `onReset` pass through to the `<form>`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-form` class, and the actions row carries a `data-part` attribute you can also target in CSS.

| Part      | Element | Description                                                             |
| --------- | ------- | ----------------------------------------------------------------------- |
| `root`    | `form`  | The form, `.apui-form`. Carries `data-divided`.                         |
| `actions` | `div`   | The actions row, aligned to the end. Only rendered when it has content. |

## Types

```ts
import type { FormPart, FormProps } from '@artisanpack-ui/react/form';
```

| Type        | Description                                                      |
| ----------- | ---------------------------------------------------------------- |
| `FormProps` | The component's props, including the native `<form>` attributes. |
| `FormPart`  | `'root' \| 'actions'`                                            |

## Accessibility

| Keys    | Action                             |
| ------- | ---------------------------------- |
| `Enter` | In a text field, submits the form. |

- A native `<form>`, so Enter submits it and the browser's validation runs unless `noValidate` is set.
- Name the form with `aria-label` or `aria-labelledby` when a page has more than one; a named form is a landmark.
- The primary action comes last in the actions row and is a submit button.
- Put a [ValidationSummary](validation-summary.md) at the top after a failed submit, and keep each field's own error.

## Related

- [Form in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/form): anatomy, tokens and live examples.
- [Form components](../form.md) for the behavior every form field shares.
- [Fieldset](fieldset.md) to group fields into sections.
- [ValidationSummary](validation-summary.md) to list errors after a failed submit.
- [Button](button.md) for the actions.
- [Laravel and Inertia](../../laravel-inertia.md#forms) for Inertia form helpers.
