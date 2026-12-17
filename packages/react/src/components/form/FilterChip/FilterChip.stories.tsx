import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CheckboxGroup } from '../CheckboxGroup/CheckboxGroup';
import { RadioGroup } from '../RadioGroup/RadioGroup';
import { FilterChip } from './FilterChip';

const meta: Meta<typeof FilterChip> = {
  title: 'Form/FilterChip',
  component: FilterChip,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "A compact pill in a filter bar: it names a filter, shows its value and whether it's applied, and opens a Popover panel holding the filter's control. An applied filter gets a clear button beside the trigger, which returns focus to the trigger.",
      },
    },
  },
  argTypes: {
    placement: { control: 'select', options: ['top', 'bottom', 'start', 'end'] },
    size: { control: 'select', options: ['sm', 'md'] },
  },
};

export default meta;
type Story = StoryObj<typeof FilterChip>;

const labelOptions = [
  { value: 'Bug', label: 'Bug' },
  { value: 'Docs', label: 'Docs' },
  { value: 'Feature', label: 'Feature' },
];

const milestoneOptions = [
  { value: 'v1.1', label: 'v1.1' },
  { value: 'v2.0', label: 'v2.0' },
];

export const Default: Story = {
  args: { label: 'Label', value: ['Bug', 'Docs', 'Feature'] },
};

/** An issue board's filter bar: a CheckboxGroup and a RadioGroup in the panels. */
export const FilterBar: Story = {
  render: () => {
    const [labels, setLabels] = useState<(string | number)[]>(['Bug', 'Docs']);
    const [milestone, setMilestone] = useState<string | number | null>(null);
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <FilterChip label="Label" value={labels.map(String)} onClear={() => setLabels([])}>
          <CheckboxGroup
            label="Label"
            options={labelOptions}
            value={labels}
            onValueChange={setLabels}
          />
        </FilterChip>
        <FilterChip
          label="Milestone"
          value={milestone === null ? [] : [String(milestone)]}
          onClear={() => setMilestone(null)}
        >
          <RadioGroup
            label="Milestone"
            options={milestoneOptions}
            value={milestone}
            onValueChange={setMilestone}
          />
        </FilterChip>
      </div>
    );
  },
};

/** Resting, active, counted, not clearable, disabled and small. */
export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <FilterChip label="Assignee" />
      <FilterChip label="Status" value={['Open']} />
      <FilterChip label="Label" value={['Bug', 'Docs', 'Feature', 'Chore']} />
      <FilterChip label="Sort" value={['Newest']} clearable={false} />
      <FilterChip label="Has milestone" active />
      <FilterChip label="Author" disabled />
      <FilterChip label="Type" value={['Issue']} size="sm" />
    </div>
  ),
};
