import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navbar } from '../../navigation/Navbar/Navbar';
import { SegmentedControl } from './SegmentedControl';

const visibility = [
  { value: 'pinned', label: 'Pinned' },
  { value: 'daily', label: 'Daily' },
  { value: 'none', label: 'None' },
  { value: 'weekly', label: 'Weekly', disabled: true },
];

const densities = [
  { value: 'compact', label: 'Compact', icon: 'list' },
  { value: 'default', label: 'Default', icon: 'layout-grid' },
  { value: 'comfortable', label: 'Comfortable', icon: 'square' },
];

const meta: Meta<typeof SegmentedControl> = {
  title: 'Form/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Chooses one setting from two to five short options as joined segments on a track. A radio group of native radios: one tab stop, arrow keys that follow the text direction, and a value that submits with a form. Use Tabs to switch panels and RadioGroup for options with descriptions.',
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: {
    label: 'Show on dashboard',
    hint: 'Pinned widgets stay at the top.',
    options: visibility,
    defaultValue: 'daily',
  },
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const Default: Story = {};

export const Controlled: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<string | number>('daily');
    return (
      <div style={{ display: 'grid', gap: 8 }}>
        <SegmentedControl
          {...args}
          defaultValue={undefined}
          value={value}
          onValueChange={setValue}
        />
        <span>Chosen: {value}</span>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <SegmentedControl size="sm" label="Density" options={densities} defaultValue="default" />
      <SegmentedControl label="Density" options={densities} defaultValue="default" />
      <SegmentedControl size="lg" label="Density" options={densities} defaultValue="default" />
      <SegmentedControl fullWidth label="Density" options={densities} defaultValue="default" />
    </div>
  ),
};

export const InvalidAndDisabled: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <SegmentedControl
        required
        label="Show on dashboard"
        options={visibility.slice(0, 3)}
        error="Choose when to show it."
      />
      <SegmentedControl
        disabled
        label="Show on dashboard"
        options={visibility}
        defaultValue="daily"
      />
    </div>
  ),
};

export const OnGlass: Story = {
  render: () => (
    <div
      style={{
        position: 'relative',
        padding: 24,
        backgroundImage:
          'linear-gradient(135deg, oklch(0.62 0.17 250), oklch(0.7 0.15 150) 50%, oklch(0.75 0.16 60))',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, background: 'var(--apui-backdrop-scrim)' }} />
      <Navbar
        surface="glass-subtle"
        style={{ position: 'relative' }}
        brand="Reports"
        actions={
          <SegmentedControl
            hideLabel
            label="Range"
            options={[
              { value: '7d', label: '7 days' },
              { value: '28d', label: '28 days' },
              { value: '90d', label: '90 days' },
            ]}
            defaultValue="28d"
          />
        }
      />
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <SegmentedControl label="Show on dashboard" options={visibility} defaultValue="pinned" />
    </div>
  ),
};
