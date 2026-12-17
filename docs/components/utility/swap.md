---
title: Swap
menu_order: 50
meta_description: The React Swap component. A two-state toggle that swaps its content, such as a sun and a moon, on a native checkbox, with every prop and part.
---

# Swap

A two-state toggle that swaps what it shows, such as a sun and a moon or a play and a pause icon. A native checkbox with an accessible name sits over the content, so the platform handles the keyboard and screen readers. Use it for a compact on/off setting whose state is shown by the icon; for a labelled setting, use a [Toggle](../form/toggle.md).

```ts
import { Swap } from '@artisanpack-ui/react/utility';
// or
import { Swap } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Swap } from '@artisanpack-ui/react/utility';

export function DarkModeSwitch() {
  return <Swap label="Dark mode" />;
}
```

By default it shows a sun when on and a moon when off. `label` is required: it names the checkbox for screen readers and isn't shown.

### Controlled

Pass `checked` and `onCheckedChange` to own the state:

```tsx
import { Swap } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function PlaybackSwitch() {
  const [paused, setPaused] = useState(false);

  return (
    <Swap
      label="Pause"
      checked={paused}
      onCheckedChange={setPaused}
      onIcon="play"
      offIcon="pause"
    />
  );
}
```

### Icons and content

`onIcon` and `offIcon` take names from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). `on` and `off` take any content instead, such as your own SVG or a short word:

```tsx
import { Swap } from '@artisanpack-ui/react/utility';

export function FollowSwap() {
  return <Swap label="Follow" on={<span>Following</span>} off={<span>Follow</span>} />;
}
```

The content is hidden from screen readers: the checkbox carries the state.

### Transition and size

`transition` is `fade` (the default), `rotate` or `none`. Under reduced motion it always swaps at once. `size` sets the target and icon size: `sm`, `md` (the default) or `lg`.

```tsx
import { Swap } from '@artisanpack-ui/react/utility';

export function MenuSwap() {
  return <Swap label="Menu" onIcon="x" offIcon="menu" transition="rotate" size="lg" />;
}
```

### In a form

Give it a `name` to submit it with a form, like any checkbox. A form reset puts it back to `defaultChecked`, or to `checked` when it's controlled.

## Props

| Prop              | Type                                | Default  | Description                                                               |
| ----------------- | ----------------------------------- | -------- | ------------------------------------------------------------------------- |
| `label`           | `string`                            | —        | The checkbox's accessible name, such as "Dark mode". Required. Not shown. |
| `checked`         | `boolean`                           | —        | Whether it's on (controlled). Emitted as `data-state`.                    |
| `defaultChecked`  | `boolean`                           | `false`  | The initial state of an uncontrolled swap.                                |
| `onCheckedChange` | `(checked: boolean) => void`        | —        | Called with the new state when it turns on or off.                        |
| `onIcon`          | `string`                            | `'sun'`  | The icon shown when on. `on` overrides it.                                |
| `offIcon`         | `string`                            | `'moon'` | The icon shown when off. `off` overrides it.                              |
| `on`              | `ReactNode`                         | —        | Content shown when on, in place of `onIcon`.                              |
| `off`             | `ReactNode`                         | —        | Content shown when off, in place of `offIcon`.                            |
| `transition`      | `'fade' \| 'rotate' \| 'none'`      | `'fade'` | How the content swaps. Emitted as `data-transition`.                      |
| `size`            | `'sm' \| 'md' \| 'lg'`              | `'md'`   | The target and icon size. Emitted as `data-size`.                         |
| `disabled`        | `boolean`                           | `false`  | Disables the checkbox. Emitted as `data-disabled`.                        |
| `classes`         | `Partial<Record<SwapPart, string>>` | —        | Extra classes per [part](#parts). `classes.root` merges with `className`. |

`className` goes to the root `<label>`. `ref` and every other native attribute (`name`, `value`, `id`, `aria-*`, `data-*`, `onChange`, `onFocus`, …) go to the native checkbox. Its `type`, `checked`, `defaultChecked` and `size` are set by Swap.

## Controlled and uncontrolled

| Value prop | Default prop     | Change callback   | Payload   |
| ---------- | ---------------- | ----------------- | --------- |
| `checked`  | `defaultChecked` | `onCheckedChange` | `boolean` |

## Callbacks

| Callback          | Payload            | Description                                                   |
| ----------------- | ------------------ | ------------------------------------------------------------- |
| `onCheckedChange` | `checked: boolean` | The swap turned on or off. Setting `checked` doesn't call it. |

The native `onChange` still fires on the checkbox, before `onCheckedChange`.

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-swap`, and every part carries `data-scope="swap"` and its `data-part` name.

| Part      | Element | Description                                                                                                        |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `root`    | `label` | The square target, `.apui-swap`, holding the checkbox and both contents. `data-state` is `checked` or `unchecked`. |
| `control` | `input` | The native checkbox, transparent over the target, named by `label`.                                                |
| `on`      | `span`  | Shown when checked. `aria-hidden`.                                                                                 |
| `off`     | `span`  | Shown when not checked. `aria-hidden`.                                                                             |

## Types

```ts
import type { SwapPart, SwapProps, SwapSize, SwapTransition } from '@artisanpack-ui/react/utility';
```

| Type             | Description                            |
| ---------------- | -------------------------------------- |
| `SwapProps`      | The component's props.                 |
| `SwapSize`       | `'sm' \| 'md' \| 'lg'`                 |
| `SwapTransition` | `'fade' \| 'rotate' \| 'none'`         |
| `SwapPart`       | `'root' \| 'control' \| 'on' \| 'off'` |

## Accessibility

| Keys    | Action                      |
| ------- | --------------------------- |
| `Space` | Turns it on or off.         |
| `Tab`   | Moves focus to and from it. |

- A native checkbox stays in the DOM over the target, so the platform handles the keyboard and screen readers, and the state is announced as checked or not checked.
- The checkbox is named by `label`, which should name the setting ("Dark mode"), not the icon. The swapping content is `aria-hidden`.
- The target is at least 24×24px and shows a focus ring while the checkbox has keyboard focus.
- The fade and rotate are removed under `prefers-reduced-motion`.
- Disabled uses the disabled text color, not opacity alone.

## Related

- [Swap in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/swap): anatomy, tokens and live examples.
- [Toggle](../form/toggle.md) for a labelled on/off switch.
- [ThemeToggle](theme-toggle.md) for choosing a theme, with storage and no flash.
