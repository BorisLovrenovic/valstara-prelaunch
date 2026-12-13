// The email header lockup (founder decision 2026-12-12): the coral mark beside
// the wordmark, in the proportions of the site header's wide lockup
// (src/components/brand-lockup.astro: mark 32px, wordmark 20px, 12px apart),
// scaled to a 28px mark. scripts/design/email-logo.ts renders it from the
// committed brand file into these paths at three times this size.
//
// The header is white (founder decision 2026-12-13), so the ink wordmark is
// the one every client shows; a client that honours the layout's dark rules
// swaps in the light wordmark.

export const emailLogoPaths = {
  light: '/images/brand/email-lockup-on-light.png',
  dark: '/images/brand/email-lockup-on-dark.png',
} as const;

// The viewBoxes brand-lockup.astro crops the two parts to.
export const emailLogoMarkBox = { x: 32.9, y: 10.7, width: 58.7, height: 43.8 };
export const emailLogoWordmarkBox = {
  x: 10.7,
  y: 69.4,
  width: 101.1,
  height: 20.9,
};

const markHeight = 28;
const wordmarkHeight = (markHeight * 20) / 32;
const gap = (markHeight * 12) / 32;
const markWidth =
  (emailLogoMarkBox.width / emailLogoMarkBox.height) * markHeight;
const wordmarkWidth =
  (emailLogoWordmarkBox.width / emailLogoWordmarkBox.height) * wordmarkHeight;

/** Where each part sits in the lockup, in CSS pixels. */
export const emailLogoParts = {
  mark: { x: 0, y: 0, width: markWidth, height: markHeight },
  wordmark: {
    x: markWidth + gap,
    y: (markHeight - wordmarkHeight) / 2,
    width: wordmarkWidth,
    height: wordmarkHeight,
  },
} as const;

/** The displayed size, in CSS pixels, written into the email's img element. */
export const emailLogoSize = {
  width: Math.round(markWidth + gap + wordmarkWidth),
  height: markHeight,
} as const;
