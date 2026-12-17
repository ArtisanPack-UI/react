---
title: LockedField
menu_order: 140
meta_description: The React LockedField component. A read-only setting the app's config fixes, with a lock, a badge and the reason it can't change.
---

# LockedField

A setting the app's config fixes, shown where it would otherwise be edited. It renders the label, a box with a lock icon, the value in a read-only input and a "Set in config" badge, then a sentence naming the config file and key. Use it on settings pages so people see the value and know where to change it instead of finding a field that does nothing.

**Since:** 2.2.

```ts
import { LockedField } from '@artisanpack-ui/react/form';
// or
import { LockedField } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { LockedField } from '@artisanpack-ui/react/form';

export function TenancySettings() {
  return (
    <LockedField
      label="Tenant resolver"
      value="Domain"
      file="config/analytics.php"
      source="analytics.tenancy.resolver"
    />
  );
}
```

This renders the reason "Fixed in `config/analytics.php` (`analytics.tenancy.resolver`), so it can't be changed here." The file and the key are `<code dir="ltr">` elements, so they read the same inside a right-to-left sentence.

> **Note:** The lock is presentation only. The server must still refuse a change to a setting the config fixes, whatever the form sends.

### Reason

The reason line depends on `source`, `file` and `reason`:

- `source` only: "Fixed by `<source>`, so it can't be changed here."
- `source` and `file`: "Fixed in `<file>` (`<source>`), so it can't be changed here."
- No `source`: no reason line, even with a `file`.
- `reason`: your own node replaces the built sentence. Use it for a setting fixed by something other than a config key, in one sentence that says what fixes it and that it can't be changed here.

```tsx
import { LockedField } from '@artisanpack-ui/react/form';

export function RetentionSetting() {
  return (
    <>
      <LockedField label="Data retention" value="13 months" source="analytics.retention" />
      <LockedField
        label="Region"
        value="eu-west-1"
        reason="Set by your hosting plan, so it can't be changed here."
      />
    </>
  );
}
```

### Badge and size

`badge={false}` hides the badge, for a group where a heading or note already says the settings come from config. `size` matches Input's `sm` and `md` heights, so a LockedField lines up with the editable fields around it.

```tsx
import { LockedField } from '@artisanpack-ui/react/form';

export function CompactLockedField() {
  return <LockedField label="Queue" value="redis" source="queue.default" badge={false} size="sm" />;
}
```

## Props

| Prop                  | Type                                       | Default                                                      | Description                                                                                                          |
| --------------------- | ------------------------------------------ | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `label`               | `ReactNode`                                | —                                                            | Required. The setting's name and the control's label, such as "Tenant resolver".                                     |
| `value`               | `string`                                   | —                                                            | Required. What the config sets it to, as people read it, such as "Domain" or "13 months".                            |
| `source`              | `string`                                   | —                                                            | The config key that fixes it, shown as code in the reason. Without it (and without `reason`) there's no reason line. |
| `file`                | `string`                                   | —                                                            | The file the key lives in, such as `config/analytics.php`. With it, the reason names both.                           |
| `reason`              | `ReactNode`                                | —                                                            | Replaces the built reason.                                                                                           |
| `badge`               | `boolean`                                  | `true`                                                       | Shows the badge in the box.                                                                                          |
| `size`                | `'sm' \| 'md'`                             | `'md'`                                                       | The box's height. Emitted as `data-size`.                                                                            |
| `badgeLabel`          | `string`                                   | `'Set in config'`                                            | The badge's text. See [Translated text](#translated-text).                                                           |
| `reasonLabel`         | `string`                                   | `"Fixed by {source}, so it can't be changed here."`          | The reason with a key only. `{source}` is the key.                                                                   |
| `reasonWithFileLabel` | `string`                                   | `"Fixed in {file} ({source}), so it can't be changed here."` | The reason with a file. `{file}` and `{source}` render as code in the order the text puts them.                      |
| `classes`             | `Partial<Record<LockedFieldPart, string>>` | —                                                            | Extra classes per [part](#parts). `classes.root` is merged with `className`.                                         |

`className` goes to the root `<div>`. Every other attribute, including `id`, `aria-*`, `data-*` and listeners such as `onFocus`, goes to the native `<input>`, and so does the `ref`. The input is always `type="text"` and `readOnly`. `name` and `disabled` are dropped even if an untyped caller passes them, so the value is never submitted and the field stays focusable. Your own `aria-describedby` is kept after the badge and reason ids.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-locked-field` class, and every part, the root included, carries `data-scope="locked-field"` and a `data-part` attribute.

| Part      | Element | Description                                                                  |
| --------- | ------- | ---------------------------------------------------------------------------- |
| `root`    | `div`   | The field, `.apui-locked-field`. Carries `data-size`.                        |
| `label`   | `label` | The setting's name, linked to the control.                                   |
| `box`     | `div`   | The sunken box around the lock, value and badge.                             |
| `icon`    | `span`  | The lock icon. `aria-hidden`.                                                |
| `control` | `input` | The native `<input readonly>` with the value.                                |
| `badge`   | `span`  | The "Set in config" badge, with a code icon. Its id is `<id>-badge`.         |
| `reason`  | `p`     | The reason sentence. Its id is `<id>-reason`.                                |
| `source`  | `code`  | Each file or key inside the built reason, `dir="ltr"`. Not used by `reason`. |

## Translated text

| Prop                  | Default English                                            |
| --------------------- | ---------------------------------------------------------- |
| `badgeLabel`          | `Set in config`                                            |
| `reasonLabel`         | `Fixed by {source}, so it can't be changed here.`          |
| `reasonWithFileLabel` | `Fixed in {file} ({source}), so it can't be changed here.` |

The props override the text for one field. Without them, the English strings are looked up through [`TranslationProvider`](../../translations.md), so one catalogue translates every LockedField. Keep `{file}` and `{source}` in a translation; they can move to wherever the language puts them.

## Types

```ts
import type {
  LockedFieldPart,
  LockedFieldProps,
  LockedFieldSize,
} from '@artisanpack-ui/react/form';
```

| Type               | Description                                                                            |
| ------------------ | -------------------------------------------------------------------------------------- |
| `LockedFieldProps` | The component's props, including the native `<input>` attributes it passes on.         |
| `LockedFieldSize`  | `'sm' \| 'md'`                                                                         |
| `LockedFieldPart`  | `'root' \| 'label' \| 'box' \| 'icon' \| 'control' \| 'badge' \| 'reason' \| 'source'` |

## Accessibility

| Keys  | Action                                                               |
| ----- | -------------------------------------------------------------------- |
| `Tab` | Moves focus to the value. It can be selected and copied, not edited. |

- The value is a native input with `readonly`, never `disabled`, so it stays in the tab order, keeps 4.5:1 contrast and is read as read-only with its label.
- The control is described by the badge and the reason (`aria-describedby`), so a screen reader hears why it can't be changed and what fixes it.
- The lock and the badge's icon are hidden from screen readers. The badge says it in words, so the lock is never the only cue.
- The box never looks editable: a sunken surface, a muted edge, no hover change and a default cursor. It keeps the focus ring on keyboard focus.
- The file and the key are `<code dir="ltr">`, so they read the same inside a right-to-left sentence.
- The value, file and key are rendered as text, never as HTML.
- The lock is presentation only: the server must still refuse a change to a setting the config fixes.

## Related

- [LockedField in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/locked-field): anatomy, tokens and live examples.
- [Input](input.md) for the editable field it sits beside.
- [Fieldset](fieldset.md) to group settings under one heading.
- [Translations](../../translations.md) for translating the badge and reason.
- [Form components](../form.md) for the behavior every form field shares.
