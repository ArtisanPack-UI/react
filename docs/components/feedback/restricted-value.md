---
title: RestrictedValue
menu_order: 70
meta_description: The React RestrictedValue component. Says a value is hidden from this viewer and what would show it, as an inline pill or a notice.
---

# RestrictedValue

Says that a value is hidden from this viewer and what would show it, with a lock icon and the text. Use it where a role or permission hides data, such as names and emails in a report the viewer can only see in aggregate. Use one per view, as a notice above the table it applies to, never one per row.

**Since:** 2.2.

```ts
import { RestrictedValue } from '@artisanpack-ui/react/feedback';
// or
import { RestrictedValue } from '@artisanpack-ui/react';
```

> **Note:** RestrictedValue is presentation only and has no prop or slot for the hidden value. The server must never send what the viewer can't see.

## Usage

```tsx
import { RestrictedValue } from '@artisanpack-ui/react/feedback';

export function HiddenEmail() {
  return <RestrictedValue />;
}
```

Without text, it reads "Hidden. You don't have access to this." Say what's hidden and what would show it with `text`, or with `children` when you need markup.

### Variants

`inline` (the default) is a small pill with a dashed edge, for a spot under a name or in a summary, and renders a `<span>`. `notice` is a line above the table or list it applies to, and renders a `<p>`.

```tsx
import { RestrictedValue } from '@artisanpack-ui/react/feedback';

export function VisitorsTableNotice() {
  return (
    <RestrictedValue variant="notice">
      Names and emails are hidden. Viewing them needs the <strong>View user-level data</strong>{' '}
      ability; a site owner can grant it.
    </RestrictedValue>
  );
}
```

```tsx
import { RestrictedValue } from '@artisanpack-ui/react/feedback';

export function RevenueSummary() {
  return (
    <p>
      Revenue this month: <RestrictedValue text="Hidden. Ask an owner for billing access." />
    </p>
  );
}
```

## Props

| Prop       | Type                                           | Default                                                 | Description                                                               |
| ---------- | ---------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------- |
| `text`     | `string`                                       | `"Hidden. You don't have access to this."` (translated) | What is hidden and what would show it. `children` replace it.             |
| `children` | `ReactNode`                                    | —                                                       | The text, in place of `text`.                                             |
| `variant`  | `'inline' \| 'notice'`                         | `'inline'`                                              | A pill (`<span>`) or a notice line (`<p>`). Emitted as `data-variant`.    |
| `classes`  | `Partial<Record<RestrictedValuePart, string>>` | —                                                       | Extra classes per [part](#parts). `classes.root` merges with `className`. |

`className`, `style`, `ref` and every other native attribute go to the root: a `<span>` inline, a `<p>` as a notice. Don't put the hidden value in any attribute, `title` or tooltip.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-restricted-value` class, and every part carries `data-scope="restricted-value"` and a `data-part` attribute you can also target in CSS.

| Part   | Element       | Description                                                   |
| ------ | ------------- | ------------------------------------------------------------- |
| `root` | `span` or `p` | The placeholder, `.apui-restricted-value`. `p` with `notice`. |
| `icon` | `span`        | The lock icon. `aria-hidden`.                                 |
| `text` | `span`        | What's hidden and what would show it.                         |

## Translated text

| Text             | Default English                          | Override              |
| ---------------- | ---------------------------------------- | --------------------- |
| The default text | `Hidden. You don't have access to this.` | `text`, or `children` |

[`TranslationProvider`](../../translations.md) translates the default app-wide. A prop you pass wins over the catalogue.

## Types

```ts
import type {
  RestrictedValuePart,
  RestrictedValueProps,
  RestrictedValueVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type                     | Description                  |
| ------------------------ | ---------------------------- |
| `RestrictedValueProps`   | The component's props.       |
| `RestrictedValueVariant` | `'inline' \| 'notice'`       |
| `RestrictedValuePart`    | `'root' \| 'icon' \| 'text'` |

## Accessibility

RestrictedValue is plain text: not a control and not a live region. It never takes focus and has no keyboard behavior.

- The text says what's hidden and what would show it. The lock is hidden from screen readers and is never the only cue.
- Use one per view: a notice above a table names what the whole table hides, so screen readers don't hear it on every row.
- It never carries the hidden value: no prop, slot, attribute, title or tooltip holds it.
- Text keeps a 4.5:1 contrast ratio on its fill in every theme. The inline pill's dashed edge is decoration, not information.

## Related

- [RestrictedValue in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/restricted-value): anatomy, tokens and live examples.
- [Table](../data/table.md), which a notice usually sits above.
- [LockedField](../form/locked-field.md) for a setting the viewer can see but not change.
