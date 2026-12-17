---
title: Collapse
menu_order: 40
meta_description: The React Collapse component. A single disclosure or read-more region, with controlled open state and every prop, callback and part.
---

# Collapse

A single disclosure: a trigger button that shows and hides a region. With `variant="read-more"`, the region is clamped behind a fade instead, and the trigger follows it. Use it for optional settings and long descriptions. For several sections, use an [Accordion](accordion.md).

```ts
import { Collapse } from '@artisanpack-ui/react/layout';
// or
import { Collapse } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Collapse } from '@artisanpack-ui/react/layout';

export function AdvancedSettings() {
  return <Collapse label="Advanced settings">Custom URL and search visibility.</Collapse>;
}
```

A section has no default trigger text, so always give it a `label`.

### Controlled open state

`open` and `onOpenChange` control the state. Without `open`, the Collapse keeps its own state, starting from `defaultOpen` (closed by default).

```tsx
import { useState } from 'react';
import { Collapse } from '@artisanpack-ui/react/layout';

export function AdvancedSettings() {
  const [advanced, setAdvanced] = useState(false);

  return (
    <Collapse open={advanced} onOpenChange={setAdvanced} label="Advanced settings">
      Custom URL and search visibility.
    </Collapse>
  );
}
```

### Read more

`variant="read-more"` clamps the text behind a fade and puts the trigger after it. The labels default to "Read more" and "Show less" (translated). The clamped text stays in the accessibility tree.

```tsx
import { Collapse } from '@artisanpack-ui/react/layout';

export function ListingDescription() {
  return (
    <Collapse variant="read-more">
      Twenty-four bright apartments around a shared garden courtyard, five minutes from the tram.
      Most units face south with private balconies. The building was renovated in 2024.
    </Collapse>
  );
}
```

### Labels

`label` is the trigger's content and `openLabel` its text while open. Without `openLabel`, a section keeps `label` in both states. `label` takes any node, so it can hold richer content than text.

```tsx
import { Collapse } from '@artisanpack-ui/react/layout';

export function Filters() {
  return (
    <Collapse label="Show filters" openLabel="Hide filters">
      Price, bedrooms and move-in date.
    </Collapse>
  );
}
```

## Props

| Prop           | Type                                    | Default                                      | Description                                                                                              |
| -------------- | --------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `open`         | `boolean`                               | —                                            | Whether the region shows (controlled). Pair it with `onOpenChange`.                                      |
| `defaultOpen`  | `boolean`                               | `false`                                      | Whether an uncontrolled collapse starts open.                                                            |
| `onOpenChange` | `(open: boolean) => void`               | —                                            | Called when the trigger opens or closes the region.                                                      |
| `variant`      | `'section' \| 'read-more'`              | `'section'`                                  | `section` hides the region while closed; `read-more` clamps it behind a fade. Emitted as `data-variant`. |
| `label`        | `ReactNode`                             | — (`'Read more'`, translated, for read-more) | The trigger's content.                                                                                   |
| `openLabel`    | `string`                                | — (`'Show less'`, translated, for read-more) | The trigger's text while open. Falls back to `label`.                                                    |
| `disabled`     | `boolean`                               | `false`                                      | The trigger can't be focused or toggled.                                                                 |
| `classes`      | `Partial<Record<CollapsePart, string>>` | —                                            | Extra classes per [part](#parts). `classes.root` merges with `className`.                                |
| `children`     | `ReactNode`                             | —                                            | The region's content.                                                                                    |

`className`, `style`, the `ref` and other native `<div>` attributes go to the root `<div>`.

## Controlled and uncontrolled

| Value prop | Default prop  | Change callback | Payload   |
| ---------- | ------------- | --------------- | --------- |
| `open`     | `defaultOpen` | `onOpenChange`  | `boolean` |

When you pass `open`, the region follows it and the trigger only calls `onOpenChange`. Setting `open` doesn't call it. See [React conventions](../../components.md#react-conventions).

## Callbacks

| Callback       | Payload   | Description                              |
| -------------- | --------- | ---------------------------------------- |
| `onOpenChange` | `boolean` | The trigger opened or closed the region. |

Native listeners such as `onClick` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-collapse` class and the other parts carry a `data-part` attribute (with `data-scope="collapse"`), so you can also target them in CSS.

| Part      | Element  | Description                                                          |
| --------- | -------- | -------------------------------------------------------------------- |
| `root`    | `div`    | The collapse, `.apui-collapse`.                                      |
| `trigger` | `button` | The toggle. Before the region in a section, after it in a read-more. |
| `icon`    | `span`   | The chevron. `aria-hidden`.                                          |
| `content` | `div`    | The region.                                                          |
| `fade`    | `span`   | The fade over clamped text. Read-more only. `aria-hidden`.           |

## Translated text

| Prop        | Default English (read-more only) |
| ----------- | -------------------------------- |
| `label`     | `'Read more'`                    |
| `openLabel` | `'Show less'`                    |

A section has no built-in text. A prop you pass wins; without it, a read-more's defaults go through the nearest `TranslationProvider`, which translates them app-wide. See [Translations](../../translations.md).

## Types

```ts
import type { CollapsePart, CollapseProps, CollapseVariant } from '@artisanpack-ui/react/layout';
```

| Type              | Description                                                     |
| ----------------- | --------------------------------------------------------------- |
| `CollapseProps`   | The component's props, including the native `<div>` attributes. |
| `CollapseVariant` | `'section' \| 'read-more'`                                      |
| `CollapsePart`    | `'root' \| 'trigger' \| 'icon' \| 'content' \| 'fade'`          |

## Accessibility

| Keys             | Action                                       |
| ---------------- | -------------------------------------------- |
| `Enter`, `Space` | Opens or closes the region.                  |
| `Tab`            | Moves from the trigger into the open region. |

- The trigger is a `<button>` with `aria-expanded` and `aria-controls`. A section's region follows it in the DOM.
- A closed section's region is hidden; a closed read-more's text stays in the accessibility tree and is only clamped visually.
- The fade and the chevron are `aria-hidden`. Make the trigger's text say what will appear.
- Don't clamp text that holds the main point.

## Related

- [Collapse in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/collapse): anatomy, tokens and live examples.
- [Accordion](accordion.md) for several expandable sections.
- [Drawer](drawer.md) for content that slides over the page.
