export type DeeperOfferProps = {
  /** How many follow-up questions the model chose (1-3), once they have arrived. */
  count?: number;
  /** Tapped before the questions arrived: waiting for them. */
  waiting: boolean;
  onOpen: () => void;
};
