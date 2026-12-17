---
title: ThemeToggle
menu_order: 60
meta_description: The React ThemeToggle component. Light, dark, high contrast or system, as a segmented control, icon button or menu, stored and synced across tabs.
---

# ThemeToggle

Lets people choose light, dark, high contrast or system. A choice sets `data-theme` on `<html>`, which the design tokens switch on, is stored in `localStorage`, and follows the operating system live while it's system. It renders a segmented radio group, a single icon button or a menu. Pair it with `ThemeScript` in `<head>` so the stored choice applies before the first paint; see [Theming](../../theming.md#themescript).

```ts
import { ThemeToggle } from '@artisanpack-ui/react/utility';
// or
import { ThemeToggle } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { ThemeToggle } from '@artisanpack-ui/react/utility';

export function SiteHeader() {
  return (
    <header>
      <ThemeToggle />
    </header>
  );
}
```

Uncontrolled, the toggle starts on the stored choice, else the one `ThemeScript` applied, else `defaultValue` (`system`). A pick applies the theme, stores it and calls `onValueChange`. Every uncontrolled toggle on the page, and in other tabs, follows the choice.

### Variants

| Variant               | What it renders                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `segmented` (default) | A radio group of the choices, on the segmented Tabs track.                                                                |
| `icon`                | One ghost icon button that switches between light and dark.                                                               |
| `menu`                | An outline button showing the current choice's icon, opening a menu of radio items. System comes last, after a separator. |

```tsx
import { ThemeToggle } from '@artisanpack-ui/react/utility';

export function ThemeToggles() {
  return (
    <>
      <ThemeToggle />
      <ThemeToggle variant="icon" />
      <ThemeToggle variant="menu" size="sm" />
    </>
  );
}
```

The icon button shows the theme it switches to: a sun while the page is dark, a moon otherwise. From high contrast it switches to dark.

### Choices

`choices` limits the choices the segmented control and the menu offer. They always show in the order light, dark, high contrast, system; an empty or unknown list shows all four. `iconOnly` shows only the segmented control's icons, keeping the names for screen readers.

```tsx
import { ThemeToggle } from '@artisanpack-ui/react/utility';

export function CompactThemeToggle() {
  return <ThemeToggle iconOnly choices={['light', 'dark', 'system']} />;
}
```

### Controlled

Pass `value` and `onValueChange` to own the choice. A pick then only calls `onValueChange`; the toggle applies and stores a value when `value` changes to it. It doesn't apply the value it mounts with, since `ThemeScript` already did.

```tsx
import { ThemeToggle, type ThemeChoice } from '@artisanpack-ui/react/utility';
import { useState } from 'react';

export function ControlledThemeToggle() {
  const [theme, setTheme] = useState<ThemeChoice>('system');

  return <ThemeToggle variant="menu" value={theme} onValueChange={setTheme} />;
}
```

A controlled toggle doesn't follow choices made in other tabs. To set the theme from code, call `applyTheme()` from `@artisanpack-ui/behavior`: every uncontrolled toggle follows it, and a controlled one keeps showing its `value`, so update that too. See [Setting the theme from code](../../theming.md#setting-the-theme-from-code).

### Storage

The choice is stored under the `apui-theme` key. Set `persist={false}` to skip storage, such as for a preview, and `storageKey` to use another key; pass the same key to `ThemeScript`. When storage is blocked, such as in a private window, the toggle falls back to the default without errors.

### Inside a ThemeProvider

Under the 1.x `ThemeProvider`, the toggle keeps driving it: it starts from the provider's `colorScheme`, calls `setColorScheme` on every pick and follows the provider when something else sets it. The provider only knows light, dark and system, so high contrast reaches it as `light`. See [ThemeProvider and useTheme](../../theming.md#themeprovider-and-usetheme).

## Props

| Prop                 | Type                                       | Default                   | Description                                                                                            |
| -------------------- | ------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `value`              | `ThemeChoice`                              | —                         | The choice (controlled). A pick only reports it, and the toggle applies it once `value` changes to it. |
| `defaultValue`       | `ThemeChoice`                              | `'system'`                | The choice an uncontrolled toggle shows when nothing is stored and `ThemeScript` applied none.         |
| `onValueChange`      | `(value: ThemeChoice) => void`             | —                         | Called when the person picks another choice. See [Callbacks](#callbacks).                              |
| `variant`            | `'segmented' \| 'icon' \| 'menu'`          | `'segmented'`             | How the toggle shows the choices. Emitted as `data-variant`.                                           |
| `size`               | `'sm' \| 'md'`                             | `'md'`                    | The track's, the button's or the trigger's size. Emitted as `data-size`.                               |
| `choices`            | `ThemeChoice[]`                            | All four                  | The choices segmented and menu offer.                                                                  |
| `iconOnly`           | `boolean`                                  | `false`                   | Segmented shows only the icons; the names stay visually hidden. Emitted as `data-icon-only`.           |
| `label`              | `string`                                   | `'Theme'`                 | Names the radio group and the menu, and is the menu trigger's text.                                    |
| `lightLabel`         | `string`                                   | `'Light'`                 | The light choice's name.                                                                               |
| `darkLabel`          | `string`                                   | `'Dark'`                  | The dark choice's name.                                                                                |
| `highContrastLabel`  | `string`                                   | `'High contrast'`         | The high contrast choice's name.                                                                       |
| `systemLabel`        | `string`                                   | `'System'`                | The system choice's name in the segmented control.                                                     |
| `matchSystemLabel`   | `string`                                   | `'Match system'`          | The system choice's name in the menu.                                                                  |
| `switchToLightLabel` | `string`                                   | `'Switch to light theme'` | The icon button's name while it switches to light.                                                     |
| `switchToDarkLabel`  | `string`                                   | `'Switch to dark theme'`  | The icon button's name while it switches to dark.                                                      |
| `persist`            | `boolean`                                  | `true`                    | Stores the choice in `localStorage`.                                                                   |
| `storageKey`         | `string`                                   | `'apui-theme'`            | The `localStorage` key. Pass the same one to `ThemeScript`.                                            |
| `classes`            | `Partial<Record<ThemeTogglePart, string>>` | —                         | Extra classes per [part](#parts). `classes.root` merges with `className`.                              |

`className`, `ref` and every other native attribute go to the root `<div>`. The root carries `data-value` with the current choice.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload       |
| ---------- | -------------- | --------------- | ------------- |
| `value`    | `defaultValue` | `onValueChange` | `ThemeChoice` |

`defaultValue` is used only when nothing is stored. An uncontrolled toggle applies it only while `<html>` has no `data-theme` yet.

## Callbacks

| Callback        | Payload              | Description                                                                                                                                                     |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onValueChange` | `value: ThemeChoice` | The person picked a different choice in this toggle, by click, the keyboard or the icon button. Setting `value`, another toggle or another tab doesn't call it. |

## Parts

Pass extra classes to a part with `classes`. The root carries `.apui-theme-toggle`, `data-scope="theme-toggle"` and `data-part="root"`.

| Part      | Element  | Description                                                                       |
| --------- | -------- | --------------------------------------------------------------------------------- |
| `root`    | `div`    | The toggle, `.apui-theme-toggle`. Segmented also has `.apui-tabs`.                |
| `list`    | `div`    | Segmented: the `role="radiogroup"` track.                                         |
| `option`  | `button` | Segmented: one `role="radio"` choice, with `data-value`.                          |
| `button`  | `button` | Icon: the ghost icon [Button](../form/button.md).                                 |
| `trigger` | `button` | Menu: the outline trigger Button.                                                 |
| `menu`    | `div`    | Menu: the dropdown panel, `.apui-dropdown-menu`, rendered at the end of `<body>`. |
| `item`    | `div`    | Menu: one radio item.                                                             |

The segmented parts reuse the Tabs markup, so they carry `data-scope="tabs"` with `data-part="list"`, `"trigger"` and `"icon"`. The menu reuses the [DropdownMenu](../layout/dropdown-menu.md) markup.

## Translated text

Every name is a prop, with the English defaults in the Props table. A [`TranslationProvider`](../../translations.md) translates the defaults app-wide; a prop wins over it for one instance.

```tsx
import { ThemeToggle } from '@artisanpack-ui/react/utility';

export function SpanishThemeToggle() {
  return (
    <ThemeToggle
      label="Tema"
      lightLabel="Claro"
      darkLabel="Oscuro"
      highContrastLabel="Alto contraste"
      systemLabel="Sistema"
    />
  );
}
```

## Types

```ts
import type {
  Theme,
  ThemeChoice,
  ThemeTogglePart,
  ThemeToggleProps,
  ThemeToggleSize,
  ThemeToggleVariant,
} from '@artisanpack-ui/react/utility';
```

| Type                 | Description                                                                 |
| -------------------- | --------------------------------------------------------------------------- |
| `ThemeToggleProps`   | The component's props.                                                      |
| `Theme`              | `'light' \| 'dark' \| 'high-contrast'`: an applied theme.                   |
| `ThemeChoice`        | `Theme \| 'system'`: what a visitor picks.                                  |
| `ThemeToggleVariant` | `'segmented' \| 'icon' \| 'menu'`                                           |
| `ThemeToggleSize`    | `'sm' \| 'md'`                                                              |
| `ThemeTogglePart`    | `'root' \| 'list' \| 'option' \| 'button' \| 'trigger' \| 'menu' \| 'item'` |

`ThemeScriptProps`, exported from the same subpath, is covered in [Theming](../../theming.md#themescript).

## Accessibility

| Keys                                              | Action                                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `Tab`                                             | Segmented: moves to the checked choice, then out of the group.                                                                    |
| `ArrowRight`, `ArrowLeft`, `ArrowDown`, `ArrowUp` | Segmented: moves to the next or previous choice and applies it, wrapping. `ArrowLeft` and `ArrowRight` follow the text direction. |
| `Home`, `End`                                     | Segmented: moves to the first or last choice and applies it.                                                                      |
| `Enter`, `Space`                                  | Icon: switches the theme. Menu: opens the menu, then applies the focused choice.                                                  |
| `Escape`                                          | Menu: closes it and returns focus to the trigger.                                                                                 |

- Segmented is a `role="radiogroup"` named by `label`, with a `role="radio"` per choice, `aria-checked`, and only the checked one in the Tab order.
- Every radio and menu item keeps its name when only icons show: `iconOnly` keeps it visually hidden.
- The icon button's name says what it does ("Switch to dark theme") and changes with the theme.
- The menu's choices are `menuitemradio` with `aria-checked`, and the trigger shows the current choice's icon.
- The choice is applied before the first paint when `ThemeScript` is in `<head>`, so there's no flash.
- System follows `prefers-color-scheme` live.
- The checked choice is shown by surface and edge, not color alone, and the focus ring shows on the focused choice.

## Related

- [ThemeToggle in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/theme-toggle): anatomy, tokens and live examples.
- [Theming](../../theming.md) for `ThemeScript`, `ThemeProvider` and `useTheme`, and setting the theme from code.
- [Server Rendering](../../server-rendering.md) for the theme script in Next.js.
- [Swap](swap.md) for your own two-state icon toggle.
