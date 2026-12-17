import { createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { expectReactParity } from '@artisanpack-ui/testing/react';
import {
  groupTimelineSessions,
  Timeline,
  TimelineItem,
  type TimelineProps,
  type TimelineSessionInput,
} from '../../components/data/Timeline/Timeline';
import { TranslationProvider } from '../../i18n/translator';

const declaredProps: (keyof TimelineProps)[] = [
  'items',
  'variant',
  'days',
  'headingLevel',
  'linkedLabel',
  'label',
  'classes',
];

describe('Timeline', () => {
  it('matches the design-system manifest', async () => {
    await expectReactParity(Timeline, 'Timeline', {
      declared: { props: declaredProps, events: [] },
    });
  });

  it('composes an ordered list from TimelineItem children', () => {
    const { container } = render(
      <Timeline label="Activity">
        <TimelineItem
          icon="circle-check"
          color="success"
          time="2h ago"
          datetime="2026-11-12T08:00"
          description="Phoenix Baker accepted $248,000."
        >
          <strong>Offer accepted</strong> on Lakeview Lofts
        </TimelineItem>
        <TimelineItem title="Listing published" time="Dec 13" />
      </Timeline>,
    );
    const list = screen.getByRole('list', { name: 'Activity' });
    expect(list.className).toBe('apui-timeline');
    expect(list.getAttribute('data-variant')).toBe('icon');
    const items = container.querySelectorAll('li[data-scope="timeline"][data-part="item"]');
    expect(items).toHaveLength(2);
    expect([...items[0]!.children].map((el) => el.getAttribute('data-part'))).toEqual([
      'marker',
      'head',
      'body',
    ]);
    const marker = items[0]!.querySelector('[data-part="marker"]')!;
    expect(marker.getAttribute('data-color')).toBe('success');
    expect(marker.getAttribute('aria-hidden')).toBe('true');
    expect(marker.querySelector('svg')).not.toBeNull();
    expect(items[0]!.querySelector('[data-part="head"] > strong')).toHaveTextContent(
      'Offer accepted',
    );
    expect(items[0]!.querySelector('time[data-part="time"]')!.getAttribute('datetime')).toBe(
      '2026-11-12T08:00',
    );
    const plain = items[1]!.querySelector('[data-part="marker"]')!;
    expect(plain.hasAttribute('data-color')).toBe(false);
    expect(plain.childNodes).toHaveLength(0);
  });

  it('renders items before composed children, with dots and cards', () => {
    const { container } = render(
      <Timeline
        variant="dot"
        items={[
          { title: 'Delivered', time: 'Nov 7', color: 'success' },
          { title: 'Olivia commented', card: 'Thursday at 11?', icon: 'message-square' },
        ]}
      >
        <TimelineItem title="Shipped" />
      </Timeline>,
    );
    expect(container.querySelector('ol')!.getAttribute('data-variant')).toBe('dot');
    expect(
      [...container.querySelectorAll('[data-part="head"]')].map(
        (head) => head.firstChild!.textContent,
      ),
    ).toEqual(['Delivered', 'Olivia commented', 'Shipped']);
    expect(container.querySelector('[data-part="card"]')).toHaveTextContent('Thursday at 11?');
    expect(container.querySelector('time')!.hasAttribute('datetime')).toBe(false);
  });

  it('passes classes to every item, and forwards refs', () => {
    const ref = createRef<HTMLOListElement>();
    const itemRef = createRef<HTMLLIElement>();
    const { container } = render(
      <Timeline ref={ref} classes={{ root: 'r', item: 'i', time: 't' }}>
        <TimelineItem ref={itemRef} title="A" time="now" />
      </Timeline>,
    );
    expect(ref.current!.className).toBe('apui-timeline r');
    expect(itemRef.current!.className).toBe('i');
    expect(container.querySelector('time')!.className).toBe('t');
  });
});

const sessions: TimelineSessionInput[] = [
  {
    id: 's1',
    start: '2026-12-14T19:40:00Z',
    end: '2026-12-14T19:52:00Z',
    device: { key: 'desktop', label: 'Desktop · Chrome · macOS', icon: 'monitor' },
    badge: { label: 'Signup · $240', icon: 'circle-check', color: 'success' },
    meta: ['Source: Email · newsletter', { label: 'Landing:', value: '/pricing' }],
    events: [
      { id: 'b', time: '2026-12-14T19:51:00Z', title: 'Goal completed: Signup', icon: 'target' },
      { id: 'a', time: '2026-12-14T19:40:00Z', title: 'Page view /pricing', icon: 'eye' },
    ],
  },
  {
    id: 's0',
    start: '2026-12-14T14:12:00Z',
    end: '2026-12-14T14:15:00Z',
    device: { key: 'desktop', label: 'Desktop · Chrome · macOS', icon: 'monitor' },
  },
  {
    id: 's2',
    start: '2026-12-14T16:00:00Z',
    end: '2026-12-14T16:05:00Z',
    device: { key: 'mobile', label: 'Mobile · Safari · iOS', icon: 'smartphone' },
  },
  {
    id: 's3',
    start: '2026-12-13T03:04:00Z',
    end: '2026-12-13T03:10:00Z',
    device: { key: 'mobile', label: 'Mobile · Safari · iOS', icon: 'smartphone' },
    linked: true,
    meta: [{ label: 'Landing:', value: '/blog/privacy-first-analytics' }],
  },
];

const days = groupTimelineSessions(sessions, { locale: 'en-US', timeZone: 'America/Chicago' });
const parts = (root: ParentNode, part: string) => [
  ...root.querySelectorAll<HTMLElement>(`[data-scope="timeline"][data-part="${part}"]`),
];

describe('Timeline sessions', () => {
  it('groups sessions by day, then device, newest first, with headings', () => {
    const { container } = render(<Timeline variant="sessions" days={days} label="Sessions" />);
    const list = screen.getByRole('list', { name: 'Sessions' });
    expect(list.getAttribute('data-variant')).toBe('sessions');
    const dayItems = parts(container, 'day');
    expect(dayItems).toHaveLength(2);
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((heading) => heading.textContent)).toEqual([
      'Monday, December 14, 2026',
      'Saturday, December 12, 2026',
    ]);
    expect(headings[0]!.querySelector('time')!.getAttribute('datetime')).toBe('2026-12-14');
    // The first day: the desktop's newest session is newer than the phone's.
    const devices = parts(dayItems[0]!, 'device');
    expect(devices.map((device) => parts(device, 'deviceLabel')[0]!.textContent)).toEqual([
      'Desktop · Chrome · macOS',
      'Mobile · Safari · iOS',
    ]);
    expect(parts(devices[0]!, 'rail')[0]!.getAttribute('aria-hidden')).toBe('true');
    expect(parts(devices[0]!, 'rail')[0]!.querySelector('svg')).not.toBeNull();
    const desktopSessions = parts(devices[0]!, 'session');
    expect(desktopSessions).toHaveLength(2);
    // Intl spaces the range with narrow no-break spaces.
    expect(parts(desktopSessions[0]!, 'sessionTime')[0]!.textContent!.replace(/\s/g, ' ')).toBe(
      '1:40 – 1:52 PM',
    );
    expect(parts(desktopSessions[0]!, 'sessionTime')[0]!.getAttribute('datetime')).toBe(
      '2026-12-14T19:40:00.000Z',
    );
    // Events oldest first, with their icons hidden.
    const events = parts(desktopSessions[0]!, 'event');
    expect(events.map((event) => parts(event, 'eventTitle')[0]!.textContent)).toEqual([
      'Page view /pricing',
      'Goal completed: Signup',
    ]);
    expect(parts(events[0]!, 'eventIcon')[0]!.getAttribute('aria-hidden')).toBe('true');
    // No events, no meta: no empty lists.
    expect(parts(desktopSessions[1]!, 'eventList')).toHaveLength(0);
    expect(parts(desktopSessions[1]!, 'sessionMeta')).toHaveLength(0);
  });

  it('renders the badge, the meta facts and a labeled value in a bdi', () => {
    const { container } = render(<Timeline variant="sessions" days={days} />);
    const session = parts(container, 'session')[0]!;
    const badge = parts(session, 'sessionBadge')[0]!;
    expect(badge.className).toBe('apui-badge');
    expect(badge.getAttribute('data-variant')).toBe('soft');
    expect(badge.getAttribute('data-color')).toBe('success');
    expect(badge.getAttribute('data-size')).toBe('sm');
    expect(badge).toHaveTextContent('Signup · $240');
    const facts = parts(session, 'metaItem');
    expect(facts.map((fact) => fact.textContent)).toEqual([
      'Source: Email · newsletter',
      'Landing: /pricing',
    ]);
    expect(facts[0]!.querySelector('bdi')).toBeNull();
    expect(facts[1]!.querySelector('bdi')!.textContent).toBe('/pricing');
  });

  it('dashes and labels a linked session, with a translated default', () => {
    const { container, rerender } = render(<Timeline variant="sessions" days={days} />);
    const linkedSession = parts(container, 'session').find((session) =>
      session.hasAttribute('data-linked'),
    )!;
    expect(linkedSession).toBeDefined();
    const linked = parts(linkedSession, 'linked')[0]!;
    expect(linked).toHaveTextContent('Before sign-in · linked');
    expect(linked.getAttribute('data-variant')).toBe('outline');
    expect(linked.getAttribute('data-color')).toBe('neutral');
    expect(linked.querySelector('svg')).not.toBeNull();
    expect(parts(container, 'linked')).toHaveLength(1);

    rerender(
      <TranslationProvider
        locale="fr"
        messages={{ 'Before sign-in · linked': 'Avant la connexion · lié' }}
      >
        <Timeline variant="sessions" days={days} />
      </TranslationProvider>,
    );
    expect(parts(container, 'linked')[0]).toHaveTextContent('Avant la connexion · lié');
    rerender(<Timeline variant="sessions" days={days} linkedLabel="Linked visit" />);
    expect(parts(container, 'linked')[0]).toHaveTextContent('Linked visit');
  });

  it('sets the day heading level, and ignores items and children', () => {
    render(
      <Timeline variant="sessions" days={days} headingLevel={2} items={[{ title: 'Not shown' }]}>
        <TimelineItem title="Also not shown" />
      </Timeline>,
    );
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);
    expect(screen.queryByText('Not shown')).toBeNull();
    expect(screen.queryByText('Also not shown')).toBeNull();
  });

  it('renders every value as text', () => {
    const evil = groupTimelineSessions(
      [
        {
          id: 'x',
          start: '2026-12-14T19:40:00Z',
          device: { label: '<img src=x onerror=alert(1)>' },
          meta: [{ label: 'Landing:', value: '<script>alert(1)</script>' }],
          events: [{ time: '2026-12-14T19:40:00Z', title: '<b>bold</b>' }],
        },
      ],
      { locale: 'en-US', timeZone: 'UTC' },
    );
    const { container } = render(<Timeline variant="sessions" days={evil} />);
    expect(container.querySelector('img, script, b')).toBeNull();
    expect(parts(container, 'deviceLabel')[0]!.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(parts(container, 'eventTitle')[0]!.textContent).toBe('<b>bold</b>');
  });

  it('keeps paths left to right in an RTL page and the same structure', () => {
    const { container } = render(
      <div dir="rtl" lang="ar">
        <Timeline variant="sessions" days={days} label="الجلسات" />
      </div>,
    );
    const list = within(container).getByRole('list', { name: 'الجلسات' });
    expect(parts(list, 'day')).toHaveLength(2);
    // Isolated values keep their own direction inside the RTL sentence.
    const landing = parts(list, 'metaItem').find((fact) => fact.querySelector('bdi'))!;
    expect(landing.querySelector('bdi')!.textContent).toBe('/pricing');
    // The rail is drawn by the stylesheet from the inline start: nothing in
    // the markup is positioned left or right.
    expect(container.querySelector('[style]')).toBeNull();
  });

  it('passes classes to the session parts', () => {
    const { container } = render(
      <Timeline
        variant="sessions"
        days={days}
        classes={{ day: 'd', session: 's', sessionBadge: 'b', linked: 'l', eventTitle: 'e' }}
      />,
    );
    expect(parts(container, 'day')[0]!.className).toBe('d');
    expect(parts(container, 'session')[0]!.className).toBe('s');
    expect(parts(container, 'sessionBadge')[0]!.className).toBe('apui-badge b');
    expect(parts(container, 'linked')[0]!.className).toBe('apui-badge l');
    expect(parts(container, 'eventTitle')[0]!.className).toBe('e');
  });
});
