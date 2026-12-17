import { announceFrom } from '@artisanpack-ui/behavior';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../form/Button/Button';
import { Announcer } from './Announcer';

const meta: Meta<typeof Announcer> = {
  title: 'Feedback/Announcer',
  component: Announcer,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "The page's one live region. Anything on the page asks it to speak with a bubbling announce event (announceFrom( element, message ) from @artisanpack-ui/behavior); messages close together are read as one sentence. It's visually hidden: use a screen reader, or inspect its regions, to hear it.",
      },
    },
  },
  argTypes: {
    listen: { control: 'select', options: ['window', 'none'] },
  },
};

export default meta;
type Story = StoryObj<typeof Announcer>;

export const Default: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 8 }}>
      {/* Once per page. */}
      <Announcer {...args} />
      <Button onClick={(event) => announceFrom(event.currentTarget, 'Link to this view copied.')}>
        Copy link
      </Button>
      <Button
        variant="outline"
        color="neutral"
        onClick={(event) => {
          // Two messages in one moment are read as one sentence.
          announceFrom(event.currentTarget, 'Filter added: Country is United States.');
          announceFrom(event.currentTarget, 'Report updating.');
        }}
      >
        Add filter
      </Button>
      <Button
        variant="outline"
        color="error"
        onClick={(event) =>
          announceFrom(
            event.currentTarget,
            "Realtime can't update. Retrying in 10 seconds.",
            'assertive',
          )
        }
      >
        Fail
      </Button>
    </div>
  ),
};
