export type MenuProps = {
  /** How many guides are saved; the "Your guides" row shows only when there is at least one. */
  guides: number;
  onLibrary: () => void;
  onProfile: () => void;
};
