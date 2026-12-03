import type { RulesRevision } from '../server/giveaway/rules.ts';

export const landingCopy = {
  meta: {
    title: 'Valstara waitlist',
    description:
      'Join the waitlist for Valstara, a direct seller of digital goods backed by the Triple Guarantee.',
  },
  // The centred hero (founder, 2026-12-03). The member limit comes from the
  // referral configuration through ladder-presentation.ts; the discount range
  // and the "more products" figure come from landing-hero.json.
  hero: {
    heading: 'Subscriptions and AI tools for less',
    // Each named provider must be a launch provider.
    leadProviders: ['ChatGPT', 'Netflix', 'Spotify'],
    lead: (
      providers: readonly string[],
      more: number,
      discount: { readonly minimum: number; readonly maximum: number },
    ) =>
      `${providers.join(', ')} and ${more}+ other products at ${discount.minimum}–${discount.maximum}% off.`,
    // While landing.offers is off.
    leadWithoutOffers: (providers: readonly string[], more: number) =>
      `${providers.join(', ')} and ${more}+ other products, below list price.`,
    note: (members: number) =>
      `Free to join. No credit card needed. The first ${members.toLocaleString('en-US')} members get early access.`,
    cards: {
      // "Netflix Premium (4K)". A plan that already ends in its service's
      // name is not repeated.
      name: (service: string, plan: string) => `${service} ${plan}`,
      terms: (shortest: number, longest: number) =>
        shortest === longest
          ? `${longest} ${longest === 1 ? 'month' : 'months'}`
          : `${shortest}–${longest} months`,
      discount: (percent: number) => `${percent}% off`,
      discountRange: (lowest: number, highest: number) =>
        lowest === highest ? `${lowest}% off` : `${lowest}–${highest}% off`,
      listPrice: 'List price',
      valstaraPrice: 'Valstara price',
      more: (
        count: number,
        discount: { readonly minimum: number; readonly maximum: number },
      ) =>
        `And ${count}+ more products at ${discount.minimum}–${discount.maximum}% off`,
      moreWithoutOffers: (count: number) => `And ${count}+ more products`,
      guarantee: 'Every order is covered by the Triple Guarantee.',
    },
  },
  form: {
    label: 'Email address',
    placeholder: 'you@example.com',
    submit: 'Join the waitlist',
  },
  paused: {
    heading: 'Signups are paused',
    body: "We're not taking new signups right now. Check back in a little while — the waitlist will reopen soon.",
  },
  catalogue: {
    heading: 'What you can buy at launch.',
    body: 'AI tools, streaming, design apps and security, all in one place.',
  },
  seller: {
    heading: 'Sold and guaranteed by us',
    supportingLine:
      "You buy from Valstara, not from a stranger on a marketplace. If something goes wrong with your order, it's on us to fix it.",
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
        ? 'Refer 1 friend who confirms and you get early access.'
        : `Refer ${target} friends who confirm and you get early access.`,
    inboxHeading: 'Watch your inbox',
    inboxLine: 'We email you when early access opens.',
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
      all: 'Early access, extra discounts and a giveaway.',
      coupons: 'Early access and extra discounts.',
      giveaway: 'Early access and a giveaway.',
      access: 'Early access.',
    },
    accessHeading: 'Get early access',
    accessLine: 'Shop before the public launch. You only need one of these.',
    accessLineAlone: 'Shop before the public launch.',
    accessTiming: 'We email you when it opens.',
    firstMembers: (members: string) => `Be one of the first ${members} members`,
    firstMembersLine: 'Join and confirm your email.',
    or: 'or',
    referralAccess: (count: number) =>
      count === 1 ? 'Refer 1 friend' : `Refer ${count} friends`,
    referralAccessLine: 'They join with your link and confirm their email.',
    couponHeading: (maximum: number) => `Up to ${maximum}% extra off`,
    couponLine:
      'Refer friends and earn coupons. They come off our already discounted prices.',
    couponEquation: {
      price: 'Our discounted price',
      coupon: (maximum: number) => `Coupon, up to ${maximum}% off`,
      total: 'You pay even less',
    },
    // The member page's coupon chart.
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
    verifiedOnly: 'Only friends who confirm their email count.',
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
        `The first ${members.toLocaleString('en-US')} members to join and confirm their email.`,
      earlyAccessReferrals: (threshold: number) =>
        `You can also get in by referring ${threshold} friends who confirm. You only need one of the two.`,
      // The first unlock; the ladder's own sentences follow it.
      couponsFirst: (threshold: number, percent: number) =>
        `${threshold} confirmed referrals unlock Coupon 1: ${percent}% extra off.`,
      // The current rules revision's figures (ADR-026).
      giveaway: (entry: string, prizeCount: number, valueEur: number) =>
        `${entry} There are ${prizeCount} prizes, each a bundle of digital goods worth approximately €${valueEur.toLocaleString('en-US')}. No purchase necessary, 18 and over, one prize per person. See the giveaway rules.`,
      cost: 'Nothing. Joining the waitlist is free, and you do not need a credit card.',
      email:
        'We store it to run your waitlist place and send your verification link and launch updates. Our email providers process it to deliver those messages. Our privacy notice explains how we use and keep it.',
      // The guarantee's first promise, word for word, then where it comes
      // from.
      delivery: (promise: string) =>
        `${promise} It is the first promise of the Triple Guarantee.`,
      leave: 'Yes. Every email we send carries a one-click unsubscribe.',
    },
  },
  // The closing signup. The note is the hero's; the launch date comes from
  // the launch configuration.
  final: {
    heading: 'Join the Valstara waitlist',
    launch: (publicLaunch: string) => `We open to everyone on ${publicLaunch}.`,
  },
} as const;
