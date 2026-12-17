import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../../layout/Card/Card';
import { Button } from '../../form/Button/Button';
import { SummaryCallout } from './SummaryCallout';

const meta: Meta<typeof SummaryCallout> = {
  title: 'Data/SummaryCallout',
  component: SummaryCallout,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "One sentence that answers the page's question, with the figures it turns on marked. The ai variant leads with an AI label and can explain the figures behind the sentence; plain is a rule-based sentence. AI output is untrusted: render it as text segments, never as HTML, and add the marks yourself.",
      },
    },
  },
  args: {
    variant: 'ai',
    state: 'ready',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['ai', 'plain'] },
    state: { control: 'inline-radio', options: ['ready', 'writing'] },
  },
};

export default meta;
type Story = StoryObj<typeof SummaryCallout>;

/** The AI's sentence as segments: each is escaped as text, and the marks are ours. */
const segments = [
  { text: 'Sessions are up ' },
  { text: '10%', mark: true },
  { text: ' on the previous 28 days, mostly from ' },
  { text: 'organic search', mark: true },
  { text: '.' },
];

const figures = [
  'Sessions: 24,615 against 22,418 in the previous 28 days (+9.8%).',
  'Organic search: +1,430 sessions, the largest change of any channel.',
  'Newsletter, 2–8 Dec: 3,224 sessions, from the annotation on the trend.',
];

export const Ai: Story = {
  args: {
    caption: "Written by AI from this report's totals. No visitor-level data is sent.",
    explain: (
      <>
        <ul>
          {figures.map((figure) => (
            <li key={figure}>{figure}</li>
          ))}
        </ul>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--apui-text-muted)' }}>
          The numbers come from this report, not from the AI.
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button size="xs" variant="ghost" color="neutral">
            Use the plain summary
          </Button>
        </div>
      </>
    ),
  },
  render: (args) => (
    <Card>
      <SummaryCallout {...args}>
        {segments.map((segment, index) =>
          segment.mark ? <mark key={index}>{segment.text}</mark> : segment.text,
        )}
      </SummaryCallout>
    </Card>
  ),
};

export const Writing: Story = {
  args: { ...Ai.args, state: 'writing' },
  render: Ai.render,
};

export const Plain: Story = {
  args: { variant: 'plain', caption: 'Summary from the numbers below' },
  render: (args) => (
    <Card>
      <SummaryCallout {...args}>
        Sessions up <mark>9.8%</mark> on the previous 28 days (24,615), mostly from{' '}
        <mark>Organic search</mark> (+1,430).
      </SummaryCallout>
    </Card>
  ),
};
