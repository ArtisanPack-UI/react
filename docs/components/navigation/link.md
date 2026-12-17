---
title: Link
menu_order: 30
meta_description: The React Link component. Inline and standalone links, muted tone, external links and icons, with a button form when there's no href.
---

# Link

Navigates somewhere: a link in running text, or a standalone link on its own line such as "View all". It renders a native `<a>`, or a `<button type="button">` with the same styles when there's no `href`. For an action that doesn't navigate and should look like a button, use [Button](../form/button.md).

```ts
import { Link } from '@artisanpack-ui/react/navigation';
// or
import { Link } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Link } from '@artisanpack-ui/react/navigation';

export function Notice() {
  return (
    <p>
      Read the <Link href="/docs/billing">billing guide</Link> before you change plans.
    </p>
  );
}
```

Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used. Any other `href`, such as `javascript:`, is dropped and the link renders in its button form.

### Tones

`tone="primary"` (the default) is for running text and calls to action. `tone="muted"` is for secondary links, such as in a footer or a table's meta line.

```tsx
import { Link } from '@artisanpack-ui/react/navigation';

export function Footer() {
  return (
    <footer>
      <Link href="/privacy" tone="muted">
        Privacy
      </Link>{' '}
      <Link href="/terms" tone="muted">
        Terms
      </Link>
    </footer>
  );
}
```

### Standalone links

`standalone` sets a link on its own line apart: medium weight, underlined only on hover. Inline links stay underlined so color isn't the only cue.

```tsx
import { Link } from '@artisanpack-ui/react/navigation';

export function SeeAll() {
  return (
    <Link href="/properties" standalone trailingIcon="arrow-right">
      View all properties
    </Link>
  );
}
```

### Icons

`leadingIcon` and `trailingIcon` take a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). Directional icons, such as arrows, mirror in right-to-left layouts. `icon` and `iconEnd` take a node instead, such as your own SVG, and win over the names. Icons are decorative.

```tsx
import { Link } from '@artisanpack-ui/react/navigation';

export function Download() {
  return (
    <Link href="/reports/2026.pdf" leadingIcon="download">
      Download the annual report
    </Link>
  );
}
```

### External links

`external` opens the link in a new tab with `rel="noopener noreferrer"`, adds the external-link icon after the text and announces "(opens in a new tab)" in visually hidden text. A `trailingIcon` or `iconEnd` replaces the icon.

```tsx
import { Link } from '@artisanpack-ui/react/navigation';

export function StatusLink() {
  return (
    <Link href="https://status.example.com" external>
      Service status
    </Link>
  );
}
```

`external` sets `target` and `rel` itself, overriding any you pass.

### Without an href

Without an `href`, Link renders a `<button type="button">` with the link's styles, for an action that reads as a link, such as "Show more" inside a paragraph.

```tsx
import { useState } from 'react';
import { Link } from '@artisanpack-ui/react/navigation';

export function Expandable({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <p>
      {expanded ? text : `${text.slice(0, 120)}…`}{' '}
      <Link onClick={() => setExpanded((value) => !value)}>
        {expanded ? 'Show less' : 'Show more'}
      </Link>
    </p>
  );
}
```

For client-side routing with Inertia, use [InertiaLink](../inertia/inertia-link.md) from `@artisanpack-ui/react-laravel`.

## Props

| Prop            | Type                                | Default                              | Description                                                                                                                   |
| --------------- | ----------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `href`          | `string`                            | —                                    | The destination. Only relative, http, https, mailto, tel and sms URLs are used. Without one (or with `''`), a button renders. |
| `tone`          | `'primary' \| 'muted'`              | `'primary'`                          | `primary` for running text and calls to action, `muted` for secondary links. Emitted as `data-tone`.                          |
| `standalone`    | `boolean`                           | `false`                              | A link on its own line: medium weight, underlined only on hover. Emitted as `data-standalone`.                                |
| `external`      | `boolean`                           | `false`                              | Opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), adds the external-link icon and announces it.            |
| `externalLabel` | `string`                            | `'(opens in a new tab)'`, translated | The visually hidden text an external link announces.                                                                          |
| `leadingIcon`   | `string`                            | —                                    | Icon name before the text, from the registry. `icon` overrides it.                                                            |
| `trailingIcon`  | `string`                            | —                                    | Icon name after the text, from the registry. Replaces the external-link icon. `iconEnd` overrides it.                         |
| `icon`          | `ReactNode`                         | —                                    | Leading icon node. Overrides `leadingIcon`.                                                                                   |
| `iconEnd`       | `ReactNode`                         | —                                    | Trailing icon node. Overrides `trailingIcon` and the external-link icon.                                                      |
| `classes`       | `Partial<Record<LinkPart, string>>` | —                                    | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                     |
| `children`      | `ReactNode`                         | —                                    | The link text. Say where it goes; never "click here".                                                                         |

`className` and every other native anchor attribute (`onClick`, `download`, `aria-*`, `data-*`, …) go to the root `<a>`, or to the `<button>` when there's no `href`. In the button form, `target` and `rel` are dropped. The ref points at the anchor, or the button.

## Parts

Pass extra classes to a part with `classes`. The icons carry `data-scope="link"` and a `data-part` attribute you can also target in CSS. The root carries the `.apui-link` class, `data-tone` and `data-standalone`.

| Part      | Element         | Description                                                  |
| --------- | --------------- | ------------------------------------------------------------ |
| `root`    | `a` or `button` | The link, `.apui-link`.                                      |
| `icon`    | `span`          | The leading icon. `aria-hidden`.                             |
| `iconEnd` | `span`          | The trailing icon, or the external-link icon. `aria-hidden`. |

## Translated text

| Prop            | Default English        |
| --------------- | ---------------------- |
| `externalLabel` | `(opens in a new tab)` |

The prop wins. Without it, the default goes through the catalogue, so [`TranslationProvider`](../../translations.md) translates it app-wide.

## Types

```ts
import type { LinkPart, LinkProps, LinkTone } from '@artisanpack-ui/react/navigation';
```

| Type        | Description                     |
| ----------- | ------------------------------- |
| `LinkProps` | The component's props.          |
| `LinkTone`  | `'primary' \| 'muted'`          |
| `LinkPart`  | `'root' \| 'icon' \| 'iconEnd'` |

## Accessibility

| Keys    | Action                                                                           |
| ------- | -------------------------------------------------------------------------------- |
| `Enter` | Follows the link, or activates the button form. `Space` also activates a button. |

- A native anchor, or a native button when there's no `href`.
- Inline links are underlined, so color isn't the only cue. Standalone links are set apart by position and weight.
- External links say they open a new tab, in visually hidden text (`externalLabel`).
- The link text says where it goes: never "click here".
- Icons are `aria-hidden`. An icon-only link needs an `aria-label`.
- A visible focus ring shows on `:focus-visible`.

## Related

- [Link in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/link): anatomy, tokens and live examples.
- [InertiaLink](../inertia/inertia-link.md) for Inertia visits.
- [Button](../form/button.md) for actions.
- [Breadcrumbs](breadcrumbs.md) for the trail to the current page.
