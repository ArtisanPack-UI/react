# @artisanpack-ui/react-laravel

## 2.2.0

### Patch Changes

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`48177d3`](https://github.com/ArtisanPack-UI/react/commit/48177d328782ffd9b84667700a279558400a1f5e) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Follow-ups from the per-component docs ([#161](https://github.com/ArtisanPack-UI/react/issues/161)).
  - **InertiaBreadcrumbs, InertiaLink (security):** only relative, http, https, mailto, tel and sms hrefs are linked, as in Breadcrumbs, Link and Menu (mailto, tel and sms render as a plain anchor, without Inertia's `<Link>`). A breadcrumb with any other href (`javascript:`) renders as text, and an InertiaLink renders an anchor without an href. React 18 only warned about these ([#161](https://github.com/ArtisanPack-UI/react/issues/161)).
  - **InertiaMenu (security):** the href checks in InertiaBreadcrumbs, InertiaLink and InertiaMenu run on the URL as Inertia renders it, so a relative path Inertia would rewrite into a scheme (`foo/../javascript:alert(1)` → `javascript:alert(1)`) is dropped too.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`e5e534f`](https://github.com/ArtisanPack-UI/react/commit/e5e534f9857eac464f8c99c9914b5d73d0913d10) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Fix link handling in InertiaLink, InertiaBreadcrumbs and InertiaMenu.
  - **(security)** Links no longer render a `javascript:` or `data:` URL that Inertia's `<Link>` would produce from an allowed-looking `href`. Inertia rewrites `tel:`, `mailto:` and `sms:` links, and `http`/`https` URLs without `//host` (such as `https:/javascript:alert(1)`), into a relative path. So a URL such as `tel:xjavascript:alert(1)` used to render `href="javascript:alert(1)"`, which runs script when clicked on React 18. The check covers how every Inertia release in the `^2.0.0 || ^3.0.0` peer range renders a link: Inertia before 2.0.15 also drops the leading slash of a `./` or `../` path, so `../javascript:alert(1)` rendered `href="javascript:alert(1)"`, and Inertia 2.0.8 and earlier treat an uppercase scheme such as `HTTPS://evil.com/javascript:alert(1)` as a relative path; both are dropped now. The same check also drops relative paths that Inertia would turn into an off-site `//host` link. A dropped `href` renders an anchor without one (InertiaLink, InertiaMenu) or plain text (InertiaBreadcrumbs).
  - A malformed URL, such as `https://exa mple.com`, no longer crashes the page. It's dropped like any other unsafe `href`.
  - `mailto:`, `tel:` and `sms:` links now work. They render as a plain anchor instead of going through Inertia, which rendered `mailto:a@example.com` as `href="@example.com"` and turned a click into a request to your server.

- [#181](https://github.com/ArtisanPack-UI/react/pull/181) [`48177d3`](https://github.com/ArtisanPack-UI/react/commit/48177d328782ffd9b84667700a279558400a1f5e) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - - The package now ships its MIT `LICENSE` file.
  - `package.json` has `repository`, `homepage` and `bugs` fields, so npm links to the source, docs and issue tracker.
  - Releases are published with npm provenance, so you can check that a version was built from this repo's CI.
- Updated dependencies [[`9e832e4`](https://github.com/ArtisanPack-UI/react/commit/9e832e4a8f5c88cd127b264da30e0e97c4e2c499), [`d397952`](https://github.com/ArtisanPack-UI/react/commit/d397952ae71787a073af7d977d392618ed767c3d), [`78fddfd`](https://github.com/ArtisanPack-UI/react/commit/78fddfd01c7ce5896a7bcf0737974ec10d451df0), [`1765de2`](https://github.com/ArtisanPack-UI/react/commit/1765de22143486cde2789a1eac96c8d4c0b575d6), [`0a46cb9`](https://github.com/ArtisanPack-UI/react/commit/0a46cb96103fac45660a17d6cd38d5d4884269f8), [`4168c72`](https://github.com/ArtisanPack-UI/react/commit/4168c72055795a74a1562e33fbc4679a80e74ec5), [`339a658`](https://github.com/ArtisanPack-UI/react/commit/339a6581edbc69cdd8ead3d5a51e4bf297adb944), [`b7f0971`](https://github.com/ArtisanPack-UI/react/commit/b7f097131ae8dc8fef7a192b42a826ee16971371), [`08e2fb1`](https://github.com/ArtisanPack-UI/react/commit/08e2fb1755cd035e0771b8f6be2849817ea398c2), [`bc93465`](https://github.com/ArtisanPack-UI/react/commit/bc934659da335f7147306855c2c165402f29ac0a), [`a31f8c8`](https://github.com/ArtisanPack-UI/react/commit/a31f8c8dba99a6cef4556f4f546d6a155fc38257), [`692d52b`](https://github.com/ArtisanPack-UI/react/commit/692d52b421b6b418ffa774e272cd0b8612b5f4dc), [`48177d3`](https://github.com/ArtisanPack-UI/react/commit/48177d328782ffd9b84667700a279558400a1f5e)]:
  - @artisanpack-ui/react@2.2.0

## 2.1.0

### Minor Changes

- [#88](https://github.com/ArtisanPack-UI/react/pull/88) [`8debc2d`](https://github.com/ArtisanPack-UI/react/commit/8debc2dc1b47f82daaa4c0fc60ebcc40178ea8c1) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Fill the gaps the ecommerce React ports need from the Table and the Laravel helpers.
  - `Table` takes `rowLabel(row)` to name each row in the select and expand labels, such as "Select order #1048".
  - `PaginatorLink` has the optional `page` number Laravel 12.23+ sends.
  - New `LaravelSimplePaginator`, `LaravelCursorPaginator` and `LaravelResourcePaginator` types for `simplePaginate()`, `cursorPaginate()` and paginated API resource collections. `current_page_url` on the simple paginator is optional, since Laravel only sends it from 12.15.
  - `InertiaPagination` accepts a paginated API resource collection (page details under `meta`), and `preserveQuery` keeps the current URL's search, filter and sort parameters when changing page.

### Patch Changes

- Updated dependencies [[`8debc2d`](https://github.com/ArtisanPack-UI/react/commit/8debc2dc1b47f82daaa4c0fc60ebcc40178ea8c1), [`61918ab`](https://github.com/ArtisanPack-UI/react/commit/61918abc2594178701f84c875732bfeba37372bb), [`45c7c11`](https://github.com/ArtisanPack-UI/react/commit/45c7c1173732b8dca5111514cab12d5cab5bd5b5)]:
  - @artisanpack-ui/react@2.1.0

## 2.0.0

### Major Changes

- [#75](https://github.com/ArtisanPack-UI/react/pull/75) [`c9fd5de`](https://github.com/ArtisanPack-UI/react/commit/c9fd5deb90d7d228d029a7faf79761c30527c412) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - 2.0 rebuilds the library on the ArtisanPack UI design system. Components render the shared `.apui-*` markup, styled by `@artisanpack-ui/css`, with interaction from the `@artisanpack-ui/behavior` engine, so they match Livewire UI Components 3.0 and `@artisanpack-ui/vue` 2.0 prop for prop. DaisyUI is no longer used or needed, and Tailwind is optional. The 1.x components that were renamed keep working as deprecated aliases until the next major. See the upgrade guide at https://docs.artisanpackui.dev/documentation/react/upgrading, or run the `@artisanpack-ui/codemods` upgrade tool.

### Minor Changes

- [#69](https://github.com/ArtisanPack-UI/react/pull/69) [`1ab57a7`](https://github.com/ArtisanPack-UI/react/commit/1ab57a77ef7d374ec50eb406c475709c19ad5749) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the `@artisanpack-ui/react/ai` subpath: `SettingsPage`, `UsageDashboard` and `FeatureToggles` components that consume the `artisanpack-ui/ai` JSON API, plus `createAiApiClient` and the `useStreamingText` hook. `@artisanpack-ui/react-laravel` has no source changes and bumps alongside.

- [#65](https://github.com/ArtisanPack-UI/react/pull/65) [`311c868`](https://github.com/ArtisanPack-UI/react/commit/311c8684eca9eebfe898d9279193e65cff625aec) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Add the Form and Navigation waves, Combobox, DatePicker and Spotlight on the design system (ArtisanPack-UI/design-system#53 to [#57](https://github.com/ArtisanPack-UI/react/issues/57)). They render the shared markup contract styled by `@artisanpack-ui/css`, and the widgets run on the behavior engine (`@artisanpack-ui/behavior/react`), so markup, keyboard and ARIA match Livewire and Vue.
  - New: `Combobox` (local filtering or `remote`, `multiple` with chips, `allowCreate` for tags), `RadioGroup`, `CheckboxGroup`, `Rating`, `Fieldset`, `Form`, `ValidationSummary`, `Signature`, `CodeEditor`, `Link`, `Spotlight`, `NavbarItem`, `BreadcrumbsItem`, and `MenuItem`, `MenuSub`, `MenuTitle` and `MenuSeparator` for composed menus.
  - Rebuilt in place on the design system, with breaking prop changes listed in each component's docs: `Textarea`, `Password`, `Pin`, `Range`, `Toggle`, `ColorPicker` (spec popover on the color-picker machine), `File`, `DatePicker` (with a `time` mode, ISO values), `RichTextEditor`, `Breadcrumbs`, `Pagination` (`page`, `pageCount`, `onPageChange`), `Steps` (1-based `value`), `Tabs`, `Menu` and `Navbar`. `Select` takes option groups.
  - Menu and Breadcrumbs link items take `renderLink`, so a router's link (Inertia's `Link`) renders with the same markup. `InertiaMenu` in `react-laravel` uses it and keeps its 2.x item shape (`key`, `href`, `children`, `activeKey`).
  - Built-in strings are `*Label` props with English defaults, so apps can translate them.

  Deprecated, still exported: `Radio` (use `RadioGroup`), `Editor` (use `CodeEditor`) and `SpotlightSearch` (use `Spotlight`; its `SpotlightItem` type stays importable from the deprecated module). They'll be removed in a later major release.

- [#74](https://github.com/ArtisanPack-UI/react/pull/74) [`9765ef6`](https://github.com/ArtisanPack-UI/react/commit/9765ef65d37d881da74b8322258e60b7c03bbc11) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Finish the move off DaisyUI for 2.0.

  **`@artisanpack-ui/react`**
  - The deprecated 1.x components are now aliases of their design-system replacements, so they render markup `@artisanpack-ui/css` styles. Each maps its 1.x props and warns once in development: `Modal` → `Dialog`, `Dropdown`/`DropdownItem` → `DropdownMenu`/`DropdownMenuItem`, `SpotlightSearch` → `Spotlight` (keeping `filterFn` and `maxResults`), `Sidebar` → `AppShell`, `Radio` → `RadioGroup`, `Editor` → `CodeEditor`, and `ToastProvider`/`useToast`/`ToastMessage` → `Toaster`, `toast.create()` and `Toast`. Props with no equivalent (`Modal`'s `bottom`, `Dropdown`'s `top` and `hover`, `Sidebar`'s `side` and `overlay`, `Radio`'s `color`) are ignored. Refs now point at the replacement's element.
  - **Breaking:** the root no longer re-exports the 1.x types `DaisyColor`, `Size`, `GlassProps`, `ColorProps` and `FormFieldProps`. Use each component's own types.
  - `SettingsPage`, `UsageDashboard` and `FeatureToggles` take a `labels` prop for their text, with English defaults in `SETTINGS_PAGE_LABELS`, `USAGE_DASHBOARD_LABELS` and `FEATURE_TOGGLES_LABELS`.

  **Both packages**
  - The built modules start with `'use client'`, so React Server Components (Next.js App Router) can render the components, `ThemeScript` included.
  - `"sideEffects": false`, so bundlers can drop unused components from a root import.

  **`@artisanpack-ui/react-laravel`**
  - `InertiaToastProvider` and `useFlashMessages` show flash messages with the design-system `Toaster` and `toast.create()`: all four types (`success`, `error`, `warning`, `info`), each once per Inertia visit, so Strict Mode or a re-render with the same messages doesn't repeat them. `InertiaToastProvider` takes the `Toaster`'s props; the 1.x `position` and `defaultDuration` still map.
  - `InertiaLink` with `asButton` renders the design-system Button markup (`.apui-button`); `color` takes the Button colors (1.x `ghost` and `outline` map to neutral ghost and outline buttons) and there's a new `variant` prop.
  - `useInertiaForm().field()` keeps a number field a number when its control sends text, and returns an `onBlur` that validates the field once the form uses Laravel Precognition (`form.withPrecognition()`); without Precognition there's no `onBlur`.

### Patch Changes

- [#75](https://github.com/ArtisanPack-UI/react/pull/75) [`f6c81a7`](https://github.com/ArtisanPack-UI/react/commit/f6c81a7527fc44febcfc18542a4446bd95cd39a5) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Depend on the published design-system packages: `@artisanpack-ui/react` now installs `@artisanpack-ui/behavior` 1.x from npm, and neither package depends on `@artisanpack-ui/tokens` any more (nothing imports it since the move off DaisyUI). `@artisanpack-ui/react-laravel` now requires a matching `@artisanpack-ui/react` instead of any version.

- Updated dependencies [[`1ab57a7`](https://github.com/ArtisanPack-UI/react/commit/1ab57a77ef7d374ec50eb406c475709c19ad5749), [`61b5d4f`](https://github.com/ArtisanPack-UI/react/commit/61b5d4fcb4acc4636dc7d5d0c355776eab0dcfca), [`c9fd5de`](https://github.com/ArtisanPack-UI/react/commit/c9fd5deb90d7d228d029a7faf79761c30527c412), [`311c868`](https://github.com/ArtisanPack-UI/react/commit/311c8684eca9eebfe898d9279193e65cff625aec), [`cdff27c`](https://github.com/ArtisanPack-UI/react/commit/cdff27ccb9c1fd86d64b4fb03287ecdf02a3fec6), [`29e4aaf`](https://github.com/ArtisanPack-UI/react/commit/29e4aaf664c3a2fe3f2bcb3d75244fca3f8bb90f), [`f6c81a7`](https://github.com/ArtisanPack-UI/react/commit/f6c81a7527fc44febcfc18542a4446bd95cd39a5), [`9765ef6`](https://github.com/ArtisanPack-UI/react/commit/9765ef65d37d881da74b8322258e60b7c03bbc11)]:
  - @artisanpack-ui/react@2.0.0

## 1.0.2

### Patch Changes

- [#61](https://github.com/ArtisanPack-UI/react/pull/61) [`457db5a`](https://github.com/ArtisanPack-UI/react/commit/457db5a4476463546e28445c1624abb61112f531) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Depend on `@artisanpack-ui/tokens` `^1.0.1` instead of `*`. The tokens package moved to the design-system repo, and its next release is a breaking 2.0.0, so this keeps installs on 1.x.

- Updated dependencies [[`457db5a`](https://github.com/ArtisanPack-UI/react/commit/457db5a4476463546e28445c1624abb61112f531)]:
  - @artisanpack-ui/react@1.0.2

## 1.0.1

### Patch Changes

- [#43](https://github.com/ArtisanPack-UI/react/pull/43) Import from narrow `@artisanpack-ui/react` subpaths in the adapter source ([#38](https://github.com/ArtisanPack-UI/react/issues/38)). `InertiaToastProvider`, `useFlashMessages`, `InertiaMenu`, `InertiaBreadcrumbs`, and `InertiaPagination` previously pulled the root barrel of `@artisanpack-ui/react`, which transitively dragged in the `Chart` component and its optional `react-apexcharts` peer. Apps doing subpath imports like `@artisanpack-ui/react-laravel/feedback` now stay clean — no more `Could not resolve "react-apexcharts"` build errors, and chart code is no longer pulled into bundles that don't use it.

### Updated dependencies

- `@artisanpack-ui/react@1.0.1`
- `@artisanpack-ui/tokens@1.0.1`

## 1.0.0

### Major Changes

- [`3669646`](https://github.com/ArtisanPack-UI/react/commit/3669646d2dfceb05478ba72e88046e25fad32f25) Thanks [@ViewFromTheBox](https://github.com/ViewFromTheBox)! - Initial release

### Patch Changes

- Updated dependencies [[`3669646`](https://github.com/ArtisanPack-UI/react/commit/3669646d2dfceb05478ba72e88046e25fad32f25)]:
  - @artisanpack-ui/tokens@1.0.0
  - @artisanpack-ui/react@1.0.0
