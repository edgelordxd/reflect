import type { ReactNode } from 'react';

export type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  /** Accessible name when no visible heading names the input. */
  label?: string;
  /** id of the visible heading that names the input. */
  labelledBy?: string;
  sendLabel: string;
  maxLength?: number;
  /** Waiting for the answer: a breathing dot replaces the arrow, the input is read-only. */
  busy?: boolean;
  /** Floats just above the input, out of the page flow, so showing or hiding it never moves the screen. */
  above?: ReactNode;
};
