export type FitPanelProps = {
  /** Left out on a guide that is already the simpler version. */
  onSimpler?: () => void;
  /** A second way: "Step-by-step plan" / "One short guide" (the other shape), or "Back to the plan" from a stage. */
  alternative?: { label: string; onClick: () => void };
  onNew: () => void;
};
