import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  groupTimelineSessions,
  Timeline,
  TimelineItem,
  type TimelineSessionInput,
} from './Timeline';

const meta: Meta<typeof Timeline> = {
  title: 'Data Display/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Events in order, each with an icon or dot marker. Compose it from TimelineItem children, or pass the same events as items. For steps still to come, use Steps.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['icon', 'dot', 'sessions'] },
    headingLevel: { control: 'select', options: [2, 3, 4, 5, 6] },
  },
};

export default meta;
type Story = StoryObj<typeof Timeline>;

export const ActivityFeed: Story = {
  render: (args) => (
    <div style={{ maxWidth: 460 }}>
      <Timeline {...args} label="Activity">
        <TimelineItem
          icon="circle-check"
          color="success"
          time="2h ago"
          datetime="2026-11-12T08:00"
          description="Phoenix Baker accepted $248,000."
        >
          <strong>Offer accepted</strong> on Lakeview Lofts
        </TimelineItem>
        <TimelineItem
          icon="message-square"
          time="5h ago"
          card="Can we move the viewing to Thursday at 11:00? The tenant is out until then."
        >
          <strong>Olivia Rhye</strong> commented
        </TimelineItem>
        <TimelineItem
          icon="circle-alert"
          color="error"
          time="Dec 28"
          description="Card ending 4242"
        >
          <strong>Payment declined</strong> for ARKG
        </TimelineItem>
        <TimelineItem icon="house" color="primary" time="Dec 13" title="Listing published" />
      </Timeline>
    </div>
  ),
};

export const DotsFromData: Story = {
  args: {
    variant: 'dot',
    label: 'Shipping history',
    items: [
      { title: 'Delivered', time: 'Nov 7, 14:02', color: 'success' },
      { title: 'Out for delivery', time: 'Nov 7, 08:15', color: 'primary' },
      { title: 'Arrived at Barcelona hub', time: 'Nov 6, 22:40' },
      { title: 'Shipped from Madrid', time: 'Nov 6, 09:10' },
    ],
    style: { maxWidth: 360 },
  },
};

const sessions: TimelineSessionInput[] = [
  {
    id: 's1',
    start: '2026-12-14T19:40:00Z',
    end: '2026-12-14T19:52:00Z',
    device: { key: 'desktop', label: 'Desktop · Chrome · macOS', icon: 'monitor' },
    badge: { label: 'Signup · $240', icon: 'circle-check', color: 'success' },
    meta: ['Source: Email · newsletter', { label: 'Landing:', value: '/pricing' }, '6 page views'],
    events: [
      { id: 'a', time: '2026-12-14T19:40:00Z', title: 'Page view /pricing', icon: 'eye' },
      { id: 'b', time: '2026-12-14T19:44:00Z', title: 'Event plan_toggle', icon: 'target' },
      {
        id: 'c',
        time: '2026-12-14T19:51:00Z',
        title: 'Goal completed: Signup ($240)',
        icon: 'circle-check',
      },
    ],
  },
  {
    id: 's2',
    start: '2026-12-14T14:12:00Z',
    end: '2026-12-14T14:15:00Z',
    device: { key: 'mobile', label: 'Mobile · Safari · iOS', icon: 'smartphone' },
    meta: ['Source: Direct', { label: 'Landing:', value: '/' }, '2 page views'],
  },
  {
    id: 's3',
    start: '2026-12-13T03:04:00Z',
    end: '2026-12-13T03:10:00Z',
    device: { key: 'tablet', label: 'Tablet · Safari · iPadOS', icon: 'tablet' },
    linked: true,
    meta: [
      'Source: Social · linkedin.com',
      { label: 'Landing:', value: '/blog/privacy-first-analytics' },
      '3 page views',
    ],
  },
];

export const Sessions: Story = {
  args: {
    variant: 'sessions',
    label: 'Sessions',
    headingLevel: 3,
    days: groupTimelineSessions(sessions, { locale: 'en-US', timeZone: 'America/Chicago' }),
    style: { maxWidth: 560 },
  },
};

export const SessionsRtl: Story = {
  args: Sessions.args,
  render: (args) => (
    <div dir="rtl">
      <Timeline {...args} />
    </div>
  ),
};
