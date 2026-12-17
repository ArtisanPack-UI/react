import type { ReportPage } from '@artisanpack-ui/behavior';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from '../../feedback/Alert/Alert';
import { EmptyState } from '../../feedback/EmptyState/EmptyState';
import { ErrorState } from '../../feedback/ErrorState/ErrorState';
import { Button } from '../../form/Button/Button';
import { Card } from '../Card/Card';
import { PageHeader } from '../PageHeader/PageHeader';
import { ReportShell } from './ReportShell';

const pages: ReportPage[] = [
  { id: 'overview', label: 'Overview', href: '#overview', icon: 'house' },
  { id: 'realtime', label: 'Realtime', href: '#realtime', icon: 'activity' },
  {
    id: 'acquisition',
    label: 'Acquisition',
    href: '#acquisition',
    icon: 'trending-up',
    group: 'reports',
    order: 10,
  },
  // Registered by artisanpack-ui/forms.
  {
    id: 'forms',
    label: 'Forms',
    href: '#forms',
    icon: 'file-text',
    group: 'reports',
    package: 'artisanpack-ui/forms',
  },
  { id: 'goals', label: 'Goals', href: '#goals', icon: 'target', group: 'conversions' },
  { id: 'settings', label: 'Settings', href: '#settings', icon: 'settings', utility: true },
];

const bar = <Card>GlobalBar: site · Last 28 days · vs previous period · filters</Card>;

const content = (
  <div style={{ display: 'grid', gap: 12 }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
      <Card>Visitors</Card>
      <Card>Views</Card>
      <Card>Submissions</Card>
    </div>
    <Card style={{ blockSize: 150 }}>Chart</Card>
  </div>
);

const meta: Meta<typeof ReportShell> = {
  title: 'Layout/ReportShell',
  component: ReportShell,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The frame for report pages: AppShell with a navigation built from a page registry, the GlobalBar and PageHeader slots, page-scale states and the built-in Announcer. Resize the canvas: icons only from 48rem to 64rem, a mobile bar with a navigation Drawer under 48rem.',
      },
    },
  },
  argTypes: {
    state: {
      control: 'select',
      options: ['ready', 'loading', 'refreshing', 'stale', 'empty', 'error'],
    },
  },
  args: {
    pages,
    groups: [
      { id: 'reports', label: 'Reports' },
      { id: 'conversions', label: 'Conversions' },
    ],
    current: 'forms',
    label: 'Analytics',
    brand: 'Analytics',
    footer: 'Olivia Rhye',
    collapsible: true,
    globalBar: bar,
    pageHeader: (
      <PageHeader
        title="Forms"
        description="Views, starts and submissions for every form on acme.com."
        actions={
          <Button variant="outline" color="neutral" size="sm">
            Export
          </Button>
        }
      />
    ),
    mobileActions: (
      <Button variant="outline" color="neutral" size="sm">
        acme.com
      </Button>
    ),
    emptyState: <EmptyState variant="no-results" title="No visits in this range" />,
    errorState: <ErrorState title="This report couldn’t load" />,
    style: { minBlockSize: '560px' },
    children: content,
  },
};

export default meta;
type Story = StoryObj<typeof ReportShell>;

export const Standalone: Story = {};

export const Refreshing: Story = { args: { state: 'refreshing' } };

export const Stale: Story = {
  args: {
    state: 'stale',
    notice: (
      <Alert color="info" title="Still processing the last hour">
        Numbers after 1:00 pm will rise by up to 10% as events finish processing.
      </Alert>
    ),
  },
};

export const Empty: Story = { args: { state: 'empty' } };

export const Failed: Story = { args: { state: 'error' } };

export const Embedded: Story = {
  args: {
    embedded: true,
    current: 'overview',
    label: 'Analytics reports',
    pageHeader: (
      <PageHeader title="Analytics" description="Overview of acme.com for the selected period." />
    ),
  },
  render: (args) => (
    <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 16, padding: 16 }}>
      <Card>Host admin</Card>
      <ReportShell {...args} />
    </div>
  ),
};
