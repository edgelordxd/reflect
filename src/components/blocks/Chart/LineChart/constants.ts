/** The SVG's own size (viewBox units); it scales to the width of the card. */
export const WIDTH = 320;
export const HEIGHT = 160;

/** Room around the plot area: the bottom holds the x labels. */
export const PADDING = { left: 8, right: 8, top: 16, bottom: 28 };

/** The y of the x axis, at the bottom of the plot area. */
export const AXIS_Y = HEIGHT - PADDING.bottom;

/** At most ~6 x labels fit on a phone. */
export const MAX_LABELS = 6;
