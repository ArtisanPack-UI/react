import { parseReportState, type ReportDimension, type ReportState } from '@artisanpack-ui/behavior';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Combobox } from '../../form/Combobox/Combobox';
import { GlobalBar } from './GlobalBar';

const dimensions: ReportDimension[] = [
  {
    key: 'country',
    label: 'Country',
    group: 'Audience',
    values: [
      { value: 'US', label: 'United States' },
      { value: 'DE', label: 'Germany' },
    ],
  },
  {
    key: 'device',
    label: 'Device',
    group: 'Audience',
    values: [
      { value: 'mobile', label: 'Mobile' },
      { value: 'desktop', label: 'Desktop' },
    ],
  },
  { key: 'page', label: 'Page', group: 'Content', type: 'url' },
  { key: 'source', label: 'Source', group: 'Traffic', type: 'url' },
];

const report = parseReportState(
  '?site=acme-com&range=28d&tz=America%2FChicago&cmp=previous&f=country:is:US&f=device:is:mobile',
  { dimensions },
);

const meta: Meta<typeof GlobalBar> = {
  title: 'Navigation/GlobalBar',
  component: GlobalBar,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: [
          'A report\'s scope and filters in one card above the page header: the site, the date range, the comparison, the time zone and Copy link in row one; the filters as removable chips with Add filter and Clear all in row two. Chips that would wrap fold into "+N more". Under 40rem of its own width the filters move into a bottom Drawer. While a report mode is on, a strip under the bar says so and offers the way back.',
          '',
          "The state is a `ReportState` that lives in the URL (`parseReportState` and `serializeReportState` from `@artisanpack-ui/behavior`). Every committed change pushes one history entry, so Back undoes it, and is announced once through the page's Announcer with a bubbling `announce` event; the bar has no live region of its own. Listen to `popstate` and parse the URL again to follow Back and Forward.",
          '',
          "**Security.** The state comes from the URL and the client, so treat it as untrusted on the server: validate dimensions and operators against the registered dimensions and map dimensions to columns through that registry (never put a key into SQL), authorize `site` against the user's sites, accept only known IANA time zones, and cap the number of filters and values.",
        ].join('\n'),
      },
    },
  },
  args: {
    dimensions,
    today: '2026-12-14',
    timeZoneLabel: 'America/Chicago · UTC−06:00',
  },
};

export default meta;
type Story = StoryObj<typeof GlobalBar>;

/** The site, the last 28 days compared with the previous period, the time zone, Copy link and two filters. */
export const Report: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<ReportState>(report);
    return <GlobalBar {...args} value={value} onValueChange={({ state }) => setValue(state)} />;
  },
};

/**
 * The `site` slot. ScopeSwitcher (design-system #150) doesn't exist yet, so
 * a Combobox of the user's sites picks the site; commit its change as a
 * `site` change of the report state.
 */
export const SitePicker: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<ReportState>(report);
    return (
      <GlobalBar
        {...args}
        value={value}
        onValueChange={({ state }) => setValue(state)}
        site={
          <Combobox
            size="sm"
            aria-label="Site"
            options={[
              { value: 'all', label: 'All sites' },
              { value: 'acme-com', label: 'acme.com' },
              { value: 'acme-de', label: 'acme.de' },
            ]}
            value={value.site}
            onValueChange={(site) =>
              setValue({ ...value, site: typeof site === 'string' ? site : null })
            }
          />
        }
      />
    );
  },
};

/**
 * With bots included, the strip under the bar says so, counts them and
 * offers the way back; it has no close button. Eight filters don't fit one
 * row, so the last ones fold into "+N more", whose Popover keeps each one
 * removable and clears all eight.
 */
export const Mode: Story = {
  render: function Render(args) {
    const [value, setValue] = useState<ReportState>(() =>
      parseReportState(
        '?site=acme-com&range=28d&tz=America%2FChicago&cmp=previous' +
          '&f=country:is:US&f=device:is:mobile&f=source:is:google.com&f=page:contains:%2Fdocs' +
          '&f=browser:is_not:Safari&f=campaign:is:spring-sale&f=goal:completed:Signup&f=entry:is:%2Fpricing' +
          '&bots=include',
      ),
    );
    const botsIncluded = value.params.some(([key, v]) => key === 'bots' && v === 'include');
    return (
      <GlobalBar
        {...args}
        dimensions={undefined}
        value={value}
        onValueChange={({ state }) => setValue(state)}
        mode={
          botsIncluded
            ? {
                label: 'Bots included.',
                description: '9,870 bot sessions are counted in every number on this page.',
                action: 'Exclude bots',
                icon: 'bot',
              }
            : undefined
        }
        onModeExit={() =>
          setValue({ ...value, params: value.params.filter(([key]) => key !== 'bots') })
        }
      />
    );
  },
};

/** Under 40rem of its own width: the filters move into a bottom Drawer behind "Filters (2)". */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '24rem' }}>
        <Story />
      </div>
    ),
  ],
  render: Report.render,
};

export const RightToLeft: Story = {
  decorators: [
    (Story) => (
      <div dir="rtl">
        <Story />
      </div>
    ),
  ],
  render: Report.render,
};
