import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Stat } from '../../data/Stat/Stat';
import { Button } from '../../form/Button/Button';
import { DashboardWidget } from '../DashboardWidget/DashboardWidget';
import { DashboardGrid, type DashboardLayout, type DashboardSize } from './DashboardGrid';

const meta: Meta<typeof DashboardGrid> = {
  title: 'Layout/DashboardGrid',
  component: DashboardGrid,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A dashboard people arrange themselves: DashboardWidgets on a 12-column grid, moved, resized and removed with the mouse, touch or the keyboard in edit mode, snapping to named sizes. One layout is stored, for the widest grid. Controlled: pass back the layout `onLayoutChange` reports. Every move also works with single clicks (grip, then a cell; the size chip steps the size), and each step is announced through the page’s Announcer, with the drag-and-drop engine’s own region only as a fallback.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DashboardGrid>;

const allWidgets = [
  { id: 'revenue', title: 'Revenue', description: 'This month', value: '$48,200', change: 12 },
  { id: 'orders', title: 'Orders', description: 'This month', value: '1,284', change: 4 },
  { id: 'visitors', title: 'Visitors', description: 'Last 7 days', value: '18,930', change: -2 },
];

const initial: DashboardLayout = [
  { id: 'revenue', x: 0, y: 0, w: 4, h: 4, size: 'm' },
  { id: 'orders', x: 4, y: 0, w: 4, h: 4, size: 'm' },
  { id: 'visitors', x: 8, y: 0, w: 4, h: 4, size: 'm' },
];

function Editable() {
  const [layout, setLayout] = useState(initial);
  const [editing, setEditing] = useState(false);
  // Widgets come from the stored layout, so a declined removal keeps its widget.
  const widgets = allWidgets.filter((widget) => layout.some((item) => item.id === widget.id));
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant={editing ? 'solid' : 'outline'} onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit dashboard'}
        </Button>
      </div>
      <DashboardGrid
        layout={layout}
        onLayoutChange={setLayout}
        editing={editing}
        label="Store overview"
      >
        {widgets.map((widget) => (
          <DashboardWidget
            key={widget.id}
            widgetId={widget.id}
            title={widget.title}
            description={widget.description}
          >
            <Stat value={widget.value} change={widget.change} />
          </DashboardWidget>
        ))}
      </DashboardGrid>
    </div>
  );
}

export const Default: Story = { render: () => <Editable /> };

const sizes: DashboardSize[] = [
  { name: 'tile', w: 3, h: 2, label: 'Tile' },
  { name: 'card', w: 6, h: 3, label: 'Card' },
  { name: 'wide', w: 12, h: 4, label: 'Full width' },
];

function CustomSizes() {
  const [layout, setLayout] = useState<DashboardLayout>([
    { id: 'sessions', x: 0, y: 0, w: 3, h: 2, size: 'tile' },
    { id: 'conversion', x: 3, y: 0, w: 6, h: 3, size: 'card' },
  ]);
  return (
    <DashboardGrid
      layout={layout}
      onLayoutChange={setLayout}
      editing
      sizes={sizes}
      label="Analytics"
    >
      {/* Widgets come from the layout, so a removal the grid reports removes its widget. */}
      {layout.some((item) => item.id === 'sessions') ? (
        <DashboardWidget widgetId="sessions" title="Sessions" sizes={['tile', 'card']}>
          <Stat value="18,930" />
        </DashboardWidget>
      ) : null}
      {layout.some((item) => item.id === 'conversion') ? (
        <DashboardWidget
          widgetId="conversion"
          title="Conversion"
          description="Last 30 days"
          sizes={['card', 'wide']}
        >
          <Stat value="3.4%" change={0.6} />
        </DashboardWidget>
      ) : null}
    </DashboardGrid>
  );
}

export const Sizes: Story = { render: () => <CustomSizes /> };
