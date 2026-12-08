import * as React from 'react';
import { sxToStyle, type SxProps } from '../../system/sx';
import { cx } from '../../utils';
import './Stepper.css';

interface StepperCtx {
  activeStep: number;
  orientation: 'horizontal' | 'vertical';
  alternativeLabel: boolean;
  nonLinear: boolean;
  connector: React.ReactNode;
}
const StepperContext = React.createContext<StepperCtx>({
  activeStep: 0,
  orientation: 'horizontal',
  alternativeLabel: false,
  nonLinear: false,
  connector: null,
});

interface StepCtx {
  index: number;
  active: boolean;
  completed: boolean;
  disabled: boolean;
  last: boolean;
}
const StepContext = React.createContext<StepCtx>({ index: 0, active: false, completed: false, disabled: false, last: true });

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Zero-based index of the current step; steps before it are completed. */
  activeStep?: number;
  orientation?: 'horizontal' | 'vertical';
  /** Labels under the icons (horizontal only). */
  alternativeLabel?: boolean;
  /** Steps don't auto-complete from activeStep. */
  nonLinear?: boolean;
  /** Element between steps; `null` to hide. */
  connector?: React.ReactNode;
  sx?: SxProps;
}

/** MUI Stepper drawn as a quest chain: round slots joined by a bronze line. */
export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    activeStep = 0,
    orientation = 'horizontal',
    alternativeLabel = false,
    nonLinear = false,
    connector = <StepConnector />,
    className,
    style,
    sx,
    children,
    ...rest
  },
  ref,
) {
  const steps = React.Children.toArray(children).filter(React.isValidElement);
  const ctx = React.useMemo(
    () => ({ activeStep, orientation, alternativeLabel, nonLinear, connector }),
    [activeStep, orientation, alternativeLabel, nonLinear, connector],
  );
  return (
    <StepperContext.Provider value={ctx}>
      <div
        ref={ref}
        className={cx(
          'rc-stepper',
          `rc-stepper--${orientation}`,
          alternativeLabel && orientation === 'horizontal' && 'rc-stepper--alt',
          className,
        )}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {steps.map((step, index) => (
          <StepIndexContext.Provider key={step.key ?? index} value={{ index, last: index === steps.length - 1 }}>
            {step}
          </StepIndexContext.Provider>
        ))}
      </div>
    </StepperContext.Provider>
  );
});

const StepIndexContext = React.createContext({ index: 0, last: true });

export interface StepProps extends React.HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  completed?: boolean;
  disabled?: boolean;
  /** Override the position (normally set by Stepper). */
  index?: number;
  last?: boolean;
  sx?: SxProps;
}

export const Step = React.forwardRef<HTMLDivElement, StepProps>(function Step(
  { active: activeProp, completed: completedProp, disabled: disabledProp, index: indexProp, last: lastProp, className, style, sx, children, ...rest },
  ref,
) {
  const stepper = React.useContext(StepperContext);
  const pos = React.useContext(StepIndexContext);
  const index = indexProp ?? pos.index;
  const last = lastProp ?? pos.last;
  const active = activeProp ?? stepper.activeStep === index;
  const completed = completedProp ?? (!stepper.nonLinear && stepper.activeStep > index);
  const disabled = disabledProp ?? (!stepper.nonLinear && stepper.activeStep < index);
  const ctx = React.useMemo(() => ({ index, active, completed, disabled, last }), [index, active, completed, disabled, last]);

  const showConnector = index > 0 && stepper.connector && stepper.orientation === 'horizontal';
  return (
    <StepContext.Provider value={ctx}>
      {showConnector && !stepper.alternativeLabel && stepper.connector}
      <div
        ref={ref}
        className={cx(
          'rc-step',
          active && 'rc-step--active',
          completed && 'rc-step--completed',
          disabled && 'rc-step--disabled',
          className,
        )}
        style={sxToStyle(sx, style)}
        {...rest}
      >
        {showConnector && stepper.alternativeLabel && stepper.connector}
        {children}
        {stepper.orientation === 'vertical' && !last && stepper.connector}
      </div>
    </StepContext.Provider>
  );
});

export interface StepLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Secondary line, e.g. "Optional" or "0/10 Murlocs slain". */
  optional?: React.ReactNode;
  error?: boolean;
  /** Replace the numbered slot, e.g. with a WoW icon <img>. */
  icon?: React.ReactNode;
  sx?: SxProps;
}

export const StepLabel = React.forwardRef<HTMLSpanElement, StepLabelProps>(function StepLabel(
  { optional, error, icon, className, style, sx, children, ...rest },
  ref,
) {
  const step = React.useContext(StepContext);
  return (
    <span
      ref={ref}
      className={cx('rc-step-label', error && 'rc-step-label--error', className)}
      style={sxToStyle(sx, style)}
      aria-current={step.active ? 'step' : undefined}
      {...rest}
    >
      <StepIcon icon={icon} error={error} />
      <span className="rc-step-label__text">
        <span className="rc-step-label__label">{children}</span>
        {optional && <span className="rc-step-label__optional">{optional}</span>}
      </span>
    </span>
  );
});

export interface StepIconProps {
  icon?: React.ReactNode;
  error?: boolean;
  className?: string;
}

export function StepIcon({ icon, error, className }: StepIconProps) {
  const step = React.useContext(StepContext);
  const custom = icon != null && typeof icon !== 'number' && typeof icon !== 'string';
  return (
    <span className={cx('rc-step-icon', custom && 'rc-step-icon--custom', error && 'rc-step-icon--error', className)}>
      {custom ? icon : error ? '!' : step.completed ? <span className="rc-step-icon__check" aria-label="completed" /> : (icon ?? step.index + 1)}
    </span>
  );
}

export interface StepConnectorProps extends React.HTMLAttributes<HTMLSpanElement> {
  sx?: SxProps;
}

export function StepConnector({ className, style, sx, ...rest }: StepConnectorProps) {
  const step = React.useContext(StepContext);
  return (
    <span
      aria-hidden
      className={cx('rc-step-connector', (step.completed || step.active) && 'rc-step-connector--lit', className)}
      style={sxToStyle(sx, style)}
      {...rest}
    >
      <span className="rc-step-connector__line" />
    </span>
  );
}
