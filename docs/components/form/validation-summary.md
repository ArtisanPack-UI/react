---
title: ValidationSummary
menu_order: 260
meta_description: The React ValidationSummary component. Lists a form's errors after a failed submit, each linked to its field, with focus handling.
---

# ValidationSummary

Lists every error in a form after a failed submit, each message linked to its field. An error summary takes focus when it appears, so keyboard and screen reader users hear what to fix. Use it at the top of long forms. It isn't [ErrorState](../feedback/error-state.md), which is for a page or region that failed to load.

```ts
import { ValidationSummary } from '@artisanpack-ui/react/form';
// or
import { ValidationSummary } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState, type FormEvent } from 'react';
import { Button, Input, ValidationSummary } from '@artisanpack-ui/react/form';

export function ProfileForm() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const response = await fetch('/api/profile', {
      method: 'POST',
      body: JSON.stringify({ email, name }),
    });
    setErrors(response.ok ? {} : (await response.json()).errors);
  }

  return (
    <form noValidate onSubmit={submit}>
      <ValidationSummary errors={errors} />
      <Input id="name" label="Name" value={name} onValueChange={setName} error={errors.name?.[0]} />
      <Input
        id="email"
        label="Email"
        type="email"
        value={email}
        onValueChange={setEmail}
        error={errors.email?.[0]}
      />
      <Button type="submit">Save</Button>
    </form>
  );
}
```

With two errors, this shows "Fix 2 fields" and a link per message. The summary takes focus when the errors first appear. With no errors it renders nothing.

### Errors

`errors` takes a list of `{ field, message }` objects, or a map of field to message. A map value can be an array of messages, as Laravel's validation errors are, and the summary shows the first one. Entries without a message are dropped.

```tsx
import { ValidationSummary } from '@artisanpack-ui/react/form';

export function ErrorShapes() {
  return (
    <>
      <ValidationSummary
        errors={[
          { field: 'email', message: 'Enter an email address.' },
          { field: 'password', message: 'The password must be at least 12 characters.' },
        ]}
      />
      <ValidationSummary errors={{ email: ['Enter an email address.'], password: 'Too short.' }} />
    </>
  );
}
```

`field` is the field's `id` or `name`. Each message links to `#field`. Clicking it moves focus to the element with that id, else the control with that `name`, else one bound with that `wire:model`, and scrolls it into view. If nothing matches, the link follows its `href`.

Keep each field's own inline error, with the same wording, as in the usage example.

### Warnings

`color="warning"` lists recommendations that don't block the submit. It uses `role="status"`, doesn't take focus, and its title reads "N recommendations".

```tsx
import { ValidationSummary } from '@artisanpack-ui/react/form';

export function ListingRecommendations() {
  return (
    <ValidationSummary
      color="warning"
      errors={[
        { field: 'description', message: 'Add a description so buyers can find the listing.' },
      ]}
    />
  );
}
```

### Title

The title defaults to the translated "Fix N fields" for errors, or "N recommendations" for warnings, singular for one. `title` takes text or any node.

```tsx
import { ValidationSummary } from '@artisanpack-ui/react/form';

const errors = { email: 'Enter an email address.' };

export function CustomTitles() {
  return (
    <>
      <ValidationSummary errors={errors} title="Check the highlighted fields" />
      <ValidationSummary
        errors={errors}
        title={
          <>
            Your listing wasn't saved. <strong>Fix these fields:</strong>
          </>
        }
      />
    </>
  );
}
```

## Props

| Prop      | Type                                             | Default             | Description                                                                                                       |
| --------- | ------------------------------------------------ | ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `errors`  | `ValidationSummaryErrors`                        | —                   | The errors: `[{ field, message }]`, or a map of field to message(s). Renders nothing when empty.                  |
| `color`   | `'error' \| 'warning'`                           | `'error'`           | Error blocks the submit (`role="alert"`, takes focus); warning is a non-blocking status. Emitted as `data-color`. |
| `title`   | `ReactNode`                                      | see [Title](#title) | The heading. Defaults to "Fix N fields" or "N recommendations".                                                   |
| `classes` | `Partial<Record<ValidationSummaryPart, string>>` | —                   | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                      |

`className`, the `ref` and every other attribute (`id`, `aria-*`, `data-*`, listeners) go to the root `<div>`. ValidationSummary sets the root's `role` and, for errors, `tabIndex={-1}` itself.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-validation-summary` class and the other parts carry a `data-part` attribute (with `data-scope="validation-summary"`), so you can also target them in CSS.

| Part    | Element | Description                                                                                                             |
| ------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `root`  | `div`   | The summary, `.apui-validation-summary`. `role="alert"` for errors, `role="status"` for warnings. Carries `data-color`. |
| `icon`  | `span`  | The alert or warning icon. `aria-hidden`.                                                                               |
| `title` | `p`     | The heading.                                                                                                            |
| `list`  | `ul`    | The list of messages.                                                                                                   |
| `item`  | `li`    | One message.                                                                                                            |
| `link`  | `a`     | The message, linked to `#field`.                                                                                        |

## Translated text

| Text          | Default English                                   |
| ------------- | ------------------------------------------------- |
| Error title   | `Fix {count} field\|Fix {count} fields`           |
| Warning title | `{count} recommendation\|{count} recommendations` |

Pass `title` to replace the text for one summary. Without it, the plural strings are looked up through [`TranslationProvider`](../../translations.md#placeholders-and-plurals), so one catalogue translates every ValidationSummary.

## Types

```ts
import type {
  ValidationSummaryColor,
  ValidationSummaryError,
  ValidationSummaryErrors,
  ValidationSummaryPart,
  ValidationSummaryProps,
} from '@artisanpack-ui/react/form';
```

| Type                      | Description                                                                   |
| ------------------------- | ----------------------------------------------------------------------------- |
| `ValidationSummaryProps`  | The component's props, including the root `<div>` attributes.                 |
| `ValidationSummaryError`  | `{ field: string; message: string }`                                          |
| `ValidationSummaryErrors` | `ValidationSummaryError[] \| Record<string, string \| string[] \| undefined>` |
| `ValidationSummaryColor`  | `'error' \| 'warning'`                                                        |
| `ValidationSummaryPart`   | `'root' \| 'icon' \| 'title' \| 'list' \| 'item' \| 'link'`                   |

## Accessibility

ValidationSummary has no keyboard behavior of its own. Its links are native anchors.

- Render it at the top of the form after a failed submit. An error summary is `role="alert"` and takes focus (`tabindex="-1"`) when errors first appear. A warning summary is `role="status"` and doesn't take focus.
- Don't show it before the first submit.
- Each link moves focus to its field: the element with that id, else the control with that name or `wire:model`. Give your fields matching ids or names.
- Fields keep their own inline errors, with the same wording.
- Color is never the only signal: the title says how many fields to fix.

## Related

- [ValidationSummary in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/validation-summary): anatomy, tokens and live examples.
- [Form](form-component.md) for submit handling and validation.
- [Alert](../feedback/alert.md) for other messages.
- [ErrorState](../feedback/error-state.md) for a page or region that failed to load.
