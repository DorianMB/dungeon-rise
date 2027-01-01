const compactUnits = ['K', 'M', 'B', 'T'] as const;
const exactNumberFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function formatExactNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return exactNumberFormatter.format(Object.is(value, -0) ? 0 : value);
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0 || Math.abs(value) < 1_000) return formatExactNumber(value);

  const sign = value < 0 ? '-' : '';
  const absolute = Math.abs(value);
  let unitIndex = Math.min(compactUnits.length - 1, Math.floor(Math.log10(absolute) / 3) - 1);
  let scaled = absolute / 1_000 ** (unitIndex + 1);
  let rounded = Number(scaled.toFixed(2));

  if (rounded >= 1_000 && unitIndex < compactUnits.length - 1) {
    unitIndex += 1;
    scaled = absolute / 1_000 ** (unitIndex + 1);
    rounded = Number(scaled.toFixed(2));
  }

  return `${sign}${exactNumberFormatter.format(rounded)}${compactUnits[unitIndex]}`;
}

