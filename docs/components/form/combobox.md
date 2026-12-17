---
title: Combobox
menu_order: 60
meta_description: The React Combobox component. A text input that filters a listbox, with multiple values as chips, tags, remote search and create.
---

# Combobox

A text input that filters a listbox as people type. It holds one value, or several shown as removable chips with `multiple`, and can offer to create a value that isn't listed. `multiple` with `allowCreate` is a tags input. Use it for lists too long to scan in a [Select](select.md), or when the options come from a search on the server.

```ts
import { Combobox } from '@artisanpack-ui/react/form';
// or
import { Combobox } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Combobox, type ComboboxValue } from '@artisanpack-ui/react/form';

const properties = [
  { value: 'lakeview', label: 'Lakeview Lofts', description: '12 units · Chicago' },
  { value: 'lakeside', label: 'Lakeside Cottages', description: '4 units · Madison' },
  { value: 'harbor', label: 'Harbor Point', description: '30 units · Boston' },
];

export function PropertyPicker() {
  const [property, setProperty] = useState<ComboboxValue>(null);

  return (
    <Combobox
      label="Property"
      name="property"
      options={properties}
      value={property}
      onValueChange={setProperty}
    />
  );
}
```

Typing filters the options by their label and marks the matching text. Choosing an option puts its label in the input; `onValueChange` receives its value. The value is a string or `null`, or an array of strings with `multiple`.

### Options

An option is a string (used as both value and label) or an object with `value` and optional `label`, `description`, `icon`, `color` and `disabled`. Values are strings. `icon` takes a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons).

### Multiple values

With `multiple`, the value is an array and each chosen option shows as a chip with a remove button. Enter toggles the highlighted option and keeps the listbox open. Backspace in the empty input removes the last chip. `max` caps how many values can be chosen. An option's `color` tints its chip.

```tsx
import { useState } from 'react';
import { Combobox, type ComboboxValue } from '@artisanpack-ui/react/form';

export function Amenities() {
  const [amenities, setAmenities] = useState<ComboboxValue>(['parking']);

  return (
    <Combobox
      label="Amenities"
      name="amenities[]"
      multiple
      max={5}
      value={amenities}
      onValueChange={setAmenities}
      options={[
        { value: 'parking', label: 'Parking', color: 'info' },
        { value: 'pool', label: 'Pool', color: 'success' },
        { value: 'gym', label: 'Gym' },
      ]}
    />
  );
}
```

### Tags: creating values

`allowCreate` adds a "Create “…”" option for typed text that matches no option. Choosing it calls `onCreate` with the text and adds it to the value. The Combobox keeps created values listed, but add them to your `options` if they should stay listed after a remount.

```tsx
import { useState } from 'react';
import { Combobox, type ComboboxValue } from '@artisanpack-ui/react/form';

export function ListingTags() {
  const [tags, setTags] = useState<ComboboxValue>([]);
  const [tagOptions, setTagOptions] = useState(['Pet friendly', 'Furnished', 'Short term']);

  return (
    <Combobox
      label="Listing tags"
      placeholder="Add a tag…"
      hint="Press Enter to add, Backspace to remove the last tag."
      multiple
      allowCreate
      options={tagOptions}
      value={tags}
      onValueChange={setTags}
      onCreate={(tag) => setTagOptions((list) => [...list, tag])}
    />
  );
}
```

### Remote search

With `remote`, the Combobox doesn't filter: listen to `onSearchChange` and pass the matching options yourself. `loading` shows a spinner in the box and the loading text in the listbox.

```tsx
import { useState } from 'react';
import { Combobox, type ComboboxOption, type ComboboxValue } from '@artisanpack-ui/react/form';

export function OwnerSearch() {
  const [owner, setOwner] = useState<ComboboxValue>(null);
  const [people, setPeople] = useState<ComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);

  const find = async (search: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/people?search=${encodeURIComponent(search)}`);
      setPeople(await response.json());
    } finally {
      setLoading(false);
    }
  };

  return (
    <Combobox
      label="Owner"
      remote
      options={people}
      loading={loading}
      value={owner}
      onValueChange={setOwner}
      onSearchChange={find}
    />
  );
}
```

Debounce `find` yourself if the server needs it. `search` sets the input's text when the Combobox first renders.

### Custom option and empty content

`renderItem` renders each option's label and receives the option (`value`, `label`, `description`, `icon`, `color`, `disabled`); the description still renders under it. `empty` replaces the text shown when nothing matches, for example with a link to add a record.

```tsx
import { Combobox } from '@artisanpack-ui/react/form';

const people = [
  { value: 'olivia', label: 'Olivia Chen', description: 'Leasing' },
  { value: 'marcus', label: 'Marcus Reed', description: 'Maintenance' },
];

export function OwnerPicker() {
  return (
    <Combobox
      label="Owner"
      options={people}
      renderItem={(option) => <strong>{option.label}</strong>}
      empty={
        <>
          No people match. <a href="/people/new">Add a person</a>.
        </>
      }
    />
  );
}
```

### Clearing, icons and states

`clearable` adds a button that clears the value, shown while there is one. `leadingIcon` adds an icon before the input (`icon` takes your own node and overrides it). `hint`, `error`, `invalid`, `disabled` and `required` work as on [Input](input.md). `readonly` (or `readOnly`) shows the value but blocks typing, choosing, removing chips and clearing; unlike `disabled`, the input stays focusable and the value is submitted. A disabled Combobox, like a native disabled field, isn't submitted. `size` sets the control height.

### Submitting with a form

The visible input's text is never submitted. With `name`, the Combobox renders a hidden input carrying the value, or one per value with `multiple` (use a name such as `tags[]` if the server expects an array). Nothing is submitted while the value is empty.

## Props

| Prop             | Type                                    | Default                         | Description                                                                                                                      |
| ---------------- | --------------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `options`        | `ComboboxOption[]`                      | `[]`                            | The options to choose from.                                                                                                      |
| `value`          | `string \| string[] \| null`            | —                               | The value of a controlled combobox: a string or `null`, or an array with `multiple`.                                             |
| `defaultValue`   | `string \| string[] \| null`            | `null`, or `[]` with `multiple` | The initial value of an uncontrolled combobox.                                                                                   |
| `onValueChange`  | `(value: ComboboxValue) => void`        | —                               | Called when a choice, a chip's removal or the clear button changes the value.                                                    |
| `multiple`       | `boolean`                               | `false`                         | Chooses several values, shown as removable chips. Emitted as `data-multiple`.                                                    |
| `max`            | `number`                                | —                               | With `multiple`, the most values that can be chosen.                                                                             |
| `allowCreate`    | `boolean`                               | `false`                         | Offers "Create “…”" for typed text that matches no option; choosing it calls `onCreate`.                                         |
| `onCreate`       | `(value: string) => void`               | —                               | Called with the new value when the create option is chosen.                                                                      |
| `remote`         | `boolean`                               | `false`                         | The app filters the options: listen to `onSearchChange` and pass the results.                                                    |
| `search`         | `string`                                | —                               | The text in the input when it first renders. It filters (unless `remote`) and marks the matches.                                 |
| `onSearchChange` | `(search: string) => void`              | —                               | Called with the text as the person types; with `remote`, the query to filter by.                                                 |
| `loading`        | `boolean`                               | `false`                         | Shows the spinner and the loading text. Emitted as `data-loading`.                                                               |
| `clearable`      | `boolean`                               | `false`                         | Adds a button that clears the value, shown while there is one.                                                                   |
| `size`           | `'sm' \| 'md' \| 'lg'`                  | `'md'`                          | Control height. Emitted as `data-size`.                                                                                          |
| `label`          | `ReactNode`                             | —                               | The visible label, linked to the input.                                                                                          |
| `hint`           | `ReactNode`                             | —                               | Help text under the control, linked with `aria-describedby`.                                                                     |
| `error`          | `string`                                | —                               | Validation message. Marks the field invalid and is linked with `aria-describedby`.                                               |
| `invalid`        | `boolean`                               | `false`                         | Marks the field invalid without a message.                                                                                       |
| `disabled`       | `boolean`                               | `false`                         | Disables the input, the buttons and the chips. The value isn't submitted.                                                        |
| `readonly`       | `boolean`                               | `false`                         | Shows the value but blocks changes. The input stays focusable and the value is submitted. Emitted as `data-readonly`. Since 2.2. |
| `readOnly`       | `boolean`                               | —                               | React's spelling of `readonly`; `readonly` wins when both are set.                                                               |
| `required`       | `boolean`                               | `false`                         | Marks the field required and shows the required mark.                                                                            |
| `placeholder`    | `string`                                | `'Search…'`                     | Shown in the empty input.                                                                                                        |
| `name`           | `string`                                | —                               | Submits the value in hidden inputs, one per value with `multiple`.                                                               |
| `open`           | `boolean`                               | —                               | Whether the listbox is open (controlled). Pair it with `onOpenChange`.                                                           |
| `defaultOpen`    | `boolean`                               | —                               | The initial state of an uncontrolled listbox.                                                                                    |
| `onOpenChange`   | `(open: boolean) => void`               | —                               | Called when the listbox opens or closes itself.                                                                                  |
| `portal`         | `boolean`                               | `true`                          | Renders the listbox at the end of the body (a React portal). Off renders it in place.                                            |
| `leadingIcon`    | `string`                                | —                               | Icon name before the input, resolved through the icon registry. `icon` overrides it.                                             |
| `icon`           | `ReactNode`                             | —                               | Your own leading icon. Overrides `leadingIcon`.                                                                                  |
| `renderItem`     | `(option: ComboboxItem) => ReactNode`   | —                               | Renders an option's label, given the option. The match highlighting is then up to you.                                           |
| `empty`          | `ReactNode`                             | —                               | Replaces the text shown when nothing matches. Ignored while `loading`.                                                           |
| `emptyLabel`     | `string`                                | `'No matches for “{search}”.'`  | Shown when nothing matches; `{search}` is the typed text.                                                                        |
| `loadingLabel`   | `string`                                | `'Loading…'`                    | Shown in the listbox while loading.                                                                                              |
| `createLabel`    | `string`                                | `'Create “{value}”'`            | The create option's text; `{value}` is the typed text.                                                                           |
| `removeLabel`    | `string`                                | `'Remove {label}'`              | A chip remove button's accessible name; `{label}` is the chip's label.                                                           |
| `removedLabel`   | `string`                                | `'Removed {label}.'`            | Announced when a chip is removed; `{label}` is the chip's label.                                                                 |
| `clearLabel`     | `string`                                | `'Clear'`                       | The clear button's accessible name.                                                                                              |
| `triggerLabel`   | `string`                                | `'Show options'`                | The chevron button's accessible name.                                                                                            |
| `classes`        | `Partial<Record<ComboboxPart, string>>` | —                               | Extra classes per [part](#parts), such as `{ content: 'max-h-80' }`. `classes.root` is merged with `className`.                  |

Unlike the other fields, Combobox sends `className`, `style` and every other native attribute (`id`, `data-*`, `aria-*`, listeners) to the root `<div>`, and the `ref` points at that `<div>`: the input's text isn't the value, so nothing falls through to it. Name the input with `label`, not `aria-label`. `aria-describedby` is the exception: it describes the input, and your ids come before the hint and error. An `id` you pass doesn't go on the root: it names the input `<id>-control` and the label `<id>-label`, and the root gets `combobox:<id>`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload                      |
| ---------- | -------------- | --------------- | ---------------------------- |
| `value`    | `defaultValue` | `onValueChange` | `string \| string[] \| null` |
| `open`     | `defaultOpen`  | `onOpenChange`  | `boolean`                    |

The typed text isn't the value: `search` only sets it on the first render, and `onSearchChange` reports it. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback         | Payload                      | Description                                                                          |
| ---------------- | ---------------------------- | ------------------------------------------------------------------------------------ |
| `onValueChange`  | `string \| string[] \| null` | An option was chosen or toggled, a chip removed or the value cleared.                |
| `onSearchChange` | `string`                     | The person typed in the input. Not called when choosing an option rewrites the text. |
| `onOpenChange`   | `boolean`                    | The listbox opened or closed itself.                                                 |
| `onCreate`       | `string`                     | The create option was chosen. The new value is also added to the value.              |

Combobox has no `onChange`. While `readonly`, no choice reaches `onValueChange` or `onCreate`. Other DOM listeners go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-combobox` class, and every other part carries a `data-part` attribute you can also target in CSS. Part names with two words are rendered in kebab case, such as `data-part="chip-remove"`.

| Part              | Element  | Description                                                                                                                             |
| ----------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `root`            | `div`    | The field, `.apui-combobox`. Carries `data-size`, `data-multiple`, `data-invalid`, `data-disabled`, `data-readonly` and `data-loading`. |
| `label`           | `label`  | The visible label.                                                                                                                      |
| `required`        | `span`   | The `*` mark inside the label. `aria-hidden`.                                                                                           |
| `box`             | `div`    | The bordered box around the icon, chips, input and buttons.                                                                             |
| `icon`            | `span`   | The leading icon, and an option's icon. `aria-hidden`.                                                                                  |
| `chip`            | `span`   | A chosen value with `multiple`. Carries `data-value` and `data-color`.                                                                  |
| `chipRemove`      | `button` | A chip's remove button. Not rendered while `readonly`.                                                                                  |
| `control`         | `input`  | The text input, `role="combobox"`.                                                                                                      |
| `spinner`         | `span`   | The loading spinner. `aria-hidden`.                                                                                                     |
| `clearTrigger`    | `button` | The clear button.                                                                                                                       |
| `trigger`         | `button` | The chevron button that opens the listbox.                                                                                              |
| `hint`            | `p`      | The help text.                                                                                                                          |
| `error`           | `p`      | The error message, with an alert icon.                                                                                                  |
| `positioner`      | `div`    | Positions the listbox.                                                                                                                  |
| `content`         | `div`    | The listbox.                                                                                                                            |
| `item`            | `div`    | One option. Carries `data-create` on the create option.                                                                                 |
| `itemText`        | `span`   | An option's label and description.                                                                                                      |
| `mark`            | `mark`   | The text that matches the search.                                                                                                       |
| `itemDescription` | `span`   | An option's second line.                                                                                                                |
| `itemIndicator`   | `span`   | The check on a chosen option with `multiple`.                                                                                           |
| `empty`           | `div`    | The text shown when nothing matches, or while loading.                                                                                  |
| `status`          | `span`   | A polite live region that announces removed chips.                                                                                      |

## Translated text

| Prop           | Default English              |
| -------------- | ---------------------------- |
| `placeholder`  | `Search…`                    |
| `emptyLabel`   | `No matches for “{search}”.` |
| `loadingLabel` | `Loading…`                   |
| `createLabel`  | `Create “{value}”`           |
| `removeLabel`  | `Remove {label}`             |
| `removedLabel` | `Removed {label}.`           |
| `clearLabel`   | `Clear`                      |
| `triggerLabel` | `Show options`               |

Combobox's placeholders use braces (`{search}`), not colons. A prop wins over the catalogue; without it, a [`TranslationProvider`](../../translations.md) translates the text app-wide.

## Types

```ts
import type {
  ComboboxColor,
  ComboboxItem,
  ComboboxOption,
  ComboboxPart,
  ComboboxProps,
  ComboboxSize,
  ComboboxValue,
} from '@artisanpack-ui/react/form';
```

| Type             | Description                                                                                                                                                                                                   |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ComboboxProps`  | The component's props, including the native `<div>` attributes of the root.                                                                                                                                   |
| `ComboboxOption` | `string \| { value: string; label?: string; description?: string; icon?: string; color?: ComboboxColor; disabled?: boolean }`                                                                                 |
| `ComboboxItem`   | The option `renderItem` receives: `{ value: string; label: string; description?: string; icon?: string; color?: string; disabled?: boolean; create?: boolean }`. Re-exported from `@artisanpack-ui/behavior`. |
| `ComboboxValue`  | `string \| string[] \| null`                                                                                                                                                                                  |
| `ComboboxColor`  | The eight semantic colors, for an option's chip.                                                                                                                                                              |
| `ComboboxSize`   | `'sm' \| 'md' \| 'lg'`                                                                                                                                                                                        |
| `ComboboxPart`   | The part names in the [Parts](#parts) table.                                                                                                                                                                  |

## Accessibility

| Keys                    | Action                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `Tab`                   | Moves focus to the input.                                                                |
| Typing                  | Filters the options (or sends the search, with `remote`) and highlights the first match. |
| `ArrowDown` / `ArrowUp` | Opens the listbox and moves through the options, skipping disabled ones.                 |
| `Home` / `End`          | Moves to the first or last option while open.                                            |
| `Enter`                 | Chooses the highlighted option; with `multiple`, toggles it and keeps the listbox open.  |
| `Escape`                | Closes the listbox; the value stays.                                                     |
| `Backspace`             | With `multiple`, in the empty input, removes the last chip and announces it.             |

- Always pass a visible `label`. Attributes land on the root, so an `aria-label` doesn't name the input.
- The input is `role="combobox"` with `aria-expanded`, `aria-controls`, `aria-autocomplete="list"` and `aria-activedescendant` on the highlighted option.
- The listbox is labelled by the label; with `multiple` it sets `aria-multiselectable`, and chosen options set `aria-selected`.
- Matches are shown with weight and an underline, not color alone.
- Each chip's remove button is named "Remove {label}"; removing a chip is announced through the status region.
- Hint and error are linked to the input with `aria-describedby`; invalid sets `aria-invalid`.
- The listbox opens under the control at its start edge, mirrors in RTL and flips when there's no room.

## Related

- [Combobox in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/combobox): anatomy, tokens and live examples.
- [Select](select.md) for short lists without typing.
- [CheckboxGroup](checkbox-group.md) for a few options that should all stay visible.
- [FilterChip](filter-chip.md) to put a Combobox behind a filter pill.
- [Input](input.md) for the shared field anatomy.
