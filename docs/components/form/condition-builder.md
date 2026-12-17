---
title: ConditionBuilder
menu_order: 70
meta_description: The React ConditionBuilder component. Rows of property, operator and value with add and remove, limited to a registry's filterable properties.
---

# ConditionBuilder

Rows of property, operator and value, with add and remove, such as an event goal's "Plan is Pro". It only offers the properties a registry marks as filterable, and each row's operators and value control follow the chosen property's type. Use it for goal types, funnel steps, segments and other rule editors.

**Since:** 2.2.

```ts
import { ConditionBuilder } from '@artisanpack-ui/react/form';
// or
import { ConditionBuilder } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import {
  ConditionBuilder,
  type Condition,
  type ConditionProperty,
} from '@artisanpack-ui/react/form';

const properties: ConditionProperty[] = [
  {
    key: 'plan',
    label: 'Plan',
    type: 'enum',
    values: [
      { value: 'pro', label: 'Pro' },
      { value: 'team', label: 'Team' },
    ],
  },
  { key: 'seats', label: 'Seats', type: 'number' },
  { key: 'referrer', label: 'Referrer', type: 'url' },
  { key: 'trial', label: 'Trial', type: 'boolean' },
  { key: 'card_number', label: 'Card number', filterable: false },
];

export function GoalConditions() {
  const [conditions, setConditions] = useState<Condition[]>([]);

  return (
    <ConditionBuilder
      label="Conditions (optional)"
      properties={properties}
      max={5}
      name="conditions"
      value={conditions}
      onValueChange={setConditions}
    />
  );
}
```

The `Condition`, `ConditionProperty` and `ConditionErrors` types are re-exported from `@artisanpack-ui/behavior` on `/form` and the root. The server-side helpers, `validateConditions` and `sanitizeConditions`, come from `@artisanpack-ui/behavior`, which this package depends on.

A row is `{ id, property, operator, value }`. `value` is always a string; a number property holds its digits, and a boolean holds `'true'` or `'false'`. Add creates a row with the first property and its first operator. Field labels show on the first row only (on every row when the builder is under 36rem wide); later rows keep them for screen readers.

### Properties

Each property has a `key`, a `label` and a `type`, which sets its operators and value control:

| `type`             | Operators                                                                      | Value control                               |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------- |
| `'text'` (default) | is, is not, contains, does not contain, starts with                            | An Input                                    |
| `'url'`            | is, is not, contains, does not contain, starts with                            | An Input kept left to right                 |
| `'number'`         | equals, does not equal, is greater than, is at least, is less than, is at most | A number Input that takes decimals          |
| `'enum'`           | is, is not                                                                     | A Select of `values`, or a Combobox over 12 |
| `'boolean'`        | is                                                                             | A Select of Yes and No                      |

`operators` replaces a property's list and `operatorLabels` names operators the built-in text doesn't. `group` puts consecutive properties into labeled groups in the property select, in registry order, so list each group's properties together. `filterable: false` leaves a property out, and when two properties share a key, the first wins. Over 12 properties, the property control becomes a [Combobox](combobox.md).

### Limits

`min` is the fewest rows: the builder starts with that many and hides remove at it. `max` is the most: at that count, "Up to 5 conditions." replaces the Add button.

```tsx
import { ConditionBuilder, type ConditionProperty } from '@artisanpack-ui/react/form';

const properties: ConditionProperty[] = [{ key: 'path', label: 'Page path', type: 'url' }];

export function FunnelStep() {
  return <ConditionBuilder label="Step matches" properties={properties} min={1} max={3} />;
}
```

### Errors

`error` is a message for the whole builder, such as "Add at least one condition." `errors` holds per-row messages keyed by row id; each marks its control invalid and shows under its row until that field is edited. Validate with `validateConditions` from `@artisanpack-ui/behavior`, which returns errors in that shape.

A new `errors` object shows its messages again, even when they match the last ones, so a resubmission that fails the same way (from `validateConditions` or a server response) shows them again. The exception is the render that carries an edit made in the builder (a field changed, or a row added or removed): an object that is new only because the parent re-rendered with the edited rows doesn't bring back the message the edit just hid. Rows the parent replaces with an unchanged copy, such as a Save handler that clones them, don't count as an edit. Keep `errors` in state, take it from a server response, or memoize it with `useMemo`, rather than building it inline: an object rebuilt on every render brings hidden messages back whenever the parent re-renders for another reason. Passing `undefined` clears every message.

```tsx
import { useState, type FormEvent } from 'react';
import { validateConditions } from '@artisanpack-ui/behavior';
import {
  Button,
  ConditionBuilder,
  Form,
  type Condition,
  type ConditionErrors,
  type ConditionProperty,
} from '@artisanpack-ui/react/form';

const properties: ConditionProperty[] = [{ key: 'seats', label: 'Seats', type: 'number' }];

export function SegmentForm() {
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [errors, setErrors] = useState<ConditionErrors>({});

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrors(validateConditions(conditions, properties));
  };

  return (
    <Form onSubmit={save} actions={<Button type="submit">Save segment</Button>}>
      <ConditionBuilder
        properties={properties}
        min={1}
        value={conditions}
        onValueChange={setConditions}
        errors={errors}
      />
    </Form>
  );
}
```

### Submitting with a form

With `name`, each row renders hidden inputs: `name[0][property]`, `name[0][operator]`, `name[0][value]`, and so on. A `form` attribute is passed on to them.

> **Note:** Conditions come from a browser. On the server, first reject a payload that isn't an array of objects or has more rows than `max`, because `sanitizeConditions` drops those rows without reporting them. Then run `sanitizeConditions` and `validateConditions` from `@artisanpack-ui/behavior` against the registry, reject the request when anything is reported, and map each property to a column through the registry. Never use a property key as a column name or a value as SQL.

### Size, disabled and announcements

`size` sets the controls' size, `'sm'` (the default) or `'md'`. `disabled` disables every control. Adds and removals are announced through the page's [Announcer](../feedback/announcer.md); set `announce={false}` to stop that.

## Props

| Prop            | Type                                            | Default                    | Description                                                                                                                                                   |
| --------------- | ----------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `properties`    | `ConditionProperty[]`                           | —                          | Required. The registry's properties: `{ key, label, type, operators, operatorLabels, values, group, filterable, package }`. Only filterable ones are offered. |
| `value`         | `Condition[]`                                   | —                          | The rows (controlled).                                                                                                                                        |
| `defaultValue`  | `Condition[]`                                   | —                          | The rows an uncontrolled builder starts with.                                                                                                                 |
| `onValueChange` | `(value: Condition[]) => void`                  | —                          | Called with every row after a row is added, removed or edited.                                                                                                |
| `min`           | `number`                                        | `0`                        | The fewest rows: the builder starts with this many, and remove is hidden at it.                                                                               |
| `max`           | `number`                                        | —                          | The most rows: at this count the limit text replaces Add.                                                                                                     |
| `label`         | `string`                                        | `'Conditions'`, translated | The fieldset's legend.                                                                                                                                        |
| `hint`          | `string`                                        | —                          | A line under the rows, linked to the fieldset with `aria-describedby`. Without it, `strings.hint` shows when you set it.                                      |
| `error`         | `string`                                        | —                          | A message for the whole builder. Sets `aria-invalid` on the fieldset.                                                                                         |
| `errors`        | `ConditionErrors`                               | —                          | Per-row messages keyed by row id. Each marks its control invalid and shows under its row. A new object shows its messages again; see [Errors](#errors).       |
| `size`          | `'sm' \| 'md'`                                  | `'sm'`                     | The controls' size. Emitted as `data-size`.                                                                                                                   |
| `disabled`      | `boolean`                                       | `false`                    | Disables every control. Emitted as `data-disabled`.                                                                                                           |
| `name`          | `string`                                        | —                          | Submits the rows in hidden inputs: `name[0][property]`, `name[0][operator]`, `name[0][value]`, …                                                              |
| `announce`      | `boolean`                                       | `true`                     | Announces "Condition added." and "Condition removed." through the page's Announcer.                                                                           |
| `strings`       | `ConditionBuilderStrings`                       | —                          | Replaces the built-in text; keys left out keep their translated defaults. See [Translated text](#translated-text).                                            |
| `classes`       | `Partial<Record<ConditionBuilderPart, string>>` | —                          | Extra classes per [part](#parts), such as `{ row: 'items-end' }`. `classes.root` is merged with `className`.                                                  |

`className`, `style` and every other native `<fieldset>` attribute, including `id`, `form`, `aria-*` and listeners, go to the `<fieldset>`, and so does the `ref`. `form` is also passed to the hidden inputs. Your own `aria-describedby` is kept and added after the hint and error ids.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload       |
| ---------- | -------------- | --------------- | ------------- |
| `value`    | `defaultValue` | `onValueChange` | `Condition[]` |

Rows without an id get one, and the rows are padded to `min`; a controlled value that needed that is reported once through `onValueChange`. Those ids come from `useId`, so they match between server rendering and hydration, and they skip any id a row already has, so raising `min` after the parent stored padded rows adds rows with ids of their own. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback        | Payload       | Description                                            |
| --------------- | ------------- | ------------------------------------------------------ |
| `onValueChange` | `Condition[]` | A row was added, removed or edited. Carries every row. |

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-condition-builder` class, and every part, the root included, carries a `data-part` attribute you can also target in CSS. Part names with two words are rendered as written, such as `data-part="fieldLabel"`.

| Part         | Element    | Description                                                                                    |
| ------------ | ---------- | ---------------------------------------------------------------------------------------------- |
| `root`       | `fieldset` | The builder, `.apui-condition-builder`. Carries `data-size` and `data-disabled`.               |
| `label`      | `legend`   | The legend.                                                                                    |
| `list`       | `div`      | Holds the rows.                                                                                |
| `row`        | `div`      | One condition, a `role="group"` named "Condition N". Carries `data-id`.                        |
| `property`   | `div`      | The property field: its label and a [Select](select.md), or a [Combobox](combobox.md) over 12. |
| `operator`   | `div`      | The operator field: its label and a Select.                                                    |
| `value`      | `div`      | The value field: its label and an [Input](input.md), a Select or a Combobox.                   |
| `fieldLabel` | `label`    | A field's label. Visible on the first row; kept for screen readers on the others.              |
| `rowError`   | `p`        | A row's messages, with an alert icon.                                                          |
| `remove`     | `button`   | A row's remove button. Hidden at `min`.                                                        |
| `add`        | `button`   | The Add condition button. Replaced by the limit text at `max`.                                 |
| `limit`      | `p`        | "Up to N conditions." at `max`.                                                                |
| `hint`       | `p`        | The line under the rows.                                                                       |
| `error`      | `p`        | The builder's message, with an alert icon.                                                     |

## Functions

### conditionBuilderStrings

```ts
function conditionBuilderStrings(
  t: TranslateFunction,
): Required<Omit<ConditionBuilderStrings, 'limit' | 'limitOne' | 'hint'>>;
```

Returns ConditionBuilder's built-in text through a translate function: every label, name, message and operator. Pass `t` from `useTranslator()` to get the text in the current `TranslationProvider`'s language, for example to describe saved conditions elsewhere in the same words.

| Parameter | Type                | Description                                   |
| --------- | ------------------- | --------------------------------------------- |
| `t`       | `TranslateFunction` | A translate function, from `useTranslator()`. |

```tsx
import { conditionBuilderStrings, useTranslator } from '@artisanpack-ui/react';

export function OperatorName({ operator }: { operator: string }) {
  const { t } = useTranslator();
  return <>{conditionBuilderStrings(t).operators[operator] ?? operator}</>;
}
```

## Translated text

`strings` replaces any of the built-in text; keys left out keep their defaults, which a [`TranslationProvider`](../../translations.md) translates app-wide.

| Key                | Default English                                                             |
| ------------------ | --------------------------------------------------------------------------- |
| `label`            | `Conditions`                                                                |
| `property`         | `Property`                                                                  |
| `operator`         | `Condition`                                                                 |
| `value`            | `Value`                                                                     |
| `add`              | `Add condition`                                                             |
| `row`              | `Condition {index}`                                                         |
| `remove`           | `Remove condition {index}: {condition}`                                     |
| `limit`            | `Up to {count} conditions.`                                                 |
| `limitOne`         | `Up to {count} condition.`                                                  |
| `empty`            | `empty`                                                                     |
| `yes`              | `Yes`                                                                       |
| `no`               | `No`                                                                        |
| `added`            | `Condition added.`                                                          |
| `removed`          | `Condition removed.`                                                        |
| `propertyRequired` | `Choose a property.`                                                        |
| `operatorInvalid`  | `Choose a condition this property takes.`                                   |
| `valueRequired`    | `Enter a value.`                                                            |
| `valueNumber`      | `Enter a number.`                                                           |
| `valueNotListed`   | `Choose one of the listed values.`                                          |
| `valueTooLong`     | `Use {max} characters or fewer.`                                            |
| `operators`        | Operator names by key, such as `is_not: 'is not'` and `gte: 'is at least'`. |

`label` is also a prop, which wins. `limit` may hold more plural forms separated by `|`, and `limitOne` is its form when `max` is one; write `{count}` (or `{max}`) for the number in your own `limit` or `limitOne`. `hint` is the line under the rows when you don't pass the `hint` prop; it has no default. `remove` is filled with the row's position and its condition read as text ("Remove condition 2: Plan is Pro"), and `empty` stands in for a missing value. Without a `limit` of your own, the translated "Up to {count} condition.|Up to {count} conditions." is used.

## Types

```ts
import type {
  Condition,
  ConditionBuilderPart,
  ConditionBuilderProps,
  ConditionBuilderSize,
  ConditionBuilderStrings,
  ConditionErrors,
  ConditionProperty,
} from '@artisanpack-ui/react/form';
```

| Type                      | Description                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ConditionBuilderProps`   | The component's props, including the native `<fieldset>` attributes.                                                                                            |
| `ConditionBuilderSize`    | `'sm' \| 'md'`                                                                                                                                                  |
| `ConditionBuilderStrings` | The built-in text `strings` takes: every key in [Translated text](#translated-text), each optional.                                                             |
| `ConditionBuilderPart`    | The part names in the [Parts](#parts) table.                                                                                                                    |
| `Condition`               | One row: `{ id: string; property: string; operator: string; value: string }`. Re-exported from `@artisanpack-ui/behavior`.                                      |
| `ConditionProperty`       | A registry property: `{ key; label; type?; operators?; operatorLabels?; values?; group?; filterable?; package? }`. Re-exported from `@artisanpack-ui/behavior`. |
| `ConditionErrors`         | `Record<string, { property?: string; operator?: string; value?: string }>`, keyed by row id. Re-exported from `@artisanpack-ui/behavior`.                       |

## Accessibility

| Keys                | Action                                                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tab` / `Shift+Tab` | Moves through each row's property, operator, value and remove, then Add.                                                                                                    |
| `Enter` / `Space`   | On Add, adds a row and focuses its property. On remove, removes the row and focuses the next row's property, else Add, or the previous row while Add is hidden or disabled. |

- A `<fieldset>` with a legend; each row is a group named "Condition N", and its controls keep their labels on every row (visibly on the first).
- Remove is named with the row's position and its condition ("Remove condition 2: Plan is Pro").
- Focus never drops to the page after an add or a removal.
- Adds and removals are announced once through the page's Announcer; nothing is announced on load or for rows your app adds.
- Errors are text linked with `aria-describedby` and mark their control `aria-invalid`; never color alone.
- Every label, name, operator and message is translatable.

## Related

- [ConditionBuilder in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/condition-builder): anatomy, tokens and live examples.
- [FilterChip](filter-chip.md) for a single filter in a filter bar.
- [Announcer](../feedback/announcer.md) for the live region the announcements go to.
- [Select](select.md), [Combobox](combobox.md) and [Input](input.md), which each row is built from.
- [Translations](../../translations.md) for `TranslationProvider` and `useTranslator`.
