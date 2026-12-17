---
title: PageHeader
menu_order: 140
meta_description: The React PageHeader component. The title block at the top of a page, with breadcrumbs, meta, media, description, actions and tabs.
---

# PageHeader

The title block at the top of a page. It renders breadcrumbs, then a row with the meta, the media, the title (the page's `<h1>` by default) and the description beside the actions, then tabs. Each region is a prop that takes any node, and is left out when empty.

```ts
import { PageHeader } from '@artisanpack-ui/react/layout';
// or
import { PageHeader } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { Button } from '@artisanpack-ui/react/form';
import { PageHeader } from '@artisanpack-ui/react/layout';

export function DashboardHeader() {
  return (
    <PageHeader
      title="Dashboard"
      description="Income, profit and transactions across all stores."
      meta="Edited 20 min ago"
      actions={
        <>
          <Button variant="outline" color="neutral">
            Share
          </Button>
          <Button leadingIcon="plus">New report</Button>
        </>
      }
    />
  );
}
```

Put the primary action last, so it sits at the inline end of the row. Keep to three actions and move the rest into a [DropdownMenu](dropdown-menu.md).

### Breadcrumbs and tabs

`breadcrumbs` sits above the title row and `tabs` below it. Tabs under a page header usually use the `underline` variant.

```tsx
import { useState } from 'react';
import { PageHeader, Tab, Tabs } from '@artisanpack-ui/react/layout';
import { Breadcrumbs } from '@artisanpack-ui/react/navigation';

const trail = [{ label: 'Listings', href: '/listings' }, { label: 'Cedarwood Estates' }];

export function ListingHeader() {
  const [tab, setTab] = useState('overview');

  return (
    <PageHeader
      title="Cedarwood Estates"
      breadcrumbs={<Breadcrumbs items={trail} />}
      tabs={
        <Tabs value={tab} onValueChange={setTab} variant="underline" label="Listing sections">
          <Tab value="overview" label="Overview" />
          <Tab value="offers" label="Offers" />
        </Tabs>
      }
    />
  );
}
```

### Media

`media` puts a mark before the title, on the title's line: an Avatar for a person, a square Avatar or logo for a company or product, or an icon tile. It sits between the meta and the title, and is sized to the title. Pair it with `meta` for the thing's status, owner and dates.

```tsx
import { Avatar, Badge } from '@artisanpack-ui/react/data';
import { PageHeader } from '@artisanpack-ui/react/layout';

export function CustomerHeader() {
  return (
    <PageHeader
      title="Olivia Rhye"
      description="Customer since March 2022"
      meta={<Badge color="success">Active</Badge>}
      media={<Avatar initials="OR" />}
    />
  );
}
```

The media is decorative when it repeats the title: use an Avatar without `name` or `alt`, or an image with `alt=""`. Name it only when it adds something the title doesn't say.

### Heading level

The title is an `<h1>` by default. Set `level` (1 to 6) when the header sits below the page's main heading. Values outside the range are clamped.

```tsx
import { PageHeader } from '@artisanpack-ui/react/layout';

export function TeamSettingsHeader() {
  return <PageHeader level={2} title="Team settings" />;
}
```

## Props

| Prop          | Type                                      | Default | Description                                                                             |
| ------------- | ----------------------------------------- | ------- | --------------------------------------------------------------------------------------- |
| `title`       | `ReactNode`                               | —       | The page's title.                                                                       |
| `description` | `ReactNode`                               | —       | Supporting text under the title.                                                        |
| `level`       | `number`                                  | `1`     | The title's heading level, rounded and clamped to 1–6.                                  |
| `breadcrumbs` | `ReactNode`                               | —       | Breadcrumbs above the title row, usually a [Breadcrumbs](../navigation/breadcrumbs.md). |
| `meta`        | `ReactNode`                               | —       | Status above the title, such as a badge and an edited time.                             |
| `media`       | `ReactNode`                               | —       | A mark before the title, on the title's line: an Avatar, logo or icon tile. Since 2.2.  |
| `actions`     | `ReactNode`                               | —       | Buttons at the inline end of the title row, the primary one last.                       |
| `tabs`        | `ReactNode`                               | —       | Tabs under the title row, usually [Tabs](tabs.md) with `variant="underline"`.           |
| `classes`     | `Partial<Record<PageHeaderPart, string>>` | —       | Extra classes per [part](#parts). `classes.root` merges with `className`.               |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`. PageHeader doesn't render `children`: put content in the region props. The native `title` attribute isn't available, because `title` is the heading.

## Parts

Pass extra classes to a part with `classes`. Every part except the root carries `data-scope="page-header"` and a `data-part` attribute you can also target in CSS.

| Part          | Element   | Description                                                                    |
| ------------- | --------- | ------------------------------------------------------------------------------ |
| `root`        | `div`     | The header, `.apui-page-header`. Stacks the breadcrumbs, the row and the tabs. |
| `breadcrumbs` | `div`     | The breadcrumbs region.                                                        |
| `row`         | `div`     | The row holding the title group and the actions. Always rendered.              |
| `meta`        | `div`     | The status above the title.                                                    |
| `media`       | `div`     | The mark before the title.                                                     |
| `title`       | `h1`–`h6` | The title.                                                                     |
| `description` | `p`       | The description.                                                               |
| `actions`     | `div`     | The actions.                                                                   |
| `tabs`        | `div`     | The tabs region.                                                               |

## Types

```ts
import type { PageHeaderPart, PageHeaderProps } from '@artisanpack-ui/react/layout';
```

| Type              | Description                                                                                                |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `PageHeaderProps` | The component's props.                                                                                     |
| `PageHeaderPart`  | `'root' \| 'breadcrumbs' \| 'row' \| 'meta' \| 'media' \| 'title' \| 'description' \| 'actions' \| 'tabs'` |

## Accessibility

PageHeader has no keyboard interaction of its own; the controls you put in it keep theirs.

- The title is the page's `<h1>` unless `level` says otherwise. Keep one `h1` per page.
- The media isn't part of the heading and isn't named by PageHeader. Leave it decorative when it repeats the title.
- The description is plain text after the heading, so it's read in order.
- Actions keep the order they're read in: put the primary action last, at the inline end.
- The row wraps rather than overflowing at 320px.

## Related

- [PageHeader in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/page-header): anatomy, tokens and live examples.
- [Breadcrumbs](../navigation/breadcrumbs.md) and [Tabs](tabs.md) for its regions.
- [Avatar](../data/avatar.md) for the media.
- [Heading](heading.md) for section titles.
- [AppShell](app-shell.md) for the frame around the page.
