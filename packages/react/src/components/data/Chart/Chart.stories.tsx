import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../form/Button/Button';
import { Chart } from './Chart';

const meta: Meta<typeof Chart> = {
  title: 'Data Display/Chart',
  component: Chart,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A bar, line, area, donut or heatmap chart in a Card, drawn as inline SVG from tokens. Every mark is focusable and opens its tooltip on hover and focus; tabular adds the data table view. Analytics layers draw from the same geometry: a comparison series, annotations, gaps, a processing tail, unusual days, ranked horizontal bars, a histogram threshold and band, pattern fills, direct labels and click to filter.',
      },
    },
  },
  argTypes: {
    type: { control: 'select', options: ['bar', 'line', 'area', 'donut', 'heatmap'] },
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    notation: { control: 'select', options: ['standard', 'compact'] },
  },
};

export default meta;
type Story = StoryObj<typeof Chart>;

const weeks = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'];
const quarters = ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4'];
const salesAndTarget = [
  { name: 'Sales', data: [600000, 1800000, 2600000, 3200000, 3600000, 4400000, 6100000, 7400000] },
  {
    name: 'Target',
    data: [3200000, 4400000, 3800000, 5200000, 6100000, 6600000, 7000000, 6400000],
  },
];

export const Bar: Story = {
  args: {
    type: 'bar',
    title: 'Weekly revenue',
    description: 'The Grove at Greenfield · best week labeled',
    labels: weeks,
    series: [
      { name: 'Revenue', data: [4100, 6000, 8200, 10000, 4000, 8000, 4000, 8000, 6000, 4000] },
    ],
    prefix: '$',
    notation: 'compact',
  },
};

export const Area: Story = {
  args: {
    type: 'area',
    title: 'Analytic',
    description: 'Sales estimation vs target',
    labels: quarters,
    series: salesAndTarget,
    prefix: '$',
    notation: 'compact',
    width: 1000,
    height: 260,
  },
};

export const Line: Story = {
  args: { ...Area.args, type: 'line' },
};

export const Donut: Story = {
  args: {
    type: 'donut',
    title: 'Active listings',
    description: 'By country',
    labels: ['United States', 'Mexico', 'Canada', 'Other'],
    series: [1240, 990, 723, 260],
  },
};

export const WithTable: Story = {
  args: { ...Donut.args, tabular: true },
};

export const Comparison: Story = {
  args: {
    type: 'line',
    title: 'Visitors, this period vs previous',
    labels: [
      'Tue 1 Dec',
      'Wed 2 Dec',
      'Thu 3 Dec',
      'Fri 4 Dec',
      'Sat 5 Dec',
      'Sun 6 Dec',
      'Mon 7 Dec',
    ],
    series: [
      { name: '1 – 7 Dec', data: [641, 1131, 767, 699, 681, 562, 526] },
      {
        name: '3 – 9 Nov',
        data: [633, 605, 621, 671, 628, 433, 433],
        comparison: true,
        labels: [
          'Tue 3 Nov',
          'Wed 4 Nov',
          'Thu 5 Nov',
          'Fri 6 Nov',
          'Sat 7 Nov',
          'Sun 8 Nov',
          'Mon 9 Nov',
        ],
      },
    ],
    strings: { position: 'Day {position} of {count}' },
    tabular: true,
  },
};

const annotationDays = ['1 Dec', '2 Dec', '3 Dec', '4 Dec', '5 Dec', '6 Dec', '7 Dec', '8 Dec'];

function AnnotationsDemo() {
  const [open, setOpen] = useState<string[]>([]);
  const [day, setDay] = useState<number | null>(null);
  return (
    <>
      <Chart
        type="area"
        title="Visitors per day"
        description="1–8 Dec 2026 · 2 annotations"
        labels={annotationDays}
        series={[{ name: 'Visitors', data: [904, 1412, 1118, null, null, 940, 980, 610] }]}
        annotations={[
          { id: 'deploy-24', at: '1 Dec', title: 'Deploy 2.4', kind: 'deploy' },
          {
            id: 'newsletter',
            at: '2 Dec',
            end: '7 Dec',
            title: 'Newsletter: December launch',
            kind: 'campaign',
          },
        ]}
        gaps={[{ start: '4 Dec', end: '5 Dec' }]}
        processing="8 Dec"
        anomalies={[{ id: 'spike', at: '2 Dec' }]}
        expected={{ low: Array(8).fill(780), high: Array(8).fill(960) }}
        onAnnotationSelect={({ ids }) => setOpen(ids)}
        onAnomalySelect={({ index }) => setDay(index)}
        actions={
          <Button size="xs" variant="outline" color="neutral">
            Add annotation
          </Button>
        }
      />
      {open.length > 0 ? <p>Showing annotations {open.join(', ')}</p> : null}
      {day !== null ? <p>Explaining {annotationDays[day]}</p> : null}
    </>
  );
}

export const AnnotationsAndUnusualDays: Story = {
  render: () => <AnnotationsDemo />,
};

export const HorizontalBars: Story = {
  args: {
    type: 'bar',
    orientation: 'horizontal',
    title: 'Top sources',
    labels: [
      'google.com',
      'Direct',
      'newsletter',
      'linkedin.com',
      'github.com',
      'bing.com',
      'duckduckgo.com',
    ],
    series: [
      { name: 'This period', data: [6912, 4105, 2388, 1640, 1204, 1100, 891] },
      { name: 'Previous', data: [5840, 3950, 0, 1745, 1180, 990, 880], comparison: true },
    ],
    limit: 5,
    strings: { other: 'Other ({count} sources)' },
  },
};

const hours = Array.from({ length: 24 }, (_, hour) => String(hour));
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const Heatmap: Story = {
  args: {
    type: 'heatmap',
    title: 'When visitors arrive',
    description: 'Visitors per hour, site time',
    labels: hours,
    series: weekdays.map((name, day) => ({
      name,
      data: hours.map((_, hour) =>
        Math.round(40 + 60 * Math.sin(((hour - 6) / 24) * Math.PI * 2) ** 2 * (day < 5 ? 1 : 0.5)),
      ),
    })),
    tabular: true,
  },
};

export const HistogramWithThreshold: Story = {
  args: {
    type: 'bar',
    title: 'Score distribution',
    description: 'Sessions by bot score. 70 or more is a bot.',
    labels: [
      '0–9',
      '10–19',
      '20–29',
      '30–39',
      '40–49',
      '50–59',
      '60–69',
      '70–79',
      '80–89',
      '90–99',
    ],
    series: [
      { name: 'Sessions', data: [14200, 4100, 2300, 1500, 1100, 900, 412, 1310, 2900, 5660] },
    ],
    threshold: {
      at: '70–79',
      label: 'Threshold 70',
      below: 'Counted as human',
      above: 'Counted as bot',
    },
    band: { start: '60–69', label: 'Borderline 60–69' },
    patterns: true,
    tabular: true,
  },
};

export const DirectLabels: Story = {
  args: {
    type: 'line',
    title: 'Visitors by channel',
    labels: weeks,
    series: [
      { name: 'Organic', data: [420, 460, 510, 480, 530, 600, 640, 610, 680, 720] },
      { name: 'Paid', data: [300, 280, 320, 360, 340, 380, 360, 400, 390, 420] },
      { name: 'Email', data: [120, 140, 130, 160, 170, 150, 180, 200, 190, 210] },
    ],
    directLabels: true,
  },
};

const devices = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'tablet', label: 'Tablet' },
];

function FilterDemo() {
  const [device, setDevice] = useState<string[]>([]);
  return (
    <>
      <Chart
        type="donut"
        title="Devices"
        labels={devices.map((option) => option.label)}
        series={[13257, 10006, 1352]}
        dimension="Device"
        selected={devices.flatMap((option, index) => (device.includes(option.key) ? [index] : []))}
        patterns
        onMarkSelect={({ index }) => {
          const key = devices[index]?.key;
          if (!key) return;
          setDevice((current) => (current.includes(key) ? [] : [key]));
        }}
      />
      <p>Filtered by: {device.length > 0 ? device.join(', ') : 'nothing'}</p>
    </>
  );
}

export const ClickToFilter: Story = {
  render: () => <FilterDemo />,
};
