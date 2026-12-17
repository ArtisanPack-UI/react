---
title: Button
menu_order: 10
meta_description: The React Button component. Variants, colors, sizes, icons, loading and link buttons, with every prop, callback and part.
---

# Button

Triggers an action. It renders a native `<button>`, or an `<a>` with the same styles when you pass `href`. Use one solid primary Button for the main action of a view.

```ts
import { Button } from '@artisanpack-ui/react/form';
// or
import { Button } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Button } from '@artisanpack-ui/react/form';

export function SaveButton() {
  const save = () => {
    // …
  };

  return <Button onClick={save}>Save changes</Button>;
}
```

### Variants and colors

`variant` sets the visual treatment and `color` the semantic color. Any variant works with any color.

```tsx
import { Button } from '@artisanpack-ui/react/form';

export function Variants() {
  return (
    <>
      <Button>Publish</Button>
      <Button variant="soft">Preview</Button>
      <Button variant="outline" color="neutral">
        Cancel
      </Button>
      <Button variant="ghost" color="neutral">
        Skip
      </Button>
      <Button variant="link">Learn more</Button>
      <Button color="error">Delete</Button>
    </>
  );
}
```

### Sizes

```tsx
import { Button } from '@artisanpack-ui/react/form';

export function Sizes() {
  return (
    <>
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra large</Button>
    </>
  );
}
```

### Icons

`leadingIcon` and `trailingIcon` take names from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons). Directional icons such as `arrow-right` flip automatically in right-to-left layouts. An icon-only button needs an `aria-label`.

```tsx
import { Button } from '@artisanpack-ui/react/form';

export function IconButtons() {
  return (
    <>
      <Button leadingIcon="plus">New listing</Button>
      <Button variant="soft" trailingIcon="arrow-right">
        Next
      </Button>
      <Button iconOnly leadingIcon="trash" color="error" aria-label="Delete listing" />
    </>
  );
}
```

To render your own icon, pass a node to `icon` or `iconEnd` instead. A node isn't mirrored for you.

### Loading

`loading` shows a spinner, sets `aria-busy="true"` and ignores clicks. The label stays in place, so screen readers still announce it.

```tsx
import { useState } from 'react';
import { Button } from '@artisanpack-ui/react/form';

export function SaveListing() {
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await fetch('/api/listings', { method: 'POST' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button loading={saving} onClick={save}>
      Save
    </Button>
  );
}
```

### Links

With `href`, Button renders an anchor and `type` is ignored. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used; any other, such as `javascript:`, is dropped and a `<button>` renders instead. A disabled or loading link renders without `href` and with `aria-disabled="true"`, so it can't be followed. `target`, `rel`, `download` and `hrefLang` go to the anchor.

```tsx
import { Button } from '@artisanpack-ui/react/form';

export function LinkButtons() {
  return (
    <>
      <Button href="/listings/new" leadingIcon="plus">
        New listing
      </Button>
      <Button href="/billing" disabled>
        Billing
      </Button>
    </>
  );
}
```

### Submitting a form

Button defaults to `type="button"`, so it never submits a form by accident. Set `type="submit"` for the submit button:

```tsx
import type { FormEvent } from 'react';
import { Button, Form, Input } from '@artisanpack-ui/react/form';

export function ListingForm() {
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // …
  };

  return (
    <Form onSubmit={save} actions={<Button type="submit">Save</Button>}>
      <Input label="Title" name="title" />
    </Form>
  );
}
```

## Props

| Prop           | Type                                                                                               | Default     | Description                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `variant`      | `'solid' \| 'soft' \| 'outline' \| 'ghost' \| 'link'`                                              | `'solid'`   | Visual treatment. Emitted as `data-variant`.                                                                       |
| `color`        | `'primary' \| 'secondary' \| 'accent' \| 'neutral' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'primary'` | Semantic color. Emitted as `data-color`.                                                                           |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                                             | `'md'`      | Control height. Emitted as `data-size`.                                                                            |
| `iconOnly`     | `boolean`                                                                                          | `false`     | Renders only the icon and hides the label. Requires an `aria-label`. Emitted as `data-icon-only`.                  |
| `loading`      | `boolean`                                                                                          | `false`     | Shows the spinner and sets `aria-busy`. Clicks are ignored while loading.                                          |
| `disabled`     | `boolean`                                                                                          | `false`     | Disables the button. With `href`, renders an anchor without `href` and with `aria-disabled`.                       |
| `href`         | `string`                                                                                           | —           | Renders an anchor with the same styles. Unsafe schemes are dropped and a `<button>` renders instead.               |
| `target`       | `string`                                                                                           | —           | The anchor's `target`. Only used with `href`.                                                                      |
| `rel`          | `string`                                                                                           | —           | The anchor's `rel`. Only used with `href`.                                                                         |
| `download`     | `any`                                                                                              | —           | The anchor's `download`. Only used with `href`.                                                                    |
| `hrefLang`     | `string`                                                                                           | —           | The anchor's `hreflang`. Only used with `href`.                                                                    |
| `leadingIcon`  | `string`                                                                                           | —           | Icon name before the label, resolved through the icon registry. `icon` overrides it.                               |
| `trailingIcon` | `string`                                                                                           | —           | Icon name after the label, resolved through the icon registry. `iconEnd` overrides it.                             |
| `icon`         | `ReactNode`                                                                                        | —           | Your own leading icon. Overrides `leadingIcon`.                                                                    |
| `iconEnd`      | `ReactNode`                                                                                        | —           | Your own trailing icon. Overrides `trailingIcon`.                                                                  |
| `type`         | `'button' \| 'submit' \| 'reset'`                                                                  | `'button'`  | The native button type. Ignored when `href` renders an anchor.                                                     |
| `children`     | `ReactNode`                                                                                        | —           | The label. Not rendered when `iconOnly` is set.                                                                    |
| `onClick`      | `(event: MouseEvent<HTMLButtonElement \| HTMLAnchorElement>) => void`                              | —           | Click handler. Not called while `loading` or `disabled`.                                                           |
| `onAuxClick`   | `(event: MouseEvent<HTMLButtonElement \| HTMLAnchorElement>) => void`                              | —           | Middle-click and other auxiliary clicks. Not called while `loading` or `disabled`.                                 |
| `classes`      | `Partial<Record<ButtonPart, string>>`                                                              | —           | Extra classes per [part](#parts), such as `{ label: 'tracking-wide' }`. `classes.root` is merged with `className`. |

`className`, `style` and every other native `<button>` attribute, including `aria-label`, `name`, `value`, `form` and listeners such as `onFocus`, go to the root `<button>` or `<a>`. When an anchor renders, the button-only attributes (`name`, `value`, `form` and the `form*` overrides) are dropped. The `ref` points at the element that renders: `HTMLButtonElement`, or `HTMLAnchorElement` with `href`.

## Callbacks

| Callback     | Payload      | Description                                                    |
| ------------ | ------------ | -------------------------------------------------------------- |
| `onClick`    | `MouseEvent` | The button was clicked. Swallowed while `loading` or disabled. |
| `onAuxClick` | `MouseEvent` | An auxiliary click. Swallowed while `loading` or disabled.     |

While `loading`, or on a disabled link, the click's default action is prevented and your handler doesn't run, so a middle-click can't open a disabled link in a new tab either. Other DOM listeners, such as `onFocus` and `onKeyDown`, pass through to the root element.

## Parts

Pass extra classes to a part with `classes`, or `className` for the root. The root carries the `.apui-button` class, and every other part carries a `data-part` attribute you can also target in CSS.

| Part      | Element         | Description                                       |
| --------- | --------------- | ------------------------------------------------- |
| `root`    | `button` or `a` | The button itself, `.apui-button`.                |
| `icon`    | `span`          | The leading icon. `aria-hidden`.                  |
| `label`   | `span`          | The label from `children`.                        |
| `iconEnd` | `span`          | The trailing icon. `aria-hidden`.                 |
| `spinner` | `span`          | The loading spinner. Only rendered while loading. |

## Types

```ts
import type {
  ButtonColor,
  ButtonPart,
  ButtonProps,
  ButtonSize,
  ButtonVariant,
} from '@artisanpack-ui/react/form';
```

| Type            | Description                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------- |
| `ButtonProps`   | The component's props, including the native `<button>` attributes and the anchor attributes it takes. |
| `ButtonVariant` | `'solid' \| 'soft' \| 'outline' \| 'ghost' \| 'link'`                                                 |
| `ButtonColor`   | The eight semantic colors.                                                                            |
| `ButtonSize`    | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`                                                                |
| `ButtonPart`    | `'root' \| 'icon' \| 'label' \| 'iconEnd' \| 'spinner'`                                               |

## Accessibility

| Keys    | Action                                     |
| ------- | ------------------------------------------ |
| `Enter` | Activates the button.                      |
| `Space` | Activates the button (native button only). |

- Renders a native `<button>`, or an `<a>` when `href` is set, so it gets keyboard and screen reader support for free.
- Give an icon-only button an `aria-label`.
- `xs` buttons extend their hit area to the 24px minimum target size.
- Loading keeps the label for screen readers and sets `aria-busy`.
- A disabled link has no `href` and sets `aria-disabled="true"`.
- Disabled styling uses the sunken surface and disabled text colors, never opacity alone.
- Shows a visible focus ring on `:focus-visible`.

## Related

- [Button in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/button): anatomy, tokens and live examples.
- [Link](../navigation/link.md) for navigation inside running text.
- [Form](form-component.md) for submit handling and validation.
- [Icons](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons) for the names `leadingIcon` and `trailingIcon` take.
