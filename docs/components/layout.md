---
title: Layout
menu_order: 20
meta_description: The React layout components. Page frames, containers, overlays, disclosure, dashboards and typography, and the behavior they share.
---

# Layout

The layout components frame and arrange a page: the application and report shells, containers such as Card and WidgetFrame, overlays such as Dialog and Popover, disclosure, dashboards, and the typography primitives. Import them from the `@artisanpack-ui/react/layout` subpath, or from the package root.

```ts
import { Card, Dialog, Stack, Tabs } from '@artisanpack-ui/react/layout';
```

## Components

- [Accordion](layout/accordion.md): stacked sections that expand and collapse, from AccordionItem children or items data, one or many open.
- [AppShell](layout/app-shell.md): the application frame, with a skip link, a collapsible sidebar landmark, a header and the main landmark.
- [Card](layout/card.md): the default container with media, header, actions, body and footer, glass surfaces and link cards.
- [Collapse](layout/collapse.md): a single disclosure, or read-more text clamped behind a fade.
- [DashboardGrid](layout/dashboard-grid.md): a dashboard people arrange themselves, with widgets moved, resized and removed by pointer or keyboard.
- [DashboardWidget](layout/dashboard-widget.md): a widget's frame on a DashboardGrid, with loading, empty and error states and edit tools.
- [Dialog](layout/dialog.md): a modal window for a focused task or a confirmation, with a focus trap and an alertdialog role.
- [Divider](layout/divider.md): horizontal, vertical and labeled rules that separate content.
- [Drawer](layout/drawer.md): a panel that slides in from the start, end or bottom edge, for filters and details.
- [DropdownMenu](layout/dropdown-menu.md): a menu of action, checkbox and radio items anchored to a trigger, with groups and separators.
- [Grid](layout/grid.md): places children in equal columns that reflow on narrow screens, with gaps from the space scale.
- [Heading](layout/heading.md): a title from the type scale, with separate semantic level and visual size and an optional eyebrow.
- [ListItem](layout/list-item.md): rows with leading, title, description and trailing parts, as links, buttons or plain rows, in a List.
- [PageHeader](layout/page-header.md): the title block at the top of a page, with breadcrumbs, meta, media, description, actions and tabs.
- [Popover](layout/popover.md): an anchored, non-modal panel for a short task tied to one control.
- [ReportShell](layout/report-shell.md): the frame for report pages, with registry navigation, GlobalBar and PageHeader regions, page states and an announcer.
- [Stack](layout/stack.md): places children in a column or a row, with gaps, alignment and wrapping.
- [Tabs](layout/tabs.md): switches between views of the same content, from Tab children or data, with manual or automatic activation.
- [Text](layout/text.md): body text with a size, tone and weight, truncated to one line or clamped to a number of lines.
- [UserMenu](layout/user-menu.md): the account menu, with identity, a workspace switcher, a theme control, your items and Log out.
- [WidgetFrame](layout/widget-frame.md): the frame every report widget shares, with scope and filter lines and loading, stale, empty and error states.

The deprecated `Modal`, `Dropdown` and `DropdownItem` aliases are covered in [Deprecated components](deprecated.md).

## Shared behavior

### Overlays

Dialog, Drawer, DropdownMenu, Popover and UserMenu render their panel in a React portal; `portal={false}` renders it in place. The panel is the component's root: it carries the `.apui-*` class and `data-part="content"`, and `ref`, `className` and other native attributes go to it, never to the trigger. They all take `open`, `defaultOpen` and `onOpenChange`. Setting `open` yourself doesn't call `onOpenChange`. Dialog's, Drawer's, DropdownMenu's and Popover's built-in triggers are outline neutral Buttons; UserMenu's is its avatar button.

### Glass surfaces

Card, Dialog, Drawer, DropdownMenu and UserMenu take the three glass levels, `glass-subtle`, `glass` and `glass-strong`. Glass falls back to the opaque surface when people ask for reduced transparency and in high contrast mode.

### Data or children

Accordion, DropdownMenu and Tabs take their items either as data (`items`, `tabs`) or as child components (`AccordionItem`, `DropdownMenuItem`, `Tab`). Data entries render before the children.

### Report states

WidgetFrame and ReportShell share the states `ready`, `loading`, `refreshing`, `stale`, `empty` and `error`, emitted as `data-state`. Neither announces changes itself: the page's [Announcer](feedback/announcer.md), which ReportShell renders for you, does.

### Titles are nodes

PageHeader, WidgetFrame, Popover and ListItem take `title` as a React node, so the native `title` attribute isn't available on them.

### Translated text

Built-in text, such as Dialog's and Drawer's "Close", AppShell's labels, Collapse's read-more and the dashboard strings, goes through the [TranslationProvider](../translations.md), and each string also has a prop that wins over it.

## Related

- [Components](../components.md) for the React conventions and the full component list.
- [Navigation](navigation.md) for menus, breadcrumbs and the report GlobalBar.
