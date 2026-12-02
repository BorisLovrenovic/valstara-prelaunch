import type { RulesRevision } from '../server/giveaway/rules.ts';

export const landingCopy = {
  meta: {
    title: 'Valstara waitlist',
    description:
      'Join the waitlist for Valstara, a direct seller of digital goods backed by the Triple Guarantee.',
  },
  // E11.9-03: the centred hero. Every figure is filled from its source: the
  // launch date from the launch configuration and the member limit from wave
  // 1, through ladder-presentation.ts, and the provider count from
  // provider-showcase.json, through landing-hero.ts.
  hero: {
    // The pill, linking to the rewards: the dated half, then the muted half,
    // which shows from 64rem. No early-access date is named (D-088, D-089).
    pillLaunch: (publicLaunch: string) => `Public launch ${publicLaunch}`,
    pillWave: 'Wave 1 gets early access',
    heading: 'Subscriptions and AI tools for less',
    // The three named providers must each be a launch provider; {n} is every
    // other launch provider (D-106 Q2 A).
    leadProviders: ['ChatGPT', 'Netflix', 'Spotify'],
    lead: (providers: readonly string[], more: number) =>
      `${providers.join(', ')} and ${more} more, below list price. Valstara is the seller, so the Triple Guarantee covers every order.`,
    note: (members: number) =>
      `Free to join. The first ${members.toLocaleString('en-US')} verified members get early access.`,
    // E11.9-04: the price cards in the hero frame. Every figure is the
    // comparison rules' output (src/server/prices/hero.ts); the plan label,
    // the term, the prices, the saving and the hidden "Valstara price" label
    // reuse the price pages' copy (src/copy/prices.ts).
    cards: {
      // "Netflix — Premium (4K) · 1 month" (D-113 Q4 A).
      name: (plan: string, term: string) => `${plan} · ${term}`,
      // The market in words, because each price is in its market's currency.
      marketList: (market: string) => `${market} list price`,
      // The flag-off form's two lines, in place of a Valstara price.
      delivered: 'Delivered within 24 hours',
      guarantee: 'Covered by the Triple Guarantee',
      // Only while two or more cards show a saving: the largest floored
      // saving among them, never an average (decision 2).
      upTo: (percent: string) => `Up to ${percent}% below list price`,
    },
  },
  form: {
    label: 'Email address',
    hint: "We'll email you a link to confirm your address.",
    placeholder: 'you@example.com',
    submit: 'Join the waitlist',
  },
  paused: {
    heading: 'Signups are paused',
    body: "We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon.",
  },
  catalogue: {
    heading: 'What you can buy at launch.',
    body: "Each sold under its provider's own name.",
  },
  seller: {
    heading: 'Sold and guaranteed by us',
    supportingLine:
      'On a marketplace, the site steps back and you chase a stranger. Valstara is the seller, so a problem with your order is ours to put right.',
  },
  how: {
    heading: 'Join in 3 steps.',
    headingLine: 'Free, with a one-click unsubscribe in every email.',
    steps: [
      'Join with your email address',
      'Confirm the email link',
      'Share your referral link',
    ],
    joinLine: 'One field, nothing else. No card and no password.',
    confirmLine: 'Your waitlist place counts once you confirm',
    shareLine: (target: number) =>
      target === 1
        ? '1 confirmed referral qualifies you for wave 1.'
        : `${target} confirmed referrals qualify you for wave 1.`,
    inboxHeading: 'Watch your inbox',
    inboxLine: 'We email you when early access opens.',
    pause: 'Pause animation',
    illustration: {
      join: 'Join',
      confirmSubject: 'Confirm your place',
      confirmSender: 'Valstara waitlist',
      confirm: 'Confirm',
      progress: (count: number, target: number) =>
        `${count} of ${target} confirmed referrals`,
      earlyAccessSubject: 'Early access is open',
    },
  },
  rewards: {
    heading: 'Rewards for joining.',
    supporting: {
      all: 'Early access, coupons and a giveaway.',
      coupons: 'Early access and coupons.',
      giveaway: 'Early access and a giveaway.',
      access: 'Early access.',
    },
    accessHeading: 'Early access in wave 1',
    firstMembers: (members: string) =>
      `The first ${members} verified members are in.`,
    referralAccess: (count: number) =>
      `After that, ${count} confirmed referrals get you in.`,
    pass: 'Wave 1 · Early access',
    passMembers: (members: string) => `First ${members} verified`,
    passReferrals: (count: number) => `${count} confirmed referrals`,
    couponHeading: (maximum: number) => `Coupons up to ${maximum}%`,
    couponScale: 'Confirmed referrals',
    couponStep: (count: number, percent: string) =>
      `${percent} at ${count} confirmed referrals`,
    couponAt: (count: number) => `${count} referrals`,
    prize: (
      rules: Pick<RulesRevision, 'prizeCount' | 'prizeApproxRetailValueEur'>,
    ) =>
      `${rules.prizeCount} ${rules.prizeCount === 1 ? 'bundle' : 'bundles'} worth about €${rules.prizeApproxRetailValueEur.toLocaleString('en-US')} each`,
    draw: (date: string) => `Draw on ${date}`,
    legacyEntries:
      '1 entry when you verify, 1 more for each friend who verifies.',
    legacyOwnEntry: '1 entry when you verify.',
    // Draft wording, pending the P12 review assigned to E11.8-07.
    legacyOwnEntryCondition:
      'Members who joined under the 13+ policy also need a giveaway opt-in.',
    legacyFriendEntryCondition:
      'Friends who joined under the 13+ policy need a giveaway opt-in by confirmation.',
    optInEntry: 'Verify and tick the separate giveaway box to get 1 entry.',
    friendOptInRequired:
      'Get 1 more per friend who verifies and has opted in by confirmation.',
    friendOptInOptional:
      "Get 1 more per friend who verifies. Your friend's opt-in is optional.",
    freeEntry: 'No purchase necessary',
    age: '18 and over',
    rulesLink: 'Read the giveaway rules',
    verifiedOnly: 'Only confirmed, verified referrals count.',
    leaderboardLink: 'See the leaderboard',
  },
  trust: {
    heading: 'The Triple Guarantee.',
    intro: 'Every order at launch is covered by three promises.',
    promises: [
      {
        numeral: 'I',
        title: 'Delivered within 24 hours.',
        line: 'Every order is fulfilled by hand, Monday to Friday, within 24 hours of purchase.',
      },
      {
        numeral: 'II',
        title: 'Protected, start to finish.',
        line: '256-bit encryption throughout. PCI-compliant payment handling. Your data is never sold.',
      },
      {
        numeral: 'III',
        title: 'Resolved, replaced, or refunded.',
        line: 'If anything goes wrong at any point during your subscription period, we resolve it. If it cannot be resolved, we replace it. If it cannot be replaced, we refund you. In that order, without argument.',
      },
    ],
    interfaces: [
      ['Order paid', 'Fulfilled by hand', 'Delivered within 24 hours'],
      [
        '256-bit encryption',
        'PCI-compliant payments',
        'Your data is never sold',
      ],
      ['Resolved', 'Replaced', 'Refunded'],
    ],
    // Read before each title by assistive technology; the drawn numeral is
    // aria-hidden.
    prefix: (numeral: string) => `${numeral}. `,
    link: 'Read the guarantee',
  },
  // E11.9-11: the questions section. The left column holds the heading, its
  // line, the support action, the support card (the section's picture, with
  // P14's photograph above it once supplied) and two trust links; the right
  // column holds the questions, collapsed. The questions that state a reward
  // or the giveaway follow their flags, and every figure is filled from its
  // source by landingFaq() in ladder-presentation.ts.
  faq: {
    heading: 'Questions',
    line: 'Something else on your mind? We read every message.',
    emailAction: 'Email support',
    // P14: the alt text of the support photograph, used only once the
    // founder supplies it (src/content/support-photo.ts).
    photoAlt: 'The person who answers Valstara support',
    card: {
      title: 'Valstara support',
      // Recorded in docs/brand/copy-rules.md#claims-that-must-stay-true as
      // the one wording of the response time used on the site.
      responseTime:
        'We aim to reply within 24–48 hours; up to 7 days if it needs investigation.',
    },
    links: [
      { href: '/legit', label: 'Is Valstara legit? See the evidence' },
      { href: '/about', label: 'Who we are' },
    ],
    questions: {
      price: 'How is it below list price?',
      company: 'Is Valstara a real company?',
      launch: 'When does Valstara open?',
      earlyAccess: 'Who gets early access?',
      coupons: 'How do the coupons work?',
      giveaway: 'How does the giveaway work?',
      cost: 'What does it cost to join?',
      email: 'What do you do with my email?',
      delivery: 'How fast is delivery after launch?',
      leave: 'Can I leave the waitlist?',
    },
    answers: {
      // The About page's sourcing sentences (src/content/about.md, "Why we
      // exist" and "What we are, and what we are not").
      price:
        "We source our goods from verified suppliers or acquire them directly, then sell them under our own name at our own prices. We won't always have the lowest price on the internet, but we state our terms and keep them.",
      // The legal line, then the About page's pointer to /legit.
      company: (legalLine: string) =>
        `Yes. ${legalLine} The company's registration details, and how to check us for yourself, are at valstara.com/legit.`,
      // The public-launch date comes from the configuration, through
      // landingFaq() in ladder-presentation.ts (D-090 Q1 A). No early-access
      // date is named.
      launch: (dates: { publicLaunch: string }) =>
        `Early access opens after the giveaway awards are resolved and we verify the handover to the store. The public launch is on ${dates.publicLaunch}. Join the waitlist and we'll email you when the store opens.`,
      // The wave-1 member limit and, while referral.enabled is on, the
      // referral threshold, from configuration.
      earlyAccess: (members: number) =>
        `The first ${members.toLocaleString('en-US')} verified members are in wave 1, which gets early access.`,
      earlyAccessReferrals: (threshold: number) =>
        `Members who reach ${threshold} confirmed referrals join wave 1 too.`,
      // The first unlock; the ladder's own sentences follow it.
      couponsFirst: (threshold: number, percent: number) =>
        `${threshold} confirmed referrals unlock Coupon 1 at ${percent}%.`,
      // The current rules revision's figures (ADR-026).
      giveaway: (prizeCount: number, valueEur: number) =>
        `Join and verify your email for one entry. There are ${prizeCount} prizes, each a bundle of digital goods worth approximately €${valueEur.toLocaleString('en-US')}. No purchase necessary, 18 and over, one prize per person. The giveaway rules give every detail.`,
      cost: 'Nothing. Joining the waitlist is free, and staying on it is free too.',
      email:
        'We store it to run your waitlist place and send your verification link and launch updates. Our email providers process it to deliver those messages. Our privacy notice explains how we use and keep it.',
      // The guarantee's first promise, word for word, then where it comes
      // from.
      delivery: (promise: string) =>
        `${promise} It is the first promise of the Triple Guarantee.`,
      leave: 'Yes. Every email we send carries a one-click unsubscribe.',
    },
  },
  final: {
    heading: 'Join the Valstara waitlist',
    intro: (members: number) =>
      `Free, with early access for the first ${members.toLocaleString('en-US')} verified members`,
    action: 'Join the waitlist',
  },
} as const;
