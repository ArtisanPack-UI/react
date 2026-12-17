import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert } from '../../feedback/Alert/Alert';
import { Skeleton } from '../../feedback/Skeleton/Skeleton';
import { Button } from '../../form/Button/Button';
import { WidgetFrame } from './WidgetFrame';

const meta: Meta<typeof WidgetFrame> = {
  title: 'Layout/WidgetFrame',
  component: WidgetFrame,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "The frame every report widget shares: a Card whose header holds the title, an optional scope line with a link to the full report, a read-only filter line, a status and the actions; then the body and a footer. Loading, refreshing, stale, empty and error are shared states at widget scale. It never announces: the page's Announcer says when new numbers land.",
      },
    },
  },
  args: {
    title: 'Top pages',
    size: 'full',
    state: 'ready',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['compact', 'full'] },
    state: {
      control: 'select',
      options: ['ready', 'loading', 'refreshing', 'stale', 'empty', 'error'],
    },
    headingLevel: { control: { type: 'number', min: 2, max: 6 } },
  },
};

export default meta;
type Story = StoryObj<typeof WidgetFrame>;

const Value = ({ value, note }: { value: string; note: string }) => (
  <div style={{ display: 'grid', gap: 2 }}>
    <span style={{ fontSize: 28, lineHeight: '36px', fontWeight: 600 }}>{value}</span>
    <span style={{ fontSize: 13, color: 'var(--apui-text-muted)' }}>{note}</span>
  </div>
);

export const Default: Story = {
  render: (args) => (
    <div style={{ maxWidth: 480 }}>
      <WidgetFrame {...args}>
        <Value value="10,584" note="Sessions on the top page" />
      </WidgetFrame>
    </div>
  ),
};

export const Embedded: Story = {
  args: {
    headingLevel: 2,
    description: 'Sessions by page',
    scope: 'acme.com · Last 28 days vs previous 28',
    reportHref: '#pages',
    reportLabel: 'Open in Analytics',
    filters: ['Country is United States', 'Device is Mobile'],
    footer: 'Click a page to open it in Analytics',
  },
  render: Default.render,
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
      <WidgetFrame
        title="Visitors"
        size="compact"
        state="loading"
        loadingState={
          <>
            <Skeleton shape="text" style={{ inlineSize: '40%' }} />
            <Skeleton style={{ blockSize: 32, inlineSize: '60%' }} />
          </>
        }
      />
      <WidgetFrame title="Pageviews" size="compact" state="refreshing">
        <Value value="41,208" note="+12.2% vs previous" />
      </WidgetFrame>
      <WidgetFrame
        title="Visitors today"
        size="compact"
        state="stale"
        footer="Last hour still counting · 2 min ago"
      >
        <Value value="1,204" note="Today so far" />
      </WidgetFrame>
      <WidgetFrame title="Goals" state="empty" emptyText="No goal completions in this period." />
      <WidgetFrame title="Top pages" state="error" error="Couldn't load top pages." />
      <WidgetFrame
        title="Top sources"
        state="error"
        errorState={
          <Alert
            color="error"
            title="Couldn't load top sources."
            actions={
              <Button size="sm" variant="outline">
                Try again
              </Button>
            }
          />
        }
      />
    </div>
  ),
};
