import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FunnelChart } from './FunnelChart';

const meta: Meta<typeof FunnelChart> = {
  title: 'Data Display/FunnelChart',
  component: FunnelChart,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Where people drop off between the steps of a flow: step rows (a real table, the default), stepped bars, or small multiples by group. Drop-offs, coverage markers and group headers are buttons for the app to open a panel or filter by.',
      },
    },
  },
  argTypes: {
    layout: { control: 'select', options: ['rows', 'bars'] },
    notation: { control: 'select', options: ['standard', 'compact'] },
  },
};

export default meta;
type Story = StoryObj<typeof FunnelChart>;

const steps = [
  { label: 'Viewed pricing', value: 4820, description: 'Page view', time: '4 min' },
  {
    label: 'Started signup',
    value: 1930,
    description: 'Event',
    time: '18 min',
    coverage: '62%',
    coverageLabel:
      'Steps on different days count only for full-consent visitors (62% of traffic). Show details',
  },
  { label: 'Verified email', value: 1210, description: 'Event', time: '1 d 2 h' },
  { label: 'Signup', value: 604, description: 'Event' },
];

function RowsDemo() {
  const [dropOff, setDropOff] = useState<number | null>(null);
  return (
    <>
      <FunnelChart
        title="Steps and drop-off"
        description="Visitors who reached each step within 7 days of step 1"
        steps={steps}
        strings={{ value: 'Visitors' }}
        onDropOffSelect={({ index }) => setDropOff(index)}
      />
      {dropOff !== null ? <p>Where people went after step {dropOff + 1}</p> : null}
    </>
  );
}

export const Rows: Story = { render: () => <RowsDemo /> };

export const Bars: Story = {
  args: {
    layout: 'bars',
    title: 'Signup funnel',
    steps: [
      { label: 'Viewed pricing', value: 4820 },
      { label: 'Started signup', value: 1930 },
      { label: 'Verified email', value: 1210 },
      { label: 'First report', value: 604 },
    ],
    tabular: true,
  },
};

function GroupsDemo() {
  const [device, setDevice] = useState<string | null>(null);
  return (
    <>
      <FunnelChart
        title="Funnel by device"
        steps={steps.map(({ label, value }) => ({ label, value }))}
        groups={[
          { name: 'Desktop', values: [2650, 1190, 790, 430] },
          { name: 'Mobile', values: [1960, 660, 370, 150] },
          { name: 'Tablet', values: [210, 80, 50, 24] },
        ]}
        onGroupSelect={({ name }) => setDevice(name)}
      />
      <p>Filtered by: {device ?? 'nothing'}</p>
    </>
  );
}

export const Groups: Story = { render: () => <GroupsDemo /> };
