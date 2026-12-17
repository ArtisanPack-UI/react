import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  validateConditions,
  type Condition,
  type ConditionErrors,
  type ConditionProperty,
} from '@artisanpack-ui/behavior';
import { Button } from '../Button/Button';
import { ConditionBuilder } from './ConditionBuilder';

const properties: ConditionProperty[] = [
  {
    key: 'plan',
    label: 'Plan',
    type: 'enum',
    values: [
      { value: 'pro', label: 'Pro' },
      { value: 'team', label: 'Team' },
    ],
  },
  { key: 'seats', label: 'Seats', type: 'number' },
  { key: 'referrer', label: 'Referrer', type: 'url' },
  { key: 'trial', label: 'Trial', type: 'boolean' },
  { key: 'card_number', label: 'Card number', filterable: false },
];

const meta: Meta<typeof ConditionBuilder> = {
  title: 'Form/ConditionBuilder',
  component: ConditionBuilder,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Rows of property, operator and value with add and remove, limited to the properties a registry marks as filterable, such as an event goal's “plan is pro”. The value control follows the property's type. Adds and removals move focus and are announced through the page's Announcer. Conditions come from a browser: validate them on the server against the registry.",
      },
    },
  },
  args: {
    properties,
    size: 'sm',
    disabled: false,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
};

export default meta;
type Story = StoryObj<typeof ConditionBuilder>;

export const EventGoal: Story = {
  args: {
    max: 5,
    label: 'Conditions (optional)',
    hint: 'Only properties the event registry marks as filterable.',
  },
  render: (args) => {
    const [conditions, setConditions] = useState<Condition[]>([
      { id: 'c1', property: 'plan', operator: 'is', value: 'pro' },
    ]);
    return (
      <div style={{ maxWidth: 720 }}>
        <ConditionBuilder {...args} value={conditions} onValueChange={setConditions} />
      </div>
    );
  },
};

export const Errors: Story = {
  render: (args) => {
    const [conditions, setConditions] = useState<Condition[]>([
      { id: 'c1', property: 'seats', operator: 'gt', value: 'ten' },
      { id: 'c2', property: 'referrer', operator: 'is', value: '' },
    ]);
    const [errors, setErrors] = useState<ConditionErrors>({});
    return (
      <div style={{ display: 'grid', gap: 12, maxWidth: 720 }}>
        <ConditionBuilder
          {...args}
          value={conditions}
          onValueChange={setConditions}
          errors={errors}
        />
        <div>
          <Button onClick={() => setErrors(validateConditions(conditions, properties))}>
            Save goal
          </Button>
        </div>
      </div>
    );
  },
};

export const AtMax: Story = {
  args: {
    max: 1,
    defaultValue: [{ id: 'c1', property: 'trial', operator: 'is', value: 'true' }],
  },
};

export const Narrow: Story = {
  args: {
    defaultValue: [
      { id: 'c1', property: 'plan', operator: 'is', value: 'pro' },
      { id: 'c2', property: 'seats', operator: 'gte', value: '5' },
    ],
  },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <ConditionBuilder {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: [{ id: 'c1', property: 'plan', operator: 'is', value: 'pro' }],
  },
};
