/* Where the line chart's points go in its SVG. Plain functions: no React. */

export const WIDTH = 320;
export const HEIGHT = 160;
export const PADDING = { left: 8, right: 8, top: 16, bottom: 28 };

/** The y of the x axis, at the bottom of the plot area. */
export const AXIS_Y = HEIGHT - PADDING.bottom;

/** At most ~6 x labels fit on a phone. */
const MAX_LABELS = 6;

/** Maps the values onto the SVG: point positions, the line path, the shaded area under it, and which labels to show. */
export function lineGeometry(values: number[]) {
  const minValue = Math.min(...values, 0);
  const maxValue = Math.max(...values) || 1;
  const valueRange = maxValue - minValue || 1;

  const xOf = (index: number) => PADDING.left + (index * (WIDTH - PADDING.left - PADDING.right)) / (values.length - 1);
  const yOf = (value: number) =>
    PADDING.top + (1 - (value - minValue) / valueRange) * (HEIGHT - PADDING.top - PADDING.bottom);

  const linePath = values
    .map((value, index) => `${index ? 'L' : 'M'}${xOf(index).toFixed(1)},${yOf(value).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${xOf(values.length - 1)},${AXIS_Y} L${xOf(0)},${AXIS_Y} Z`;

  const labelEvery = Math.ceil(values.length / MAX_LABELS);
  const showsLabel = (index: number) => index % labelEvery === 0 || index === values.length - 1;

  return { xOf, yOf, linePath, areaPath, showsLabel };
}
