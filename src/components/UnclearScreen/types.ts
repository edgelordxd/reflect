export type UnclearScreenProps = {
  request: string;
  suggestions: string[];
  /** Not about learning or harmful (src/lib/route.ts): a polite "can't help" with things to learn instead. */
  refused?: boolean;
  busy: boolean;
  onAsk: (request: string) => void;
  onBack: () => void;
};
