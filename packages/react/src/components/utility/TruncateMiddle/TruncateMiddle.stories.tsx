import type { Meta, StoryObj } from '@storybook/react-vite';
import { TruncateMiddle } from './TruncateMiddle';

const meta: Meta<typeof TruncateMiddle> = {
  title: 'Utility/TruncateMiddle',
  component: TruncateMiddle,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Cuts a long path or title in the middle, so its folder and its slug both stay readable. The whole value is the accessible name, once, and shows in a tooltip while it’s cut.',
      },
    },
  },
  argTypes: {
    kind: { control: 'select', options: ['path', 'text'] },
    placement: { control: 'select', options: ['top', 'bottom'] },
  },
  args: { value: '/blog/2026/11/how-we-measure-engaged-time-without-cookies' },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: 260, resize: 'horizontal', overflow: 'auto', padding: 8 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof TruncateMiddle>;

export const Path: Story = {};

export const Title: Story = {
  args: {
    kind: 'text',
    end: 20,
    value: 'How we measure engaged time without cookies, and why it matters',
  },
};

export const InALink: Story = {
  render: (args) => (
    <a href="#pages">
      <TruncateMiddle {...args} />
    </a>
  ),
};

export const ShortValue: Story = { args: { value: '/pricing' } };

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" lang="ar">
      <TruncateMiddle {...args} />
    </div>
  ),
};
