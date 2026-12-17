import type { Meta, StoryObj } from '@storybook/react-vite';
import { RestrictedValue } from './RestrictedValue';

const meta: Meta<typeof RestrictedValue> = {
  title: 'Feedback/RestrictedValue',
  component: RestrictedValue,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Says that a value is hidden from this viewer and what would show it. It never carries the hidden value: the server mustn't send what the viewer can't see. Use one per view, never one per row.",
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: ['inline', 'notice'] },
  },
};

export default meta;
type Story = StoryObj<typeof RestrictedValue>;

export const Default: Story = {
  args: {},
};

export const Inline: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 4, justifyItems: 'start' }}>
      <strong style={{ fontFamily: 'var(--apui-font-family-mono)' }}>u_7f3a91c2</strong>
      <RestrictedValue {...args}>
        Name and email need the &quot;View user-level data&quot; ability
      </RestrictedValue>
    </div>
  ),
};

export const Notice: Story = {
  args: {
    variant: 'notice',
    text: 'Names and emails are hidden. Viewing them needs the "View user-level data" ability; a site owner can grant it.',
  },
};

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" lang="ar" style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <RestrictedValue {...args}>
        يتطلب الاسم والبريد الإلكتروني صلاحية &quot;عرض بيانات المستخدم&quot;
      </RestrictedValue>
      <RestrictedValue {...args} variant="notice">
        الأسماء ورسائل البريد الإلكتروني مخفية. يمكن لمالك الموقع منح الصلاحية.
      </RestrictedValue>
    </div>
  ),
};
