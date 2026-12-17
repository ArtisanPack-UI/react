import { createRef, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { announceFrom, type ReportPage } from '@artisanpack-ui/behavior';
import { checkReactParity } from '@artisanpack-ui/testing/react';
import {
  ReportShell,
  type ReportShellLinkProps,
  type ReportShellProps,
  type ReportShellState,
} from '../../components/layout/ReportShell/ReportShell';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof ReportShellProps)[] = [
  'pages',
  'groups',
  'current',
  'embedded',
  'state',
  'globalBar',
  'pageHeader',
  'notice',
  'emptyState',
  'errorState',
  'mobileActions',
  'brand',
  'footer',
  'collapsed',
  'collapsible',
  'navOpen',
  'locale',
  'label',
  'skipLabel',
  'collapseLabel',
  'navTriggerLabel',
  'busyLabel',
  'creditLabel',
  'renderLink',
  'classes',
];

/**
 * ReportShell reuses AppShell's parts (scoped app-shell) and the Announcer
 * (scoped announcer), as the stylesheet and the design's reference markup
 * do. The parity check looks for every part in the report-shell scope, so
 * these are checked in their own scopes instead.
 */
const foreignParts: Record<string, string> = {
  skipLink: '[data-scope="app-shell"][data-part="skip-link"]',
  sidebar: '[data-scope="app-shell"][data-part="sidebar"]',
  brand: '[data-scope="app-shell"][data-part="brand"]',
  footer: '[data-scope="app-shell"][data-part="footer"]',
  collapseTrigger: '[data-scope="app-shell"][data-part="collapse-trigger"]',
  main: '[data-scope="app-shell"][data-part="main"]',
  content: '[data-scope="app-shell"][data-part="content"]',
  announcer: '.apui-announcer[data-scope="announcer"][data-part="root"]',
};

const pages: ReportPage[] = [
  {
    id: 'settings',
    label: 'Settings',
    href: '/analytics/settings',
    icon: 'settings',
    utility: true,
  },
  {
    id: 'forms',
    label: 'Forms',
    href: '/analytics/forms',
    icon: 'file-text',
    group: 'reports',
    package: 'artisanpack-ui/forms',
  },
  {
    id: 'acquisition',
    label: 'Acquisition',
    href: '/analytics/acquisition',
    icon: 'trending-up',
    group: 'reports',
    badge: 'Beta',
  },
  { id: 'overview', label: 'Overview', href: '/analytics', icon: 'house' },
  { id: 'goals', label: 'Goals', href: '/analytics/goals', icon: 'target', group: 'conversions' },
  { id: 'realtime', label: 'Realtime', href: '/analytics/realtime', icon: 'activity', order: 10 },
];

const groups = [{ id: 'reports', label: 'Reports' }];

const part = (root: ParentNode, name: string) =>
  root.querySelector(`[data-scope="report-shell"][data-part="${name}"]`);

const shell = () => document.querySelector('.apui-report-shell') as HTMLElement;

const sidebarLinks = () =>
  [
    ...document.querySelectorAll<HTMLAnchorElement>(
      '[data-part="sidebar"] [data-scope="menu"][data-part="item"]',
    ),
  ].map((a) => a.textContent);

const interact = (fire: () => void) =>
  act(async () => {
    fire();
  });

const renderShell = (props: Partial<ReportShellProps> = {}) =>
  render(
    <ReportShell pages={pages} groups={groups} {...props}>
      Page content
    </ReportShell>,
  );

afterEach(() => {
  vi.useRealTimers();
});

/** A `window.matchMedia` whose matching queries the test sets and changes. */
function mockMatchMedia(initial: string[] = []) {
  const matching = new Set(initial);
  const listeners = new Map<string, Set<(event: MediaQueryListEvent) => void>>();
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    media: query,
    get matches() {
      return matching.has(query);
    },
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      if (!listeners.has(query)) listeners.set(query, new Set());
      listeners.get(query)!.add(listener);
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.get(query)?.delete(listener);
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
  return {
    set(query: string, matches: boolean) {
      if (matches) matching.add(query);
      else matching.delete(query);
      for (const listener of listeners.get(query) ?? []) {
        listener({ matches, media: query } as MediaQueryListEvent);
      }
    },
    listening: (query: string) => listeners.get(query)?.size ?? 0,
    restore() {
      window.matchMedia = original;
    },
  };
}

const TABLET = '(width >= 48rem) and (width < 64rem)';
const SIDEBAR = '(width >= 48rem)';

describe('ReportShell parity', () => {
  it('matches the design-system manifest', async () => {
    const problems = await checkReactParity(ReportShell, 'ReportShell', {
      declared: { props: declaredProps, events: ['onCollapsedChange', 'onNavOpenChange'] },
      ignoreDeclared: ['renderLink'],
      // locale only orders labels; collapseLabel shows with collapsible (tested below).
      ignoreEffects: ['locale', 'collapseLabel'],
    });
    const foreign = Object.keys(foreignParts).map(
      (name) => `part ${name}: missing [data-scope="report-shell"][data-part="${name}"]`,
    );
    expect(problems.filter((problem) => !foreign.includes(problem))).toEqual([]);
  });

  it('renders the parts it shares with AppShell and the Announcer in their own scopes', () => {
    const html = renderToStaticMarkup(
      <ReportShell
        pages={pages}
        groups={groups}
        current="forms"
        brand="Analytics"
        footer="Olivia Rhye"
        collapsible
        globalBar="Global bar"
      >
        Page content
      </ReportShell>,
    );
    const host = document.createElement('div');
    host.innerHTML = html;
    for (const [name, selector] of Object.entries(foreignParts)) {
      expect(host.querySelector(selector), name).not.toBeNull();
    }
    expect(host.firstElementChild?.className).toBe('apui-app-shell apui-report-shell');
  });
});

describe('ReportShell', () => {
  it('orders and groups the pages, utility pages last', () => {
    renderShell({ current: 'overview' });
    // Ungrouped first (by order, then label), listed groups, unlisted groups, utility.
    expect(sidebarLinks()).toEqual([
      'Realtime',
      'Overview',
      'AcquisitionBeta',
      'Forms',
      'Goals',
      'Settings',
    ]);
    const sidebar = screen.getByRole('complementary', { name: 'Reports' });
    const titles = [...sidebar.querySelectorAll('[data-scope="menu"][data-part="title"]')].map(
      (el) => el.textContent,
    );
    // Listed groups are titled; groups that aren't listed follow, untitled.
    expect(titles).toEqual(['Reports']);
    expect(sidebar.querySelector('[data-scope="menu"][data-part="separator"]')).not.toBeNull();
  });

  it('keeps the last registration of an id and drops hidden pages and unsafe links', () => {
    renderShell({
      pages: [
        ...pages,
        { id: 'goals', label: 'Conversions', href: '/analytics/conversions' },
        { id: 'secret', label: 'Secret', href: '/analytics/secret', hidden: true },
        { id: 'evil', label: 'Evil', href: 'javascript:alert(1)' },
      ],
    });
    const links = sidebarLinks();
    expect(links).toContain('Conversions');
    expect(links).not.toContain('Goals');
    expect(links).not.toContain('Secret');
    expect(links).not.toContain('Evil');
  });

  it('orders labels in the given locale and ignores an invalid one', () => {
    const local = [
      { id: 'z', label: 'Zebra', href: '/z' },
      { id: 'a', label: 'Ärger', href: '/a' },
      { id: 'b', label: 'Bär', href: '/b' },
    ];
    const { rerender } = renderShell({ pages: local, locale: 'de' });
    expect(sidebarLinks()).toEqual(['Ärger', 'Bär', 'Zebra']);
    rerender(
      <ReportShell pages={local} locale="not a locale">
        C
      </ReportShell>,
    );
    expect(sidebarLinks()).toHaveLength(3);
  });

  it("orders labels in the TranslationProvider's locale unless given one", () => {
    const local = [
      { id: 'a', label: 'Åtgärder', href: '/a' },
      { id: 'b', label: 'Besök', href: '/b' },
    ];
    const { rerender } = render(
      <TranslationProvider locale="sv" messages={{}}>
        <ReportShell pages={local}>C</ReportShell>
      </TranslationProvider>,
    );
    expect(sidebarLinks()).toEqual(['Besök', 'Åtgärder']);
    rerender(
      <TranslationProvider locale="sv" messages={{}}>
        <ReportShell pages={local} locale="en">
          C
        </ReportShell>
      </TranslationProvider>,
    );
    expect(sidebarLinks()).toEqual(['Åtgärder', 'Besök']);
  });

  it('marks the current page by id, by path and under a drill-down path', () => {
    const { rerender } = renderShell({ current: 'forms' });
    const currentLinks = () =>
      [...document.querySelectorAll('[data-part="sidebar"] [aria-current="page"]')].map(
        (el) => el.textContent,
      );
    expect(currentLinks()).toEqual(['Forms']);
    rerender(
      <ReportShell pages={pages} groups={groups} current="/analytics">
        C
      </ReportShell>,
    );
    expect(currentLinks()).toEqual(['Overview']);
    rerender(
      <ReportShell pages={pages} groups={groups} current="/analytics/acquisition/campaigns">
        C
      </ReportShell>,
    );
    expect(currentLinks()).toEqual(['AcquisitionBeta']);
    expect(part(shell(), 'title')?.textContent).toBe('Acquisition');
    rerender(
      <ReportShell pages={pages} groups={groups}>
        C
      </ReportShell>,
    );
    expect(currentLinks()).toEqual([]);
    expect(part(shell(), 'title')).toBeNull();
  });

  it('credits a package page under its header, and only a package page', () => {
    const { rerender } = renderShell({ current: 'forms', pageHeader: <h1>Forms</h1> });
    const credit = part(shell(), 'credit')!;
    expect(credit.tagName).toBe('P');
    expect(credit.textContent).toBe('Provided by artisanpack-ui/forms');
    expect(credit.previousElementSibling?.getAttribute('data-part')).toBe('page-header');
    rerender(
      <ReportShell pages={pages} current="forms" creditLabel="Fourni par {package}">
        C
      </ReportShell>,
    );
    expect(part(shell(), 'credit')?.textContent).toBe('Fourni par artisanpack-ui/forms');
    rerender(
      <ReportShell pages={pages} current="overview">
        C
      </ReportShell>,
    );
    expect(part(shell(), 'credit')).toBeNull();
  });

  it('keeps AppShell landmarks standalone, in the documented order', () => {
    renderShell({
      current: 'forms',
      brand: 'Analytics',
      globalBar: 'Global bar',
      notice: 'Still processing',
      pageHeader: 'Forms',
      mobileActions: 'acme.com',
    });
    const root = shell();
    expect(root.classList.contains('apui-app-shell')).toBe(true);
    expect(root.getAttribute('data-state')).toBe('ready');
    expect(root.hasAttribute('data-embedded')).toBe(false);
    const skip = root.firstElementChild as HTMLAnchorElement;
    expect(skip.getAttribute('data-part')).toBe('skip-link');
    const main = screen.getByRole('main');
    expect(skip.getAttribute('href')).toBe(`#${main.id}`);
    expect(screen.getByRole('complementary', { name: 'Reports' })).toBeTruthy();
    const order = [...main.children].map((el) => el.getAttribute('data-part'));
    expect(order).toEqual([
      'mobile-bar',
      'global-bar',
      'notice',
      'page-header',
      'credit',
      'content',
    ]);
    // The announcer is portalled to the body, outside the content's aria-busy and a modal's aria-hidden.
    const announcer = document.querySelector('.apui-announcer')!;
    expect(root.contains(announcer)).toBe(false);
    expect(announcer.parentElement).toBe(document.body);
    expect(root.querySelector('[data-part="content"]')?.textContent).toBe('Page content');
  });

  it.each<[ReportShellState, boolean]>([
    ['ready', false],
    ['loading', true],
    ['refreshing', true],
    ['stale', false],
  ])('state %s: data-state, aria-busy %s, content kept', (state, busy) => {
    renderShell({ state, globalBar: 'Global bar' });
    const content = shell().querySelector('[data-scope="app-shell"][data-part="content"]')!;
    expect(shell().getAttribute('data-state')).toBe(state);
    expect(content.getAttribute('aria-busy')).toBe(busy ? 'true' : null);
    expect(content.textContent).toBe('Page content');
    const busyLine = part(shell(), 'busy') as HTMLElement;
    // The busy line is always inside the bar part, so showing it moves nothing.
    expect(busyLine.parentElement?.getAttribute('data-part')).toBe('global-bar');
    expect(busyLine.hidden).toBe(state !== 'refreshing');
    expect(busyLine.querySelector('[role="progressbar"]')?.getAttribute('aria-label')).toBe(
      'Report updating',
    );
  });

  it('renders the bar and busy line while refreshing even without a GlobalBar', () => {
    const { rerender } = renderShell();
    expect(part(shell(), 'global-bar')).toBeNull();
    rerender(
      <ReportShell pages={pages} state="refreshing" busyLabel="Actualizando">
        C
      </ReportShell>,
    );
    expect(screen.getByRole('progressbar', { name: 'Actualizando' })).toBeTruthy();
  });

  it.each<[ReportShellState, string]>([
    ['empty', 'No visits in this range'],
    ['error', 'This report couldn’t load'],
  ])('state %s shows its state in place of the content', (state, text) => {
    renderShell({
      state,
      emptyState: 'No visits in this range',
      errorState: 'This report couldn’t load',
      pageHeader: 'Overview',
    });
    expect(shell().getAttribute('data-state')).toBe(state);
    const content = shell().querySelector('[data-scope="app-shell"][data-part="content"]')!;
    expect(part(content, 'state')?.textContent).toBe(text);
    expect(content.textContent).not.toContain('Page content');
    expect(content.hasAttribute('aria-busy')).toBe(false);
    // The header stays in every state.
    expect(part(shell(), 'page-header')?.textContent).toBe('Overview');
  });

  it('shows the stale notice under the bar', () => {
    renderShell({ state: 'stale', globalBar: 'Bar', notice: 'Still processing the last hour' });
    const notice = part(shell(), 'notice')!;
    expect(notice.textContent).toBe('Still processing the last hour');
    expect(notice.previousElementSibling?.getAttribute('data-part')).toBe('global-bar');
  });

  it('toggles collapsed from the collapse button and follows the prop', async () => {
    const onCollapsedChange = vi.fn();
    const { rerender } = renderShell({
      collapsible: true,
      collapseLabel: 'Réduire',
      onCollapsedChange,
    });
    const button = screen.getByRole('button', { name: 'Réduire' });
    expect(button.getAttribute('data-part')).toBe('collapse-trigger');
    await interact(() => fireEvent.click(button));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(shell().hasAttribute('data-collapsed')).toBe(true);
    rerender(
      <ReportShell pages={pages} collapsed collapsible>
        C
      </ReportShell>,
    );
    expect(shell().hasAttribute('data-collapsed')).toBe(true);
  });

  it('keeps the sidebar and its Tooltips on the same collapse state after an embedded round trip', async () => {
    const view = (embedded: boolean) => (
      <ReportShell pages={pages} groups={groups} collapsed collapsible embedded={embedded}>
        Page content
      </ReportShell>
    );
    const { rerender } = render(view(false));
    await interact(() => fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' })));
    expect(shell().hasAttribute('data-collapsed')).toBe(false);
    rerender(view(true));
    rerender(view(false));
    // The remounted sidebar keeps the expanded state, so the labels need no Tooltips.
    expect(shell().hasAttribute('data-collapsed')).toBe(false);
    const link = within(document.querySelector<HTMLElement>('[data-part="sidebar"]')!).getByRole(
      'link',
      { name: /Goals/ },
    );
    await interact(() => fireEvent.keyDown(document.body, { key: 'Tab' }));
    await interact(() => fireEvent.focus(link));
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  describe('widths', () => {
    it('wide and tablet: each sidebar item has its icon and keeps its label in the tree', () => {
      // From 48rem to 64rem the stylesheet hides the labels visually; they stay for screen readers.
      renderShell({ current: 'forms' });
      const items = document.querySelectorAll(
        '[data-part="sidebar"] [data-scope="menu"][data-part="item"]',
      );
      expect(items).toHaveLength(6);
      for (const item of items) {
        expect(item.querySelector('svg')).not.toBeNull();
        expect(
          item.querySelector('[data-scope="menu"][data-part="item-text"]')?.textContent,
        ).toBeTruthy();
      }
    });

    it('tablet: each sidebar link shows its label as a Tooltip, only while icons only', async () => {
      const media = mockMatchMedia([TABLET]);
      try {
        const { unmount } = renderShell({ current: 'forms' });
        const sidebar = document.querySelector<HTMLElement>('[data-part="sidebar"]')!;
        const link = within(sidebar).getByRole('link', { name: /Overview/ });
        // The link keeps its menu part under the tooltip's trigger props.
        expect(link.getAttribute('data-scope')).toBe('menu');
        expect(link.getAttribute('data-part')).toBe('item');
        await interact(() => fireEvent.keyDown(document.body, { key: 'Tab' }));
        await interact(() => fireEvent.focus(link));
        expect(screen.getByRole('tooltip').textContent).toBe('Overview');
        await interact(() => fireEvent.blur(link));
        // Wide again: no tooltip.
        await interact(() => media.set(TABLET, false));
        await interact(() => fireEvent.focus(link));
        expect(screen.queryByRole('tooltip')).toBeNull();
        unmount();
        // Collapsed, the sidebar is icons only at any width.
        renderShell({ collapsed: true, collapsible: true });
        const collapsedLink = within(
          document.querySelector<HTMLElement>('[data-part="sidebar"]')!,
        ).getByRole('link', { name: /Goals/ });
        await interact(() => fireEvent.keyDown(document.body, { key: 'Tab' }));
        await interact(() => fireEvent.focus(collapsedLink));
        expect(screen.getByRole('tooltip').textContent).toBe('Goals');
      } finally {
        media.restore();
      }
    });

    it('gives a sidebar item without an icon a fallback icon, but not its Drawer item', async () => {
      renderShell({ pages: [{ id: 'plain', label: 'Plain', href: '/plain' }], navOpen: true });
      const item = document.querySelector('[data-part="sidebar"] [data-part="item"]')!;
      expect(item.querySelector('svg')).not.toBeNull();
      expect(item.textContent).toBe('Plain');
      const drawer = await screen.findByRole('dialog', { name: 'Reports' });
      expect(within(drawer).getByRole('link', { name: 'Plain' }).querySelector('svg')).toBeNull();
    });

    it('phone: widening past 48rem closes the open Drawer and reports it', async () => {
      const media = mockMatchMedia();
      try {
        const onNavOpenChange = vi.fn();
        const { unmount } = renderShell({ onNavOpenChange });
        expect(media.listening(SIDEBAR)).toBe(0);
        const trigger = screen.getByRole('button', { name: 'Open navigation' });
        await interact(() => fireEvent.click(trigger));
        const drawer = await screen.findByRole('dialog', { name: 'Reports' });
        await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
        await interact(() => media.set(SIDEBAR, true));
        expect(onNavOpenChange).toHaveBeenLastCalledWith(false);
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
        await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
        expect(media.listening(SIDEBAR)).toBe(0);
        unmount();
      } finally {
        media.restore();
      }
    });

    it('phone: the mobile bar names its menu button and shows the current page', () => {
      renderShell({ current: 'forms', mobileActions: 'acme.com' });
      const bar = part(shell(), 'mobile-bar') as HTMLElement;
      expect(bar.tagName).toBe('HEADER');
      const trigger = within(bar).getByRole('button', { name: 'Open navigation' });
      expect(trigger.getAttribute('data-scope')).toBe('report-shell');
      expect(trigger.getAttribute('data-part')).toBe('nav-trigger');
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(trigger.getAttribute('data-variant')).toBe('ghost');
      expect(trigger.hasAttribute('data-icon-only')).toBe(true);
      expect(trigger.querySelector('svg')).not.toBeNull();
      expect(part(bar, 'title')?.textContent).toBe('Forms');
      expect(part(bar, 'mobile-actions')?.textContent).toBe('acme.com');
    });

    it('phone: the menu button opens the same navigation in a Drawer, closed by Escape', async () => {
      const onNavOpenChange = vi.fn();
      renderShell({ current: 'forms', onNavOpenChange });
      const trigger = screen.getByRole('button', { name: 'Open navigation' });
      trigger.focus();
      await interact(() => fireEvent.click(trigger));
      expect(onNavOpenChange).toHaveBeenLastCalledWith(true);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      const drawer = await screen.findByRole('dialog', { name: 'Reports' });
      const links = within(drawer).getAllByRole('link');
      expect(links.map((link) => link.textContent)).toEqual(sidebarLinks());
      expect(within(drawer).getByRole('link', { current: 'page' }).textContent).toBe('Forms');
      await waitFor(() => expect(drawer).toContainElement(document.activeElement as HTMLElement));
      await interact(() => fireEvent.keyDown(document.activeElement!, { key: 'Escape' }));
      expect(onNavOpenChange).toHaveBeenLastCalledWith(false);
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    it('phone: the open Drawer hides the page but never the Announcer', async () => {
      renderShell({ navOpen: true, current: 'forms' });
      await screen.findByRole('dialog', { name: 'Reports' });
      const app = shell().parentElement!;
      // Zag hides the rest of the page on the next frame.
      await waitFor(() => expect(app.closest('[aria-hidden="true"]')).not.toBeNull());
      const announcer = document.querySelector('.apui-announcer')!;
      expect(announcer.closest('[aria-hidden="true"], [inert]')).toBeNull();
      act(() => {
        announceFrom(part(shell(), 'busy') ?? shell(), 'Report updated.');
      });
      await waitFor(() =>
        expect(announcer.querySelector('[data-part="polite"]')?.textContent).toBe(
          'Report updated.',
        ),
      );
    });

    it('phone: following a link closes the Drawer; setting navOpen does not report', async () => {
      const onNavOpenChange = vi.fn();
      const { rerender } = renderShell({ navOpen: true, onNavOpenChange });
      const drawer = await screen.findByRole('dialog', { name: 'Reports' });
      const link = within(drawer).getByRole('link', { name: /Acquisition/ });
      // A router would take over; jsdom can't navigate.
      link.addEventListener('click', (event) => event.preventDefault());
      // A modified click opens a new tab: the Drawer stays open.
      await interact(() => fireEvent.click(link, { metaKey: true }));
      await interact(() => fireEvent.click(link, { ctrlKey: true }));
      expect(onNavOpenChange).not.toHaveBeenCalled();
      await interact(() => fireEvent.click(link));
      expect(onNavOpenChange).toHaveBeenCalledTimes(1);
      expect(onNavOpenChange).toHaveBeenLastCalledWith(false);
      rerender(
        <ReportShell pages={pages} navOpen={false} onNavOpenChange={onNavOpenChange}>
          C
        </ReportShell>,
      );
      rerender(
        <ReportShell pages={pages} navOpen onNavOpenChange={onNavOpenChange}>
          C
        </ReportShell>,
      );
      expect(
        screen.getByRole('button', { name: 'Open navigation' }).getAttribute('aria-expanded'),
      ).toBe('true');
      expect(onNavOpenChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('embedded', () => {
    const embedded = (props: Partial<ReportShellProps> = {}) =>
      renderShell({
        embedded: true,
        label: 'Analytics reports',
        current: 'forms',
        pageHeader: 'Analytics',
        globalBar: 'Global bar',
        notice: 'Still processing',
        ...props,
      });

    it('adds no sidebar, skip link, main landmark or mobile bar', () => {
      embedded({ brand: 'Analytics', footer: 'Olivia', collapsible: true });
      const root = shell();
      expect(root.hasAttribute('data-embedded')).toBe(true);
      expect(root.classList.contains('apui-app-shell')).toBe(false);
      expect(screen.queryByRole('main')).toBeNull();
      expect(screen.queryByRole('complementary')).toBeNull();
      expect(root.querySelector('[data-part="skip-link"]')).toBeNull();
      expect(part(root, 'mobile-bar')).toBeNull();
      expect(root.textContent).not.toContain('Olivia');
      const order = [...root.children].map((el) => el.getAttribute('data-part'));
      expect(order).toEqual(['page-header', 'credit', 'nav', 'global-bar', 'notice', 'content']);
      expect(document.querySelectorAll('.apui-announcer')).toHaveLength(1);
    });

    it('turns the navigation into underline links, utility pages at the end', () => {
      embedded();
      const nav = screen.getByRole('navigation', { name: 'Analytics reports' });
      expect(nav.getAttribute('data-part')).toBe('nav');
      const list = part(nav, 'nav-list')!;
      expect(list.tagName).toBe('UL');
      const links = [...list.querySelectorAll('[data-part="nav-link"]')];
      expect(links.map((link) => link.textContent)).toEqual([
        'Realtime',
        'Overview',
        'Acquisition',
        'Forms',
        'Goals',
      ]);
      expect(links.filter((link) => link.getAttribute('aria-current') === 'page')).toEqual([
        links[3],
      ]);
      const utility = part(nav, 'utility') as HTMLElement;
      expect(utility.previousElementSibling).toBe(list);
      const settings = within(utility).getByRole('link', { name: 'Settings' });
      expect(settings.getAttribute('href')).toBe('/analytics/settings');
      expect(settings.classList.contains('apui-button')).toBe(true);
      expect(settings.getAttribute('data-variant')).toBe('ghost');
      expect(settings.hasAttribute('data-icon-only')).toBe(true);
      expect(settings.querySelector('svg')).not.toBeNull();
    });

    it('renders a utility page without an icon as a text link button, with no tooltip', () => {
      embedded({
        pages: [
          { id: 'home', label: 'Home', href: '/home' },
          { id: 'settings', label: 'Settings', href: '/s', utility: true },
        ],
      });
      const utility = part(shell(), 'utility') as HTMLElement;
      const settings = within(utility).getByRole('link', { name: 'Settings' });
      expect(settings.textContent).toBe('Settings');
      expect(settings.hasAttribute('data-icon-only')).toBe(false);
      expect(settings.hasAttribute('aria-label')).toBe(false);
      expect(settings.classList.contains('apui-button')).toBe(true);
      expect(document.querySelector('.apui-tooltip')).toBeNull();
    });

    it('sets aria-busy on its own content part and swaps in the state', () => {
      const { rerender } = embedded({ state: 'loading' });
      expect(part(shell(), 'content')?.getAttribute('aria-busy')).toBe('true');
      rerender(
        <ReportShell pages={pages} embedded state="error" errorState="Couldn’t load">
          Page content
        </ReportShell>,
      );
      expect(part(shell(), 'content')).toBeNull();
      expect(part(shell(), 'state')?.textContent).toBe('Couldn’t load');
    });
  });

  it('renders every link through renderLink', () => {
    const renderLink = vi.fn(
      ({ children, ref: _ref, ...props }: ReportShellLinkProps): ReactElement => (
        <a {...props} data-router="">
          {children}
        </a>
      ),
    );
    const { rerender } = renderShell({ current: 'forms', renderLink });
    expect(document.querySelectorAll('[data-part="sidebar"] [data-router]')).toHaveLength(6);
    rerender(
      <ReportShell pages={pages} embedded current="forms" renderLink={renderLink}>
        C
      </ReportShell>,
    );
    expect(document.querySelectorAll('[data-part="nav-link"][data-router]')).toHaveLength(5);
    expect(
      document.querySelector('[data-part="utility"] [data-router]')?.getAttribute('aria-label'),
    ).toBe('Settings');
  });

  it('has the Announcer built in, and a re-render never empties it mid-sentence', async () => {
    vi.useFakeTimers();
    const { rerender } = renderShell({ state: 'refreshing' });
    act(() => {
      announceFrom(part(shell(), 'busy')!, 'Report updating.');
    });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    const polite = () =>
      document.querySelector('[data-scope="announcer"][data-part="polite"]')!.textContent;
    expect(polite()).toBe('Report updating.');
    rerender(
      <ReportShell pages={pages} groups={groups} state="ready">
        New content
      </ReportShell>,
    );
    expect(polite()).toBe('Report updating.');
  });

  it('forwards the ref and merges classes per part', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ReportShell
        ref={ref}
        pages={pages}
        current="forms"
        className="host"
        globalBar="Bar"
        classes={{ root: 'r', content: 'c', globalBar: 'g', credit: 'cr', announcer: 'an' }}
      >
        C
      </ReportShell>,
    );
    expect(ref.current?.classList.contains('apui-report-shell')).toBe(true);
    expect(ref.current?.classList.contains('r')).toBe(true);
    expect(ref.current?.classList.contains('host')).toBe(true);
    expect(ref.current?.querySelector('[data-part="content"]')?.className).toBe('c');
    expect(part(ref.current!, 'global-bar')?.className).toBe('g');
    expect(part(ref.current!, 'credit')?.className).toBe('cr');
    expect(document.querySelector('.apui-announcer')?.className).toBe('apui-announcer an');
  });
});

describe('ReportShell translation', () => {
  it('translates its built-in text and keeps explicit props', () => {
    render(
      <TranslationProvider
        locale="es"
        messages={{
          Reports: 'Informes',
          'Skip to main content': 'Saltar al contenido principal',
          'Collapse sidebar': 'Contraer la barra lateral',
          'Open navigation': 'Abrir la navegación',
          'Report updating': 'Actualizando el informe',
          'Provided by {package}': 'Proporcionado por {package}',
        }}
      >
        <ReportShell pages={pages} current="forms" state="refreshing" collapsible>
          Contenido
        </ReportShell>
      </TranslationProvider>,
    );
    expect(screen.getByRole('complementary', { name: 'Informes' })).toBeTruthy();
    expect(screen.getByText('Saltar al contenido principal')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Contraer la barra lateral' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Abrir la navegación' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Actualizando el informe' })).toBeTruthy();
    expect(part(shell(), 'credit')?.textContent).toBe('Proporcionado por artisanpack-ui/forms');
  });
});
