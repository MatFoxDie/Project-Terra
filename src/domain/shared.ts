export const UNIT_MB = 144;

export function mbToBars(mb: number): number {
  return mb / UNIT_MB;
}

export function barsToMb(bars: number): number {
  return bars * UNIT_MB;
}

export function midpoint(min: number, max: number): number {
  return (min + max) / 2;
}

export function isWithinRange(value: number, min: number, max: number): boolean {
  return value >= min && value <= max;
}

export function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}
