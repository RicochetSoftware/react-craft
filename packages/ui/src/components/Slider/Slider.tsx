import * as React from 'react';
import { Slider as BaseSlider } from '@base-ui/react/slider';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import { useFormControl } from '../FormControl/FormControl';
import './Slider.css';

export interface SliderMark {
  value: number;
  label?: React.ReactNode;
}

export interface SliderProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'color'> {
  value?: number | number[];
  defaultValue?: number | number[];
  /** MUI signature: (event, value, activeThumb). */
  onChange?: (event: Event, value: number | number[], activeThumb: number) => void;
  onChangeCommitted?: (event: Event | React.SyntheticEvent, value: number | number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
  /** Tick marks under the groove. `true` = one per step. */
  marks?: boolean | SliderMark[];
  /** Fill between min and the value. WoW's own sliders have none (`false`). */
  track?: 'normal' | 'inverted' | false;
  valueLabelDisplay?: 'on' | 'auto' | 'off';
  valueLabelFormat?: string | ((value: number, index: number) => React.ReactNode);
  /**
   * Show the min/max under the ends of the groove, like OptionsSliderTemplate's
   * $parentLow / $parentHigh font strings. Pass strings to override the text.
   */
  limits?: boolean | [React.ReactNode, React.ReactNode];
  /** Label drawn above the slider ($parentText, OptionsFontHighlight). */
  label?: React.ReactNode;
  name?: string;
  size?: 'small' | 'medium';
  getAriaValueText?: (value: number, index: number) => string;
  'aria-label'?: string;
  color?: string;
  sx?: SxProps;
}

function fmt(format: SliderProps['valueLabelFormat'], v: number, i: number): React.ReactNode {
  if (typeof format === 'function') return format(v, i);
  if (typeof format === 'string') return format;
  return v;
}

/**
 * OptionsSliderTemplate: UI-SliderBar-Border/Background backdrop (edge 8,
 * insets 3/3/6/6), 144x17, UI-SliderBar-Button-Horizontal 32x32 thumb.
 */
export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    onChange,
    onChangeCommitted,
    min = 0,
    max = 100,
    step = 1,
    disabled,
    orientation = 'horizontal',
    marks,
    track = 'normal',
    valueLabelDisplay = 'off',
    valueLabelFormat,
    limits,
    label,
    name,
    size = 'medium',
    getAriaValueText,
    'aria-label': ariaLabel,
    color: _color,
    sx,
    className,
    style,
    ...rest
  },
  ref,
) {
  const fc = useFormControl();
  const [internal, setInternal] = React.useState<number | number[]>(value ?? defaultValue ?? min);
  const current = value ?? internal;
  const values = Array.isArray(current) ? current : [current];

  const markList: SliderMark[] = React.useMemo(() => {
    if (marks === true) {
      const out: SliderMark[] = [];
      for (let v = min; v <= max + 1e-9; v += step) out.push({ value: v });
      return out;
    }
    return marks || [];
  }, [marks, min, max, step]);

  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const [low, high] = Array.isArray(limits) ? limits : [fmt(valueLabelFormat, min, 0), fmt(valueLabelFormat, max, 0)];

  return (
    <BaseSlider.Root
      ref={ref}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v, details) => {
        setInternal(v as number | number[]);
        onChange?.(details.event as Event, v as number | number[], details.activeThumbIndex ?? 0);
      }}
      onValueCommitted={(v, details) => onChangeCommitted?.(details.event as Event, v as number | number[])}
      min={min}
      max={max}
      step={step}
      disabled={disabled ?? fc?.disabled}
      orientation={orientation}
      name={name}
      className={cx(
        'rc-slider',
        `rc-slider--${orientation}`,
        `rc-slider--${size}`,
        markList.some((m) => m.label != null) && 'rc-slider--labelled-marks',
        valueLabelDisplay !== 'off' && 'rc-slider--value-label',
        className,
      )}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      {label != null && <BaseSlider.Label className="rc-slider__label rc-font-GameFontHighlightSmall">{label}</BaseSlider.Label>}
      <BaseSlider.Control className="rc-slider__control">
        <BaseSlider.Track className="rc-slider__track rc-bd rc-bd--slider">
          {track === 'normal' && <BaseSlider.Indicator className="rc-slider__fill" />}
          {track === 'inverted' && (
            <span
              className="rc-slider__fill rc-slider__fill--inverted"
              style={
                orientation === 'vertical'
                  ? { bottom: `${pct(values[values.length - 1])}%`, top: 0 }
                  : { left: `${pct(values[values.length - 1])}%`, right: 0 }
              }
            />
          )}
          {markList.map((m) => (
            <span
              key={m.value}
              aria-hidden
              className={cx(
                'rc-slider__mark',
                values.some((v) => (track === 'inverted' ? m.value >= v : m.value <= v)) && 'rc-slider__mark--active',
              )}
              style={orientation === 'vertical' ? { bottom: `${pct(m.value)}%` } : { left: `${pct(m.value)}%` }}
            />
          ))}
          {values.map((v, i) => (
            <BaseSlider.Thumb
              key={i}
              index={values.length > 1 ? i : undefined}
              className="rc-slider__thumb rc-focusable"
              aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
              getAriaValueText={getAriaValueText ? (_formatted, val, idx) => getAriaValueText(val, idx) : undefined}
            >
              {valueLabelDisplay !== 'off' && (
                <span
                  className={cx('rc-slider__value rc-bd rc-bd--tooltip rc-bd--tinted', valueLabelDisplay === 'on' && 'rc-slider__value--on')}
                  aria-hidden
                >
                  {fmt(valueLabelFormat, v, i)}
                </span>
              )}
            </BaseSlider.Thumb>
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
      {markList.some((m) => m.label != null) && (
        <div className="rc-slider__marklabels" aria-hidden>
          {markList
            .filter((m) => m.label != null)
            .map((m) => (
              <span
                key={m.value}
                className="rc-slider__marklabel"
                style={orientation === 'vertical' ? { bottom: `${pct(m.value)}%` } : { left: `${pct(m.value)}%` }}
              >
                {m.label}
              </span>
            ))}
        </div>
      )}
      {limits && (
        <div className="rc-slider__limits" aria-hidden>
          <span className="rc-font-GameFontHighlightSmall">{orientation === 'vertical' ? high : low}</span>
          <span className="rc-font-GameFontHighlightSmall">{orientation === 'vertical' ? low : high}</span>
        </div>
      )}
    </BaseSlider.Root>
  );
});
