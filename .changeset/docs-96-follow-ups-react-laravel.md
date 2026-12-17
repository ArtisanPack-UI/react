---
'@artisanpack-ui/react-laravel': patch
---

Follow-ups from the per-component docs (#161).

- **InertiaBreadcrumbs, InertiaLink (security):** only relative, http, https, mailto, tel and sms hrefs are linked, as in Breadcrumbs, Link and Menu (mailto, tel and sms render as a plain anchor, without Inertia's `<Link>`). A breadcrumb with any other href (`javascript:`) renders as text, and an InertiaLink renders an anchor without an href. React 18 only warned about these (#161).
- **InertiaMenu (security):** the href checks in InertiaBreadcrumbs, InertiaLink and InertiaMenu run on the URL as Inertia renders it, so a relative path Inertia would rewrite into a scheme (`foo/../javascript:alert(1)` → `javascript:alert(1)`) is dropped too.
