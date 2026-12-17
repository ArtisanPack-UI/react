---
title: UserMenu
menu_order: 200
meta_description: The React UserMenu component. The account menu, with identity, a workspace switcher, a theme control, your items and Log out.
---

# UserMenu

The account menu: an avatar button that opens a menu with the person's identity, a workspace switcher, a theme control, your items and Log out, which always comes last. It's composed from [Avatar](../data/avatar.md) and [DropdownMenu](dropdown-menu.md), on the same menu machine, so it takes the same items and keyboard. It usually sits in the footer of an [AppShell](app-shell.md) sidebar.

```ts
import { UserMenu } from '@artisanpack-ui/react/layout';
// or
import { UserMenu } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { UserMenu } from '@artisanpack-ui/react/layout';

export function AccountMenu({ onNavigate }: { onNavigate: (value: string) => void }) {
  return (
    <UserMenu
      user={{
        name: 'Olivia Rhye',
        email: 'olivia@company.com',
        role: 'Admin · Apexify',
        status: 'online',
      }}
      items={[
        { value: 'profile', label: 'Profile', icon: 'user' },
        { value: 'settings', label: 'Settings', icon: 'settings' },
      ]}
      onSelect={onNavigate}
    />
  );
}
```

The trigger shows the avatar, the name and the `role` line. The menu starts with a header (avatar, name and email), then the workspaces, your items, the theme control and Log out. Choosing an item calls `onSelect` with its value; Log out reports `logout`.

### Workspaces

With two or more `workspaces`, the menu shows a Workspace group of radio items. `workspace` is the checked one, and `onWorkspaceChange` reports the id of the one chosen. Checking it stays yours: update `workspace`. One workspace or none renders no group.

```tsx
import { useState } from 'react';
import { UserMenu } from '@artisanpack-ui/react/layout';

const workspaces = [
  { id: 'apexify', name: 'Apexify' },
  { id: 'horizon', name: 'Horizon Realty' },
];

export function WorkspaceMenu() {
  const [workspace, setWorkspace] = useState('apexify');

  return (
    <UserMenu
      user={{ name: 'Olivia Rhye', email: 'olivia@company.com' }}
      workspaces={workspaces}
      workspace={workspace}
      onWorkspaceChange={setWorkspace}
    />
  );
}
```

### Theme

The theme control is a row of light, dark and system radio items. `theme` is the checked one (`'system'` by default) and `onThemeChange` reports the one chosen. Applying it to the page stays yours, for example with `applyTheme` from `@artisanpack-ui/behavior` (see [Theming](../../theming.md#setting-the-theme-from-code)). `hideTheme` removes the control, for apps with one theme.

```tsx
import { applyTheme } from '@artisanpack-ui/behavior';
import { useState } from 'react';
import { UserMenu, type UserMenuTheme } from '@artisanpack-ui/react/layout';

export function ThemedMenu() {
  const [theme, setTheme] = useState<UserMenuTheme>('system');

  return (
    <UserMenu
      user={{ name: 'Olivia Rhye' }}
      theme={theme}
      onThemeChange={(next) => {
        setTheme(next);
        applyTheme(next);
      }}
    />
  );
}
```

### Items as children

`DropdownMenuItem`, `DropdownMenuGroup` and `DropdownMenuSeparator` children render after `items` and before the theme control. An item's own `onSelect` runs before the menu's.

```tsx
import { DropdownMenuItem, DropdownMenuSeparator, UserMenu } from '@artisanpack-ui/react/layout';

export function BillingMenu({ onSelect }: { onSelect: (value: string) => void }) {
  return (
    <UserMenu user={{ name: 'Olivia Rhye' }} onSelect={onSelect}>
      <DropdownMenuItem value="billing" icon="wallet">
        Billing
      </DropdownMenuItem>
      <DropdownMenuSeparator />
    </UserMenu>
  );
}
```

> **Note:** Checkbox and radio items passed in `items` have no way to report a change: UserMenu only reports its own workspace and theme options. Use composed `DropdownMenuItem` children with their own `onCheckedChange` for those.

### Compact trigger

`compact` shows only the avatar in the trigger, for a top bar. The trigger keeps the person's name as its accessible name. `trigger` replaces the trigger's content (avatar, name and role) with your own node; the `<button>` stays.

```tsx
import { UserMenu } from '@artisanpack-ui/react/layout';

export function TopBarMenu() {
  return <UserMenu compact align="end" user={{ name: 'Olivia Rhye' }} />;
}
```

## Props

| Prop                | Type                                                       | Default                                              | Description                                                                                                                       |
| ------------------- | ---------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `user`              | `UserMenuUser`                                             | —                                                    | Required. Who is signed in: `{ name, email?, avatar?, role?, status? }`.                                                          |
| `workspaces`        | `UserMenuWorkspace[]`                                      | `[]`                                                 | Workspaces to switch between, `{ id, name }`. Two or more render a Workspace group.                                               |
| `workspace`         | `string`                                                   | —                                                    | The current workspace's id, checked in the group.                                                                                 |
| `onWorkspaceChange` | `(id: string) => void`                                     | —                                                    | Called with a workspace's id when it's chosen.                                                                                    |
| `hideTheme`         | `boolean`                                                  | `false`                                              | Hides the theme control.                                                                                                          |
| `theme`             | `'light' \| 'dark' \| 'system'`                            | `'system'`                                           | The checked theme. Other values check `system`.                                                                                   |
| `onThemeChange`     | `(theme: UserMenuTheme) => void`                           | —                                                    | Called when a theme is chosen.                                                                                                    |
| `items`             | `DropdownMenuItemData[]`                                   | —                                                    | Items between the workspaces and the theme control, as [DropdownMenu items data](dropdown-menu.md): items, separators and groups. |
| `children`          | `ReactNode`                                                | —                                                    | `DropdownMenuItem`, `DropdownMenuGroup` and `DropdownMenuSeparator` elements, after `items`.                                      |
| `compact`           | `boolean`                                                  | `false`                                              | Shows only the avatar in the trigger; the name stays its accessible name. Emitted as `data-avatar-only` on the trigger.           |
| `trigger`           | `ReactNode`                                                | —                                                    | Replaces the trigger's content (avatar, name and role).                                                                           |
| `open`              | `boolean`                                                  | —                                                    | Whether the menu is open (controlled). Pair it with `onOpenChange`.                                                               |
| `defaultOpen`       | `boolean`                                                  | `false`                                              | The initial state of an uncontrolled menu.                                                                                        |
| `onOpenChange`      | `(open: boolean) => void`                                  | —                                                    | Called when the menu opens or closes itself.                                                                                      |
| `onSelect`          | `(value: string) => void`                                  | —                                                    | Called with an item's value when it's chosen. Log out reports `logout`.                                                           |
| `align`             | `'start' \| 'center' \| 'end'`                             | `'start'`                                            | Which of the menu's edges lines up with the trigger's. Follows the text direction. Emitted as `data-align`.                       |
| `surface`           | `'overlay' \| 'glass-subtle' \| 'glass' \| 'glass-strong'` | `'overlay'`                                          | The menu's surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                                       |
| `portal`            | `boolean`                                                  | `true`                                               | Renders the menu at the end of `<body>` through a React portal. Off renders it in place.                                          |
| `workspaceLabel`    | `string`                                                   | `'Workspace'`                                        | The workspace group's label. See [Translated text](#translated-text).                                                             |
| `themeLabel`        | `string`                                                   | `'Theme'`                                            | The theme group's label.                                                                                                          |
| `themeLabels`       | `Partial<Record<UserMenuTheme, string>>`                   | `{ light: 'Light', dark: 'Dark', system: 'System' }` | The theme options' names, read by screen readers.                                                                                 |
| `logoutLabel`       | `string`                                                   | `'Log out'`                                          | The last item's label.                                                                                                            |
| `classes`           | `Partial<Record<UserMenuPart, string>>`                    | —                                                    | Extra classes per [part](#parts), the menu's included. `classes.root` (the panel) merges with `className`.                        |

`className`, `style`, `ref` and every other native `<div>` attribute go to the menu panel, not the trigger. The ref points at the panel. There's no Livewire-style `logoutAction`: handle `logout` in `onSelect`.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload                           |
| ---------- | ------------- | --------------- | --------------------------------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean`, whether it's now open. |

`workspace` and `theme` are always controlled: the menu checks what they say and reports choices through `onWorkspaceChange` and `onThemeChange`.

## Callbacks

| Callback            | Payload                         | Description                                                                                                                      |
| ------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `onSelect`          | `string`                        | An item was chosen, by click or `Enter`. Carries its value; Log out reports `logout`. Workspace and theme options don't call it. |
| `onWorkspaceChange` | `string`                        | A workspace was chosen. Carries its id.                                                                                          |
| `onThemeChange`     | `'light' \| 'dark' \| 'system'` | A theme was chosen.                                                                                                              |
| `onOpenChange`      | `boolean`                       | The menu opened or closed itself.                                                                                                |

DOM listeners go to the panel, merged with the menu's own handlers.

## Parts

Pass extra classes to a part with `classes`, which also takes the [DropdownMenu parts](dropdown-menu.md#parts) (`item`, `itemGroup`, `separator`, …). The panel carries `.apui-dropdown-menu.apui-user-menu`. UserMenu's own parts carry `data-scope="user-menu"` and a `data-part` attribute; the items keep the `dropdown-menu` scope.

| Part           | Element  | Description                                                                                     |
| -------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `root`         | `div`    | The menu panel, `.apui-dropdown-menu.apui-user-menu`, `role="menu"`.                            |
| `trigger`      | `button` | The avatar button that opens the menu.                                                          |
| `positioner`   | `div`    | Positions the panel next to the trigger.                                                        |
| `avatar`       | `span`   | The Avatar, in the trigger and in the header. Decorative.                                       |
| `identity`     | `span`   | The name and the role or email, beside an avatar.                                               |
| `name`         | `span`   | The person's name.                                                                              |
| `role`         | `span`   | The line under the name in the trigger.                                                         |
| `indicator`    | `span`   | The up-down chevron at the end of the trigger. `aria-hidden`.                                   |
| `header`       | `div`    | The identity at the top of the menu: avatar, name and email.                                    |
| `email`        | `span`   | The email in the header.                                                                        |
| `theme`        | `div`    | The theme control's group.                                                                      |
| `themeOptions` | `div`    | The light, dark and system radio items, as a segmented row. Its `data-part` is `theme-options`. |

## Translated text

| Prop             | Default English     |
| ---------------- | ------------------- |
| `workspaceLabel` | Workspace           |
| `themeLabel`     | Theme               |
| `themeLabels`    | Light, Dark, System |
| `logoutLabel`    | Log out             |

Under a `TranslationProvider`, these defaults render in the provider's language; a prop you pass wins over the catalogue. See [Translations](../../translations.md).

## Types

```ts
import type {
  UserMenuPart,
  UserMenuProps,
  UserMenuTheme,
  UserMenuUser,
  UserMenuWorkspace,
} from '@artisanpack-ui/react/layout';
```

| Type                | Description                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `UserMenuProps`     | The component's props.                                                                                                                  |
| `UserMenuUser`      | `{ name: string; email?: string; avatar?: string; role?: string; status?: AvatarStatus }`. `avatar` is an image URL.                    |
| `UserMenuWorkspace` | `{ id: string; name: string }`                                                                                                          |
| `UserMenuTheme`     | `'light' \| 'dark' \| 'system'`                                                                                                         |
| `UserMenuPart`      | `DropdownMenuPart` plus `'avatar' \| 'identity' \| 'name' \| 'role' \| 'indicator' \| 'header' \| 'email' \| 'theme' \| 'themeOptions'` |

## Accessibility

| Keys                          | Action                                                             |
| ----------------------------- | ------------------------------------------------------------------ |
| `Enter`, `Space`, `ArrowDown` | On the trigger, opens the menu on the first item.                  |
| `ArrowDown`, `ArrowUp`        | Moves through the items, the workspace and theme options included. |
| `Enter`, `Space`              | Chooses the item; a workspace or theme option is checked.          |
| `Escape`                      | Closes the menu and returns focus to the trigger.                  |

- The trigger is a `<button>` with `aria-haspopup="menu"` and `aria-expanded`. Its accessible name is the person's name, also when `compact`. With your own `trigger` content, make sure it still says the name.
- Workspace and theme options are `menuitemradio` items in labeled groups, with `aria-checked`.
- The theme options show icons; their names stay in the accessibility tree.
- Log out is always the last item, after a separator.
- The avatars are decorative: the trigger and the header already say the name.
- Focus moves into the menu on open and back to the trigger on close, as in DropdownMenu.

## Related

- [UserMenu in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/user-menu): anatomy, tokens and live examples.
- [DropdownMenu](dropdown-menu.md) for the items you can add.
- [AppShell](app-shell.md) for the sidebar it usually sits in.
- [ThemeToggle](../utility/theme-toggle.md) for a standalone theme control.
- [Theming](../../theming.md) for applying the chosen theme.
