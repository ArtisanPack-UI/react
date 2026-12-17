import { forwardRef, useMemo, type ReactElement } from 'react';
import { Link } from '@inertiajs/react';
import {
  Breadcrumbs,
  type BreadcrumbsProps,
  type BreadcrumbItem,
} from '@artisanpack-ui/react/navigation';

import { safeHref } from '../internal/url';

/**
 * Breadcrumb item descriptor with Inertia `href` support.
 * Extends the base `BreadcrumbItem` but replaces `renderLink` with a simple `href` string
 * that is automatically wired to Inertia's `<Link>` for client-side navigation.
 *
 * @see {@link InertiaBreadcrumbsProps}
 */
export interface InertiaBreadcrumbItem extends Omit<BreadcrumbItem, 'renderLink'> {
  /**
   * Inertia route URL for this breadcrumb item. Only relative, http, https,
   * mailto, tel and sms URLs are used; any other renders the item as text.
   */
  href?: string;
}

/**
 * Props for the {@link InertiaBreadcrumbs} component.
 * Extends the base `BreadcrumbsProps` but accepts {@link InertiaBreadcrumbItem} items
 * with Inertia `href` instead of `renderLink`.
 */
export interface InertiaBreadcrumbsProps extends Omit<BreadcrumbsProps, 'items'> {
  /** Breadcrumb items with Inertia href support */
  items: InertiaBreadcrumbItem[];
}

/**
 * Converts InertiaBreadcrumbItem items to BreadcrumbItem by injecting Inertia Link
 * via the `renderLink` prop for items with an allowed `href`. An item whose
 * `href` isn't allowed (`javascript:`) renders as text.
 */
function toBreadcrumbItems(items: InertiaBreadcrumbItem[]): BreadcrumbItem[] {
  return items.map((item) => {
    const { href: rawHref, ...rest } = item;
    const href = safeHref(rawHref || undefined);

    if (href === undefined) return rest;

    return {
      ...rest,
      renderLink: (props): ReactElement => <Link href={href} {...props} />,
    };
  });
}

/**
 * Breadcrumbs pre-wired with Inertia's `<Link>` for client-side navigation.
 * Accepts `href` on each item instead of requiring `renderLink`.
 *
 * @see {@link InertiaBreadcrumbItem} for the item descriptor shape
 *
 * @example
 * ```tsx
 * <InertiaBreadcrumbs
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Users', href: '/users' },
 *     { label: 'John Doe' },
 *   ]}
 * />
 * ```
 */
export const InertiaBreadcrumbs = forwardRef<HTMLElement, InertiaBreadcrumbsProps>(
  ({ items, ...rest }, ref) => {
    const breadcrumbItems = useMemo(() => toBreadcrumbItems(items), [items]);

    return <Breadcrumbs ref={ref} items={breadcrumbItems} {...rest} />;
  },
);

InertiaBreadcrumbs.displayName = 'InertiaBreadcrumbs';
