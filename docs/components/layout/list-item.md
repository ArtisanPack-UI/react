---
title: ListItem
menu_order: 130
meta_description: The React ListItem and List components. Rows with leading, title, description and trailing parts, as links, buttons or plain rows.
---

# ListItem

A row with leading, title, description and trailing parts, such as a person, a notification or a file. With `href` the title becomes a link that covers the row, and with `interactive` a button. Put rows in a `List` to render them as `<li>` elements of a `<ul>` or `<ol>`; on its own, a ListItem renders a `<div>`.

```ts
import { List, ListItem } from '@artisanpack-ui/react/layout';
// or
import { List, ListItem } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Avatar, Badge } from '@artisanpack-ui/react/data';
import { List, ListItem } from '@artisanpack-ui/react/layout';

export function Members() {
  return (
    <List variant="bordered">
      <ListItem
        title="Olivia Rhye"
        description="olivia@company.com"
        leading={<Avatar name="Olivia Rhye" />}
        trailing={<Badge color="primary">Admin</Badge>}
      />
      <ListItem
        title="Phoenix Baker"
        description="phoenix@company.com"
        leading={<Avatar name="Phoenix Baker" />}
        trailing={<Badge>Editor</Badge>}
      />
    </List>
  );
}
```

The title comes from `title` or, when it's empty, from `children`.

### Links and buttons

`href` makes the title a link whose hit area covers the row. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are kept; any other URL renders a plain row. Without `href`, `interactive` makes the title a button that covers the row. Native attributes and listeners go to the row, so an `onClick` on an interactive row runs when its button is pressed.

```tsx
import { List, ListItem } from '@artisanpack-ui/react/layout';

export function Inbox({ onOpenOffer }: { onOpenOffer: () => void }) {
  return (
    <List variant="divided">
      <ListItem href="/people/olivia" title="Olivia Rhye" description="olivia@company.com" />
      <ListItem
        interactive
        leadingIcon="mail"
        title="Offer received"
        description="Lakeview Lofts · $248,000"
        trailing="2m"
        onClick={onOpenOffer}
      />
    </List>
  );
}
```

### Selected and disabled

`selected` marks the current or chosen row with `data-selected`, and sets `aria-current="true"` on its link or button. `disabled` dims the row, sets `aria-disabled`, disables its button, and removes its link's `href` (the link keeps `role="link"` and `aria-disabled="true"`).

```tsx
import { List, ListItem } from '@artisanpack-ui/react/layout';

export function Folders() {
  return (
    <List>
      <ListItem href="/inbox" title="Inbox" selected />
      <ListItem href="/archive" title="Archive" disabled />
    </List>
  );
}
```

### List variants

`variant` sets the List's frame: `plain` (the default), `bordered` (a framed surface) or `divided` (rules between rows only). `ordered` renders an `<ol>` instead of a `<ul>`.

```tsx
import { List, ListItem } from '@artisanpack-ui/react/layout';

export function Steps() {
  return (
    <List variant="divided" ordered>
      <ListItem title="Upload photos" />
      <ListItem title="Set a price" />
    </List>
  );
}
```

## Props

| Prop          | Type                                    | Default | Description                                                                                                                                                      |
| ------------- | --------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `ReactNode`                             | —       | The main text.                                                                                                                                                   |
| `children`    | `ReactNode`                             | —       | The title, used when `title` is empty.                                                                                                                           |
| `description` | `ReactNode`                             | —       | Secondary text under the title.                                                                                                                                  |
| `href`        | `string`                                | —       | Makes the title a link covering the row. Unsafe schemes are dropped.                                                                                             |
| `interactive` | `boolean`                               | `false` | Without `href`, makes the title a button covering the row.                                                                                                       |
| `selected`    | `boolean`                               | `false` | The current or chosen row. Emitted as `data-selected`, and as `aria-current="true"` on the link or button.                                                       |
| `disabled`    | `boolean`                               | `false` | Dims the row and disables its link or button. Emitted as `data-disabled` and `aria-disabled`.                                                                    |
| `leadingIcon` | `string`                                | —       | An icon name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) in the leading part. `leading` overrides it. |
| `leading`     | `ReactNode`                             | —       | Content at the start, such as an Avatar. Overrides `leadingIcon`.                                                                                                |
| `trailing`    | `ReactNode`                             | —       | Short content at the end, such as a time, a Badge or a button.                                                                                                   |
| `classes`     | `Partial<Record<ListItemPart, string>>` | —       | Extra classes per [part](#parts), such as `{ title: '…' }`. `classes.root` merges with `className`.                                                              |

`className`, `style`, `ref`, listeners such as `onClick`, and every other native attribute go to the row (`<li>` or `<div>`). The native `title` attribute isn't available, because `title` is the row's text.

## Parts

Pass extra classes to a part with `classes`. Every part except the root carries a `data-part` attribute you can also target in CSS.

| Part          | Element                 | Description                                                                                                   |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `root`        | `li` or `div`           | The row, `.apui-list-item`. An `<li>` inside a List. Carries `data-interactive` when it has a link or button. |
| `leading`     | `span`                  | The leading icon or node.                                                                                     |
| `title`       | `a`, `button` or `span` | The title: a link with `href`, a button with `interactive`, otherwise plain text.                             |
| `description` | `span`                  | The description.                                                                                              |
| `trailing`    | `span`                  | The trailing content.                                                                                         |

## List

Rows of ListItems. ListItems inside it render as `<li>` elements. `className`, `style`, `ref` and other native attributes go to the `<ul>` or `<ol>`.

### List props

| Prop       | Type                                 | Default   | Description                            |
| ---------- | ------------------------------------ | --------- | -------------------------------------- |
| `variant`  | `'plain' \| 'bordered' \| 'divided'` | `'plain'` | The frame. Emitted as `data-variant`.  |
| `ordered`  | `boolean`                            | `false`   | Renders an `<ol>` instead of a `<ul>`. |
| `children` | `ReactNode`                          | —         | The ListItems.                         |

List's root is `.apui-list` and it has no `classes` prop.

## Types

```ts
import type {
  ListItemPart,
  ListItemProps,
  ListProps,
  ListVariant,
} from '@artisanpack-ui/react/layout';
```

| Type            | Description                                                     |
| --------------- | --------------------------------------------------------------- |
| `ListItemProps` | The ListItem's props.                                           |
| `ListProps`     | The List's props.                                               |
| `ListVariant`   | `'plain' \| 'bordered' \| 'divided'`                            |
| `ListItemPart`  | `'root' \| 'leading' \| 'title' \| 'description' \| 'trailing'` |

## Accessibility

| Keys    | Action                                                                        |
| ------- | ----------------------------------------------------------------------------- |
| `Tab`   | Moves to the row's link or button, then to any controls in the trailing part. |
| `Enter` | Follows the row's link or activates its button.                               |
| `Space` | Activates the row's button.                                                   |

- Interactive rows are links (`href`) or buttons (`interactive`), never a clickable `<li>`; the control covers the row.
- Selection sets `aria-current="true"` on the row's link or button.
- Rows in a List are `<li>` elements of a `<ul>` or `<ol>`.
- The focus ring is drawn inside the row, so rows in a list don't overlap it.
- Disabled rows set `aria-disabled`, use the disabled text color, and their link or button is disabled.

## Related

- [ListItem in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/list-item): anatomy, tokens and live examples.
- [Avatar](../data/avatar.md) and [Badge](../data/badge.md) for leading and trailing content.
- [Menu](../navigation/menu.md) for navigation lists.
