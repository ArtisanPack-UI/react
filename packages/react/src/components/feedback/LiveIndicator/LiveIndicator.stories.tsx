import type { Meta, StoryObj } from '@storybook/react-vite';
import { LiveIndicator } from './LiveIndicator';

const meta: Meta<typeof LiveIndicator> = {
  title: 'Feedback/LiveIndicator',
  component: LiveIndicator,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A dot and one line for a view that updates on its own. The text always names the state; each pause, failure and resume is announced once through the page’s Announcer, never by the indicator itself.',
      },
    },
  },
  argTypes: {
    state: { control: 'select', options: ['live', 'paused', 'hidden', 'updating', 'error'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  args: { updatedAt: Date.now() - 3_000 },
};

export default meta;
type Story = StoryObj<typeof LiveIndicator>;

export const Default: Story = {};

export const States: Story = {
  render: () => {
    const now = Date.now();
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
        <LiveIndicator updatedAt={now - 3_000} />
        <LiveIndicator state="updating" />
        <LiveIndicator state="paused" updatedAt={now - 120_000} />
        <LiveIndicator state="hidden" />
        <LiveIndicator state="error" updatedAt={now - 45_000} retryIn={10} />
        <LiveIndicator size="sm" updatedAt={now - 3_000} />
      </div>
    );
  },
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <LiveIndicator locale="ar" updatedAt={Date.now() - 3_000} />
    </div>
  ),
};
