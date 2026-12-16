---
'@artisanpack-ui/react': patch
---

`SettingsPageLabels.apiKeyReveal` is now optional. 2.1.0 added it as a required key, so a complete `SettingsPageLabels` object written for 2.0 stopped type-checking. When it's left out, `SettingsPage` still names the API key field's reveal button `Show password`. `SETTINGS_PAGE_LABELS` is now typed `Required<SettingsPageLabels>`, so reading `SETTINGS_PAGE_LABELS.apiKeyReveal` is still a `string`.
