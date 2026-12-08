export type GuideErrorProps = {
  message: string;
  /** Some blocks arrived before the error and stay on screen. */
  kept: boolean;
  onRetry: () => void;
};
