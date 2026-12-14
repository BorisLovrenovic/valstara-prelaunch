// Founder decision 2026-12-13: the member page snows over the Christmas
// season, in the side gutters only, never over the content. Everything here
// is a pure function of its inputs; the page passes the clock.

/** The season, in UTC: 1 December to 6 January inclusive. */
export function snowSeason(now: Date): boolean {
  const month = now.getUTCMonth();
  return month === 11 || (month === 0 && now.getUTCDate() <= 6);
}

/**
 * One flake: where it falls across its gutter, how far into its fall it
 * starts, and its size, speed and resting height, each as a fraction from 0
 * to 1 that the page's CSS scales by its tokens.
 */
export interface SnowFlake {
  readonly x: number;
  readonly delay: number;
  readonly size: number;
  readonly speed: number;
  readonly y: number;
}

/** Flakes per gutter: enough to read as snow, few enough to stay quiet. */
export const snowFlakesPerGutter = 14;

// Low-discrepancy sequences spread the flakes evenly without a random number
// generator, so every render, and every test, draws the same snow.
const fraction = (value: number) => value - Math.floor(value);
const round = (value: number) => Math.round(value * 1000) / 1000;

/** The flakes of one gutter; the second gutter is offset so the two differ. */
export function snowFlakes(
  gutter: 0 | 1,
  count: number = snowFlakesPerGutter,
): readonly SnowFlake[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError('A flake count must be a non-negative integer.');
  }
  return Array.from({ length: count }, (_, index) => {
    const n = index + 1 + gutter * count;
    return {
      x: round(fraction(n * 0.618034)),
      delay: round(fraction(n * 0.754878 + 0.1)),
      size: round(0.5 + fraction(n * 0.56984) * 0.5),
      speed: round(0.75 + fraction(n * 0.414214) * 0.5),
      y: round(fraction(n * 0.381966 + 0.05)),
    };
  });
}
