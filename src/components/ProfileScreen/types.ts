export type ProfileScreenProps = {
  /** The question to open on. */
  start?: number;
  /** Change one answer from the overview: no progress, and the screen closes after it. */
  single?: boolean;
  onBack: () => void;
  onDone: () => void;
};
