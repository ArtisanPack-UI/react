import { forwardRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import type { ButtonColor, ButtonSize, ButtonVariant } from '@artisanpack-ui/react/form';
import { Loading } from '@artisanpack-ui/react/feedback';

import { isPlainHref, isSafeInertiaHref } from '../internal/url';

/**
 * The colors {@link InertiaLink} takes with `asButton`: a design-system
 * Button color, or the 1.x `ghost` and `outline`, which map to a neutral
 * ghost or outline button.
 */
export type InertiaLinkColor = ButtonColor | 'ghost' | 'outline';

/**
 * Props for the {@link InertiaLink} component.
 * Extends all Inertia `Link` props with optional design-system Button styling.
 */
export interface InertiaLinkProps extends Omit<ComponentProps<typeof Link>, 'size' | 'color'> {
  /** Styles the link as a design-system Button (the `.apui-button` markup). @defaultValue `false` */
  asButton?: boolean;
  /**
   * The button's color, with `asButton`. `ghost` and `outline` (1.x) are a
   * neutral ghost or outline button. @defaultValue `'primary'`
   */
  color?: InertiaLinkColor;
  /** The button's treatment, with `asButton`. Overrides the variant `ghost` or `outline` imply. @defaultValue `'solid'` */
  variant?: ButtonVariant;
  /** The button's height, with `asButton`. @defaultValue `'md'` */
  size?: ButtonSize;
  /** An icon node before the label. */
  icon?: ReactNode;
  /** An icon node after the label. */
  iconRight?: ReactNode;
  /** Shows a spinner, sets `aria-busy` and `aria-disabled`, and ignores clicks. @defaultValue `false` */
  loading?: boolean;
}

/**
 * Inertia's visit options and `as`: props of Inertia's `Link` that aren't
 * DOM attributes, left off the anchor rendered for a dropped `href`.
 */
const VISIT_PROPS = [
  'as',
  'data',
  'method',
  'preserveScroll',
  'preserveState',
  'preserveUrl',
  'replace',
  'only',
  'except',
  'headers',
  'queryStringArrayFormat',
  'async',
  'onCancelToken',
  'onBefore',
  'onStart',
  'onProgress',
  'onFinish',
  'onCancel',
  'onSuccess',
  'onError',
  'onPrefetching',
  'onPrefetched',
  'prefetch',
  'cacheFor',
  'cacheTags',
  'viewTransition',
  'component',
  'instant',
  'pageProps',
] as const;

/** The URL of Inertia's `href` (a URL, or a `{ url, method }` pair). */
function urlOf(href: InertiaLinkProps['href']): string | undefined {
  return typeof href === 'object' && href !== null ? href.url : href;
}

/** The props with Inertia's visit options removed, for a plain anchor. */
function anchorProps(props: Record<string, unknown>): Record<string, unknown> {
  const rest = { ...props };
  for (const key of VISIT_PROPS) delete rest[key];
  return rest;
}

/** The variant and color a 1.x `color` maps to. */
function buttonStyle(
  color: InertiaLinkColor | undefined,
  variant: ButtonVariant | undefined,
): { variant: ButtonVariant; color: ButtonColor } {
  if (color === 'ghost' || color === 'outline') {
    return { variant: variant ?? color, color: 'neutral' };
  }
  return { variant: variant ?? 'solid', color: color ?? 'primary' };
}

/**
 * Inertia-powered link with optional design-system Button styling.
 * Wraps Inertia's `<Link>` for client-side navigation with all visit options
 * (`method`, `preserveScroll`, `preserveState`, `only`, …).
 *
 * With `asButton` it renders the design-system Button markup contract
 * (`.apui-button` with `data-variant`, `data-color` and `data-size`, and its
 * `icon`, `label`, `iconEnd` and `spinner` parts), styled by
 * `@artisanpack-ui/css`. Without it, it's a plain link.
 *
 * Only relative, http, https, mailto, tel and sms URLs are used: with any
 * other `href` (`javascript:`), or one Inertia would rewrite into another
 * scheme or can't parse, it renders an anchor without one, which doesn't
 * navigate. A mailto, tel or sms `href` renders a plain anchor, without
 * Inertia, so the browser opens the mail, phone or messaging app.
 *
 * @see {@link InertiaLinkProps} for available props
 *
 * @example
 * ```tsx
 * // Plain link
 * <InertiaLink href="/dashboard">Dashboard</InertiaLink>
 *
 * // Button-styled link with color and size
 * <InertiaLink href="/users/create" asButton color="primary" size="sm">
 *   New User
 * </InertiaLink>
 *
 * // An outline button that's navigating
 * <InertiaLink href="/settings" asButton variant="outline" color="neutral" loading={isNavigating}>
 *   Settings
 * </InertiaLink>
 * ```
 */
export const InertiaLink = forwardRef<HTMLAnchorElement, InertiaLinkProps>(
  (
    {
      asButton = false,
      color,
      variant,
      size = 'md',
      icon,
      iconRight,
      loading = false,
      className,
      children,
      onClick: userOnClick,
      href,
      ...rest
    },
    ref,
  ) => {
    // A dropped href renders an `<a>` without one: no navigation, and none of
    // Inertia's visit options reach the DOM. A mailto, tel or sms href renders
    // a plain `<a>` with it, since Inertia can't visit it.
    const url = urlOf(href);
    const allowed = url === undefined || isSafeInertiaHref(url);
    const plain = allowed && url !== undefined && isPlainHref(url);
    const Anchor = (allowed && !plain ? Link : 'a') as typeof Link;
    const target =
      allowed && !plain
        ? { href, ...rest }
        : ({ ...anchorProps(rest), href: plain ? url : undefined } as Omit<
            ComponentProps<typeof Link>,
            'ref'
          >);

    const handleClick = (event: MouseEvent<Element>) => {
      if (loading) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      userOnClick?.(event);
    };

    const state = {
      'aria-busy': loading || undefined,
      'aria-disabled': loading || undefined,
      tabIndex: loading ? -1 : undefined,
      onClick: handleClick,
    };

    if (!asButton) {
      return (
        <Anchor ref={ref} className={className} {...state} {...target}>
          {/* As in 1.x, the spinner takes the icon's place on a plain link. */}
          {loading ? (
            <Loading size="sm" delay={0} aria-hidden="true" />
          ) : icon ? (
            <span aria-hidden="true">{icon}</span>
          ) : null}
          {children}
          {iconRight ? <span aria-hidden="true">{iconRight}</span> : null}
        </Anchor>
      );
    }

    const style = buttonStyle(color, variant);
    return (
      <Anchor
        ref={ref}
        className={['apui-button', className].filter(Boolean).join(' ')}
        data-variant={style.variant}
        data-color={style.color}
        data-size={size}
        {...state}
        {...target}
      >
        {icon ? (
          <span data-scope="button" data-part="icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children !== undefined && children !== null && children !== false ? (
          <span data-scope="button" data-part="label">
            {children}
          </span>
        ) : null}
        {iconRight ? (
          <span data-scope="button" data-part="iconEnd" aria-hidden="true">
            {iconRight}
          </span>
        ) : null}
        {loading ? <span data-scope="button" data-part="spinner" aria-hidden="true" /> : null}
      </Anchor>
    );
  },
);

InertiaLink.displayName = 'InertiaLink';
