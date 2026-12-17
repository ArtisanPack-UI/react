/**
 * @module ConditionBuilder
 *
 * The design-system ConditionBuilder (#183, G50, D-084): rows of property,
 * operator and value with add and remove, limited to the properties a
 * registry marks as filterable, such as an event goal's "plan is pro". Goal
 * types and funnel steps use it.
 *
 * Built on `useConditionBuilder` from `@artisanpack-ui/behavior/react`: the
 * shared helpers (`data/conditions`) edit the rows, and the controller moves
 * focus and announces adds and removals through the page's Announcer.
 * Controlled with `value` and `onValueChange`, or uncontrolled from
 * `defaultValue`. Renders the `.apui-condition-builder` markup contract
 * styled by `@artisanpack-ui/css`; parts are scoped `condition-builder`.
 *
 * Each row composes this package's own Select, Combobox and Input. Only
 * filterable properties are offered; the operators follow the property's
 * type, and so does the value control: an Input (text, number, or a URL kept
 * left to right), a Select for enum and boolean, or a Combobox over 12
 * values. Field labels show on the first row only (every row's show when the
 * builder is under 36rem wide); later rows keep them for screen readers.
 *
 * Conditions come from a browser. On the server, first reject a payload
 * that isn't an array of objects or has more rows than `max`:
 * `sanitizeConditions` drops those rows without reporting them. Then run
 * `sanitizeConditions` and `validateConditions` from `@artisanpack-ui/behavior`
 * against the registry, reject the request when anything is reported, and
 * never use a property key as a column name or a value as SQL.
 *
 * @packageDocumentation
 */

import {
  CONDITION_SELECT_LIMIT,
  conditionLimitText,
  conditionMin,
  conditionProperties,
  createCondition,
  type Condition,
  type ConditionErrors,
  type ConditionProperty,
  type ConditionStrings,
} from '@artisanpack-ui/behavior';
import { useConditionBuilder } from '@artisanpack-ui/behavior/react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FieldsetHTMLAttributes,
  type ReactNode,
} from 'react';

import { useTranslator, type TranslateFunction } from '../../../i18n/translator';
import { IconSvg } from '../../../internal/icon';
import { cx, flag, hasContent, type PartClasses } from '../../../internal/parts';
import { attachRefs } from '../../../internal/ref';
import { Button } from '../Button/Button';
import { Combobox } from '../Combobox/Combobox';
import { Input } from '../Input/Input';
import { Select, type SelectOption, type SelectOptionGroup } from '../Select/Select';

export type { Condition, ConditionErrors, ConditionProperty };

/** Control size of a {@link ConditionBuilder}. */
export type ConditionBuilderSize = 'sm' | 'md';

/** The built-in text a {@link ConditionBuilder} takes through `strings` (`CONDITION_STRINGS`). */
export type ConditionBuilderStrings = ConditionStrings;

/** The parts a {@link ConditionBuilder} accepts extra classes for. */
export type ConditionBuilderPart =
  | 'root'
  | 'label'
  | 'list'
  | 'row'
  | 'property'
  | 'operator'
  | 'value'
  | 'fieldLabel'
  | 'rowError'
  | 'remove'
  | 'add'
  | 'limit'
  | 'hint'
  | 'error';

/**
 * Props for the {@link ConditionBuilder} component. Native `<fieldset>`
 * attributes go to the root.
 */
export interface ConditionBuilderProps extends Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  'defaultValue' | 'onChange' | 'name' | 'disabled'
> {
  /** The rows, controlled: `{ id, property, operator, value }`, the value always a string. */
  value?: Condition[];
  /** The rows an uncontrolled builder starts with. */
  defaultValue?: Condition[];
  /**
   * The registry's properties: `{ key, label, type, operators, operatorLabels,
   * values, group, filterable, package }`. Only filterable ones are offered,
   * the first registration of a key winning.
   */
  properties: ConditionProperty[];
  /** The fewest rows: the builder starts with this many, and remove is hidden at it. @defaultValue `0` */
  min?: number;
  /** The most rows: at this count the limit text replaces Add. */
  max?: number;
  /** The fieldset's legend. @defaultValue `'Conditions'` (translated) */
  label?: string;
  /**
   * A line under the rows, linked to the fieldset with `aria-describedby`.
   * Without it, `strings.hint` shows when it's set.
   */
  hint?: string;
  /** A message for the whole builder, such as "Add at least one condition." */
  error?: string;
  /**
   * Per-row messages keyed by row id. Each marks its control invalid and
   * shows under its row, and editing a field hides its message.
   *
   * A new `errors` object shows its messages again, even when they match the
   * last ones, so a resubmission that fails the same way shows them again.
   * The exception is the render that carries an edit made in the builder (a
   * field changed, or a row added or removed): an object that is new only
   * because the parent re-rendered with the edited rows doesn't bring back
   * the message the edit just hid. Rows replaced with an unchanged copy, such
   * as a Save handler that clones them, don't count as an edit. Keep `errors` in state (or a server
   * response, or `useMemo`) rather than building it inline: an object rebuilt
   * on every render brings hidden messages back whenever the parent
   * re-renders for another reason. Passing `undefined` clears every message.
   */
  errors?: ConditionErrors;
  /** The controls' size. Emitted as `data-size`. @defaultValue `'sm'` */
  size?: ConditionBuilderSize;
  /** Disables every control. Emitted as `data-disabled`. @defaultValue `false` */
  disabled?: boolean;
  /** Submits the rows in hidden inputs: `name[0][property]`, `name[0][operator]`, `name[0][value]`, … */
  name?: string;
  /**
   * Announces "Condition added." and "Condition removed." through the page's
   * Announcer (a bubbling `announce` event). @defaultValue `true`
   */
  announce?: boolean;
  /**
   * Replaces the built-in text (`CONDITION_STRINGS`); keys left out keep their
   * translated defaults. `limit` ("Up to {count} conditions.") may hold more
   * plural forms separated by `|` (D-093), and `limitOne` is its form when
   * `max` is one; both fill `{count}` (or `{max}`) with `max`. `hint` shows
   * under the rows when the `hint` prop isn't passed.
   */
  strings?: ConditionBuilderStrings;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<ConditionBuilderPart>;
  /** Called with every row after a row is added, removed or edited. */
  onValueChange?: (value: Condition[]) => void;
}

/**
 * {@link ConditionBuilderStrings} through a translate function: every
 * built-in label, name, message and operator, so a `TranslationProvider`
 * translates them.
 */
export function conditionBuilderStrings(
  t: TranslateFunction,
): Required<Omit<ConditionBuilderStrings, 'limit' | 'limitOne' | 'hint'>> {
  return {
    label: t('Conditions'),
    property: t('Property'),
    operator: t('Condition'),
    value: t('Value'),
    add: t('Add condition'),
    row: t('Condition {index}'),
    remove: t('Remove condition {index}: {condition}'),
    empty: t('empty'),
    yes: t('Yes'),
    no: t('No'),
    added: t('Condition added.'),
    removed: t('Condition removed.'),
    propertyRequired: t('Choose a property.'),
    operatorInvalid: t('Choose a condition this property takes.'),
    valueRequired: t('Enter a value.'),
    valueNumber: t('Enter a number.'),
    valueNotListed: t('Choose one of the listed values.'),
    valueTooLong: t('Use {max} characters or fewer.'),
    operators: {
      is: t('is'),
      is_not: t('is not'),
      contains: t('contains'),
      not_contains: t('does not contain'),
      starts_with: t('starts with'),
      eq: t('equals'),
      neq: t('does not equal'),
      gt: t('is greater than'),
      gte: t('is at least'),
      lt: t('is less than'),
      lte: t('is at most'),
    },
  };
}

/**
 * A row id made safe for an element id and an `aria-describedby` list, so a
 * row keeps its control ids when rows above it are removed. Every character
 * but letters, digits and `-` (`_` included) becomes `_{hex}_`, so two ids
 * never collide.
 */
const idSafe = (rowId: string) =>
  rowId.replace(/[^A-Za-z0-9-]/g, (char) => `_${char.codePointAt(0)!.toString(16)}_`);

type Field = 'property' | 'operator' | 'value';

const FIELDS: Field[] = ['property', 'operator', 'value'];

const NO_ERRORS: ConditionErrors = {};

/** Compares two `errors` props by content. */
const errorsKey = (errors: ConditionErrors | undefined) => JSON.stringify(errors ?? NO_ERRORS);

/**
 * Gives rows without an id a deterministic one (`c-{seed}-{index}`) and pads
 * to `min` the same way (`c-{seed}-p{n}`), so rows built on render have the
 * same ids on the server and in the browser. An id a row already has is
 * skipped, so a padded row stored by the parent and padded again under a
 * higher `min` doesn't share its id. Returns `rows` itself when nothing
 * changes.
 */
function seedConditions(
  rows: Condition[] | undefined,
  seed: string,
  properties: ConditionProperty[],
  min: number,
): Condition[] {
  const input = Array.isArray(rows) ? rows : [];
  let changed = !Array.isArray(rows);
  const taken = new Set<string>();
  for (const row of input) {
    if (row && typeof row === 'object' && typeof row.id === 'string' && row.id) taken.add(row.id);
  }
  const fresh = (base: string) => {
    let id = base;
    for (let suffix = 1; taken.has(id); suffix += 1) id = `${base}-${suffix}`;
    taken.add(id);
    return id;
  };
  const out = input.map((row, index) => {
    if (!row || typeof row !== 'object' || (typeof row.id === 'string' && row.id)) return row;
    changed = true;
    return { ...row, id: fresh(`c-${seed}-${index}`) };
  });
  const objects = out.filter((row) => row && typeof row === 'object').length;
  if (objects < min) {
    const offered = conditionProperties(properties);
    let next = 0;
    for (let index = 0; index < min - objects; index += 1) {
      while (taken.has(`c-${seed}-p${next}`)) next += 1;
      out.push(createCondition(offered, fresh(`c-${seed}-p${next}`)));
    }
    changed = true;
  }
  return changed ? out : (rows as Condition[]);
}

/**
 * Rows of property, operator and value with add and remove.
 *
 * @example
 * ```tsx
 * const [conditions, setConditions] = useState<Condition[]>([]);
 *
 * <ConditionBuilder
 *   value={conditions}
 *   onValueChange={setConditions}
 *   properties={properties}
 *   max={5}
 *   label="Conditions (optional)"
 * />
 * ```
 */
export const ConditionBuilder = forwardRef<HTMLFieldSetElement, ConditionBuilderProps>(
  (
    {
      value,
      defaultValue,
      properties: propertiesProp,
      min,
      max,
      label,
      hint,
      error,
      errors,
      size = 'sm',
      disabled = false,
      name,
      announce = true,
      strings: stringsProp,
      classes = {},
      onValueChange,
      className,
      'aria-describedby': callerDescribedBy,
      'aria-invalid': callerInvalid,
      form,
      ...rest
    },
    ref,
  ) => {
    const { t, tChoice, locale } = useTranslator();
    const translated = conditionBuilderStrings(t);
    const text = {
      ...translated,
      ...stringsProp,
      operators: { ...translated.operators, ...stringsProp?.operators },
    };
    const root = useRef<HTMLFieldSetElement | null>(null);
    const rootRef = useCallback(
      (node: HTMLFieldSetElement | null) =>
        attachRefs(
          node,
          (element) => {
            root.current = element;
          },
          ref,
        ),
      [ref],
    );

    const uid = useId();

    // Rows built on render (ids missing, or padding to `min`) get ids from
    // `useId`, so server rendering and hydration agree. Rows added later by
    // Add only exist in the browser and keep the engine's random ids.
    const seed = uid.replace(/[^A-Za-z0-9_-]/g, '');
    const floor = conditionMin(min, max);
    const [seededDefault] = useState(() =>
      value === undefined ? seedConditions(defaultValue, seed, propertiesProp, floor) : undefined,
    );
    const seededValue = useMemo(
      () => (value === undefined ? undefined : seedConditions(value, seed, propertiesProp, floor)),
      // Not on `properties`: an inline list is new every render.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [value, seed, floor],
    );
    const latestChange = useRef(onValueChange);
    latestChange.current = onValueChange;
    useEffect(() => {
      if (seededValue !== undefined && seededValue !== value) latestChange.current?.(seededValue);
    }, [seededValue, value]);

    // Errors are kept here, not in the engine, so a new object with the same
    // messages shows them again (the engine only syncs on a content change).
    const api = useConditionBuilder(root, {
      value: seededValue,
      defaultValue: seededDefault ?? defaultValue,
      onValueChange,
      properties: propertiesProp,
      min,
      max,
      strings: text,
      announce,
    });

    // `edited` is set by this builder's own add, remove and field handlers,
    // and read (then cleared) on the next render that brings new rows or new
    // errors. A render is an edit only when that flag is set and the rows'
    // content changed, so a parent that clones unchanged rows on Save still
    // gets its identical errors shown again.
    const [tracked, setTracked] = useState(() => ({
      rows: api.conditions,
      rowsKey: JSON.stringify(api.conditions),
      errors,
      key: errorsKey(errors),
      shown: errors ?? NO_ERRORS,
      edited: false,
    }));
    let shownErrors = tracked.shown;
    if (tracked.rows !== api.conditions || tracked.errors !== errors) {
      const fresh = tracked.errors !== errors;
      const key = fresh ? errorsKey(errors) : tracked.key;
      const rowsKey =
        tracked.rows === api.conditions ? tracked.rowsKey : JSON.stringify(api.conditions);
      const edit = tracked.edited && rowsKey !== tracked.rowsKey;
      // New content always shows. The same content in a new object shows
      // again too, unless this render also carries an edit to the rows.
      if (fresh && (key !== tracked.key || !edit)) {
        shownErrors = errors ?? NO_ERRORS;
      }
      setTracked({
        rows: api.conditions,
        rowsKey,
        errors,
        key,
        shown: shownErrors,
        edited: false,
      });
    }
    const markEdited = () =>
      setTracked((previous) => (previous.edited ? previous : { ...previous, edited: true }));
    const errorFor = (rowId: string, field: Field) => shownErrors[rowId]?.[field] ?? '';
    const hideError = (rowId: string, field: Field) =>
      setTracked((previous) => {
        const row = previous.shown[rowId];
        if (!row?.[field]) return previous.edited ? previous : { ...previous, edited: true };
        const { [field]: _hidden, ...others } = row;
        return { ...previous, edited: true, shown: { ...previous.shown, [rowId]: others } };
      });

    const hintText = hint ?? stringsProp?.hint;
    const hintId = hasContent(hintText) ? `${uid}-hint` : undefined;
    const errorId = error ? `${uid}-error` : undefined;
    const describedBy = [hintId, errorId, callerDescribedBy].filter(Boolean).join(' ') || undefined;

    // An override wins only for the counts it covers: limit for any count,
    // limitOne for 1. A count no override covers keeps the translated plural.
    const ownLimit = (max === 1 && stringsProp?.limitOne) || stringsProp?.limit;
    const limitText =
      max === undefined
        ? ''
        : ownLimit
          ? // The engine fills `{max}`; the default and the docs use `{count}`.
            conditionLimitText(max, stringsProp, locale).replace(/\{count\}/g, String(max))
          : tChoice('Up to {count} condition.|Up to {count} conditions.', max);

    const part = (partName: ConditionBuilderPart) => ({
      'data-scope': 'condition-builder',
      'data-part': partName,
      className: classes[partName],
    });

    const offered = api.properties;
    const grouped = offered.some((property) => hasContent(property.group));
    const longList = offered.length > CONDITION_SELECT_LIMIT;
    const propertyOptions: (SelectOption<string> | SelectOptionGroup<string>)[] = [];
    if (grouped && !longList) {
      for (const property of offered) {
        const option = { value: property.key, label: property.label };
        const groupLabel = property.group ?? '';
        const last = propertyOptions.at(-1);
        if (groupLabel === '') propertyOptions.push(option);
        else if (last && typeof last === 'object' && 'options' in last && last.label === groupLabel)
          last.options.push(option);
        else propertyOptions.push({ label: groupLabel, options: [option] });
      }
    } else {
      for (const property of offered)
        propertyOptions.push({ value: property.key, label: property.label });
    }

    const fieldLabel = (htmlFor: string, labelId: string, children: string) => (
      <label {...part('fieldLabel')} id={labelId} htmlFor={htmlFor}>
        {children}
      </label>
    );

    const rows = api.conditions.map((row, index) => {
      const base = `${uid}-r${idSafe(row.id)}`;
      const rowErrorId = `${base}-error`;
      const messages = FIELDS.map((field) => [field, errorFor(row.id, field)] as const).filter(
        ([, message]) => message !== '',
      );
      const invalid = (field: Field) => messages.some(([name]) => name === field);
      const describe = (field: Field) => (invalid(field) ? rowErrorId : undefined);
      const control = api.control(row);
      const operators = api.operators(row);
      const set = (field: Field) => (next: unknown) => {
        api.set(row.id, field, next === null || next === undefined ? '' : String(next));
        hideError(row.id, field);
      };

      // A value the lists no longer offer (a property the registry dropped, an
      // unlisted enum value or operator) shows as unchosen, not as whatever
      // option the browser would select instead.
      const propertyValue = offered.some((property) => property.key === row.property)
        ? row.property
        : '';
      const operatorValue = operators.some((operator) => operator.value === row.operator)
        ? row.operator
        : '';
      const selectValue = (control.options ?? []).some((option) => option.value === row.value)
        ? row.value
        : '';

      const propertyId = `${base}-property`;
      const operatorId = `${base}-operator`;
      const valueId = `${base}-value`;

      const propertyControl = longList ? (
        <Combobox
          id={propertyId}
          size={size}
          disabled={disabled}
          invalid={invalid('property')}
          aria-describedby={describe('property')}
          portal
          options={offered.map((property) => ({
            value: property.key,
            label: property.label,
            description: property.group,
          }))}
          value={row.property === '' ? null : row.property}
          onValueChange={set('property')}
        />
      ) : (
        <Select
          id={propertyId}
          size={size}
          disabled={disabled}
          invalid={invalid('property')}
          aria-describedby={describe('property')}
          placeholder={propertyValue === '' ? undefined : ''}
          options={propertyOptions}
          value={propertyValue}
          onValueChange={set('property')}
        />
      );

      let valueControl: ReactNode;
      if (control.control === 'select') {
        valueControl = (
          <Select
            id={valueId}
            size={size}
            disabled={disabled}
            invalid={invalid('value')}
            aria-describedby={describe('value')}
            placeholder={selectValue === '' ? undefined : ''}
            options={control.options ?? []}
            value={selectValue}
            onValueChange={set('value')}
          />
        );
      } else if (control.control === 'combobox') {
        valueControl = (
          <Combobox
            id={valueId}
            size={size}
            disabled={disabled}
            invalid={invalid('value')}
            aria-describedby={describe('value')}
            options={control.options ?? []}
            value={row.value === '' ? null : row.value}
            onValueChange={set('value')}
          />
        );
      } else {
        valueControl = (
          <Input
            id={valueId}
            size={size}
            // A URL condition takes fragments ("contains example.com"), which
            // type=url would block in a native form; numbers take decimals.
            type={control.inputType === 'number' ? 'number' : 'text'}
            inputMode={control.inputType === 'url' ? 'url' : undefined}
            step={control.inputType === 'number' ? 'any' : undefined}
            dir={control.dir}
            disabled={disabled || control.control === 'none'}
            invalid={invalid('value')}
            aria-describedby={describe('value')}
            value={row.value}
            onValueChange={set('value')}
          />
        );
      }

      // A Combobox's input is `{id}-control`, labelled by `{id}-label`.
      const forControl = (id: string, combobox: boolean) =>
        combobox ? [`${id}-control`, `${id}-label`] : [id, `${id}-label`];
      const [propertyFor, propertyLabelId] = forControl(propertyId, longList);
      const [valueFor, valueLabelId] = forControl(valueId, control.control === 'combobox');

      return (
        <div
          key={row.id}
          {...part('row')}
          data-id={row.id}
          role="group"
          aria-label={api.rowLabel(index)}
        >
          <div {...part('property')}>
            {fieldLabel(propertyFor!, propertyLabelId!, text.property)}
            {propertyControl}
          </div>
          <div {...part('operator')}>
            {fieldLabel(operatorId, `${operatorId}-label`, text.operator)}
            <Select
              id={operatorId}
              size={size}
              disabled={disabled || operators.length === 0}
              invalid={invalid('operator')}
              aria-describedby={describe('operator')}
              placeholder={operatorValue === '' ? undefined : ''}
              options={operators}
              value={operatorValue}
              onValueChange={set('operator')}
            />
          </div>
          <div {...part('value')}>
            {fieldLabel(valueFor!, valueLabelId!, text.value)}
            {valueControl}
          </div>
          {api.canRemove ? (
            <Button
              {...part('remove')}
              variant="ghost"
              color="neutral"
              size="sm"
              iconOnly
              leadingIcon="x"
              aria-label={api.removeLabel(index, row)}
              disabled={disabled}
              onClick={() => {
                markEdited();
                api.remove(row.id);
              }}
            />
          ) : null}
          {messages.length ? (
            <p {...part('rowError')} id={rowErrorId}>
              <IconSvg name="circle-alert" />
              <span>{messages.map(([, message]) => message).join(' ')}</span>
            </p>
          ) : null}
          {name ? (
            <>
              <input
                type="hidden"
                name={`${name}[${index}][property]`}
                value={row.property}
                form={form}
                disabled={disabled || undefined}
              />
              <input
                type="hidden"
                name={`${name}[${index}][operator]`}
                value={row.operator}
                form={form}
                disabled={disabled || undefined}
              />
              <input
                type="hidden"
                name={`${name}[${index}][value]`}
                value={row.value}
                form={form}
                disabled={disabled || undefined}
              />
            </>
          ) : null}
        </div>
      );
    });

    return (
      <fieldset
        {...rest}
        ref={rootRef}
        className={cx('apui-condition-builder', classes.root, className)}
        data-scope="condition-builder"
        data-part="root"
        data-size={size}
        data-disabled={flag(disabled)}
        aria-describedby={describedBy}
        aria-invalid={error ? true : callerInvalid}
        form={form}
      >
        <legend {...part('label')}>{label ?? text.label}</legend>
        <div {...part('list')}>{rows}</div>
        {api.canAdd ? (
          <Button
            {...part('add')}
            variant="ghost"
            color="primary"
            size="sm"
            leadingIcon="plus"
            disabled={disabled}
            onClick={() => {
              markEdited();
              api.add();
            }}
          >
            {text.add}
          </Button>
        ) : (
          <p {...part('limit')}>{limitText}</p>
        )}
        {hasContent(hintText) ? (
          <p {...part('hint')} id={hintId}>
            {hintText}
          </p>
        ) : null}
        {error ? (
          <p {...part('error')} id={errorId}>
            <IconSvg name="circle-alert" />
            {error}
          </p>
        ) : null}
      </fieldset>
    );
  },
);

ConditionBuilder.displayName = 'ConditionBuilder';
