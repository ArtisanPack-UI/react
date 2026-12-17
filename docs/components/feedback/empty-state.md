---
title: EmptyState
menu_order: 30
meta_description: The React EmptyState component. Explains why a list or page is empty and what to do next, with variants, sizes and every prop and part.
---

# EmptyState

Explains why there's nothing here and what to do next. It renders a `<div>` with an icon tile tinted by the variant, a heading, a description and an actions row. Use it in place of an empty list, table or page. For content that failed to load, use [ErrorState](error-state.md).

```ts
import { EmptyState } from '@artisanpack-ui/react/feedback';
// or
import { EmptyState } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function NoListings() {
  return (
    <EmptyState
      title="No listings yet"
      description="Add your first listing to start getting inquiries."
      actions={
        <Button leadingIcon="plus" href="/listings/new">
          New listing
        </Button>
      }
    />
  );
}
```

### Variants

`variant` says why it's empty. It picks the tile's tint and the default icon.

| Variant      | Default icon   | Use it when                                          |
| ------------ | -------------- | ---------------------------------------------------- |
| `first-use`  | `inbox`        | Nothing has been created yet.                        |
| `no-results` | `search-x`     | A search or filter matched nothing.                  |
| `cleared`    | `circle-check` | Everything has been handled, such as an empty inbox. |

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';
import { Button } from '@artisanpack-ui/react/form';

export function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      variant="no-results"
      title="No listings match your filters"
      description="Try fewer filters or a different search."
      actions={
        <Button variant="outline" color="neutral" onClick={onClear}>
          Clear filters
        </Button>
      }
    />
  );
}
```

### Size, alignment and icon

`size="sm"` suits a panel or card. `align="start"` lines the content up with the start edge. `icon` replaces the variant's icon with a name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or a node for your own SVG.

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';

export function NoMessages() {
  return <EmptyState size="sm" align="start" icon="mail" title="No messages" />;
}
```

### Children

`children` replace `description`, so the body can hold links or formatting.

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';

export function NoSavedSearches() {
  return (
    <EmptyState title="No saved searches">
      Save a search from the <a href="/listings">listings page</a> to find it here.
    </EmptyState>
  );
}
```

### Heading level

The title renders as an `<h3>` by default. Set `headingLevel` (2 to 6) to fit the page's outline. Values outside the range are clamped, and a value that isn't a finite number falls back to 3.

```tsx
import { EmptyState } from '@artisanpack-ui/react/feedback';

export function NoReports() {
  return <EmptyState headingLevel={2} title="No reports yet" />;
}
```

## Props

| Prop           | Type                                       | Default       | Description                                                                        |
| -------------- | ------------------------------------------ | ------------- | ---------------------------------------------------------------------------------- |
| `variant`      | `'first-use' \| 'no-results' \| 'cleared'` | `'first-use'` | Why it's empty. Picks the tile's tint and default icon. Emitted as `data-variant`. |
| `size`         | `'sm' \| 'md'`                             | `'md'`        | `md` for a page or card, `sm` for a panel. Emitted as `data-size`.                 |
| `align`        | `'center' \| 'start'`                      | `'center'`    | Centered, or aligned to the start edge. Emitted as `data-align`.                   |
| `icon`         | `ReactNode`                                | —             | An icon name from the icon registry, or a node. Defaults to the variant's icon.    |
| `title`        | `ReactNode`                                | —             | Why it's empty, rendered as a heading.                                             |
| `description`  | `ReactNode`                                | —             | What to do next. `children` override it.                                           |
| `children`     | `ReactNode`                                | —             | The description, in place of `description`.                                        |
| `actions`      | `ReactNode`                                | —             | The buttons: one primary action, maybe a secondary one.                            |
| `headingLevel` | `number`                                   | `3`           | The title's heading level, clamped to 2–6.                                         |
| `classes`      | `Partial<Record<EmptyStatePart, string>>`  | —             | Extra classes per [part](#parts). `classes.root` merges with `className`.          |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root.

## Parts

Pass extra classes to a part with `classes`. The root carries the `.apui-empty-state` class, and every part carries `data-scope="empty-state"` and a `data-part` attribute you can also target in CSS.

| Part          | Element   | Description                                                          |
| ------------- | --------- | -------------------------------------------------------------------- |
| `root`        | `div`     | The empty state, `.apui-empty-state`.                                |
| `icon`        | `span`    | The icon tile. `aria-hidden`.                                        |
| `title`       | `h2`–`h6` | The heading, at `headingLevel`. Only rendered when there is a title. |
| `description` | `div`     | The description. Only rendered when there is one.                    |
| `actions`     | `div`     | The actions row. Only rendered when there are actions.               |

## Types

```ts
import type {
  EmptyStateAlign,
  EmptyStatePart,
  EmptyStateProps,
  EmptyStateSize,
  EmptyStateVariant,
} from '@artisanpack-ui/react/feedback';
```

| Type                | Description                                                 |
| ------------------- | ----------------------------------------------------------- |
| `EmptyStateProps`   | The component's props.                                      |
| `EmptyStateVariant` | `'first-use' \| 'no-results' \| 'cleared'`                  |
| `EmptyStateSize`    | `'sm' \| 'md'`. ErrorState uses it too.                     |
| `EmptyStateAlign`   | `'center' \| 'start'`. ErrorState uses it too.              |
| `EmptyStatePart`    | `'root' \| 'icon' \| 'title' \| 'description' \| 'actions'` |

## Accessibility

EmptyState adds no keyboard behavior of its own; focus moves through the actions as usual.

- The title is a real heading. Set `headingLevel` so it fits the page outline.
- The icon tile is decorative (`aria-hidden`). The title and description carry the meaning.
- Text keeps a 4.5:1 contrast ratio in every theme.
- EmptyState has no live-region role. When it replaces content after a search, announce the result count through the [Announcer](announcer.md) if that matters.

## Related

- [EmptyState in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/empty-state): anatomy, tokens and live examples.
- [ErrorState](error-state.md) for content that failed to load.
- [Table](../data/table.md), which shows its own empty text.
