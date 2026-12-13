import { layoutCopy } from './layout.ts';

export const emailCopy = {
  senderName: 'Valstara',
  wordmark: layoutCopy.siteName,
  // The site footer's §3.4 legal line and contact address, shared verbatim.
  footer: {
    legalLine: layoutCopy.legalLine,
    supportEmail: layoutCopy.supportEmail,
  },
  seed: {
    subject: (marker: string) => `Valstara delivery seed ${marker}`,
    text: (marker: string) =>
      `Valstara delivery seed ${marker}. This mailbox is used for delivery monitoring.`,
    broadcastText: (marker: string, url: string) =>
      `Valstara broadcast seed ${marker}. Link: ${url}`,
    broadcastHtml: (marker: string, url: string) =>
      `<p>Valstara broadcast seed ${marker}.</p><a href="${url}">Valstara</a>`,
  },
  unsubscribe: 'Unsubscribe',
  status: 'View your status',
  rules: 'Read the giveaway rules',
  /**
   * The header lockup's alternative text. The lockup is one first-party
   * image, the same for every recipient (founder decision 2026-12-12).
   */
  logoAlt: 'Valstara',
  // Founder decision 2026-12-12: every transactional mail opens with a plain
  // heading (its first line), says why it arrived, and says what to do if
  // the reader did not ask for it. The site says "confirm", so the mail does.
  verify: {
    subject: 'Confirm your email for the Valstara waitlist',
    preheader: 'Confirm your email address to save your place on the waitlist.',
    firstLine: 'Confirm your email address',
    body: 'You asked to join the Valstara waitlist with this email address. Confirm it to save your place.',
    ignore:
      'The link works for 7 days. If you didn’t sign up, you can ignore this email.',
    action: 'Confirm email address',
  },
  reminder: {
    subject: 'Your Valstara waitlist place isn’t confirmed yet',
    preheader: 'Confirm your email address to join the waitlist.',
    firstLine: 'Your email address isn’t confirmed yet',
    body: 'You started joining the Valstara waitlist, but your email address isn’t confirmed. Your place only counts once you confirm it.',
    ignore: 'If you didn’t sign up, you can ignore this email.',
    action: 'Confirm email address',
  },
  welcome: {
    subject: 'You’re on the Valstara waitlist',
    preheader: 'Your place is confirmed. Here’s your referral link.',
    firstLine: 'You’re on the waitlist',
    body: 'Your email address is confirmed and your place on the Valstara waitlist is saved.',
    /** A member who is not yet in early access; the count is from configuration. */
    earlyAccessNotYet: (remaining: number) =>
      `Early access opens on 12 September 2027. Refer ${remaining} ${remaining === 1 ? 'friend' : 'friends'} to get it.`,
    /** Every coupon mention carries its first-order condition (ADR-012). */
    referral: (maximumPercent: number) =>
      `Each friend who joins with your referral link and confirms their email counts as a referral. Referrals also earn coupons of up to ${maximumPercent}% extra off. You can use a coupon once a referred friend places their first order.`,
    referralLabel: 'Your referral link',
    giveaway: (entries: number, drawDate: string) =>
      `You also have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the giveaway. The draw is on ${drawDate}.`,
    status:
      'Your status page shows your referrals and rewards as they come in.',
    /**
     * E11.8-04: placed directly before the member's own referral link, for a
     * member another member referred. It names no one.
     */
    referredByMember:
      "You joined because a friend invited you. If you'd like to do the same, here's your own link.",
  },
  statusLink: {
    subject: 'Your Valstara status link',
    preheader: 'Open your waitlist status page.',
    firstLine: 'Your status link',
    body: 'Here’s the link you asked for. It opens your status page, where you can see your referrals and rewards.',
    ignore:
      'The link works for 30 days. If you didn’t ask for it, you can ignore this email.',
  },
  winner: {
    subject: 'You were drawn in the Valstara giveaway',
    preheader:
      'Confirm your eligibility before the deadline to receive your prize.',
    firstLine: 'You were drawn in the giveaway',
    body: 'Your entry was drawn in the Valstara giveaway. Before we can award your prize, we need you to confirm you are 13 or older and tell us your country of residence.',
    deadline: (date: Date) =>
      `Please respond by ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}, ${date.toISOString().slice(11, 16)} UTC. If we don’t hear from you by then, the prize goes to the next entry drawn.`,
    action: 'Confirm your eligibility',
  },
  weekly: {
    subject: 'Your weekly Valstara waitlist update',
    preheader: 'This week’s leaderboard by confirmed referrals.',
    firstLine: 'Here is this week’s Valstara waitlist update.',
    leaderboardHeading: 'Top 10 by confirmed referrals',
    snapshotAsOf: (asOf: string) => `Leaderboard as of ${asOf}.`,
    empty: 'No confirmed referrals are on the leaderboard yet.',
    entry: (rank: number, handle: string, count: number) =>
      `${rank}. ${handle}: ${count} confirmed ${count === 1 ? 'referral' : 'referrals'}`,
    // E11.8-03: the heading above the founder's note, as in the partner
    // digest. The note itself is the founder's own words, from
    // src/content/weekly-notes/.
    noteHeading: 'A note from the founder:',
  },
} as const;
