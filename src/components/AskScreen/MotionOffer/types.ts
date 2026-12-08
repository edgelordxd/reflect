export type MotionOfferProps = {
  /** The 5 seconds are over: the offer sinks away before it unmounts. */
  leaving: boolean;
  /** still: the person turned the motion off; false: they kept it. */
  onClose: (still: boolean) => void;
};
