export type ProfileViewProps = {
  onBack: () => void;
  /** Opens one question to change, by its number in the list. */
  onEdit: (index: number) => void;
};
