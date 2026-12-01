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
    heading: 'How it works',
    steps: [
      'Join with your email',
      'Confirm the link we send',
      'Share your link, if you like',
    ],
  },
  rewards: {
    heading: 'What you get',
    accessHeading: 'Earlier access',
    accessBody: 'Earlier confirmed signups get earlier access.',
    waveLabel: (wave: number) => `Wave ${wave}`,
    waveAxis: { earlier: 'earlier', later: 'later' },
    referralHeading: 'Referral rewards',
    // The ladder's sentences are in referral-ladder.ts, filled from the
    // configuration; these are the drawn equation's fixed words.
    tierReferrals: 'confirmed referrals',
    tierPlus: '+',
    verifiedOnly: 'Only confirmed, verified referrals count.',
    giveawayHeading: 'The giveaway',
    // Read by assistive technology; the prize figures below it are aria-hidden.
    prize: (
      rules: Pick<RulesRevision, 'prizeCount' | 'prizeApproxRetailValueEur'>,
    ) =>
      `${rules.prizeCount} prizes, approximately €${rules.prizeApproxRetailValueEur.toLocaleString('en-US')} each`,
    prizeCountLabel: 'prizes, approximately',
    prizeValue: (rules: Pick<RulesRevision, 'prizeApproxRetailValueEur'>) =>
      `€${rules.prizeApproxRetailValueEur.toLocaleString('en-US')}`,
    prizeEach: 'each',
    freeEntry: 'No purchase necessary',
    age: '18 and over',
    rulesLink: 'Read the giveaway rules',
    leaderboardLink: 'See the leaderboard',
  },
  trust: {
    heading: 'The Triple Guarantee',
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
        line: 'If it cannot be resolved, we replace it. If it cannot be replaced, we refund you.',
      },
    ],
    // Read before each title by assistive technology; the drawn numeral is
    // aria-hidden.
    prefix: (numeral: string) => `${numeral}. `,
    link: 'Read the guarantee',
  },
  trustLinks: {
    heading: 'Get to know Valstara',
    items: [
      {
        href: '/legit',
        icon: 'search-check',
        heading: 'Is Valstara legit?',
        line: 'See the evidence before you join.',
      },
      {
        href: '/about',
        icon: 'office',
        heading: 'Who we are',
        line: 'Meet the company behind the store.',
      },
      {
        href: 'mailto:support@valstara.com',
        icon: 'mail',
        heading: 'Contact us',
        line: 'Email support@valstara.com.',
      },
    ],
  },
  faq: {
    heading: 'Common questions',
    items: [
      {
        question: 'What happens when I sign up?',
        answer:
          'We send one verification link. Click it to confirm your place. Nothing counts until you verify.',
      },
      {
        question: 'What do you do with my email?',
        answer:
          'We store it to run your waitlist place and send your verification link and launch updates. Our email providers process it to deliver those messages. Our privacy notice explains how we use and keep it.',
      },
      {
        question: 'When does Valstara launch?',
        // The public-launch date comes from the configuration, through
        // landingFaq() in ladder-presentation.ts (D-090 Q1 A). No early-access
        // date is named.
        answer: (dates: { publicLaunch: string }) =>
          `Early access opens after the giveaway awards are resolved and we verify the handover to the store. The public launch is on ${dates.publicLaunch}. Join the waitlist and we'll email you when the store opens.`,
      },
      {
        question: 'Can I leave the waitlist?',
        answer: 'Yes. Every email we send carries a one-click unsubscribe.',
      },
    ],
  },
  final: {
    heading: 'Join the Valstara waitlist',
    intro: (members: number) =>
      `Free, with early access for the first ${members.toLocaleString('en-US')} verified members`,
    action: 'Join the waitlist',
  },
} as const;
