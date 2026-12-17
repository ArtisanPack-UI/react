---
title: Form
menu_order: 10
meta_description: The React form components. Text fields, choices, pickers, uploads and form layout, and the label, hint, error and attribute behavior they share.
---

# Form

The form components collect input: text fields, choices, pickers, uploads, filters, and the form and fieldset that lay them out. Import them from the `@artisanpack-ui/react/form` subpath, or from the package root.

```ts
import { Button, Checkbox, Input, Select } from '@artisanpack-ui/react/form';
```

## Components

- [Button](form/button.md): triggers an action, as a native button or a link with the same styles, with variants, icons and loading.
- [Checkbox](form/checkbox.md): turns one option on or off, with an indeterminate state, a description and an error.
- [CheckboxGroup](form/checkbox-group.md): a labeled set of checkboxes whose value is an array, with select all, columns and cards.
- [CodeEditor](form/code-editor.md): editable code with file tabs, a language select, line numbers and diagnostics.
- [ColorPicker](form/color-picker.md): a color field with a picker popover, four text formats, opacity, swatches and an eyedropper.
- [Combobox](form/combobox.md): a text input that filters a listbox, for one value, several as chips, tags, remote search and create.
- [ConditionBuilder](form/condition-builder.md): rows of property, operator and value with add and remove, limited to a registry's filterable properties.
- [DatePicker](form/date-picker.md): a date field with a calendar popover for one date, a range or a date and time, plus a comparison range.
- [Fieldset](form/fieldset.md): groups related fields under a legend with a title and description, as a panel, divided or plain.
- [File](form/file.md): a drop zone over a native file input, listing the chosen files with size, progress, errors and remove buttons.
- [FilterChip](form/filter-chip.md): a filter pill that shows its value and opens a panel holding the filter's control, with a clear button.
- [Form](form/form-component.md): a native form that stacks its fields and ends with an actions row.
- [Input](form/input.md): a single-line text field with a label, hint, error, prefix, suffix and icons.
- [LockedField](form/locked-field.md): a read-only setting fixed by the app's config, with a lock, a badge and the reason it can't change.
- [Password](form/password.md): a password field with a reveal button, an optional strength meter and live requirements.
- [Pin](form/pin.md): a row of single-character cells for one-time codes, with paste, SMS autofill, masking and grouping.
- [RadioGroup](form/radio-group.md): chooses one option from a small set, as plain radios, cards or joined segments.
- [Range](form/range.md): a slider for one value or a from–to range, with a value bubble, marks and formatting.
- [Rating](form/rating.md): shows a star score with half stars and a review count, or collects one with radios.
- [RichTextEditor](form/rich-text-editor.md): formatted text editing with a toolbar, HTML or Markdown output, shortcuts and a counter.
- [SegmentedControl](form/segmented-control.md): chooses one setting from two to five short options, as joined segments on a track.
- [Select](form/select.md): the native select in the field anatomy, with options, optgroups, a placeholder and a leading icon.
- [Signature](form/signature.md): captures a signature by drawing, typing or uploading, as a PNG data URL.
- [Textarea](form/textarea.md): multi-line text with a character counter and auto-resize.
- [Toggle](form/toggle.md): a switch for settings that take effect right away, with a label and a description.
- [ValidationSummary](form/validation-summary.md): lists a form's errors after a failed submit, each linked to its field.

The deprecated `Editor` and `Radio` aliases are covered in [Deprecated components](deprecated.md).

## Shared field behavior

The form fields render the same anatomy and follow the same rules, so what you learn on [Input](form/input.md) carries over.

### Label, hint and error

A field renders its `label`, then the control, then `hint`, then `error`. Checkbox and Toggle call the hint `description`. `label`, `hint` and `description` take any React node; `error` is a string.

- `label` renders a visible `<label>` linked to the control. Always pass one. A field without a label needs an `aria-label`, and a placeholder never replaces the label. CheckboxGroup and RadioGroup render it as the `<legend>` of their fieldset.
- `error` renders the message with an alert icon, so the error is never shown by color alone, and marks the field invalid.
- `invalid` marks the field invalid without a message, for when the message is shown elsewhere, such as in a [ValidationSummary](form/validation-summary.md).

An invalid field sets `data-invalid` on the root and `aria-invalid="true"` on the control. A field that isn't invalid leaves `aria-invalid` alone, so one you pass yourself is kept. The error text isn't a live region: after a failed submit, move focus to the first invalid field or show a ValidationSummary, which takes focus.

### How ids and aria-describedby connect

Each field uses the `id` you pass as the control's id, or generates one with `useId()`. The hint, description and error get `<id>-hint`, `<id>-description` and `<id>-error`, and exist only when that part renders. The control's `aria-describedby` lists the hint, then the error, then any ids you passed. Password puts its requirements list between the hint and the error. Combobox is the exception: it puts your ids first. Group fields such as RadioGroup, SegmentedControl, Signature and RichTextEditor use the id as the base for their inner ids.

### Required

`required` sets the native `required` attribute (or `aria-required` where there's no native control) and shows a `*` after the label. The mark is `aria-hidden`, because screen readers already announce "required". Checkbox and Toggle set `required` without a mark. CheckboxGroup has no `required` prop, so check "at least one" yourself.

### Read-only

Input, Password, Textarea, CodeEditor, Combobox and DatePicker take `readonly`, and React's `readOnly` works too; `readonly` wins when both are set. RichTextEditor and Rating take only `readonly`.

### Where attributes and refs go

On the single-control fields, `className` goes to the root and every other native attribute, `ref` included, goes to the native control. So `name`, `autoComplete`, `aria-*` and `data-*` work the way they do on a plain `<input>`, and the field submits with a native form.

The exceptions:

- **Combobox** puts its attributes and ref on its root `<div>`. Name it with `label`, and submit it with its `name` prop, which renders one hidden input per value.
- **CheckboxGroup**, **RadioGroup**, **ConditionBuilder** and **Fieldset** put them on the `<fieldset>`; on RadioGroup, `name` names the radios.
- **SegmentedControl** puts `className`, `style`, `id` and the ref on the root, the `aria-label`, `aria-labelledby` and `aria-describedby` on the radio group, and everything else on every radio.
- **Rating**, **RichTextEditor**, **Signature**, **FilterChip** and **ValidationSummary** put theirs on the root `<div>`. RichTextEditor and Signature submit through a hidden input with their `name`.
- **DatePicker** submits the ISO value through its `name` (as `name[]` in range mode), and **ConditionBuilder** submits `name[i][property]`, `name[i][operator]` and `name[i][value]`.
- **Range** with `dual` submits `name[]`, and its ref is the end thumb.
- **Form** puts everything on the `<form>`, and **Button**'s ref is the `<button>`, or the `<a>` when it renders a link.

### Controlled and uncontrolled

Pass `value` and `onValueChange` (`checked` and `onCheckedChange` on Checkbox and Toggle) to control a field, or `defaultValue` to let it keep its own state. The callbacks receive the new value, not an event. On the single-control fields the native `onChange` still fires too, before them. Combobox, CheckboxGroup, RadioGroup, ColorPicker, ConditionBuilder, Rating, RichTextEditor and Signature have no `onChange`: use their own callbacks. Choice fields compare values as strings but give them back with their original type, so a number stays a number. Fields with a popover (ColorPicker, Combobox, DatePicker and FilterChip) take `open`, `defaultOpen` and `onOpenChange` too, and render the popover in a portal. See [React conventions](../components.md#react-conventions).

When a native form resets, the uncontrolled Pin, Textarea, Toggle and SegmentedControl follow it. RadioGroup, Rating and Range don't.

### Translated text

Built-in text, such as "Select all", "Show options" or "Remove :name", goes through the [TranslationProvider](../translations.md). Each string also has a prop that wins over it: a `…Label` prop on most fields, or a `strings` object on ConditionBuilder and FilterChip. Placeholders are written `:name` on File, CodeEditor, Rating and RichTextEditor, and `{name}` on Combobox, DatePicker, ConditionBuilder, FilterChip, LockedField, Textarea and ValidationSummary; each component page lists its own.

## Shared text rules

Some fields follow rules every stack shares, so the same input gives the same result in React, Vue and Livewire:

- **Password** scores strength from 0 (empty) to 4: one point each for 8 or more characters, 12 or more, mixed case, a digit and a symbol, minus one, kept between 1 and 4. `passwordStrength` exports the same scoring. A requirement whose pattern isn't a valid regular expression counts as unmet.
- **Pin** keeps only the characters its `type` allows (digits, or letters and digits) and stops at its length, also when people paste.
- **Range** places values as a percentage of the track, clamped to 0–100.
- **Textarea** announces the characters left only near the limit: within 10% of `maxLength`, or 10 characters if that's more.
- **ValidationSummary** links each error to its field: the element with that id, else the control with that `name`.

## Related

- [Components](../components.md) for the React conventions and the full component list.
- [Laravel and Inertia](../laravel-inertia.md) for binding these fields to an Inertia form.
