import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { GeoMap } from './GeoMap';

const meta: Meta<typeof GeoMap> = {
  title: 'Data Display/GeoMap',
  component: GeoMap,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Where the numbers are: a tile map of countries or regions, each an equal tile colored in five steps of the sequential ramp, with a Fewer to More scale. It is the picture beside a Table that lists the same values. With a dimension its tiles are buttons that filter the page; the arrow keys follow the map in every text direction.',
      },
    },
  },
  argTypes: {
    layout: { control: 'select', options: ['auto', 'world', 'us', 'rank'] },
    state: { control: 'select', options: ['ready', 'unknown', 'unavailable'] },
    notation: { control: 'select', options: ['standard', 'compact'] },
  },
};

export default meta;
type Story = StoryObj<typeof GeoMap>;

const countries = [
  { code: 'US', value: 8240 },
  { code: 'DE', value: 2592 },
  { code: 'GB', value: 1893 },
  { code: 'CA', value: 1509 },
  { code: 'FR', value: 864 },
  { code: 'BR', value: 702 },
  { code: 'IN', value: 655 },
  { code: 'AU', value: 410 },
  { code: 'JP', value: 388 },
];

const states = [
  { code: 'US-CA', value: 2140 },
  { code: 'US-TX', value: 1320 },
  { code: 'US-NY', value: 1190 },
  { code: 'US-IL', value: 610 },
  { code: 'US-WA', value: 540 },
  { code: 'US-FL', value: 980 },
];

export const Countries: Story = {
  args: {
    title: 'Visitors by country',
    description: 'The table is the primary view; the map pictures the same numbers.',
    data: countries,
  },
};

function FilterDemo() {
  const [country, setCountry] = useState<string | null>(null);
  return (
    <>
      <GeoMap
        title="Visitors by country"
        description="Choose a country to filter the page."
        data={countries}
        dimension="Country"
        selected={country ? [country] : []}
        onTileSelect={({ code }) => setCountry(code === country ? null : code)}
      />
      <p>Filtered by: {country ?? 'nothing'}</p>
    </>
  );
}

export const ClickToFilter: Story = {
  render: () => <FilterDemo />,
};

export const UsStates: Story = {
  args: {
    title: 'Visitors by state',
    data: states,
    dimension: 'Region',
  },
};

export const Ranked: Story = {
  args: {
    title: 'Visitors by state',
    layout: 'rank',
    data: [
      { code: 'DE-BE', value: 812, label: 'Berlin' },
      { code: 'DE-BY', value: 640, label: 'Bayern' },
      { code: 'DE-HH', value: 310, label: 'Hamburg' },
    ],
  },
};

export const Tabular: Story = {
  args: {
    title: 'Revenue by country',
    data: countries,
    tabular: true,
    prefix: '$',
    notation: 'compact',
  },
};

export const Unknown: Story = {
  args: {
    title: 'Visitors by country',
    data: [],
    state: 'unknown',
  },
};

export const Unavailable: Story = {
  args: {
    title: 'Visitors by region',
    layout: 'us',
    data: [],
    state: 'unavailable',
  },
};

export const RightToLeft: Story = {
  args: {
    title: 'الزوار حسب البلد',
    data: countries,
    dimension: 'Country',
    locale: 'ar',
  },
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
};
