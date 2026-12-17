/**
 * @module ReportShell
 *
 * The design-system ReportShell (#177, D-075): the frame for report pages.
 * It is {@link AppShell} plus the report frame: a navigation built from a
 * page registry that packages add to, the GlobalBar and PageHeader slots,
 * the page-scale `loading`, `refreshing`, `stale`, `empty` and `error`
 * states, and the page's {@link Announcer}. Renders the
 * `.apui-report-shell` markup contract styled by `@artisanpack-ui/css`;
 * its own parts are scoped `report-shell`, AppShell's keep the `app-shell`
 * scope and the Announcer's the `announcer` scope.
 *
 * The pages are ordered and grouped with `sortReportPages` and
 * `groupReportPages` from `@artisanpack-ui/behavior` (only relative or
 * `http(s)` links are kept), and the current page is found with
 * `currentReportPage`. Widths are the stylesheet's: the full sidebar from
 * 64rem, its icons only from 48rem to 64rem, and under 48rem a mobile bar
 * whose menu button opens the same navigation in a Drawer. Embedded in a
 * host admin, it renders no sidebar, skip link or main landmark: its
 * navigation becomes underline links under the page header.
 *
 * @packageDocumentation
 */

import {
  Fragment,
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  currentReportPage,
  groupReportPages,
  reportPageCredit,
  sortReportPages,
  type ReportPage,
} from '@artisanpack-ui/behavior';
import { useTooltip } from '@artisanpack-ui/behavior/react';

import { useTranslator } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { mergePartProps } from '../../../internal/merge';
import { cx, flag, hasContent, type PartClasses } from '../../../internal/parts';
import { Portal } from '../../../internal/portal';
import { safeHref } from '../../../internal/url';
import { Progress } from '../../data/Progress/Progress';
import { Announcer } from '../../feedback/Announcer/Announcer';
import { Button } from '../../form/Button/Button';
import { Menu, type MenuItemData } from '../../navigation/Menu/Menu';
import { Tooltip } from '../../utility/Tooltip/Tooltip';
import { AppShellFrame } from '../AppShell/AppShell';
import { Drawer } from '../Drawer/Drawer';

export type { ReportPage, ReportPageGroup, ReportNavigation } from '@artisanpack-ui/behavior';

/** The parts a {@link ReportShell} accepts extra classes for. */
export type ReportShellPart =
  | 'root'
  | 'skipLink'
  | 'sidebar'
  | 'brand'
  | 'footer'
  | 'collapseTrigger'
  | 'main'
  | 'mobileBar'
  | 'navTrigger'
  | 'title'
  | 'mobileActions'
  | 'globalBar'
  | 'busy'
  | 'notice'
  | 'pageHeader'
  | 'credit'
  | 'nav'
  | 'navList'
  | 'navLink'
  | 'utility'
  | 'content'
  | 'state'
  | 'announcer';

/** The page-scale state of a {@link ReportShell}. */
export type ReportShellState = 'ready' | 'loading' | 'refreshing' | 'stale' | 'empty' | 'error';

/** A navigation group's id and section title, for {@link ReportShellProps.groups}. */
export interface ReportShellGroup {
  id: string;
  label?: string;
}

/** The props {@link ReportShellProps.renderLink} receives: spread them on the link. */
export type ReportShellLinkProps = AnchorHTMLAttributes<HTMLElement> & {
  href: string;
  className?: string;
  children: ReactNode;
  'aria-current'?: 'page';
  ref?: Ref<HTMLElement>;
};

/** Props for the {@link ReportShell} component. Native `<div>` attributes go to the root. */
export interface ReportShellProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * The report pages, as registered: `{ id, label, href, icon?, group?, order?,
   * package?, badge?, utility?, hidden? }`. Shown by group (as `groups` lists
   * them; ungrouped first), then `order` (default 100), then label. A later
   * registration with the same id replaces an earlier one; hidden pages and
   * links that aren't relative or `http(s)` are left out; utility pages come last.
   */
  pages: ReportPage[];
  /** The navigation groups in order, with their section titles. Groups not listed follow, untitled. */
  groups?: ReportShellGroup[];
  /**
   * The current page: an id, or a path. A path under a page's href keeps that
   * page current. Its link carries `aria-current="page"`.
   */
  current?: string;
  /**
   * Mounts the shell in a host's content slot: no sidebar, skip link, main
   * landmark or page surface, and the navigation becomes underline links
   * under the page header. Emitted as `data-embedded`. @defaultValue `false`
   */
  embedded?: boolean;
  /**
   * The page's state. `loading` and `refreshing` set `aria-busy` on the
   * content; `refreshing` dims it under the busy line; `empty` and `error`
   * show `emptyState` or `errorState` in its place. Emitted as `data-state`.
   * @defaultValue `'ready'`
   */
  state?: ReportShellState;
  /** The GlobalBar: the report's scope and filters, above the page header (under it when embedded). */
  globalBar?: ReactNode;
  /** The PageHeader: the page's title, what it answers, and its actions. */
  pageHeader?: ReactNode;
  /** One page-level notice under the bar, such as an info Alert. */
  notice?: ReactNode;
  /** The page-scale EmptyState shown in place of the content when `state` is `empty`. */
  emptyState?: ReactNode;
  /** The page-scale ErrorState shown in place of the content when `state` is `error`. */
  errorState?: ReactNode;
  /** Controls at the end of the mobile bar, such as the site switcher. */
  mobileActions?: ReactNode;
  /** The brand at the top of the sidebar, as on AppShell. */
  brand?: ReactNode;
  /** The foot of the sidebar, as on AppShell. */
  footer?: ReactNode;
  /** Shrinks the sidebar to its icons, as on AppShell. Seeds the state; changes to it are followed. */
  collapsed?: boolean;
  /** Called when the collapse button collapses or expands the sidebar. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Adds AppShell's collapse button at the foot of the sidebar. @defaultValue `false` */
  collapsible?: boolean;
  /** Whether the mobile navigation Drawer is open. Seeds the state; changes to it are followed. @defaultValue `false` */
  navOpen?: boolean;
  /**
   * Called when the mobile navigation Drawer opens or closes itself: the
   * button, Escape, the backdrop or following a link. Setting `navOpen` doesn't call it.
   */
  onNavOpenChange?: (open: boolean) => void;
  /**
   * BCP 47 locale for ordering labels. Defaults to the TranslationProvider's
   * locale, else the runtime's. With server rendering and no provider, pass it
   * so the server and the browser order the pages the same way.
   */
  locale?: string;
  /** Names the navigation: the sidebar's landmark, the Drawer and the embedded nav. @defaultValue `'Reports'` */
  label?: string;
  /** The skip link's text. @defaultValue `'Skip to main content'` */
  skipLabel?: string;
  /** Names the collapse button. @defaultValue `'Collapse sidebar'` */
  collapseLabel?: string;
  /** Names the mobile bar's menu button. @defaultValue `'Open navigation'` */
  navTriggerLabel?: string;
  /** Names the busy line while refreshing. @defaultValue `'Report updating'` */
  busyLabel?: string;
  /**
   * The credit under a package's page header, with `{package}` for the
   * package's name. @defaultValue `'Provided by {package}'`
   */
  creditLabel?: string;
  /**
   * Renders each navigation link with a router's own component, such as
   * Inertia's `<Link>`. It receives the link's props, which it should spread.
   */
  renderLink?: (props: ReportShellLinkProps) => ReactElement;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<ReportShellPart>;
}

/** A collator-safe locale: an invalid tag falls back to the runtime's. */
function validLocale(locale: string | undefined): string | undefined {
  if (!locale) return undefined;
  try {
    return Intl.Collator.supportedLocalesOf(locale).length > 0 ? locale : undefined;
  } catch {
    return undefined;
  }
}

/** From 48rem to 64rem the stylesheet shows the sidebar's icons only. */
const ICONS_ONLY_QUERY = '(width >= 48rem) and (width < 64rem)';
/** From 48rem the sidebar replaces the mobile bar and its Drawer. */
const SIDEBAR_QUERY = '(width >= 48rem)';
/** The icon a sidebar item shows when its page has none, so it's never blank. */
const FALLBACK_ICON = 'file-text';

const canMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/** Whether a media query matches. `false` on the server and while hydrating. */
function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (!canMatchMedia()) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => canMatchMedia() && window.matchMedia(query).matches,
    () => false,
  );
}

/**
 * A sidebar link with its label as a Tooltip, shown only while the sidebar is
 * icons only. It runs the tooltip machine itself rather than through
 * `<Tooltip>`, whose trigger props would rename the link's menu part.
 */
function SidebarLink({
  label,
  iconsOnly,
  link,
  linkProps,
}: {
  label: string;
  iconsOnly: boolean;
  link: (props: ReportShellLinkProps) => ReactElement;
  linkProps: ReportShellLinkProps;
}) {
  const api = useTooltip({ placement: 'end', disabled: !iconsOnly });
  const trigger = api.getTriggerProps() as Record<string, unknown>;
  const merged = mergePartProps(linkProps, trigger) as ReportShellLinkProps &
    Record<string, unknown>;
  const own = linkProps as unknown as Record<string, unknown>;
  merged['data-scope'] = own['data-scope'];
  merged['data-part'] = own['data-part'];
  const described = [own['aria-describedby'], trigger['aria-describedby']].filter(
    (value) => typeof value === 'string' && value !== '',
  );
  merged['aria-describedby'] = described.length ? described.join(' ') : undefined;
  return (
    <>
      {link(merged)}
      <Portal enabled>
        <div {...api.getPositionerProps()}>
          <div
            {...api.getContentProps()}
            className="apui-tooltip"
            data-size="md"
            data-disabled={flag(!iconsOnly)}
          >
            <span {...api.getArrowProps()} aria-hidden="true" />
            {label}
          </div>
        </div>
      </Portal>
    </>
  );
}

/**
 * The frame for report pages.
 *
 * @example
 * ```tsx
 * <ReportShell
 *   pages={pages}
 *   groups={[{ id: 'reports', label: 'Reports' }]}
 *   current="/analytics"
 *   brand="Analytics"
 *   globalBar={<GlobalBar />}
 *   pageHeader={<PageHeader title="Overview" />}
 *   collapsible
 * >
 *   {children}
 * </ReportShell>
 * ```
 */
export const ReportShell = forwardRef<HTMLDivElement, ReportShellProps>(
  (
    {
      pages,
      groups,
      current,
      embedded = false,
      state = 'ready',
      globalBar,
      pageHeader,
      notice,
      emptyState,
      errorState,
      mobileActions,
      brand,
      footer,
      collapsed = false,
      onCollapsedChange,
      collapsible = false,
      navOpen = false,
      onNavOpenChange,
      locale,
      label: labelProp,
      skipLabel: skipLabelProp,
      collapseLabel: collapseLabelProp,
      navTriggerLabel: navTriggerLabelProp,
      busyLabel: busyLabelProp,
      creditLabel: creditLabelProp,
      renderLink,
      classes = {},
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const { t, locale: providerLocale } = useTranslator();
    const label = labelProp ?? t('Reports');
    const skipLabel = skipLabelProp ?? t('Skip to main content');
    const collapseLabel = collapseLabelProp ?? t('Collapse sidebar');
    const navTriggerLabel = navTriggerLabelProp ?? t('Open navigation');
    const busyLabel = busyLabelProp ?? t('Report updating');
    // Without params the placeholder stays, for reportPageCredit to fill.
    const creditLabel = creditLabelProp ?? t('Provided by {package}');

    const [isNavOpen, setNavOpen] = useState(navOpen);
    // Follow the prop when it changes (state adjusted during render, not in an effect).
    const [seenNavOpen, setSeenNavOpen] = useState(navOpen);
    if (seenNavOpen !== navOpen) {
      setSeenNavOpen(navOpen);
      setNavOpen(navOpen);
    }
    const changeNavOpen = (next: boolean) => {
      setNavOpen(next);
      onNavOpenChange?.(next);
    };

    // The sidebar's collapsed state, shared with AppShell (which remounts after an
    // embedded round trip) and the Tooltips.
    const [isCollapsed, setCollapsed] = useState(collapsed);
    const [seenCollapsed, setSeenCollapsed] = useState(collapsed);
    if (seenCollapsed !== collapsed) {
      setSeenCollapsed(collapsed);
      setCollapsed(collapsed);
    }
    const changeCollapsed = (next: boolean) => {
      setCollapsed(next);
      onCollapsedChange?.(next);
    };
    const tablet = useMediaQuery(ICONS_ONLY_QUERY);
    const iconsOnly = tablet || isCollapsed;

    // The modal Drawer is the phone's navigation: when the viewport widens to
    // the sidebar, close it, and move focus to the main landmark if it was in
    // the Drawer (its own trigger, in the mobile bar, is hidden by then).
    const mobileBarRef = useRef<HTMLElement | null>(null);
    const drawerRef = useRef<HTMLElement | null>(null);
    useEffect(() => {
      if (embedded || !isNavOpen || !canMatchMedia()) return undefined;
      const list = window.matchMedia(SIDEBAR_QUERY);
      const widen = (event: MediaQueryListEvent) => {
        if (!event.matches) return;
        const hadFocus = drawerRef.current?.contains(document.activeElement) ?? false;
        setNavOpen(false);
        onNavOpenChange?.(false);
        if (hadFocus) {
          const main = mobileBarRef.current?.closest<HTMLElement>(
            '[data-scope="app-shell"][data-part="main"]',
          );
          // After the Drawer hands focus back to its (now hidden) trigger.
          setTimeout(() => main?.focus());
        }
      };
      list.addEventListener('change', widen);
      return () => list.removeEventListener('change', widen);
    }, [embedded, isNavOpen, onNavOpenChange]);

    const options = useMemo(
      () => ({ groups, locale: validLocale(locale ?? providerLocale) }),
      [groups, locale, providerLocale],
    );
    const ordered = useMemo(() => sortReportPages(pages, options), [pages, options]);
    const navigation = useMemo(() => groupReportPages(pages, options), [pages, options]);
    const currentPage = useMemo(() => currentReportPage(pages, current), [pages, current]);
    const credit = reportPageCredit(currentPage, creditLabel);
    const isCurrent = (page: ReportPage) => currentPage?.id === page.id;

    const busy = state === 'loading' || state === 'refreshing';
    const showsState = state === 'empty' || state === 'error';

    // The Drawer's items, and the sidebar's: those always have an icon, and
    // each link sits in a Tooltip that shows its label while the sidebar is
    // icons only (48rem to 64rem, or collapsed).
    const buildItems = (sidebar: boolean): MenuItemData[] => {
      const item = (page: ReportPage): MenuItemData => ({
        key: page.id,
        label: page.label,
        href: page.href,
        icon: sidebar ? (page.icon ?? FALLBACK_ICON) : page.icon,
        badge: page.badge,
        current: currentPage?.id === page.id,
        renderLink: sidebar
          ? (props) => (
              <SidebarLink
                label={page.label}
                iconsOnly={iconsOnly}
                link={link}
                linkProps={props as ReportShellLinkProps}
              />
            )
          : renderLink,
      });
      const items: MenuItemData[] = [];
      for (const group of navigation.groups) {
        if (group.label) items.push({ type: 'title', label: group.label });
        for (const page of group.pages) items.push(item(page));
      }
      if (navigation.utility.length > 0) {
        if (items.length > 0) items.push({ type: 'separator' });
        for (const page of navigation.utility) items.push(item(page));
      }
      return items;
    };

    // Called directly, as Menu does, so a Tooltip can clone the link itself.
    const link = (props: ReportShellLinkProps) =>
      renderLink ? (
        renderLink(props)
      ) : (
        <a {...(props as AnchorHTMLAttributes<HTMLAnchorElement>)} />
      );

    const globalBarPart =
      hasContent(globalBar) || state === 'refreshing' ? (
        <div data-scope="report-shell" data-part="global-bar" className={classes.globalBar}>
          {globalBar}
          <div
            data-scope="report-shell"
            data-part="busy"
            className={classes.busy}
            hidden={state !== 'refreshing'}
          >
            <Progress indeterminate size="sm" aria-label={busyLabel} />
          </div>
        </div>
      ) : null;

    const noticePart = hasContent(notice) ? (
      <div data-scope="report-shell" data-part="notice" className={classes.notice}>
        {notice}
      </div>
    ) : null;

    const pageHeaderPart = hasContent(pageHeader) ? (
      <div data-scope="report-shell" data-part="page-header" className={classes.pageHeader}>
        {pageHeader}
      </div>
    ) : null;

    const creditPart = credit ? (
      <p data-scope="report-shell" data-part="credit" className={classes.credit}>
        {credit}
      </p>
    ) : null;

    const statePart = showsState ? (
      <div data-scope="report-shell" data-part="state" className={classes.state}>
        {state === 'empty' ? emptyState : errorState}
      </div>
    ) : null;

    const announcer = <Announcer className={classes.announcer} />;

    if (embedded) {
      const links = navigation.groups.flatMap((group) => group.pages);
      return (
        <div
          {...rest}
          ref={ref}
          className={cx('apui-report-shell', classes.root, className)}
          data-state={state}
          data-embedded=""
        >
          {pageHeaderPart}
          {creditPart}
          {links.length > 0 || navigation.utility.length > 0 ? (
            <nav
              data-scope="report-shell"
              data-part="nav"
              aria-label={label}
              className={classes.nav}
            >
              <ul data-scope="report-shell" data-part="nav-list" className={classes.navList}>
                {links.map((page) => (
                  <li key={page.id}>
                    {link({
                      href: safeHref(page.href) ?? '',
                      className: classes.navLink,
                      'data-scope': 'report-shell',
                      'data-part': 'nav-link',
                      'aria-current': isCurrent(page) ? 'page' : undefined,
                      children: page.label,
                    } as ReportShellLinkProps)}
                  </li>
                ))}
              </ul>
              {navigation.utility.length > 0 ? (
                <div data-scope="report-shell" data-part="utility" className={classes.utility}>
                  {navigation.utility.map((page) => {
                    const common = {
                      href: safeHref(page.href) ?? '',
                      className: 'apui-button',
                      'data-variant': 'ghost',
                      'data-color': 'neutral',
                      'data-size': 'sm',
                      'aria-current': isCurrent(page) ? 'page' : undefined,
                    };
                    // Without an icon, a plain ghost link button with its label as text.
                    if (!page.icon) {
                      return (
                        <Fragment key={page.id}>
                          {link({ ...common, children: page.label } as ReportShellLinkProps)}
                        </Fragment>
                      );
                    }
                    return (
                      <Tooltip key={page.id} content={page.label}>
                        {link({
                          ...common,
                          'data-icon-only': '',
                          'aria-label': page.label,
                          children: (
                            <IconSvg name={page.icon} data-scope="button" data-part="icon" />
                          ),
                        } as ReportShellLinkProps)}
                      </Tooltip>
                    );
                  })}
                </div>
              ) : null}
            </nav>
          ) : null}
          {globalBarPart}
          {noticePart}
          {statePart ?? (
            <div
              data-scope="report-shell"
              data-part="content"
              className={classes.content}
              aria-busy={busy ? 'true' : undefined}
            >
              {children}
            </div>
          )}
          {announcer}
        </div>
      );
    }

    // Following a link in the Drawer closes it; a modified click opens a new
    // tab or window and leaves this page where it is, so the Drawer stays.
    const closeOnLink = (event: MouseEvent<HTMLElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      if ((event.target as Element).closest?.('a[href]')) changeNavOpen(false);
    };

    const mobileBar = (
      <header
        ref={mobileBarRef}
        data-scope="report-shell"
        data-part="mobile-bar"
        className={classes.mobileBar}
      >
        <Button
          variant="ghost"
          color="neutral"
          iconOnly
          leadingIcon="menu"
          aria-label={navTriggerLabel}
          aria-haspopup="dialog"
          aria-expanded={isNavOpen ? 'true' : 'false'}
          data-scope="report-shell"
          data-part="nav-trigger"
          className={classes.navTrigger}
          onClick={() => changeNavOpen(!isNavOpen)}
        />
        {currentPage ? (
          <span data-scope="report-shell" data-part="title" className={classes.title}>
            {currentPage.label}
          </span>
        ) : null}
        {hasContent(mobileActions) ? (
          <div
            data-scope="report-shell"
            data-part="mobile-actions"
            className={classes.mobileActions}
          >
            {mobileActions}
          </div>
        ) : null}
      </header>
    );

    return (
      <AppShellFrame
        {...rest}
        ref={ref}
        className={cx('apui-report-shell', className)}
        data-state={state}
        collapsed={isCollapsed}
        onCollapsedChange={changeCollapsed}
        collapsible={collapsible}
        brand={brand}
        footer={footer}
        label={label}
        skipLabel={skipLabel}
        collapseLabel={collapseLabel}
        sidebar={ordered.length > 0 ? <Menu items={buildItems(true)} /> : null}
        header={
          <>
            {mobileBar}
            {globalBarPart}
            {noticePart}
            {pageHeaderPart}
            {creditPart}
          </>
        }
        contentProps={{ 'aria-busy': busy ? true : undefined }}
        afterMain={
          <>
            {announcer}
            <Drawer
              ref={drawerRef}
              open={isNavOpen}
              onOpenChange={changeNavOpen}
              side="start"
              size="sm"
              aria-label={label}
            >
              <Menu items={buildItems(false)} onClick={closeOnLink} />
            </Drawer>
          </>
        }
        classes={{
          root: classes.root,
          skipLink: classes.skipLink,
          sidebar: classes.sidebar,
          brand: classes.brand,
          footer: classes.footer,
          collapseTrigger: classes.collapseTrigger,
          main: classes.main,
          content: classes.content,
        }}
      >
        {statePart ?? children}
      </AppShellFrame>
    );
  },
);

ReportShell.displayName = 'ReportShell';
