import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Announcer } from '../Announcer/Announcer';
import { SaveStatus, type SaveStatusState } from './SaveStatus';

const meta: Meta<typeof SaveStatus> = {
  title: 'Feedback/SaveStatus',
  component: SaveStatus,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An autosave indicator for a page header, toolbar or status bar. Every state has its own icon and text; changes of meaning, not every save, are announced through the page’s Announcer.',
      },
    },
  },
  argTypes: {
    status: {
      control: 'select',
      options: ['idle', 'saving', 'saved', 'offline', 'error', 'conflict'],
    },
    size: { control: 'select', options: ['sm', 'md'] },
  },
  args: { status: 'saved', savedAt: Date.now() - 2 * 60_000 },
};

export default meta;
type Story = StoryObj<typeof SaveStatus>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'start' }}>
      <SaveStatus />
      <SaveStatus status="saving" />
      <SaveStatus status="saved" savedAt={Date.now() - 2 * 60_000} />
      <SaveStatus status="offline" queued={3} />
      <SaveStatus status="error" />
      <SaveStatus status="error" message="You're signed out. Sign in to keep saving." />
      <SaveStatus status="conflict" />
      <SaveStatus size="sm" status="offline" queued={1} />
    </div>
  ),
};

/** Type in the box: the status saves a second after you stop, and fails one save in four. */
function Autosave() {
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<SaveStatusState>('idle');
  const [savedAt, setSavedAt] = useState<Date>();
  const saves = useRef(0);

  useEffect(() => {
    if (body === '') return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setStatus('saving');
      setTimeout(() => {
        if (cancelled) return;
        saves.current += 1;
        if (saves.current % 4 === 0) {
          setStatus('error');
          return;
        }
        setSavedAt(new Date());
        setStatus('saved');
      }, 600);
    }, 1000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [body]);

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 480 }}>
      <Announcer />
      <SaveStatus status={status} savedAt={savedAt} />
      <textarea
        aria-label="Note"
        rows={6}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
    </div>
  );
}

export const AutosavingNote: Story = { render: () => <Autosave /> };

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" lang="ar">
      <SaveStatus locale="ar" status="offline" queued={3} />
    </div>
  ),
};
