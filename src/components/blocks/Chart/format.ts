/** Big numbers with thousands separators, small ones with at most two decimals. */
export const formatValue = (value: number) =>
  Math.abs(value) >= 1000 ? Math.round(value).toLocaleString('en-US') : String(Math.round(value * 100) / 100);
