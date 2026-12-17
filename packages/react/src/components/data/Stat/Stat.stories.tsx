import { formatDelta, formatNumber } from '@artisanpack-ui/behavior';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { Stat } from './Stat';

const meta: Meta<typeof Stat> = {
  title: 'Data Display/Stat',
  component: Stat,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A single headline number with its label, change and context. The change is an arrow and text, never color alone. Lay stats out with Grid and emphasize at most one.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    trend: { control: 'select', options: [undefined, 'up', 'down', 'flat'] },
    sentiment: { control: 'select', options: [undefined, 'positive', 'negative', 'neutral'] },
    deltaState: { control: 'select', options: ['value', 'new', 'missing'] },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'accent', 'neutral', 'success', 'warning', 'error', 'info'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Stat>;

export const Default: Story = {
  args: {
    label: 'Total revenue',
    value: '7,415,644',
    icon: 'wallet',
    color: 'info',
    change: -5.4,
    description: 'vs last month',
  },
};

export const Row: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
      <Stat
        label="Total income"
        value="$348,261"
        icon="wallet"
        color="primary"
        change={10.9}
        description="vs last month"
        emphasis
      />
      <Stat
        label="Profit"
        value="$15,708.98"
        icon="trending-up"
        color="success"
        change={8.1}
        description="vs last month"
      />
      <Stat label="Conversion" value="10.87" unit="%" change={2.5} description="vs last month" />
    </div>
  ),
};

export const SizesAndBare: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'start' }}>
      <Stat size="sm" label="Properties visits" value="721K" change={11} />
      <Stat label="Deals completed" value="1,156" change={11} />
      <Stat size="lg" label="Amount invested" value="367K" change={11} />
      <Stat
        size="sm"
        bare
        label="Hours listened"
        value="34.6"
        delta="6.2 hrs"
        trend="up"
        description="this week"
      />
    </div>
  ),
};

/** trend sets the arrow and sentiment the color: bounce rate going down is positive. */
export const SentimentNewAndMissing: Story = {
  render: () => {
    const bounce = formatDelta(0.413, 0.439, { kind: 'points', goodWhen: 'down' });
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 16 }}>
        <Stat
          label="Visitors"
          value="18,240"
          delta="12.4%"
          trend="up"
          description="vs previous 28 days"
        />
        <Stat
          label="Bounce rate"
          value="41.3%"
          delta={bounce.text}
          trend={bounce.trend ?? undefined}
          sentiment={bounce.sentiment}
          description="vs previous 28 days"
        />
        <Stat
          label="Goal completions"
          value="312"
          deltaState="new"
          description="vs previous 28 days"
        />
        <Stat
          label="Scroll depth"
          value="62%"
          deltaState="missing"
          description="vs previous 28 days"
        />
      </div>
    );
  },
};

function LiveStat() {
  const [visitors, setVisitors] = useState(37);
  useEffect(() => {
    const timer = setInterval(
      () => setVisitors((count) => Math.max(0, count + Math.round(Math.random() * 40 - 20))),
      2000,
    );
    return () => clearInterval(timer);
  }, []);
  return <Stat label="Visitors right now" value={formatNumber(visitors)} live bare />;
}

/**
 * live keeps the value's box at its widest and crossfades a new number in
 * place, instantly under reduced motion. It announces nothing.
 */
export const Live: Story = {
  render: () => <LiveStat />,
};
