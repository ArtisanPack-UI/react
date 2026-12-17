---
title: Accordion
menu_order: 10
meta_description: The React Accordion and AccordionItem components. Stacked sections that expand and collapse, with controlled state, variants and every prop.
---

# Accordion

Stacked sections that expand and collapse. Each item is a heading holding a trigger button, followed by a panel. Use it for FAQs and long settings pages where people only need one or two sections at a time. Build it from `AccordionItem` children, or pass the same items as data with `items`.

```ts
import { Accordion, AccordionItem } from '@artisanpack-ui/react/layout';
// or
import { Accordion, AccordionItem } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Accordion, AccordionItem } from '@artisanpack-ui/react/layout';

export function ListingFaq() {
  return (
    <Accordion defaultValue={['live']}>
      <AccordionItem value="live" title="How long does a listing stay live?">
        Listings stay live until you archive them or mark them as sold.
      </AccordionItem>
      <AccordionItem value="owners" title="Can co-owners edit a listing?">
        Yes. Invite them from the listing&apos;s Sharing tab.
      </AccordionItem>
      <AccordionItem value="archived" title="Archived listings" disabled>
        Archived listings can&apos;t be edited.
      </AccordionItem>
    </Accordion>
  );
}
```

`AccordionItem` children must sit directly in the Accordion, or inside a fragment. The Accordion reads their props and renders the items itself, so an `AccordionItem` wrapped in your own component isn't found, and any other children are dropped.

### Items as data

Pass `items` to render the same markup from an array. Data items render before any `AccordionItem` children. `title` and `content` take any node.

```tsx
import { Accordion, type AccordionItemData } from '@artisanpack-ui/react/layout';

const faq: AccordionItemData[] = [
  { value: 'live', title: 'How long does a listing stay live?', content: 'Until you archive it.' },
  {
    value: 'owners',
    title: 'Can co-owners edit a listing?',
    content: 'Yes, from the Sharing tab.',
  },
  {
    value: 'files',
    title: 'Which file types can I upload?',
    content: 'Images and PDFs.',
    disabled: true,
  },
];

export function ListingFaq() {
  return <Accordion items={faq} />;
}
```

### Controlled open items

`value` and `onValueChange` control which items are open, as a `string[]`. Without `value`, the accordion keeps its own state, starting from `defaultValue` (nothing open by default).

```tsx
import { useState } from 'react';
import { Accordion, AccordionItem } from '@artisanpack-ui/react/layout';

export function ListingFaq() {
  const [open, setOpen] = useState<string[]>(['live']);

  return (
    <Accordion value={open} onValueChange={setOpen}>
      <AccordionItem value="live" title="How long does a listing stay live?">
        Listings stay live until you archive them or mark them as sold.
      </AccordionItem>
      <AccordionItem value="owners" title="Can co-owners edit a listing?">
        Yes, from the Sharing tab.
      </AccordionItem>
    </Accordion>
  );
}
```

### Multiple and collapsible

By default one item is open at a time, and it can be closed again. `multiple` lets several items stay open. Set `collapsible={false}` to keep one item open in a single accordion.

```tsx
import { Accordion, type AccordionItemData } from '@artisanpack-ui/react/layout';

const faq: AccordionItemData[] = [
  { value: 'live', title: 'How long does a listing stay live?', content: 'Until you archive it.' },
  {
    value: 'owners',
    title: 'Can co-owners edit a listing?',
    content: 'Yes, from the Sharing tab.',
  },
];

export function FaqVariants() {
  return (
    <>
      <Accordion items={faq} multiple />
      <Accordion items={faq} collapsible={false} defaultValue={['live']} />
    </>
  );
}
```

### Variants

`default` draws one container around every item, `separated` gives each item its own container, and `flush` drops the container.

```tsx
import { Accordion, type AccordionItemData } from '@artisanpack-ui/react/layout';

const faq: AccordionItemData[] = [
  { value: 'live', title: 'How long does a listing stay live?', content: 'Until you archive it.' },
  {
    value: 'owners',
    title: 'Can co-owners edit a listing?',
    content: 'Yes, from the Sharing tab.',
  },
];

export function FaqStyles() {
  return (
    <>
      <Accordion items={faq} />
      <Accordion items={faq} variant="separated" />
      <Accordion items={faq} variant="flush" />
    </>
  );
}
```

### Heading level

Each trigger sits in a heading. `headingLevel` sets its level, from 2 to 6 (default 3). Pick the level that fits the page outline. Values outside the range are clamped.

```tsx
import { Accordion, type AccordionItemData } from '@artisanpack-ui/react/layout';

const faq: AccordionItemData[] = [
  { value: 'live', title: 'How long does a listing stay live?', content: 'Until you archive it.' },
];

export function TopLevelFaq() {
  return <Accordion items={faq} headingLevel={2} />;
}
```

## Props

| Prop            | Type                                     | Default     | Description                                                                            |
| --------------- | ---------------------------------------- | ----------- | -------------------------------------------------------------------------------------- |
| `value`         | `string[]`                               | —           | The open items' values (controlled). Pair it with `onValueChange`.                     |
| `defaultValue`  | `string[]`                               | —           | The items open at first when uncontrolled.                                             |
| `onValueChange` | `(value: string[]) => void`              | —           | Called when an item opens or closes, with the open items' values.                      |
| `items`         | `AccordionItemData[]`                    | —           | Items as data, rendered before the `AccordionItem` children.                           |
| `multiple`      | `boolean`                                | `false`     | Lets several items be open at once. Emitted as `data-multiple`.                        |
| `collapsible`   | `boolean`                                | `true`      | Lets the open item of a single accordion close. Emitted as `data-collapsible`.         |
| `variant`       | `'default' \| 'separated' \| 'flush'`    | `'default'` | Container style. Emitted as `data-variant`.                                            |
| `headingLevel`  | `number`                                 | `3`         | The heading level of each item, clamped to 2–6.                                        |
| `disabled`      | `boolean`                                | `false`     | Disables every item.                                                                   |
| `classes`       | `Partial<Record<AccordionPart, string>>` | —           | Extra classes per [part](#parts). `classes.root` merges with `className`.              |
| `children`      | `ReactNode`                              | —           | `AccordionItem` elements, rendered after the `items` data. Other children are dropped. |

`className`, `style`, the `ref` and other native `<div>` attributes go to the root `<div>`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload    |
| ---------- | -------------- | --------------- | ---------- |
| `value`    | `defaultValue` | `onValueChange` | `string[]` |

When you pass `value`, the accordion shows exactly what it says, so a parent that doesn't update it keeps the items as they are. Setting `value` doesn't call `onValueChange`. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback        | Payload    | Description                                               |
| --------------- | ---------- | --------------------------------------------------------- |
| `onValueChange` | `string[]` | An item opened or closed. Carries the open items' values. |

Native listeners such as `onClick` and `onKeyDown` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes` on the Accordion. The root carries the `.apui-accordion` class and the other parts carry a `data-part` attribute (with `data-scope="accordion"`), so you can also target them in CSS.

| Part      | Element   | Description                                            |
| --------- | --------- | ------------------------------------------------------ |
| `root`    | `div`     | The accordion, `.apui-accordion`.                      |
| `item`    | `div`     | One item. Carries `data-state="open"` or `"closed"`.   |
| `title`   | `h2`–`h6` | The heading that holds the trigger, at `headingLevel`. |
| `trigger` | `button`  | The button that opens and closes the item.             |
| `chevron` | `span`    | The chevron icon. `aria-hidden`.                       |
| `content` | `div`     | The panel, `role="region"`. Hidden while closed.       |

## AccordionItem

One section of an Accordion: its heading, trigger and panel. `children` is the panel. The Accordion renders it, so it must be a direct child (or inside a fragment); rendered anywhere else, it throws.

### AccordionItem props

| Prop       | Type        | Default | Description                                              |
| ---------- | ----------- | ------- | -------------------------------------------------------- |
| `value`    | `string`    | —       | Required. The item's value, unique within the accordion. |
| `title`    | `ReactNode` | —       | Required. The trigger's content.                         |
| `disabled` | `boolean`   | `false` | Disables the item. The arrow keys skip it.               |
| `children` | `ReactNode` | —       | The panel content.                                       |

`className`, `style` and other native `<div>` attributes go to the item's root `<div>`, not the panel. `classes.item` on the Accordion is added to every item. AccordionItem takes no `ref`.

## Types

```ts
import type {
  AccordionItemData,
  AccordionItemProps,
  AccordionPart,
  AccordionProps,
  AccordionVariant,
} from '@artisanpack-ui/react/layout';
```

| Type                 | Description                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| `AccordionProps`     | The Accordion's props, including the native `<div>` attributes.                                       |
| `AccordionItemProps` | The AccordionItem's props.                                                                            |
| `AccordionItemData`  | One entry of `items`: `{ value: string, title: ReactNode, content?: ReactNode, disabled?: boolean }`. |
| `AccordionVariant`   | `'default' \| 'separated' \| 'flush'`                                                                 |
| `AccordionPart`      | `'root' \| 'item' \| 'title' \| 'trigger' \| 'chevron' \| 'content'`                                  |

## Accessibility

| Keys                   | Action                                                          |
| ---------------------- | --------------------------------------------------------------- |
| `Enter`, `Space`       | Opens or closes the focused item.                               |
| `Tab`, `Shift+Tab`     | Moves through the triggers and into an open panel's content.    |
| `ArrowDown`, `ArrowUp` | Moves to the next or previous trigger, skipping disabled items. |
| `Home`, `End`          | Moves to the first or last trigger.                             |

- Each trigger is a `<button>` inside a heading at `headingLevel`, with `aria-expanded` and `aria-controls` pointing at its panel.
- Each panel is `role="region"`, labelled by its trigger, and hidden while its item is closed.
- Disabled items set `disabled` on the trigger.
- The chevron is `aria-hidden`; the open state is announced through `aria-expanded`.
- Don't hide required form fields in collapsed items.

## Related

- [Accordion in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/accordion): anatomy, tokens and live examples.
- [Collapse](collapse.md) for a single expandable section.
- [Tabs](tabs.md) when only one section should be visible at a time.
