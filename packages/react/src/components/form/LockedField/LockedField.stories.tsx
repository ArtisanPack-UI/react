import type { Meta, StoryObj } from '@storybook/react-vite';
import { LockedField } from './LockedField';

const meta: Meta<typeof LockedField> = {
  title: 'Form/LockedField',
  component: LockedField,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "A setting the app's config fixes, shown where it would be edited: the value in a read-only input (focusable, never submitted), a Set in config badge, and why it can't be changed here. The lock is presentation only: the server must still refuse a change to a setting the config fixes.",
      },
    },
  },
  argTypes: {
    size: { control: 'select', options: ['sm', 'md'] },
  },
};

export default meta;
type Story = StoryObj<typeof LockedField>;

export const Default: Story = {
  args: {
    label: 'Tenant resolver',
    value: 'Domain',
    file: 'config/analytics.php',
    source: 'analytics.tenancy.resolver',
  },
};

export const KeyOnly: Story = {
  args: {
    label: 'Keep raw events for',
    value: '13 months',
    source: 'analytics.retention.events',
  },
};

export const CustomReason: Story = {
  args: {
    label: 'Global Privacy Control',
    value: 'Always honored',
    badge: false,
    reason: "Analytics always honors Global Privacy Control, so it can't be turned off.",
  },
};

export const Small: Story = {
  args: {
    label: 'Time zone',
    value: 'America/Chicago',
    source: 'app.timezone',
    size: 'sm',
  },
};

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" lang="ar">
      <LockedField
        {...args}
        label="محلل المستأجر"
        value="النطاق"
        file="config/analytics.php"
        source="analytics.tenancy.resolver"
        badgeLabel="مضبوط في الإعدادات"
        reasonWithFileLabel="محدد في {file} ({source})، لذا لا يمكن تغييره هنا."
      />
    </div>
  ),
};
