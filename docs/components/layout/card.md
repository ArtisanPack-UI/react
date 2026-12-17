---
title: Card
menu_order: 30
meta_description: The React Card component. A surface with optional media, header, body and footer, with surfaces, link cards and every prop and part.
---

# Card

The default container: a surface with an edge, plus optional media, header, body and footer parts. Use it to group related content, such as a record summary, a settings section or a link to a report.

```ts
import { Card } from '@artisanpack-ui/react/layout';
// or
import { Card } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Card } from '@artisanpack-ui/react/layout';

export function ReportCard() {
  return (
    <Card title="Quarterly report" description="Updated 2 hours ago" footer="3 comments">
      Revenue grew 12% this quarter.
    </Card>
  );
}
```

`title`, `description`, `actions`, `footer` and `media` are props that take any node; `children` is the body. Each part only renders when it has content, so a Card with only `children` is a plain surface.

### Actions

`actions` sits at the end of the header, next to the title.

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { Card } from '@artisanpack-ui/react/layout';

export function ReportCard() {
  return (
    <Card
      title="Quarterly report"
      description="Updated 2 hours ago"
      actions={
        <Button size="sm" variant="ghost">
          Share
        </Button>
      }
    >
      Revenue grew 12% this quarter.
    </Card>
  );
}
```

### Surfaces

`surface` picks the background: `default`, `raised`, `sunken`, or one of three glass levels. `glass-subtle` is for chrome over imagery, `glass` for content and `glass-strong` for overlays, which blurs harder. Glass falls back to the raised surface under reduced transparency and in high contrast mode.

```tsx
import { Card } from '@artisanpack-ui/react/layout';

export function CardSurfaces() {
  return (
    <>
      <Card title="Raised" surface="raised">
        A raised surface.
      </Card>
      <Card title="Sunken" surface="sunken">
        A sunken surface.
      </Card>
      <Card title="Glass" surface="glass">
        Content on a glass surface.
      </Card>
    </>
  );
}
```

### Media

A string `media` is an image URL, shown edge to edge above the header. `mediaAlt` is its alternative text; the default, `''`, marks it decorative. Only relative, `http`, `https`, `blob` and `data:image/…` URLs are rendered. Any other node, such as a video or a chart, replaces the image and renders inside a `<div>`.

```tsx
import { Card } from '@artisanpack-ui/react/layout';

export function ImageCard() {
  return (
    <Card media="/images/q3.jpg" mediaAlt="Revenue chart for Q3" title="Quarterly report">
      Revenue grew 12% this quarter.
    </Card>
  );
}
```

### Link cards

With `href`, the title becomes a link whose hit area covers the whole card, and the card gets the hover edge. Buttons in `actions` stay separately clickable. `href` needs a `title` to live in: without one it's ignored and a development warning is logged. Only relative, `http`, `https`, `mailto`, `tel` and `sms` URLs are used; any other scheme, such as `javascript:`, is dropped.

```tsx
import { Card } from '@artisanpack-ui/react/layout';

export function ReportLink() {
  return (
    <Card href="/reports/q3" title="Read the report" description="PDF, 2 MB">
      The whole card is the link&apos;s hit area.
    </Card>
  );
}
```

Set `interactive` to get the hover edge without a link, for example when the card is the target of your own `onClick`.

## Props

| Prop          | Type                                                                               | Default     | Description                                                                                                     |
| ------------- | ---------------------------------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `surface`     | `'default' \| 'raised' \| 'sunken' \| 'glass-subtle' \| 'glass' \| 'glass-strong'` | `'default'` | The surface. Emitted as `data-surface`. `glass-subtle` and `glass-strong` since 2.2.                            |
| `interactive` | `boolean`                                                                          | `false`     | Adds the hover edge. Implied by a working `href`. Emitted as `data-interactive`.                                |
| `href`        | `string`                                                                           | —           | Makes the title a link whose hit area covers the card. Ignored without a `title` or with an unsafe scheme.      |
| `title`       | `ReactNode`                                                                        | —           | The heading in the header, an `<h3>`.                                                                           |
| `description` | `ReactNode`                                                                        | —           | Supporting text under the title.                                                                                |
| `actions`     | `ReactNode`                                                                        | —           | Controls at the end of the header.                                                                              |
| `footer`      | `ReactNode`                                                                        | —           | The footer row, separated by an edge.                                                                           |
| `media`       | `ReactNode`                                                                        | —           | Edge-to-edge media above the header: an image URL, or a node that replaces the image.                           |
| `mediaAlt`    | `string`                                                                           | `''`        | Alternative text for an image `media`. Empty marks the image decorative.                                        |
| `classes`     | `Partial<Record<CardPart, string>>`                                                | —           | Extra classes per [part](#parts), such as `{ header: '…', body: '…' }`. `classes.root` merges with `className`. |
| `children`    | `ReactNode`                                                                        | —           | The body. The body part is omitted when it's empty.                                                             |

`className`, `style`, the `ref` and every other native `<div>` attribute go to the root `<div>`. The native `title` attribute is replaced by the `title` prop.

## Callbacks

Card has no callbacks of its own. Native listeners such as `onClick` go to the root `<div>`.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-card` class and every other part carries a `data-part` attribute (with `data-scope="card"`) you can also target in CSS.

| Part          | Element        | Description                                            |
| ------------- | -------------- | ------------------------------------------------------ |
| `root`        | `div`          | The card, `.apui-card`.                                |
| `media`       | `img` or `div` | The media image, or the wrapper around a `media` node. |
| `header`      | `div`          | The header row with the title group and the actions.   |
| `title`       | `h3`           | The title. Holds the link when `href` is set.          |
| `description` | `p`            | The description under the title.                       |
| `actions`     | `div`          | The actions at the end of the header.                  |
| `body`        | `div`          | The `children`.                                        |
| `footer`      | `div`          | The footer row.                                        |

## Types

```ts
import type { CardPart, CardProps, CardSurface } from '@artisanpack-ui/react/layout';
```

| Type          | Description                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `CardProps`   | The component's props, including the native `<div>` attributes.                                |
| `CardSurface` | `'default' \| 'raised' \| 'sunken' \| 'glass-subtle' \| 'glass' \| 'glass-strong'`             |
| `CardPart`    | `'root' \| 'media' \| 'header' \| 'title' \| 'description' \| 'actions' \| 'body' \| 'footer'` |

## Accessibility

| Keys  | Action                                                                   |
| ----- | ------------------------------------------------------------------------ |
| `Tab` | Moves to the title link when `href` is set, then to each control inside. |

- A card is a plain container. Give it a heading so it can be found; the title is an `<h3>`.
- With `href`, the title is the one link, and its hit area covers the card. Nested buttons stay separately focusable and clickable.
- The focus ring sits on the whole card while its title link has `:focus-visible`.
- Give meaningful media a `mediaAlt`; leave it empty for decorative images.
- Text keeps a 4.5:1 contrast ratio on every surface, glass included.

## Related

- [Card in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/card): anatomy, tokens and live examples.
- [Grid](grid.md) and [Stack](stack.md) to lay out several cards.
- [KpiCard](../data/kpi-card.md) for a single metric.
- [WidgetFrame](widget-frame.md) for a report widget with loading, empty and error states.
