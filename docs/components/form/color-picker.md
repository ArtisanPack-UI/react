---
title: ColorPicker
menu_order: 50
meta_description: The React ColorPicker component. A color field with a picker popover, four text formats, opacity, swatches and an eyedropper.
---

# ColorPicker

A color field: a swatch button that opens a picker popover, and the color as text beside it. The popover has a saturation and brightness area, hue and opacity sliders, a format select (HEX, RGB, HSL, OKLCH), an eyedropper and preset swatches. The text stays in the field, so typing a color always works. Use it for brand and theme colors.

```ts
import { ColorPicker } from '@artisanpack-ui/react/form';
// or
import { ColorPicker } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { ColorPicker } from '@artisanpack-ui/react/form';

export function AccentColor() {
  const [accent, setAccent] = useState('#1f74bf');

  return (
    <ColorPicker label="Accent color" name="accent" value={accent} onValueChange={setAccent} />
  );
}
```

`value` accepts a color as text in any of the four formats. `onValueChange` reports it in the current format, such as `#1f74bf`. Typed text is applied on Enter or when the field loses focus; text that isn't a color is replaced by the current value.

### Formats

`format` sets the text format: `'hex'` (the default), `'rgb'`, `'hsl'` or `'oklch'`. The format select in the popover switches it, calls `onFormatChange` and reports the value again in the new format. Changing the `format` prop switches it too.

```tsx
import { useState } from 'react';
import { ColorPicker, type ColorTextFormat } from '@artisanpack-ui/react/form';

export function BrandColor() {
  const [color, setColor] = useState('oklch(0.62 0.15 250)');
  const [format, setFormat] = useState<ColorTextFormat>('oklch');

  return (
    <ColorPicker
      label="Brand color"
      format={format}
      onFormatChange={setFormat}
      value={color}
      onValueChange={setColor}
    />
  );
}
```

### Opacity

Opacity is on by default: the popover has an opacity slider, and a color below full opacity adds `aa` to hex and `/ a` to the functions. Set `alpha={false}` to keep every value opaque and hide the slider.

```tsx
import { ColorPicker } from '@artisanpack-ui/react/form';

export function TextColor() {
  return <ColorPicker label="Text color" alpha={false} defaultValue="#1d2433" />;
}
```

### Swatches

`swatches` adds preset colors to the popover, as text in any format. The swatch matching the current value is pressed.

```tsx
import { ColorPicker } from '@artisanpack-ui/react/form';

const brand = ['#1f74bf', '#0b9488', '#de9d16', '#c92f33'];

export function ThemeColor() {
  return <ColorPicker label="Theme color" swatches={brand} defaultValue="#0b9488" />;
}
```

### Eyedropper

The eyedropper button picks a color from anywhere on the screen. It's hidden in browsers without the EyeDropper API.

### Popover, sizes and states

The popover renders at the end of `<body>`; set `portal={false}` to render it in place. Pass `open` and `onOpenChange` to control it. `size` sets the control height (`'sm'`, `'md'` or `'lg'`). `hint`, `error`, `invalid`, `disabled` and `required` work as on [Input](input.md); `disabled` also disables the popover's controls.

```tsx
import { ColorPicker } from '@artisanpack-ui/react/form';

export function HighlightColor() {
  return (
    <ColorPicker
      label="Highlight"
      size="sm"
      required
      hint="Used for badges and links."
      error="Choose a color with more contrast."
    />
  );
}
```

## Props

| Prop              | Type                                       | Default                          | Description                                                                                                 |
| ----------------- | ------------------------------------------ | -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `value`           | `string`                                   | —                                | The color as text in any format (controlled); reported in the current format.                               |
| `defaultValue`    | `string`                                   | —                                | The initial color of an uncontrolled picker. Without a value, the picker starts from black.                 |
| `onValueChange`   | `(value: string) => void`                  | —                                | Called with the color as text in the current format.                                                        |
| `format`          | `'hex' \| 'rgb' \| 'hsl' \| 'oklch'`       | `'hex'`                          | The text format. The format select switches it. Emitted as `data-format`.                                   |
| `onFormatChange`  | `(format: ColorTextFormat) => void`        | —                                | Called when the format select changes the format.                                                           |
| `alpha`           | `boolean`                                  | `true`                           | Offers opacity. Off keeps every value opaque and hides the opacity slider.                                  |
| `swatches`        | `string[]`                                 | `[]`                             | Preset colors as text, shown in the popover.                                                                |
| `size`            | `'sm' \| 'md' \| 'lg'`                     | `'md'`                           | Control height. Emitted as `data-size`.                                                                     |
| `label`           | `ReactNode`                                | —                                | The visible label, linked to the text value.                                                                |
| `hint`            | `ReactNode`                                | —                                | Help text under the field, linked with `aria-describedby`.                                                  |
| `error`           | `string`                                   | —                                | Validation message. Marks the field invalid and is linked with `aria-describedby`.                          |
| `invalid`         | `boolean`                                  | `false`                          | Marks the field invalid without a message.                                                                  |
| `disabled`        | `boolean`                                  | `false`                          | Disables the field and the popover's controls.                                                              |
| `required`        | `boolean`                                  | `false`                          | Sets `required` on the text value and shows the required mark.                                              |
| `open`            | `boolean`                                  | —                                | Whether the popover is open (controlled). Pair it with `onOpenChange`.                                      |
| `defaultOpen`     | `boolean`                                  | —                                | The initial state of an uncontrolled popover.                                                               |
| `onOpenChange`    | `(open: boolean) => void`                  | —                                | Called when the popover opens or closes itself.                                                             |
| `portal`          | `boolean`                                  | `true`                           | Renders the popover at the end of the body (a React portal). Off renders it in place.                       |
| `triggerLabel`    | `string`                                   | `'Choose a color'`               | The swatch button's and the popover's name.                                                                 |
| `areaLabel`       | `string`                                   | `'Saturation and brightness'`    | The area's name.                                                                                            |
| `hueLabel`        | `string`                                   | `'Hue'`                          | The hue slider's name.                                                                                      |
| `alphaLabel`      | `string`                                   | `'Opacity'`                      | The opacity slider's name.                                                                                  |
| `formatLabel`     | `string`                                   | `'Format'`                       | The format select's name.                                                                                   |
| `eyeDropperLabel` | `string`                                   | `'Pick a color from the screen'` | The eyedropper's name.                                                                                      |
| `swatchesLabel`   | `string`                                   | `'Swatches'`                     | The preset group's name.                                                                                    |
| `classes`         | `Partial<Record<ColorPickerPart, string>>` | —                                | Extra classes per [part](#parts), such as `{ content: 'w-72' }`. `classes.root` is merged with `className`. |

`className` goes to the root `<div>`. Every other native attribute, including `id`, `name`, `autoComplete`, `aria-*`, `data-*` and listeners such as `onBlur`, goes to the text input, and so does the `ref`. The text input is always `type="text"` with `dir="ltr"`. An `id` you pass becomes the text input's id, and the other ids are built from it (`<id>-hint`, `<id>-error`, `<id>-trigger`, `<id>-content`, …). Your own `aria-describedby` is kept and added after the hint and error.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback  | Payload           |
| ---------- | -------------- | ---------------- | ----------------- |
| `value`    | `defaultValue` | `onValueChange`  | `string`          |
| `open`     | `defaultOpen`  | `onOpenChange`   | `boolean`         |
| `format`   | —              | `onFormatChange` | `ColorTextFormat` |

`format` is the initial format: the format select switches it on its own, and a new `format` prop switches it again. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback         | Payload           | Description                                                                                          |
| ---------------- | ----------------- | ---------------------------------------------------------------------------------------------------- |
| `onValueChange`  | `string`          | The color changed: from the area, a slider, a swatch, the eyedropper, typed text or a format switch. |
| `onOpenChange`   | `boolean`         | The popover opened or closed itself: the swatch button, Escape or an outside click.                  |
| `onFormatChange` | `ColorTextFormat` | The format select changed the format.                                                                |

There's no `onChange` prop: listen with `onValueChange`. Other listeners, such as `onBlur`, pass through to the text input.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-color-picker` class, and every other part carries a `data-part` attribute you can also target in CSS. Part names with two words are rendered in kebab case, such as `data-part="area-thumb"`.

| Part                 | Element  | Description                                                                                              |
| -------------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `root`               | `div`    | The field, `.apui-color-picker`. Carries `data-size`, `data-format`, `data-invalid` and `data-disabled`. |
| `label`              | `label`  | The visible label.                                                                                       |
| `required`           | `span`   | The `*` mark inside the label. `aria-hidden`.                                                            |
| `box`                | `div`    | The bordered box around the swatch button and the text value.                                            |
| `trigger`            | `button` | The swatch button that opens the popover.                                                                |
| `swatch`             | `span`   | A color chip, in the trigger and in each swatch button.                                                  |
| `control`            | `input`  | The text value.                                                                                          |
| `hint`               | `p`      | The help text.                                                                                           |
| `error`              | `p`      | The error message, with an alert icon.                                                                   |
| `positioner`         | `div`    | Positions the popover.                                                                                   |
| `content`            | `div`    | The popover, a `role="dialog"` named by `triggerLabel`.                                                  |
| `area`               | `div`    | The saturation and brightness area.                                                                      |
| `areaBackground`     | `div`    | The area's gradient.                                                                                     |
| `areaThumb`          | `div`    | The area's thumb, a `role="slider"`.                                                                     |
| `channelSlider`      | `div`    | A hue or opacity slider.                                                                                 |
| `channelSliderTrack` | `div`    | A slider's track.                                                                                        |
| `channelSliderThumb` | `div`    | A slider's thumb, a `role="slider"`.                                                                     |
| `transparencyGrid`   | `div`    | The checkerboard behind the opacity slider.                                                              |
| `row`                | `div`    | Holds the format select and the eyedropper.                                                              |
| `formatSelect`       | `select` | The format select.                                                                                       |
| `eyeDropperTrigger`  | `button` | The eyedropper. Hidden where the browser can't pick from the screen.                                     |
| `swatchGroup`        | `div`    | The preset swatches, a named group.                                                                      |
| `swatchTrigger`      | `button` | One preset swatch.                                                                                       |

## Constants

### COLOR_PICKER_DEFAULT_PICKER_LABEL

```ts
const COLOR_PICKER_DEFAULT_PICKER_LABEL: 'Choose a color';
```

The English name of the swatch button and the popover. Pass `triggerLabel` to change it.

### COLOR_PICKER_DEFAULT_SWATCHES_LABEL

```ts
const COLOR_PICKER_DEFAULT_SWATCHES_LABEL: 'Swatches';
```

The English name of the preset group. Pass `swatchesLabel` to change it.

```tsx
import {
  COLOR_PICKER_DEFAULT_PICKER_LABEL,
  COLOR_PICKER_DEFAULT_SWATCHES_LABEL,
} from '@artisanpack-ui/react/form';

console.log(COLOR_PICKER_DEFAULT_PICKER_LABEL, COLOR_PICKER_DEFAULT_SWATCHES_LABEL);
```

## Translated text

The label props in the [props table](#props) (`triggerLabel` to `swatchesLabel`) are the picker's built-in names. A prop wins over the catalogue; without it, a [`TranslationProvider`](../../translations.md) translates the text app-wide. The format names (HEX, RGB, HSL, OKLCH) aren't translated.

## Types

```ts
import type {
  ColorPickerPart,
  ColorPickerProps,
  ColorPickerSize,
  ColorTextFormat,
} from '@artisanpack-ui/react/form';
```

| Type               | Description                                                       |
| ------------------ | ----------------------------------------------------------------- |
| `ColorPickerProps` | The component's props, including the native `<input>` attributes. |
| `ColorTextFormat`  | `'hex' \| 'rgb' \| 'hsl' \| 'oklch'`                              |
| `ColorPickerSize`  | `'sm' \| 'md' \| 'lg'`                                            |
| `ColorPickerPart`  | The part names in the [Parts](#parts) table.                      |

## Accessibility

| Keys                                   | Action                                                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Tab`                                  | Moves between the swatch button and the text value; in the popover, between its controls.            |
| `Enter` / `Space`                      | On the swatch button, opens the popover; on a swatch, chooses it.                                    |
| `ArrowLeft` / `ArrowRight`             | On the area, less or more saturation; on a slider, less or more of its channel. They swap under RTL. |
| `ArrowUp` / `ArrowDown`                | On the area, more or less brightness; on a slider, more or less of its channel.                      |
| `PageUp` / `PageDown`, `Shift` + arrow | Larger steps.                                                                                        |
| `Enter`                                | In the text value, sets the color from the typed text.                                               |
| `Escape`                               | Closes the popover and returns focus to the swatch button.                                           |

- The text value is always visible outside the popover and always available for typing, in any of the four formats. Always pass a visible `label`.
- The area and sliders are keyboard-operable `role="slider"` elements with `aria-valuetext` such as "72%, 75%", "208°" and "80%".
- The area and sliders mirror under RTL.
- Swatches are buttons named by their value, with `aria-pressed` on the current one, in a group named by `swatchesLabel`.
- The swatch button is named by `triggerLabel` and reports `aria-expanded` and `aria-controls`; the popover is a dialog with the same name.
- The eyedropper is hidden where the browser can't pick from the screen.
- Hint and error are linked to the text value with `aria-describedby`; invalid sets `aria-invalid`.

## Related

- [ColorPicker in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/color-picker): anatomy, tokens and live examples.
- [Input](input.md) for the shared field anatomy.
- [Theming](../../theming.md) for the app's color themes.
