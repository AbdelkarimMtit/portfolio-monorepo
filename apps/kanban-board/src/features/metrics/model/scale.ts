const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const MAX_LINES = 4;

/** Round values for the lines of an axis from zero to at least the largest value. */
export function getTicks(largest: number): number[] {
  const step = STEPS.find((size) => largest / size <= MAX_LINES) ?? Math.ceil(largest / MAX_LINES);
  const count = Math.max(Math.ceil(largest / step), 1);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
