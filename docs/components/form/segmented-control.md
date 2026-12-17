---
title: SegmentedControl
menu_order: 210
meta_description: The React SegmentedControl component. Choose one setting from two to five short options as joined segments, with icons and form support.
---

# SegmentedControl

Chooses one setting from two to five short options, such as Pinned / Daily / None or a density, as joined segments on a track. It's a radio group of native radios, so it has one tab stop, arrow keys and a value that submits with a form. Use [Tabs](../layout/tabs.md) to switch between panels, and [RadioGroup](radio-group.md) for more options or options that need a description.

**Since:** 2.2.

```ts
import { SegmentedControl } from '@artisanpack-ui/react/form';
// or
import { SegmentedControl } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { SegmentedControl } from '@artisanpack-ui/react/form';

export function DashboardVisibility() {
  const [visibility, setVisibility] = useState<string | number>('Daily');

  return (
    <SegmentedControl
      name="visibility"
      label="Show on dashboard"
      options={['Pinned', 'Daily', 'None']}
      value={visibility}
      onValueChange={setVisibility}
    />
  );
}
```

### Options

An option is a string, which is both value and label, or an object. Values can be strings or numbers. They're compared as strings, and `onValueChange` receives the value as you gave it.

| Key        | Type               | Description                                                                                                                                                           |
| ---------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`    | `string \| number` | The option's value.                                                                                                                                                   |
| `label`    | `ReactNode`        | The segment's text. Defaults to the value, so every segment is named.                                                                                                 |
| `icon`     | `ReactNode`        | An icon before the text: a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or your own node. Decorative. |
| `disabled` | `boolean`          | Disables this segment only. The arrow keys skip it.                                                                                                                   |

```tsx
import { SegmentedControl, type SegmentedControlOption } from '@artisanpack-ui/react/form';

const densities: SegmentedControlOption[] = [
  { value: 'compact', label: 'Compact', icon: 'list' },
  { value: 'default', label: 'Default', icon: 'layout-grid' },
  { value: 'comfortable', label: 'Comfortable', icon: 'square' },
];

export function DensityControl() {
  return <SegmentedControl label="Density" options={densities} defaultValue="default" />;
}
```

A named icon that points a direction mirrors under right-to-left layouts.

### Sizes and full width

`size` follows the control heights: `sm`, `md` (the default) or `lg`. `fullWidth` stretches the track and shares it equally between the segments.

```tsx
import { SegmentedControl } from '@artisanpack-ui/react/form';

const options = ['Compact', 'Default', 'Comfortable'];

export function DensitySizes() {
  return (
    <>
      <SegmentedControl size="sm" label="Density" options={options} defaultValue="Default" />
      <SegmentedControl size="lg" label="Density" options={options} defaultValue="Default" />
      <SegmentedControl fullWidth label="Density" options={options} defaultValue="Default" />
    </>
  );
}
```

### Hidden label

`label` is required, since it names the radiogroup. Where the setting row or toolbar already says what it is, `hideLabel` keeps the label for screen readers and hides it visually.

```tsx
import { SegmentedControl } from '@artisanpack-ui/react/form';

export function ReportRange() {
  return (
    <SegmentedControl
      hideLabel
      label="Range"
      options={[
        { value: '7d', label: '7 days' },
        { value: '28d', label: '28 days' },
        { value: '90d', label: '90 days' },
      ]}
      defaultValue="28d"
    />
  );
}
```

On a glass surface, such as a [Navbar](../navigation/navbar.md) with `surface="glass-subtle"`, the track takes the glass inset instead of the sunken surface.

### Hint, error and states

```tsx
import { SegmentedControl } from '@artisanpack-ui/react/form';

const options = ['Pinned', 'Daily', 'None'];

export function VisibilityStates() {
  return (
    <>
      <SegmentedControl
        label="Show on dashboard"
        options={options}
        hint="Pinned widgets stay at the top."
      />
      <SegmentedControl
        label="Show on dashboard"
        options={options}
        required
        error="Choose when to show it."
      />
      <SegmentedControl label="Show on dashboard" options={options} defaultValue="Daily" disabled />
    </>
  );
}
```

## Props

| Prop            | Type                                            | Default          | Description                                                                                   |
| --------------- | ----------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------- |
| `options`       | `SegmentedControlOption[]`                      | —                | Required. The options: strings, or `{ value, label, icon, disabled }` objects.                |
| `label`         | `ReactNode`                                     | —                | Required. Names the group: rendered above the track and referenced by `aria-labelledby`.      |
| `value`         | `string \| number \| null`                      | —                | The selected value (controlled). `null` checks nothing.                                       |
| `defaultValue`  | `string \| number`                              | —                | The initial value of an uncontrolled control.                                                 |
| `onValueChange` | `(value: string \| number) => void`             | —                | Called with the chosen option's value, with its original type.                                |
| `hideLabel`     | `boolean`                                       | `false`          | Hides the label visually. Screen readers still read it.                                       |
| `hint`          | `ReactNode`                                     | —                | Help text under the track, linked to the group with `aria-describedby`.                       |
| `error`         | `string`                                        | —                | Validation message. Marks the control invalid and is linked with `aria-describedby`.          |
| `invalid`       | `boolean`                                       | `false`          | Marks the control invalid without a message. Emitted as `data-invalid`.                       |
| `disabled`      | `boolean`                                       | `false`          | Disables every segment. Emitted as `data-disabled`.                                           |
| `required`      | `boolean`                                       | `false`          | Sets `aria-required` on the group and `required` on the radios, and shows the required mark.  |
| `size`          | `'sm' \| 'md' \| 'lg'`                          | `'md'`           | Follows the control heights. Emitted as `data-size`.                                          |
| `fullWidth`     | `boolean`                                       | `false`          | Stretches the track and shares it equally between the segments. Emitted as `data-full-width`. |
| `name`          | `string`                                        | the control's id | The radios' shared name, which submits with a form.                                           |
| `classes`       | `Partial<Record<SegmentedControlPart, string>>` | —                | Extra classes per [part](#parts). `classes.root` is merged with `className`.                  |

`className`, `style`, `id` and the `ref` go to the root `<div>`. `aria-labelledby` and `aria-describedby` go to the radiogroup, so each segment keeps its own name; an `aria-labelledby` you pass is added after the label's id, and an `aria-describedby` after the hint and error ids. The group is always named by `label`, so an `aria-label` you pass isn't used; use `hideLabel` rather than `aria-label` to hide the label. Every other input attribute, such as `form`, `autoFocus`, `data-*` or `onBlur`, lands on every radio.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload            |
| ---------- | -------------- | --------------- | ------------------ |
| `value`    | `defaultValue` | `onValueChange` | `string \| number` |

An uncontrolled SegmentedControl follows its form's reset, including a form linked with the `form` attribute.

## Callbacks

| Callback        | Payload            | Description                                                       |
| --------------- | ------------------ | ----------------------------------------------------------------- |
| `onValueChange` | `string \| number` | A segment was checked. The value has the type given in `options`. |

The native `onChange` goes to every radio and runs before `onValueChange`. Other listeners such as `onFocus` and `onBlur` land on every radio too.

## Parts

Pass extra classes to a part with `classes`, using the camelCase key. The root carries the `.apui-segmented-control` class, and every part, the root included, carries `data-scope="segmented-control"` and a `data-part` attribute. The `itemText` part's `data-part` is `item-text`.

| Part       | Element | Description                                                                                                         |
| ---------- | ------- | ------------------------------------------------------------------------------------------------------------------- |
| `root`     | `div`   | The control, `.apui-segmented-control`. Carries `data-size`, `data-full-width`, `data-invalid` and `data-disabled`. |
| `label`    | `span`  | The group label. Its id is `<id>-label`. Visually hidden with `hideLabel`.                                          |
| `required` | `span`  | The required mark. `aria-hidden`.                                                                                   |
| `track`    | `div`   | The track, `role="radiogroup"`.                                                                                     |
| `item`     | `label` | One segment, wrapping its radio. Carries `data-disabled`.                                                           |
| `control`  | `input` | The native radio, visually hidden.                                                                                  |
| `icon`     | `span`  | The segment's icon. `aria-hidden`.                                                                                  |
| `itemText` | `span`  | The segment's text.                                                                                                 |
| `hint`     | `p`     | The help text.                                                                                                      |
| `error`    | `p`     | The error text with its icon.                                                                                       |

## Types

```ts
import type {
  ChoiceValue,
  SegmentedControlOption,
  SegmentedControlPart,
  SegmentedControlProps,
  SegmentedControlSize,
} from '@artisanpack-ui/react/form';
```

| Type                     | Description                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `SegmentedControlProps`  | The component's props, including the radio attributes it passes on.                              |
| `SegmentedControlOption` | `string \| { value: string \| number; label?: ReactNode; icon?: ReactNode; disabled?: boolean }` |
| `SegmentedControlSize`   | `'sm' \| 'md' \| 'lg'`                                                                           |
| `ChoiceValue`            | `string \| number`: an option's value, as `onValueChange` passes it back.                        |
| `SegmentedControlPart`   | The part names in the [Parts](#parts) table.                                                     |

## Accessibility

| Keys                      | Action                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| `Tab`                     | Moves focus into the control, to the checked segment or the first one. It's one tab stop. |
| `ArrowRight`, `ArrowDown` | Moves to the next segment and checks it, following the text direction.                    |
| `ArrowLeft`, `ArrowUp`    | Moves to the previous segment and checks it, following the text direction.                |
| `Space`                   | Checks the focused segment.                                                               |

- The track is `role="radiogroup"`, named by the label with `aria-labelledby`. Each segment is a native radio, so it isn't a tablist and has no panels.
- The radios share one name: the `name` you pass, else the control's id. The platform supplies the single tab stop, roving focus and the arrow keys, which skip disabled segments.
- Under right-to-left layouts, `ArrowLeft` and `ArrowRight` move to the segment visually on that side in every browser (the component handles them, since some engines follow DOM order), wrapping at the ends. The segments' order and directional icons mirror.
- The hint and error are linked to the radiogroup with `aria-describedby`. `invalid` sets `aria-invalid` and `required` sets `aria-required` on it.
- The checked segment is raised and has a 3:1 control edge, so the choice never rests on its fill alone.
- Each segment is at least 24px tall, and at least 44px in comfortable density.
- Disabled uses the disabled text color and a not-allowed cursor, never opacity alone.
- Under forced colors the track keeps an edge and the checked segment takes `Highlight`.
- Shows a visible focus ring on the segment while its radio has `:focus-visible`.

## Related

- [SegmentedControl in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/segmented-control): anatomy, tokens and live examples.
- [RadioGroup](radio-group.md) for more options, or options with a description.
- [Tabs](../layout/tabs.md) to switch between panels.
- [Toggle](toggle.md) for a single on or off setting.
