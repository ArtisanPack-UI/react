---
title: Deprecated Components
menu_order: 90
meta_description: The 1.x component names kept as aliases in @artisanpack-ui/react 2.x, what each renders and how its props map onto the replacement.
---

# Deprecated Components

These 1.x components are still exported so an app keeps building while you migrate. Each one is a thin alias: it renders its replacement, maps the 1.x props it can, and warns once in development. They're marked `@deprecated` and will be removed in a later major release. Every prop an alias doesn't map, including the replacement's own props, passes through to the replacement.

| Deprecated                                  | Subpath       | Renders                            | Replacement page                        |
| ------------------------------------------- | ------------- | ---------------------------------- | --------------------------------------- |
| `Modal`                                     | `/layout`     | `Dialog`                           | [Dialog](layout/dialog.md)              |
| `Dropdown`, `DropdownItem`                  | `/layout`     | `DropdownMenu`, `DropdownMenuItem` | [DropdownMenu](layout/dropdown-menu.md) |
| `Sidebar`                                   | `/navigation` | `AppShell`                         | [AppShell](layout/app-shell.md)         |
| `SpotlightSearch`                           | `/navigation` | `Spotlight`                        | [Spotlight](navigation/spotlight.md)    |
| `Radio`                                     | `/form`       | `RadioGroup`                       | [RadioGroup](form/radio-group.md)       |
| `Editor`                                    | `/form`       | `CodeEditor`                       | [CodeEditor](form/code-editor.md)       |
| `ErrorDisplay`                              | `/feedback`   | `ErrorState`                       | [ErrorState](feedback/error-state.md)   |
| `ToastProvider`, `ToastMessage`, `useToast` | `/feedback`   | `Toaster`, `Toast` and `toast`     | [Toast](feedback/toast.md)              |

All of them are also exported from the package root. The [upgrade codemod](../upgrading.md) rewrites most of these imports for you.

## Modal

Renders a [Dialog](layout/dialog.md). The ref points at the dialog panel.

| 1.x prop     | Type         | Maps to                                                                                                         |
| ------------ | ------------ | --------------------------------------------------------------------------------------------------------------- |
| `open`       | `boolean`    | Required. Dialog's `open`.                                                                                      |
| `onClose`    | `() => void` | Required. Called when the dialog asks to close (Escape, the backdrop, the close button): `onOpenChange(false)`. |
| `subtitle`   | `ReactNode`  | `description`.                                                                                                  |
| `actions`    | `ReactNode`  | `footer`.                                                                                                       |
| `persistent` | `boolean`    | `role="alertdialog"` with `hideClose`. Escape and the backdrop no longer close it, and `onClose` isn't called.  |
| `glass`      | `boolean`    | `surface="glass"`.                                                                                              |
| `bottom`     | `boolean`    | Ignored. Dialog has no bottom sheet: use a [Drawer](layout/drawer.md) with `side="bottom"`.                     |

Every other Dialog prop except `defaultOpen`, `onOpenChange`, `description` and `footer` passes through.

## Dropdown and DropdownItem

`Dropdown` renders a [DropdownMenu](layout/dropdown-menu.md) and `DropdownItem` a `DropdownMenuItem`. The ref points at the menu panel, and at the item element.

| 1.x prop (`Dropdown`) | Type                   | Maps to                                                                                                                      |
| --------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `trigger`             | `ReactElement \| null` | DropdownMenu renders its own trigger button, so only this element's children (or its `aria-label`) are used, as the `label`. |
| `label`               | `ReactNode`            | `label`. Defaults to the translated "Options".                                                                               |
| `end`                 | `boolean`              | `align="end"`.                                                                                                               |
| `top`                 | `boolean`              | Ignored. The menu opens below the trigger.                                                                                   |
| `hover`               | `boolean`              | Ignored. The menu opens on click and from the keyboard only.                                                                 |

| 1.x prop (`DropdownItem`) | Type                                   | Maps to                                                                                                                                                                        |
| ------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value`                   | `string`                               | The item's `value`, reported by the menu's `onSelect`. Generated when omitted.                                                                                                 |
| `onClick`                 | `MouseEventHandler<HTMLButtonElement>` | Still called when the item is chosen, by pointer or with `Enter` or `Space`. The event's target is now the menu item. Not called while disabled. Prefer the menu's `onSelect`. |

## Sidebar

Renders an [AppShell](layout/app-shell.md) with the collapse button on (`collapsible` defaults to `true`).

| 1.x prop         | Type                      | Maps to                                                                                                                                                               |
| ---------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`           | `boolean`                 | Required. `collapsed={!open}`.                                                                                                                                        |
| `onOpenChange`   | `(open: boolean) => void` | Required. Called from `onCollapsedChange`, with the inverted value.                                                                                                   |
| `sidebarContent` | `ReactNode`               | Required. `sidebar`.                                                                                                                                                  |
| `width`          | `string`                  | A Tailwind width class, converted to `sidebarWidth`: `w-64` becomes `16rem`, `w-[18rem]` becomes `18rem`. Other classes are dropped. An explicit `sidebarWidth` wins. |
| `side`           | `'left' \| 'right'`       | Ignored. The sidebar sits at the start edge.                                                                                                                          |
| `overlay`        | `boolean`                 | Ignored. The sidebar sits beside the content, not over it.                                                                                                            |

`children` is the main content, as on AppShell.

## SpotlightSearch

Renders a [Spotlight](navigation/spotlight.md). The ref points at the Spotlight panel. It keeps the 1.x filtering itself and hands Spotlight the filtered items as `remote` results.

| 1.x prop       | Type                                              | Maps to                                                                                                                                                                                           |
| -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                                         | Required. Spotlight's `open`.                                                                                                                                                                     |
| `onClose`      | `() => void`                                      | Required. `onOpenChange(false)`.                                                                                                                                                                  |
| `items`        | `SpotlightItem[]`                                 | Required. Grouped into `groups` by each item's `group`, in first-seen order. Each item's `key` becomes its `value`.                                                                               |
| `onSelect`     | `(item: SpotlightItem) => void`                   | Still called with the original 1.x item.                                                                                                                                                          |
| `filterFn`     | `(item: SpotlightItem, query: string) => boolean` | Replaces the default filter, which matches when every query word appears in the label, description or keywords.                                                                                   |
| `maxResults`   | `number`                                          | The most items listed. Defaults to `20`. Spotlight itself has no cap.                                                                                                                             |
| `emptyMessage` | `ReactNode`                                       | `emptyLabel`. Defaults to the translated "No results found.".                                                                                                                                     |
| `shortcut`     | `boolean`                                         | `true` (the default) passes `mod+k` to Spotlight; `false` turns it off. Because `open` is controlled and the alias only reacts to closing, the shortcut can't open the palette: open it yourself. |

Every other Spotlight prop except `defaultOpen`, `onOpenChange`, `groups`, `remote`, `search` and `onSearchChange` passes through.

`SpotlightItem` has `key`, `label`, `description`, `icon`, `group`, `keywords` and `renderLink`. An `icon` carries over only when it's an icon name from the registry. `renderLink` is ignored: give Spotlight items an `href` instead.

## Radio

Renders a [RadioGroup](form/radio-group.md). The ref points at the `<fieldset>`.

| 1.x prop      | Type                                   | Maps to                                                                                             |
| ------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `options`     | `RadioOption[]`                        | Any objects, read through the three key props below into `{ value, label, description, disabled }`. |
| `optionValue` | `string`                               | The key holding each option's value. Defaults to `'id'`.                                            |
| `optionLabel` | `string`                               | The key holding each option's label. Defaults to `'name'`.                                          |
| `optionHint`  | `string`                               | The key holding each option's hint, shown as its description. Defaults to `'hint'`.                 |
| `inline`      | `boolean`                              | `orientation="horizontal"`.                                                                         |
| `card`        | `boolean`                              | `variant="cards"`.                                                                                  |
| `cardClass`   | `string`                               | `classes.item`.                                                                                     |
| `onChange`    | `ChangeEventHandler<HTMLInputElement>` | Still fires, with the chosen radio's change event. Prefer `onValueChange`.                          |
| `color`       | `string`                               | Ignored. RadioGroup has no color.                                                                   |

## Editor

Renders a [CodeEditor](form/code-editor.md). Its 1.x props (`label`, `hint`, `error`, `value`, `onChange`, `rows` and the native textarea attributes) are a subset of CodeEditor's, so they carry over unchanged, and `EditorProps` is the same type as `CodeEditorProps`. The ref points at the textarea.

## ErrorDisplay

Renders an [ErrorState](feedback/error-state.md).

| 1.x prop     | Type         | Maps to                                                               |
| ------------ | ------------ | --------------------------------------------------------------------- |
| `title`      | `ReactNode`  | `title`. Defaults to the translated "Something went wrong".           |
| `message`    | `ReactNode`  | `description`. Any `children` follow the message in the description.  |
| `onRetry`    | `() => void` | Adds a button that calls it to `actions`, after any actions you pass. |
| `retryLabel` | `string`     | The retry button's text. Defaults to the translated "Try again".      |

## ToastProvider, ToastMessage and useToast

`ToastProvider` renders its children and a [Toaster](feedback/toast.md) for the shared `toast`, and gives its children `useToast()`.

| `ToastProvider` prop | Type                                                                                                                   | Maps to                                                                                                                                                                                                                      |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`           | `ReactNode`                                                                                                            | Required. The part of the app that calls `useToast()`.                                                                                                                                                                       |
| `defaultDuration`    | `number`                                                                                                               | Toaster's `duration`, in milliseconds. `0` keeps toasts. Defaults to `5000`.                                                                                                                                                 |
| `max`                | `number`                                                                                                               | Toaster's `max`. Defaults to `5`. Toasts beyond it now queue instead of replacing the oldest.                                                                                                                                |
| `position`           | `ToastPosition[]`: `'toast-start' \| 'toast-center' \| 'toast-end' \| 'toast-top' \| 'toast-middle' \| 'toast-bottom'` | The 1.x DaisyUI classes, converted to a `placement`: `toast-top` or the bottom, then `toast-start`, `toast-center` or the end. `toast-middle` has no equivalent and is ignored. Defaults to `['toast-end', 'toast-bottom']`. |

`useToast()` returns the 1.x API and throws outside a `ToastProvider`. Each call becomes a `toast.create()`:

| Method                                                    | Does                                                                                                                 |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `show({ message, color?, duration? })`                    | Creates a toast and returns its id. Toast titles are strings, so a `message` that isn't text is reduced to its text. |
| `success(message, duration?)`, `error`, `warning`, `info` | `show()` with that color.                                                                                            |
| `dismiss(id)`                                             | `toast.dismiss(id)`.                                                                                                 |
| `dismissAll()`                                            | `toast.dismiss()`. It also clears toasts created with `toast.create()` elsewhere in the app.                         |

`ToastMessage` renders a static [Toast](feedback/toast.md) from a 1.x `toast` item (`{ id, message, color?, duration? }`): `message` becomes the `title`, and `color` the color (`neutral` when omitted). Its close button calls `onDismiss(id)`.

## Deprecated types

| Type                   | Replacement                                       |
| ---------------------- | ------------------------------------------------- |
| `ModalProps`           | `DialogProps`                                     |
| `DropdownProps`        | `DropdownMenuProps`                               |
| `DropdownItemProps`    | `DropdownMenuItemProps`                           |
| `SidebarProps`         | `AppShellProps`                                   |
| `SpotlightSearchProps` | `SpotlightProps`                                  |
| `SpotlightItem`        | `SpotlightResult` in a `SpotlightGroup`           |
| `RadioProps`           | `RadioGroupProps`                                 |
| `RadioOption`          | `RadioGroupOption`                                |
| `EditorProps`          | `CodeEditorProps`                                 |
| `ErrorDisplayProps`    | `ErrorStateProps`                                 |
| `ToastProviderProps`   | `ToasterProps`                                    |
| `ToastMessageProps`    | `ToastProps`                                      |
| `ToastItem`            | `ToastOptions`, passed to `toast.create()`        |
| `ToastAPI`             | `toast` (`toast.create()`, `toast.dismiss()`)     |
| `ToastPosition`        | `ToastPlacement`, passed to Toaster's `placement` |

The deprecated Table types `TableHeader` and `TableSortConfig` are covered on the [Table](data/table.md) page.

## Related

- [Upgrading](../upgrading.md) for the codemod and the rest of the 1.x to 2.0 changes.
- [Components](../components.md) for the full component list.
