---
title: UsageDashboard
menu_order: 30
meta_description: The React UsageDashboard component. artisanpack-ui/ai request, token and cost totals with per-feature and daily tables, a date range and polling.
---

# UsageDashboard

Usage totals, a per-feature table and a daily table for the [`artisanpack-ui/ai`](https://github.com/ArtisanPack-UI/ai) package, backed by `GET /usage`. It renders four [Stat](../data/stat.md)s (requests, input tokens, output tokens and cost) and two compact [Table](../data/table.md)s, and can poll for live figures.

```ts
import { UsageDashboard } from '@artisanpack-ui/react/ai';
```

UsageDashboard is only exported from the `/ai` subpath, not from the package root.

## Usage

```tsx
import { createAiApiClient, UsageDashboard } from '@artisanpack-ui/react/ai';
import { useMemo } from 'react';

export function AiUsage() {
  const client = useMemo(() => createAiApiClient({ baseUrl: '/api/artisanpack-ai' }), []);

  return <UsageDashboard client={client} heading="Usage" />;
}
```

See [createAiApiClient](../ai.md#createaiapiclient) for the client options.

### Date range

`from` and `to` take `YYYY-MM-DD` dates and are sent as query parameters. Without them, the API picks its default range.

```tsx
import { UsageDashboard, type AiApiClient } from '@artisanpack-ui/react/ai';

export function JulyUsage({ client }: { client: AiApiClient }) {
  return <UsageDashboard client={client} from="2026-07-01" to="2026-07-31" />;
}
```

Changing the range or the client clears the figures and loads again. Responses for the old range are discarded.

### Polling

`refreshInterval` reloads the figures every so many milliseconds. `0`, the default, loads them once.

```tsx
import { UsageDashboard, type AiApiClient } from '@artisanpack-ui/react/ai';

export function LiveUsage({ client }: { client: AiApiClient }) {
  return <UsageDashboard client={client} refreshInterval={15_000} />;
}
```

- **Polls never overlap.** The next request is scheduled only once the previous one has settled, so a slow response can't overwrite a newer one.
- **A failed refresh keeps the last figures** under a warning [Alert](../feedback/alert.md) titled with the `refreshFailed` label, and the next poll tries again. A failed first load shows an error Alert instead of the dashboard.
- While polling, a muted line under the tables shows the `live` label, with `:seconds` replaced by the interval in seconds.

### Formatting

Counts are formatted with `Intl.NumberFormat` in the active [`TranslationProvider`](../../translations.md) locale, or the browser's without one. Costs are shown in US dollars, with two to four decimal places.

## Props

| Prop              | Type                            | Default | Description                                                                           |
| ----------------- | ------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `client`          | `AiApiClient`                   | —       | The API client, usually from `createAiApiClient()`. Required. Changing it reloads.    |
| `from`            | `string`                        | —       | The range's first day (`YYYY-MM-DD`), sent as a query parameter.                      |
| `to`              | `string`                        | —       | The range's last day (`YYYY-MM-DD`), sent as a query parameter.                       |
| `refreshInterval` | `number`                        | `0`     | Milliseconds between refreshes. `0` turns polling off.                                |
| `heading`         | `string`                        | —       | A level-2 heading above the dashboard.                                                |
| `labels`          | `Partial<UsageDashboardLabels>` | —       | The built-in text, merged over the defaults. See [Translated text](#translated-text). |

UsageDashboard takes no `className`, `ref` or other native attributes. Its root is a [Stack](../layout/stack.md) that carries `data-testid="ai-usage-dashboard"` once figures have loaded. It's composed from Stack, Stat, Table, Alert, Loading, Heading and Text, so style it by targeting those components' parts under a wrapper of your own.

## Constants

### USAGE_DASHBOARD_LABELS

```ts
const USAGE_DASHBOARD_LABELS: UsageDashboardLabels;
```

The English defaults for `labels`, for reference when you translate them. See [Translated text](#translated-text).

## Translated text

Every string UsageDashboard shows is a key of `labels`. Pass only the ones you want to change; the rest keep their defaults. Under a [`TranslationProvider`](../../translations.md) the defaults come from its catalogue, and `labels` still wins.

| Key              | Default                                                      | Description                                                          |
| ---------------- | ------------------------------------------------------------ | -------------------------------------------------------------------- |
| `loading`        | `'Loading usage…'`                                           | Shown while the first load runs.                                     |
| `refreshFailed`  | `"Couldn't refresh usage. Showing the last figures loaded."` | The warning Alert's title when a refresh fails.                      |
| `error`          | `'Something went wrong.'`                                    | Shown when a request fails without a message.                        |
| `requests`       | `'Requests'`                                                 | The requests total, and the requests column in both tables.          |
| `inputTokens`    | `'Input tokens'`                                             | The input tokens total.                                              |
| `outputTokens`   | `'Output tokens'`                                            | The output tokens total.                                             |
| `cost`           | `'Cost'`                                                     | The cost total, and the cost column in both tables.                  |
| `byFeature`      | `'By feature'`                                               | The per-feature table's title.                                       |
| `feature`        | `'Feature'`                                                  | The per-feature table's feature column.                              |
| `input`          | `'Input'`                                                    | The per-feature table's input tokens column.                         |
| `output`         | `'Output'`                                                   | The per-feature table's output tokens column.                        |
| `noFeatureUsage` | `'No feature usage in this range.'`                          | The per-feature table's empty state.                                 |
| `daily`          | `'Daily'`                                                    | The daily table's title.                                             |
| `day`            | `'Day'`                                                      | The daily table's day column.                                        |
| `tokens`         | `'Tokens'`                                                   | The daily table's tokens column.                                     |
| `noDailyUsage`   | `'No daily usage in this range.'`                            | The daily table's empty state.                                       |
| `live`           | `'Live · refreshing every :seconds s'`                       | The polling note. `:seconds` is replaced by the interval in seconds. |

## Types

```ts
import type {
  AiApiClient,
  AiUsageByFeature,
  AiUsageDaily,
  AiUsageResponse,
  AiUsageTotals,
  UsageDashboardLabels,
  UsageDashboardProps,
} from '@artisanpack-ui/react/ai';
```

| Type                   | Description                                                          |
| ---------------------- | -------------------------------------------------------------------- |
| `UsageDashboardProps`  | The component's props.                                               |
| `UsageDashboardLabels` | The label keys above. Every key is required.                         |
| `AiUsageResponse`      | What `GET /usage` returns.                                           |
| `AiUsageTotals`        | The four totals, plus `total_tokens`.                                |
| `AiUsageByFeature`     | A row of the per-feature table.                                      |
| `AiUsageDaily`         | A row of the daily table.                                            |
| `AiApiClient`          | The client interface. See [Client methods](../ai.md#client-methods). |

See [Types](../ai.md#types) for their shapes.

## Accessibility

- Each table is named by its visible title and has header cells; the numeric columns are aligned to the end.
- A failed first load appears in an Alert with `role="alert"`. A failed refresh appears in a warning Alert with `role="status"`, so it's announced without interrupting.
- The loading message and the polling note are `role="status"` regions. The figures themselves aren't live, so a refresh isn't read out every few seconds.

## Related

- [AI](../ai.md) for the client, errors and labels.
- [FeatureToggles](feature-toggles.md) for turning features on and off.
- [SettingsPage](settings-page.md) for credentials and per-feature overrides.
- [Stat](../data/stat.md) and [Table](../data/table.md), the parts the dashboard is built from.
