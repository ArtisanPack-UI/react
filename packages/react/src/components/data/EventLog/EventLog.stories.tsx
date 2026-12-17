import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventLog, type EventLogEntry } from './EventLog';

const meta: Meta<typeof EventLog> = {
  title: 'Data Display/EventLog',
  component: EventLog,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A capped, newest-first log of live events. New rows arrive at most once per interval; above groupAbove events a minute, repeats become one group row. Hovering the list or the Pause button holds new rows back behind an "N new events · Show" button. It is a plain list, never a live region, and every value is set as text.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof EventLog>;

const PAGES = ['/pricing', '/', '/blog/privacy-first-analytics', '/features', '/docs/install'];
const PLACES = ['US', 'DE', 'GB', 'FR', 'JP'];

function makeEntry(index: number): EventLogEntry {
  const goal = index % 7 === 0;
  return {
    id: `e${index}`,
    time: Date.now(),
    type: goal ? 'goal' : 'pageview',
    label: goal ? 'Goal completed' : 'Page view',
    pluralLabel: goal ? 'goals completed' : 'page views',
    target: goal ? 'Signup' : PAGES[index % PAGES.length],
    meta: [PLACES[index % PLACES.length], index % 3 === 0 ? 'Mobile' : 'Desktop'],
    icon: goal ? 'circle-check' : 'eye',
  };
}

/** Polls a stream: the latest list on each tick, as a page would get it. */
function useStream(every: number) {
  const [events, setEvents] = useState<EventLogEntry[]>(() =>
    Array.from({ length: 4 }, (_, index) => makeEntry(index)),
  );
  useEffect(() => {
    let next = 4;
    const timer = setInterval(() => {
      setEvents((current) => [makeEntry(next++), ...current].slice(0, 20));
    }, every);
    return () => clearInterval(timer);
  }, [every]);
  return events;
}

export const Realtime: Story = {
  render: (args) => {
    const events = useStream(1500);
    const [paused, setPaused] = useState(false);
    return (
      <div style={{ maxWidth: 560 }}>
        <EventLog
          {...args}
          entries={events}
          paused={paused}
          onPausedChange={setPaused}
          locale="en-US"
        />
      </div>
    );
  },
};

export const Grouping: Story = {
  args: { groupAbove: 10 },
  render: (args) => {
    const events = useStream(250);
    return (
      <div style={{ maxWidth: 560 }}>
        <EventLog {...args} entries={events} />
      </div>
    );
  },
};

export const Empty: Story = {
  render: (args) => (
    <div style={{ maxWidth: 560 }}>
      <EventLog {...args} entries={[]} />
    </div>
  ),
};
