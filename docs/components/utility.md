---
title: Utility
menu_order: 60
meta_description: The React utility components. Icons, keyboard keys, tooltips, copy buttons, Markdown, swaps, middle truncation and the theme toggle.
---

# Utility

The utility components are small building blocks used across the others: icons, keyboard keys, tooltips, a copy button, Markdown, a two-state swap, middle truncation and the theme toggle. Import them from the `@artisanpack-ui/react/utility` subpath, or from the package root.

```ts
import { Icon, Kbd, ThemeToggle, Tooltip } from '@artisanpack-ui/react/utility';
```

## Components

- [Clipboard](utility/clipboard.md): copies a value, with a "Copied" confirmation, an announced result and a manual fallback.
- [Icon](utility/icon.md): one glyph from the icon registry, plain or on a tile, decorative or labeled.
- [Kbd](utility/kbd.md): a keyboard key or shortcut, with the platform's modifier keys and named symbols.
- [Markdown](utility/markdown.md): renders GitHub-flavored Markdown safely, with an optional editor, toolbar and shortcuts.
- [Swap](utility/swap.md): a two-state toggle that swaps its content, such as a sun and a moon, on a native checkbox.
- [ThemeToggle](utility/theme-toggle.md): lets people choose light, dark, high contrast or system, as segmented buttons, an icon or a menu.
- [Tooltip](utility/tooltip.md): a short label on hover and keyboard focus, with placement, delay and shortcuts.
- [TruncateMiddle](utility/truncate-middle.md): a long path or title cut in the middle, with the whole value in a tooltip.

## Shared behavior

Every prop that takes an icon name resolves it through the shared [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). Register your own icons with `registerIcons`; see [Hooks and Utilities](../utilities.md#icons).

Clipboard, Kbd, Markdown and ThemeToggle have built-in English text. The [TranslationProvider](../translations.md) translates it, and each string also has a prop that wins over it.

`ThemeScript`, `ThemeProvider` and `useTheme`, which go with ThemeToggle, are covered in [Theming](../theming.md).

## Related

- [Components](../components.md) for the React conventions and the full component list.
