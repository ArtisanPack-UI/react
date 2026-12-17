import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Markdown } from '../../utility/Markdown/Markdown';
import { Outline } from './Outline';

const items = [
  { id: 'getting-started', label: 'Getting started', level: 2 },
  { id: 'install', label: 'Install', level: 3 },
  { id: 'configure', label: 'Configure', level: 3 },
  { id: 'usage', label: 'Usage', level: 2 },
  { id: 'troubleshooting', label: 'Troubleshooting', level: 2 },
];

const meta: Meta<typeof Outline> = {
  title: 'Navigation/Outline',
  component: Outline,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'An "On this page" outline for a long document: links to its sections, nested by heading level, with the section being read marked (aria-current="location") as the reader scrolls. A side panel, or a panel that collapses behind its title for narrow widths.',
      },
    },
  },
  argTypes: {
    layout: { control: 'select', options: ['panel', 'collapsible'] },
  },
  args: { items },
};

export default meta;
type Story = StoryObj<typeof Outline>;

export const Default: Story = {};

export const Collapsible: Story = { args: { layout: 'collapsible' } };

const paragraph =
  'Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Vestibulum tortor quam, feugiat vitae, ultricies eget, tempor sit amet, ante.';

function Section({ id, level, title }: { id: string; level: 2 | 3; title: string }) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <>
      <Heading id={id}>{title}</Heading>
      <p>{paragraph}</p>
      <p>{paragraph}</p>
    </>
  );
}

/** The outline beside an article it reads its headings from, in a scrolling pane. */
function Sidebar() {
  const article = useRef<HTMLElement>(null);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 14rem', gap: 32, height: 480 }}>
      <article ref={article} style={{ overflow: 'auto', paddingInlineEnd: 16 }}>
        <h1>Help center</h1>
        <Section id="getting-started" level={2} title="Getting started" />
        <Section id="install" level={3} title="Install" />
        <Section id="configure" level={3} title="Configure" />
        <Section id="usage" level={2} title="Usage" />
        <Section id="troubleshooting" level={2} title="Troubleshooting" />
        <Section id="faq" level={2} title="Frequently asked questions" />
      </article>
      <aside>
        <Outline target={article} />
      </aside>
    </div>
  );
}

export const BesideAnArticle: Story = { render: () => <Sidebar /> };

/** Collapsible over a Markdown note: edit the headings and the outline follows. */
function MarkdownNote() {
  const note = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState(
    '# Trip notes\n\n## Flights\n\nBook by Friday.\n\n## Hotels\n\n### Lisbon\n\nNear the river.\n\n### Porto\n\nOld town.\n\n## Packing\n\nLayers.',
  );
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Outline target={note} layout="collapsible" maxLevel={4} idPrefix="user-content-" />
      <div ref={note}>
        <Markdown source={body} onSourceChange={setBody} mode="split" />
      </div>
    </div>
  );
}

export const OverAMarkdownNote: Story = { render: () => <MarkdownNote /> };

export const HiddenTitle: Story = {
  render: () => (
    <div>
      <h2 style={{ fontSize: '0.875rem' }}>Contents</h2>
      <Outline items={items} title="Contents" hideTitle />
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Outline items={items} />
    </div>
  ),
};
