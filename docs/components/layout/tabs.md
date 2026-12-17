---
title: Tabs
menu_order: 180
meta_description: The React Tabs and Tab components. Switch between views of the same content, with controlled state, variants, orientation and activation modes.
---

# Tabs

Switches between views of the same content. It renders a tablist of trigger buttons and one panel per tab, with a roving tabindex and arrow keys that follow the orientation and the text direction. Build it from `Tab` children, each describing a trigger and holding its panel, or pass the same tabs as data with `tabs`.

```ts
import { Tab, Tabs } from '@artisanpack-ui/react/layout';
// or
import { Tab, Tabs } from '@artisanpack-ui/react';
```

## Usage

```tsx
import { useState } from 'react';
import { Tab, Tabs } from '@artisanpack-ui/react/layout';

export function Sections() {
  const [section, setSection] = useState('overview');

  return (
    <Tabs value={section} onValueChange={setSection} label="Sections">
      <Tab value="overview" label="Overview" icon="list">
        Your portfolio at a glance.
      </Tab>
      <Tab value="notifications" label="Notifications" count={4}>
        Four unread notifications.
      </Tab>
      <Tab value="history" label="Trade history">
        Every trade in the last year.
      </Tab>
      <Tab value="archived" label="Archived" disabled />
    </Tabs>
  );
}
```

Each `Tab`'s `label`, `icon`, `count` and `disabled` describe its trigger, and its `children` are the panel. `Tab` elements must be direct children of `Tabs` (fragments and arrays from `map` are fine); a `Tab` wrapped in another component isn't found.

### Selected tab

Pass `value` and `onValueChange` to control the selected tab, or `defaultValue` to let the tabs keep their own state. Without either, the first enabled tab is selected, on the server too. When you pass `value`, the tabs show exactly what it says, so a parent that ignores a change keeps the selection where it is.

```tsx
import { Tab, Tabs } from '@artisanpack-ui/react/layout';

export function Account() {
  return (
    <Tabs defaultValue="security" label="Account">
      <Tab value="profile" label="Profile" icon="user">
        Name and photo.
      </Tab>
      <Tab value="security" label="Security" icon="lock">
        Password and two-factor.
      </Tab>
    </Tabs>
  );
}
```

### Tabs as data

`tabs` renders the same triggers and panels from an array. Data tabs render before any `Tab` children. `content` takes any node.

```tsx
import { useState } from 'react';
import { Tabs, type TabData } from '@artisanpack-ui/react/layout';

const ranges: TabData[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

export function RangePicker() {
  const [range, setRange] = useState('week');

  return <Tabs value={range} onValueChange={setRange} size="sm" label="Range" tabs={ranges} />;
}
```

### Variants and sizes

`variant` is `segmented` (the default) or `underline`. `size` is `sm` or `md` (the default). Use `segmented` for filters and small view switches, and `underline` under a [PageHeader](page-header.md).

```tsx
import { Tab, Tabs } from '@artisanpack-ui/react/layout';

export function ListingSections() {
  return (
    <Tabs variant="underline" label="Listing sections">
      <Tab value="overview" label="Overview">
        Photos and description.
      </Tab>
      <Tab value="offers" label="Offers">
        Three open offers.
      </Tab>
    </Tabs>
  );
}
```

### Vertical tabs

`orientation="vertical"` lays the tablist out in a column. The up and down arrow keys then move between tabs.

```tsx
import { Tab, Tabs } from '@artisanpack-ui/react/layout';

export function Settings() {
  return (
    <Tabs orientation="vertical" variant="underline" label="Settings">
      <Tab value="profile" label="Profile">
        Name and photo.
      </Tab>
      <Tab value="security" label="Security">
        Password and two-factor.
      </Tab>
    </Tabs>
  );
}
```

### Manual activation

With the default `automatic` activation, a tab is selected as soon as the arrow keys reach it. `activationMode="manual"` only moves focus; `Enter` or `Space` selects. Use manual activation when showing a panel is slow, such as a server round trip.

```tsx
import { Tab, Tabs } from '@artisanpack-ui/react/layout';

export function Reports() {
  return (
    <Tabs activationMode="manual" label="Reports">
      <Tab value="traffic" label="Traffic">
        Visits by source.
      </Tab>
      <Tab value="sales" label="Sales">
        Orders by day.
      </Tab>
    </Tabs>
  );
}
```

## Props

| Prop             | Type                                | Default               | Description                                                                                                                |
| ---------------- | ----------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `value`          | `string`                            | —                     | The selected tab's value (controlled). Pair it with `onValueChange`.                                                       |
| `defaultValue`   | `string`                            | the first enabled tab | The initially selected tab when uncontrolled.                                                                              |
| `onValueChange`  | `(value: string) => void`           | —                     | Called when another tab is selected, by click or the keyboard. Setting `value` doesn't call it.                            |
| `tabs`           | `TabData[]`                         | —                     | Tabs as data, rendered before the `Tab` children.                                                                          |
| `variant`        | `'segmented' \| 'underline'`        | `'segmented'`         | The visual treatment. Emitted as `data-variant`.                                                                           |
| `size`           | `'sm' \| 'md'`                      | `'md'`                | The triggers' size. Emitted as `data-size`.                                                                                |
| `orientation`    | `'horizontal' \| 'vertical'`        | `'horizontal'`        | Lays the tablist out in a row or a column, and picks the arrow keys. Emitted as `data-orientation` and `aria-orientation`. |
| `activationMode` | `'automatic' \| 'manual'`           | `'automatic'`         | `automatic` selects as the arrow keys move; `manual` waits for `Enter` or `Space`. Emitted as `data-activation-mode`.      |
| `label`          | `string`                            | —                     | Names the tablist for assistive technology. Needed when a page has more than one set of tabs.                              |
| `children`       | `ReactNode`                         | —                     | `Tab` elements, rendered after the `tabs` data.                                                                            |
| `classes`        | `Partial<Record<TabsPart, string>>` | —                     | Extra classes per [part](#parts). `classes.root` merges with `className`.                                                  |

`className`, `style`, `ref` and every other native `<div>` attribute go to the root `<div>`.

## Controlled and uncontrolled

| Value prop | Default prop   | Change callback | Payload                    |
| ---------- | -------------- | --------------- | -------------------------- |
| `value`    | `defaultValue` | `onValueChange` | `string`, the tab's value. |

## Callbacks

| Callback        | Payload  | Description                                                                                             |
| --------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `onValueChange` | `string` | Another tab was selected, by click or the keyboard. Carries its value. Setting `value` doesn't call it. |

DOM listeners such as `onKeyDown` on the Tabs go to the root `<div>`, merged with the tabs' own handlers.

## Parts

Pass extra classes to a part with `classes` on the Tabs. The root carries the component's `.apui-tabs` class and every other part carries `data-scope="tabs"` and a `data-part` attribute, so you can also target them in CSS.

| Part      | Element  | Description                                                                             |
| --------- | -------- | --------------------------------------------------------------------------------------- |
| `root`    | `div`    | The tabs, `.apui-tabs`. Holds the tablist and the panels.                               |
| `list`    | `div`    | The tablist, `role="tablist"`.                                                          |
| `trigger` | `button` | A tab, `role="tab"`. Its text is the `label`.                                           |
| `icon`    | `span`   | The trigger's icon. `aria-hidden`; a directional icon mirrors in right-to-left layouts. |
| `count`   | `span`   | The count at the end of the trigger.                                                    |
| `content` | `div`    | A panel, `role="tabpanel"`. Hidden while another tab is selected.                       |

## Tab

One tab of a Tabs. Its props describe the trigger that Tabs renders in the tablist, and its `children` are the panel. It throws `<Tab> must be used inside <Tabs>.` when rendered outside a `Tabs`. Inside `Tabs` it must be a direct child (or in a fragment): a wrapped `Tab`, and any other children, are ignored. `className`, `style` and other native `<div>` attributes go to the panel; `className` merges with `classes.content`.

### Tab props

| Prop       | Type        | Default | Description                                                                                                                                              |
| ---------- | ----------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`    | `string`    | —       | Required. The tab's value, unique within the tabs.                                                                                                       |
| `label`    | `ReactNode` | —       | Required. The trigger's text.                                                                                                                            |
| `icon`     | `ReactNode` | —       | An icon name from the [icon registry](https://docs.artisanpackui.dev/documentation/design-system/foundations/icons), or your own node, before the label. |
| `count`    | `ReactNode` | —       | A count at the end of the trigger, such as unread items.                                                                                                 |
| `disabled` | `boolean`   | `false` | Disables the tab. The arrow keys skip it.                                                                                                                |
| `children` | `ReactNode` | —       | The panel content.                                                                                                                                       |

Tab has no callbacks and doesn't forward a ref.

## Types

```ts
import type {
  TabData,
  TabProps,
  TabsActivationMode,
  TabsOrientation,
  TabsPart,
  TabsProps,
  TabsSize,
  TabsVariant,
} from '@artisanpack-ui/react/layout';
```

| Type                 | Description                                                                  |
| -------------------- | ---------------------------------------------------------------------------- |
| `TabsProps`          | The Tabs' props.                                                             |
| `TabProps`           | The Tab's props.                                                             |
| `TabData`            | One entry of `tabs`: `{ value, label, icon?, count?, disabled?, content? }`. |
| `TabsVariant`        | `'segmented' \| 'underline'`                                                 |
| `TabsSize`           | `'sm' \| 'md'`                                                               |
| `TabsOrientation`    | `'horizontal' \| 'vertical'`                                                 |
| `TabsActivationMode` | `'automatic' \| 'manual'`                                                    |
| `TabsPart`           | `'root' \| 'list' \| 'trigger' \| 'icon' \| 'count' \| 'content'`            |

## Accessibility

| Keys                      | Action                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ArrowRight`, `ArrowLeft` | Horizontal tabs: moves to the next or previous tab, wrapping, and following the text direction (in right-to-left layouts `ArrowLeft` moves to the next tab). Automatic activation selects it too. |
| `ArrowDown`, `ArrowUp`    | Vertical tabs: moves to the next or previous tab, wrapping.                                                                                                                                       |
| `Home`, `End`             | Moves to the first or last tab.                                                                                                                                                                   |
| `Enter`, `Space`          | Manual activation: selects the focused tab.                                                                                                                                                       |
| `Tab`                     | From the selected tab, moves into its panel; the other tabs are out of the Tab order.                                                                                                             |

- The tablist has `role="tablist"`, the triggers `role="tab"` and the panels `role="tabpanel"`. The selected trigger sets `aria-selected="true"` and controls its panel.
- Each panel is labeled by its trigger and is hidden while another tab is selected.
- Disabled tabs are disabled and skipped by the arrow keys.
- Name the tablist with `label` when a page has several sets of tabs.
- A count in a trigger is part of its name, so screen readers announce it.
- The selected trigger is shown by surface and edge, not by color alone.

## Related

- [Tabs in the design system](https://docs.artisanpackui.dev/documentation/design-system/components/tabs): anatomy, tokens and live examples.
- [Accordion](accordion.md) when several sections may be open at once.
- [PageHeader](page-header.md), which has a `tabs` region.
- [SegmentedControl](../form/segmented-control.md) to pick a value rather than switch panels.
- [React conventions](../../components.md#react-conventions) for controlled and uncontrolled state.
