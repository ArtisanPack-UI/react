import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { EmptyState } from '../../feedback/EmptyState/EmptyState';
import { Stat } from '../../data/Stat/Stat';
import { Button } from '../../form/Button/Button';
import { DashboardGrid, type DashboardLayout } from '../DashboardGrid/DashboardGrid';
import { DashboardWidget } from './DashboardWidget';

const meta: Meta<typeof DashboardWidget> = {
  title: 'Layout/DashboardWidget',
  component: DashboardWidget,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "A widget's frame on a DashboardGrid: a header with the title, description and actions, a body and a footer, with a loading, empty or error state. In edit mode it adds a grip, a size chip, a remove button and a resize handle. Inside a grid it follows the grid's edit mode.",
      },
    },
  },
  args: {
    widgetId: 'revenue',
    title: 'Revenue',
    description: 'This month',
    footer: 'Updated 2 minutes ago',
  },
};

export default meta;
type Story = StoryObj<typeof DashboardWidget>;

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <DashboardWidget {...args}>
        <Stat value="$48,200" change={12} />
      </DashboardWidget>
    </div>
  ),
};

function States() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'revenue', x: 0, y: 0, w: 4, h: 4, size: 'm' },
    { id: 'goals', x: 4, y: 0, w: 4, h: 4, size: 'm' },
    { id: 'orders', x: 8, y: 0, w: 4, h: 4, size: 'm' },
  ]);
  return (
    <DashboardGrid layout={layout} onLayoutChange={setLayout} label="Store overview">
      <DashboardWidget widgetId="revenue" title="Revenue" loading />
      <DashboardWidget
        widgetId="goals"
        title="Goals"
        empty
        emptyState={
          <EmptyState title="No goals yet" actions={<Button size="sm">Add a goal</Button>} />
        }
      />
      <DashboardWidget
        widgetId="orders"
        title="Orders"
        error="Couldn't load orders."
        footer={
          <Button size="sm" variant="ghost">
            Try again
          </Button>
        }
      />
    </DashboardGrid>
  );
}

export const WidgetStates: Story = { render: () => <States /> };
