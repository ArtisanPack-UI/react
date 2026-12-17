---
'@artisanpack-ui/react-laravel': patch
---

Fix link handling in InertiaLink, InertiaBreadcrumbs and InertiaMenu.

- **(security)** Links no longer render a `javascript:` or `data:` URL that Inertia's `<Link>` would produce from an allowed-looking `href`. Inertia rewrites `tel:`, `mailto:` and `sms:` links, and `http`/`https` URLs without `//host` (such as `https:/javascript:alert(1)`), into a relative path. So a URL such as `tel:xjavascript:alert(1)` used to render `href="javascript:alert(1)"`, which runs script when clicked on React 18. The check covers how every Inertia release in the `^2.0.0 || ^3.0.0` peer range renders a link: Inertia before 2.0.15 also drops the leading slash of a `./` or `../` path, so `../javascript:alert(1)` rendered `href="javascript:alert(1)"`, and Inertia 2.0.8 and earlier treat an uppercase scheme such as `HTTPS://evil.com/javascript:alert(1)` as a relative path; both are dropped now. The same check also drops relative paths that Inertia would turn into an off-site `//host` link. A dropped `href` renders an anchor without one (InertiaLink, InertiaMenu) or plain text (InertiaBreadcrumbs).
- A malformed URL, such as `https://exa mple.com`, no longer crashes the page. It's dropped like any other unsafe `href`.
- `mailto:`, `tel:` and `sms:` links now work. They render as a plain anchor instead of going through Inertia, which rendered `mailto:a@example.com` as `href="@example.com"` and turned a click into a request to your server.
