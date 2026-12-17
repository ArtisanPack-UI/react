---
title: FeatureToggles
menu_order: 10
meta_description: The React FeatureToggles component. A switch per registered artisanpack-ui/ai feature, saved optimistically, with every prop, label and callback.
---

# FeatureToggles

A switch per registered AI feature, backed by `GET /features` and `POST /features/{key}/toggle` of the [`artisanpack-ui/ai`](https://github.com/ArtisanPack-UI/ai) API. Each feature renders as a [Card](../layout/card.md) with a [Toggle](../form/toggle.md), its description, and its package and key in the footer. Use it on an admin settings page to turn AI features on and off.

```ts
import { FeatureToggles } from '@artisanpack-ui/react/ai';
```

FeatureToggles is only exported from the `/ai` subpath, not from the package root.

## Usage

```tsx
import { createAiApiClient, FeatureToggles } from '@artisanpack-ui/react/ai';
import { useMemo } from 'react';

export function AiFeatures() {
  const client = useMemo(() => createAiApiClient({ baseUrl: '/api/artisanpack-ai' }), []);

  return <FeatureToggles client={client} heading="Features" />;
}
```

See [createAiApiClient](../ai.md#createaiapiclient) for the client options, such as the CSRF header.

### Reacting to a toggle

`onToggle` is called after the server has saved a change, with the feature as the server returned it:

```tsx
import { toast } from '@artisanpack-ui/react/feedback';
import { createAiApiClient, FeatureToggles, type AiFeature } from '@artisanpack-ui/react/ai';
import { useMemo } from 'react';

export function AiFeatures() {
  const client = useMemo(() => createAiApiClient({ baseUrl: '/api/artisanpack-ai' }), []);

  const handleToggle = (feature: Pick<AiFeature, 'key' | 'package' | 'enabled'>) => {
    toast.create({
      title: `${feature.key} ${feature.enabled ? 'enabled' : 'disabled'}`,
      color: 'success',
    });
  };

  return <FeatureToggles client={client} onToggle={handleToggle} />;
}
```

### Behavior

- **Loading.** While the features load, a small [Loading](../feedback/loading.md) shows the `loading` label. If the load fails, an error [Alert](../feedback/alert.md) shows instead. The `heading` shows in both states, and in the empty state.
- **Empty.** When no features are registered, an [EmptyState](../feedback/empty-state.md) shows the `empty` label.
- **Switches flip at once** and are disabled while their request runs. If the request fails, the switch flips back and an error Alert above the list explains why; the next successful toggle clears it.
- **`onToggle` follows the save.** It isn't called when a toggle fails. If it throws, the error is logged to the console and the switch stays where it is, because the change was already saved.
- **Changing `client` reloads** the list, and responses to the previous client are ignored.

## Props

| Prop       | Type                                                                  | Default | Description                                                                                     |
| ---------- | --------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------- |
| `client`   | `AiApiClient`                                                         | —       | The API client, usually from `createAiApiClient()`. Required. Changing it reloads the features. |
| `heading`  | `string`                                                              | —       | A level-2 heading above the list, also shown while loading, empty or failed.                    |
| `onToggle` | `(feature: Pick<AiFeature, 'key' \| 'package' \| 'enabled'>) => void` | —       | Called after the server saves a change. See [Callbacks](#callbacks).                            |
| `labels`   | `Partial<FeatureTogglesLabels>`                                       | —       | The built-in text, merged over the defaults. See [Translated text](#translated-text).           |

FeatureToggles takes no `className`, `ref` or other native attributes. Its root is a [Stack](../layout/stack.md) that carries `data-testid="ai-feature-toggles"` once the list shows. It's composed from Stack, Card, Toggle, Alert, Loading, EmptyState, Heading and Text, so style it by targeting those components' parts under a wrapper of your own.

## Callbacks

| Callback   | Payload                                                     | Description                                                                                                 |
| ---------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `onToggle` | `feature: Pick<AiFeature, 'key' \| 'package' \| 'enabled'>` | A switch was saved. The payload is the feature as the server returned it. Not called when the toggle fails. |

## Constants

### FEATURE_TOGGLES_LABELS

```ts
const FEATURE_TOGGLES_LABELS: FeatureTogglesLabels;
```

The English defaults for `labels`, for reference when you translate them. See [Translated text](#translated-text).

## Translated text

Every string FeatureToggles shows is a key of `labels`. Pass only the ones you want to change; the rest keep their defaults. Under a [`TranslationProvider`](../../translations.md) the defaults come from its catalogue, and `labels` still wins.

| Key       | Default                        | Description                                   |
| --------- | ------------------------------ | --------------------------------------------- |
| `loading` | `'Loading features…'`          | Shown while the features load.                |
| `empty`   | `'No AI features registered.'` | The empty state's title.                      |
| `error`   | `'Something went wrong.'`      | Shown when a request fails without a message. |

Each feature's label and description come from the API, not from `labels`.

## Types

```ts
import type {
  AiApiClient,
  AiFeature,
  FeatureTogglesLabels,
  FeatureTogglesProps,
} from '@artisanpack-ui/react/ai';
```

| Type                   | Description                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `FeatureTogglesProps`  | The component's props.                                                                           |
| `FeatureTogglesLabels` | `{ loading: string; empty: string; error: string }`                                              |
| `AiFeature`            | `{ key: string; package: string; label: string; description: string \| null; enabled: boolean }` |
| `AiApiClient`          | The client interface. See [Client methods](../ai.md#client-methods).                             |

## Accessibility

| Keys    | Action                      |
| ------- | --------------------------- |
| `Tab`   | Moves between the switches. |
| `Space` | Toggles the focused switch. |

- The features are a list (`role="list"`), and each card is a list item.
- Each switch is a native checkbox with `role="switch"`, labelled by the feature's label and described by its description.
- A switch is disabled while its request runs, so it can't be toggled twice.
- Load and toggle errors appear in an Alert with `role="alert"`, and the loading message in a `role="status"` region.

## Related

- [AI](../ai.md) for the client, errors and labels.
- [SettingsPage](settings-page.md) for credentials and per-feature model overrides.
- [UsageDashboard](usage-dashboard.md) for usage per feature.
- [Toggle](../form/toggle.md), the switch each feature uses.
