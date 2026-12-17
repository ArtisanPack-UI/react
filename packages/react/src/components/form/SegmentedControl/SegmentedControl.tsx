/**
 * @module SegmentedControl
 *
 * The design-system SegmentedControl (#148, D-090): chooses one setting from
 * two to five short options, such as Pinned / Daily / None or a density, as
 * joined segments on a track. Renders the `.apui-segmented-control` markup
 * contract styled by `@artisanpack-ui/css`; parts are scoped
 * `segmented-control`.
 *
 * A radio group of native radios sharing one name, with no behavior hook: the
 * platform supplies the single tab stop, the arrow keys (which follow the
 * text direction and skip disabled segments) and form submission. Use Tabs to
 * switch panels and RadioGroup for options that need a description.
 *
 * @packageDocumentation
 */

import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import type { ChoiceValue } from '../../../internal/choice';
import { IconPart, IconSvg } from '../../../internal/icon';
import { cx, flag, hasContent, type PartClasses } from '../../../internal/parts';

/** One SegmentedControl option: a string (value and label), or an object. */
export type SegmentedControlOption<V extends ChoiceValue = ChoiceValue> =
  | string
  | {
      /** The option's value. Compared as a string; `onValueChange` receives it as given. */
      value: V;
      /** The segment's text. Defaults to the value; every segment has one, so each is named. */
      label?: ReactNode;
      /** An icon before the text: a registered icon name, or a node. Decorative. */
      icon?: ReactNode;
      /** Disables this segment only. */
      disabled?: boolean;
    };

/** The size of a {@link SegmentedControl}, following the control heights. */
export type SegmentedControlSize = 'sm' | 'md' | 'lg';

/** The parts a {@link SegmentedControl} accepts extra classes for. */
export type SegmentedControlPart =
  | 'root'
  | 'label'
  | 'required'
  | 'track'
  | 'item'
  | 'control'
  | 'icon'
  | 'itemText'
  | 'hint'
  | 'error';

/**
 * Props for the {@link SegmentedControl} component.
 *
 * `className`, `style` and `id` go to the root, and `aria-label`,
 * `aria-labelledby` and `aria-describedby` to the radiogroup, so each segment
 * keeps its own name. Other input attributes (such as `form`, `autoFocus` or
 * `onBlur`) land on every radio.
 */
export interface SegmentedControlProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | 'type'
  | 'value'
  | 'defaultValue'
  | 'size'
  | 'children'
  | 'checked'
  | 'defaultChecked'
  | 'disabled'
  | 'required'
  | 'name'
> {
  /** The options: strings, or `{ value, label, icon, disabled }` objects. */
  options: SegmentedControlOption[];
  /** The selected value (controlled). Compared with the options as a string. */
  value?: ChoiceValue | null;
  /** The initial value of an uncontrolled control. */
  defaultValue?: ChoiceValue;
  /** Names the group: rendered above the track and referenced by `aria-labelledby`. */
  label: ReactNode;
  /** Hides the label visually, where the setting row already says what it is. @defaultValue `false` */
  hideLabel?: boolean;
  /** Help text under the track, linked to the group with `aria-describedby`. */
  hint?: ReactNode;
  /** Validation message. Marks the control invalid and is linked with `aria-describedby`. */
  error?: string;
  /** Marks the control invalid without a message. Emitted as `data-invalid`. @defaultValue `false` */
  invalid?: boolean;
  /** Disables every segment. Emitted as `data-disabled`. @defaultValue `false` */
  disabled?: boolean;
  /** Sets `aria-required` on the group and `required` on the radios, and shows the mark. @defaultValue `false` */
  required?: boolean;
  /** Follows the control heights. Emitted as `data-size`. @defaultValue `'md'` */
  size?: SegmentedControlSize;
  /** Stretches the track and shares it equally between the segments. Emitted as `data-full-width`. @defaultValue `false` */
  fullWidth?: boolean;
  /** The radios' shared name, which submits with a form. Defaults to a generated one. */
  name?: string;
  /** Extra classes per part; `classes.root` merges with `className`. */
  classes?: PartClasses<SegmentedControlPart>;
  /** Called with the chosen option's value, with its original type. */
  onValueChange?: (value: ChoiceValue) => void;
}

interface Segment {
  key: string;
  value: ChoiceValue;
  label: ReactNode;
  icon: ReactNode;
  disabled: boolean;
}

/** Normalizes options: string keys, original values. */
function segmentsFrom(options: readonly SegmentedControlOption[]): Segment[] {
  return options.map((option) =>
    typeof option === 'string'
      ? { key: option, value: option, label: option, icon: undefined, disabled: false }
      : {
          key: String(option.value),
          value: option.value,
          label: hasContent(option.label) ? option.label : String(option.value),
          icon: option.icon,
          disabled: option.disabled === true,
        },
  );
}

/**
 * Chooses one setting from a few short options. Controlled (`value` +
 * `onValueChange`) or uncontrolled (`defaultValue`). The ref points at the
 * root.
 *
 * @example
 * ```tsx
 * <SegmentedControl
 *   name="visibility"
 *   label="Show on dashboard"
 *   options={['Pinned', 'Daily', 'None']}
 *   value={visibility}
 *   onValueChange={setVisibility}
 * />
 * ```
 */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      options,
      value,
      defaultValue,
      label,
      hideLabel = false,
      hint,
      error,
      invalid = false,
      disabled = false,
      required = false,
      size = 'md',
      fullWidth = false,
      name,
      classes = {},
      className,
      style,
      id: explicitId,
      onValueChange,
      onChange,
      'aria-describedby': callerDescribedBy,
      'aria-label': groupAriaLabel,
      'aria-labelledby': callerLabelledBy,
      ...radio
    },
    ref,
  ) => {
    const generated = useId();
    const id = explicitId ?? generated;
    const groupName = name ?? id;
    const [uncontrolled, setUncontrolled] = useState<ChoiceValue | undefined>(defaultValue);
    const current = value !== undefined ? value : uncontrolled;
    const isInvalid = invalid || Boolean(error);
    const labelId = `${id}-label`;
    const hintId = hasContent(hint) ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId, callerDescribedBy].filter(Boolean).join(' ') || undefined;
    const segments = segmentsFrom(options);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      const segment = segments.find((option) => option.key === event.target.value);
      if (!segment) return;
      if (value === undefined) setUncontrolled(segment.value);
      onValueChange?.(segment.value);
    };

    return (
      <div
        ref={ref}
        id={id}
        style={style}
        className={cx('apui-segmented-control', classes.root, className)}
        data-scope="segmented-control"
        data-part="root"
        data-size={size}
        data-full-width={flag(fullWidth)}
        data-invalid={flag(isInvalid)}
        data-disabled={flag(disabled)}
      >
        <span
          className={cx(hideLabel && 'apui-sr-only', classes.label)}
          data-scope="segmented-control"
          data-part="label"
          id={labelId}
        >
          {label}
          {required ? (
            <span
              className={classes.required}
              data-scope="segmented-control"
              data-part="required"
              aria-hidden="true"
            >
              *
            </span>
          ) : null}
        </span>
        <div
          className={classes.track}
          data-scope="segmented-control"
          data-part="track"
          role="radiogroup"
          aria-labelledby={[labelId, callerLabelledBy].filter(Boolean).join(' ')}
          aria-label={groupAriaLabel}
          aria-describedby={describedBy}
          aria-invalid={isInvalid ? true : undefined}
          aria-required={required ? true : undefined}
        >
          {segments.map((segment) => {
            const segmentDisabled = disabled || segment.disabled;
            const iconName = typeof segment.icon === 'string' ? segment.icon : undefined;
            return (
              <label
                key={segment.key}
                className={classes.item}
                data-scope="segmented-control"
                data-part="item"
                data-disabled={flag(segmentDisabled)}
              >
                <input
                  {...radio}
                  type="radio"
                  className={classes.control}
                  data-scope="segmented-control"
                  data-part="control"
                  name={groupName}
                  value={segment.key}
                  checked={
                    current !== undefined && current !== null
                      ? String(current) === segment.key
                      : false
                  }
                  disabled={segmentDisabled || undefined}
                  required={required || undefined}
                  onChange={handleChange}
                />
                <IconPart
                  scope="segmented-control"
                  part="icon"
                  name={iconName}
                  node={iconName === undefined ? segment.icon : undefined}
                  mirror
                  className={classes.icon}
                />
                <span
                  className={classes.itemText}
                  data-scope="segmented-control"
                  data-part="item-text"
                >
                  {segment.label}
                </span>
              </label>
            );
          })}
        </div>
        {hintId ? (
          <p className={classes.hint} data-scope="segmented-control" data-part="hint" id={hintId}>
            {hint}
          </p>
        ) : null}
        {errorId ? (
          <p
            className={classes.error}
            data-scope="segmented-control"
            data-part="error"
            id={errorId}
          >
            <IconSvg name="circle-alert" />
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

SegmentedControl.displayName = 'SegmentedControl';
