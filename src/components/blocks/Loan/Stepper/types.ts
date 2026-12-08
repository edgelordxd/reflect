export type StepperProps = {
  label: string;
  value: number;
  step: number;
  min: number;
  max: number;
  /** Shown after the value, like "%". */
  unit: string;
  onChange: (value: number) => void;
};
