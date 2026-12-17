---
title: Fieldset
menu_order: 90
meta_description: The React Fieldset component. Groups related fields under a legend with a title and description, as a panel, divided section or plain group.
---

# Fieldset

Groups related fields under a legend. It renders a native `<fieldset>` whose `<legend>` holds a title and an optional description, so screen readers announce the group's name with each field inside. Use it to split a long form into sections such as contact details or a billing address.

```ts
import { Fieldset } from '@artisanpack-ui/react/form';
// or
import { Fieldset } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Fieldset, Input } from '@artisanpack-ui/react/form';

export function ContactSection() {
  return (
    <Fieldset title="Contact" description="Who buyers and renters should reach.">
      <div data-scope="fieldset" data-part="row">
        <Input label="Full name" name="name" />
        <Input label="Email" type="email" name="email" />
      </div>
      <Input label="Phone" type="tel" name="phone" />
    </Fieldset>
  );
}
```

Fields stack with the field gap. To put fields side by side, wrap them in `<div data-scope="fieldset" data-part="row">`, a grid that wraps on narrow screens.

### Variants

`variant` sets the chrome: a bordered `panel` (the default), a `divided` section with an edge under it, or `plain` with none.

```tsx
import { Fieldset, Input } from '@artisanpack-ui/react/form';

export function BillingSections() {
  return (
    <>
      <Fieldset variant="divided" title="Billing address">
        <Input label="Street" name="street" />
      </Fieldset>
      <Fieldset variant="plain" title="Payout account">
        <Input label="IBAN" name="iban" />
      </Fieldset>
    </>
  );
}
```

### Disabled

`disabled` sets the native `disabled` attribute, which disables every control inside, including nested components.

```tsx
import { Fieldset, Input } from '@artisanpack-ui/react/form';

export function LockedPayout() {
  return (
    <Fieldset title="Payout account" description="Locked while a payout is processing." disabled>
      <Input label="IBAN" defaultValue="ES91 •••• •••• 1332" />
    </Fieldset>
  );
}
```

### Rich title and description

`title` and `description` take any React node. Without either, no legend is rendered; give such a group an `aria-label` instead.

```tsx
import { Fieldset, Toggle } from '@artisanpack-ui/react/form';

export function Notifications() {
  return (
    <Fieldset
      title={
        <>
          Notifications <small>(optional)</small>
        </>
      }
      description="Choose how we reach you."
    >
      <Toggle label="Email" name="notify_email" />
    </Fieldset>
  );
}
```

## Props

| Prop          | Type                                    | Default   | Description                                                                                                  |
| ------------- | --------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------ |
| `children`    | `ReactNode`                             | —         | The fields.                                                                                                  |
| `variant`     | `'panel' \| 'divided' \| 'plain'`       | `'panel'` | A bordered panel, a section with an edge under it, or no chrome. Emitted as `data-variant`.                  |
| `title`       | `ReactNode`                             | —         | The group's name, in the legend.                                                                             |
| `description` | `ReactNode`                             | —         | Supporting text in the legend, under the title.                                                              |
| `disabled`    | `boolean`                               | `false`   | Disables every control inside (native `disabled`). Emitted as `data-disabled`.                               |
| `classes`     | `Partial<Record<FieldsetPart, string>>` | —         | Extra classes per [part](#parts), such as `{ title: 'text-lg' }`. `classes.root` is merged with `className`. |

`className`, `style` and every other native `<fieldset>` attribute, including `id`, `name`, `form`, `aria-*` and listeners, go to the `<fieldset>`. The native `title` attribute isn't available, because `title` is the legend. The `ref` points at the `<fieldset>`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-fieldset` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part          | Element    | Description                                                              |
| ------------- | ---------- | ------------------------------------------------------------------------ |
| `root`        | `fieldset` | The group, `.apui-fieldset`. Carries `data-variant` and `data-disabled`. |
| `legend`      | `legend`   | Holds the title and description. Only rendered when either is set.       |
| `title`       | `span`     | The group's name.                                                        |
| `description` | `span`     | The supporting text.                                                     |

The `row` part (`<div data-scope="fieldset" data-part="row">`) is markup you write yourself, so it has no `classes` key.

## Types

```ts
import type { FieldsetPart, FieldsetProps, FieldsetVariant } from '@artisanpack-ui/react/form';
```

| Type              | Description                                                          |
| ----------------- | -------------------------------------------------------------------- |
| `FieldsetProps`   | The component's props, including the native `<fieldset>` attributes. |
| `FieldsetVariant` | `'panel' \| 'divided' \| 'plain'`                                    |
| `FieldsetPart`    | `'root' \| 'legend' \| 'title' \| 'description'`                     |

## Accessibility

Fieldset has no keyboard interaction of its own; focus moves through the fields inside.

- A native `<fieldset>` and `<legend>`, so the group's name is announced with each field inside. The description is part of the legend, so it's announced with the name.
- Disabled uses the native `disabled` attribute, which disables every control inside.
- Don't nest fieldsets more than one level.
- For a group of checkboxes or radios, use [CheckboxGroup](checkbox-group.md) or [RadioGroup](radio-group.md), which render their own fieldset.

## Related

- [Fieldset in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/fieldset): anatomy, tokens and live examples.
- [Form](form-component.md) for the form around the fieldsets.
- [CheckboxGroup](checkbox-group.md) and [RadioGroup](radio-group.md) for grouped choices.
