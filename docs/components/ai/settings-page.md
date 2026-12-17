---
title: SettingsPage
menu_order: 20
meta_description: The React SettingsPage component. The artisanpack-ui/ai credentials and per-feature overrides form, with every prop and label.
---

# SettingsPage

The credentials and per-feature overrides form for the [`artisanpack-ui/ai`](https://github.com/ArtisanPack-UI/ai) package, backed by `GET /settings`, `PUT /settings` and `POST /test-connection`. It renders a [Form](../form/form-component.md) with a provider [Select](../form/select.md), an API key [Password](../form/password.md) field, a base URL and default model, a Test connection button and, when the API returns any, a model and instructions per feature.

```ts
import { SettingsPage } from '@artisanpack-ui/react/ai';
```

SettingsPage is only exported from the `/ai` subpath, not from the package root.

## Usage

```tsx
import { createAiApiClient, SettingsPage } from '@artisanpack-ui/react/ai';
import { useMemo } from 'react';

export function AiSettings() {
  const client = useMemo(
    () =>
      createAiApiClient({
        baseUrl: '/api/artisanpack-ai',
        headers: {
          'X-CSRF-TOKEN':
            document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '',
        },
      }),
    [],
  );

  return <SettingsPage client={client} heading="AI settings" />;
}
```

See [createAiApiClient](../ai.md#createaiapiclient) for the client options, and [Quick start](../ai.md#quick-start) for a version that's safe to render on the server.

### Providers

`providers` sets the options in the provider dropdown. The values are sent to the API as they are.

```tsx
import { SettingsPage, type AiApiClient } from '@artisanpack-ui/react/ai';

export function AiSettings({ client }: { client: AiApiClient }) {
  return <SettingsPage client={client} providers={['openai', 'anthropic', 'ollama', 'mistral']} />;
}
```

### Behavior

- **Load errors can be retried.** While the settings load, a small [Loading](../feedback/loading.md) shows. If they can't be loaded, the form isn't shown with empty values: an error [Alert](../feedback/alert.md) titled with the `loadFailed` label explains it, with a Retry button that loads them again. The `heading` only shows with the form.
- **The stored key is never shown.** The API only reports whether a key is stored (`api_key_present`). The API key field starts empty, and leaving it empty keeps the stored key, for both saving and testing the connection, because an empty key is left out of the request.
- **Ollama takes a base URL instead.** With the `ollama` provider, the API key field is hidden and the base URL becomes required.
- **Changing the provider clears the typed key** and the last connection test, so a key is never sent to the wrong provider.
- **Test connection** checks the credentials as typed, without saving. The result shows in a status line beside the button: the API's message, or the `testOk` or `testFailed` label. Editing a credential clears the result, and a result for credentials that have since changed, been saved or reloaded is discarded.
- **Saving** sends the credentials and every override, disables the fieldsets while it runs, refills the form from the response and shows the `saved` label in a success Alert.
- **Validation errors** from a 422 response appear under their fields (`provider`, `api_key`, `base_url`, `default_model`), with the response's message in an Alert above the form. The form only recognizes them on an `AiApiError` with status 422; see [Errors](../ai.md#errors). Other failures show only the Alert.
- **Per-feature overrides** (a model and instructions per feature) appear when the API returns any, each in a [Card](../layout/card.md) titled with its package and key. Clearing a field sends `null`, which means "inherit the default".
- **Changing `client` reloads** the settings and discards a connection test still running. Only the latest load updates the form.

## Props

| Prop        | Type                          | Default                             | Description                                                                                     |
| ----------- | ----------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| `client`    | `AiApiClient`                 | —                                   | The API client, usually from `createAiApiClient()`. Required. Changing it reloads the settings. |
| `providers` | `string[]`                    | `['openai', 'anthropic', 'ollama']` | The provider options.                                                                           |
| `heading`   | `string`                      | —                                   | A level-2 heading above the form.                                                               |
| `labels`    | `Partial<SettingsPageLabels>` | —                                   | The built-in text, merged over the defaults. See [Translated text](#translated-text).           |

SettingsPage takes no `className`, `ref` or other native attributes, and has no callbacks: it saves through `client.updateSettings()`, so wrap the client if you need to react to a save. The form carries `data-testid="ai-settings-page"`. It's composed from Form, Fieldset, Select, Password, Input, Textarea, Button, Card, Stack, Text, Heading, Alert and Loading, so style it by targeting those components' parts under a wrapper of your own.

## Constants

### SETTINGS_PAGE_LABELS

```ts
const SETTINGS_PAGE_LABELS: Required<SettingsPageLabels>;
```

The English defaults for `labels`, including `apiKeyReveal`, for reference when you translate them. See [Translated text](#translated-text).

## Translated text

Every string SettingsPage shows is a key of `labels`. Pass only the ones you want to change; the rest keep their defaults. Under a [`TranslationProvider`](../../translations.md) the defaults come from its catalogue, and `labels` still wins.

| Key                | Default                                 | Description                                                                                                                                                  |
| ------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `loading`          | `'Loading AI settings…'`                | Shown while the settings load.                                                                                                                               |
| `loadFailed`       | `"The AI settings couldn't be loaded."` | The title of the Alert when the settings can't be loaded.                                                                                                    |
| `retry`            | `'Retry'`                               | The button that loads the settings again.                                                                                                                    |
| `error`            | `'Something went wrong.'`               | Shown when a request fails without a message.                                                                                                                |
| `save`             | `'Save settings'`                       | The submit button.                                                                                                                                           |
| `saved`            | `'Settings saved.'`                     | The Alert after a save.                                                                                                                                      |
| `credentials`      | `'Credentials'`                         | The credentials fieldset's title.                                                                                                                            |
| `provider`         | `'Provider'`                            | The provider field's label.                                                                                                                                  |
| `apiKey`           | `'API key'`                             | The API key field's label.                                                                                                                                   |
| `apiKeyStored`     | `'Leave blank to keep the stored key.'` | The API key's hint while a key is stored.                                                                                                                    |
| `apiKeyReveal`     | `'Show password'`                       | The accessible name of the API key field's reveal button. Since 2.1, and optional in the type, so a complete label object written for 2.0 still type-checks. |
| `baseUrl`          | `'Base URL'`                            | The base URL field's label.                                                                                                                                  |
| `baseUrlRequired`  | `'Required for Ollama.'`                | The base URL's hint for Ollama.                                                                                                                              |
| `baseUrlOptional`  | `'Optional.'`                           | The base URL's hint for the other providers.                                                                                                                 |
| `defaultModel`     | `'Default model'`                       | The default model field's label.                                                                                                                             |
| `testConnection`   | `'Test connection'`                     | The test button.                                                                                                                                             |
| `testOk`           | `'OK'`                                  | The test result when the API sends no message and the test passed.                                                                                           |
| `testFailed`       | `'Failed'`                              | The test result when the API sends no message and the test failed.                                                                                           |
| `overrides`        | `'Per-feature overrides'`               | The overrides fieldset's title.                                                                                                                              |
| `model`            | `'Model'`                               | An override's model field.                                                                                                                                   |
| `modelPlaceholder` | `'inherit default'`                     | An override's model placeholder.                                                                                                                             |
| `instructions`     | `'Instructions'`                        | An override's instructions field.                                                                                                                            |

The placeholders of the API key (`sk-…`, or `••••••••` while a key is stored), the base URL (`http://localhost:11434` for Ollama, `https://api.example.com/v1` otherwise) and the default model (`gpt-4o-mini`) aren't labels.

## Types

```ts
import type {
  AiApiClient,
  AiConnectionTestResult,
  AiSettingsResponse,
  AiSettingsUpdate,
  SettingsPageLabels,
  SettingsPageProps,
} from '@artisanpack-ui/react/ai';
```

| Type                     | Description                                                          |
| ------------------------ | -------------------------------------------------------------------- |
| `SettingsPageProps`      | The component's props.                                               |
| `SettingsPageLabels`     | The label keys above. Every key is required except `apiKeyReveal`.   |
| `AiSettingsResponse`     | What `GET` and `PUT /settings` return.                               |
| `AiSettingsUpdate`       | What the form sends to `PUT /settings`.                              |
| `AiConnectionTestResult` | What `POST /test-connection` returns.                                |
| `AiApiClient`            | The client interface. See [Client methods](../ai.md#client-methods). |

See [Types](../ai.md#types) for their shapes.

## Accessibility

| Keys    | Action                                |
| ------- | ------------------------------------- |
| `Tab`   | Moves through the fields and buttons. |
| `Enter` | In a text field, submits the form.    |

- Every field has a visible label from `labels`, and validation errors are linked to their fields.
- The API key field uses `autocomplete="new-password"`, so browsers don't fill in a saved password. Its reveal button is named by `apiKeyReveal`.
- The connection test result is a `role="status"` line, so screen readers announce it.
- Save and load errors appear in an Alert with `role="alert"`; the saved message in an Alert with `role="status"`.
- The fieldsets are disabled while saving, and the buttons show a loading state.

## Related

- [AI](../ai.md) for the client, errors and labels.
- [FeatureToggles](feature-toggles.md) for turning features on and off.
- [UsageDashboard](usage-dashboard.md) for usage and cost.
- [Password](../form/password.md), the API key field.
