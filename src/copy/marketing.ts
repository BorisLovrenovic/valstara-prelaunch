/**
 * The question on the confirmation page (founder decision 2026-12-23), asked
 * of a member who has not opted in. Its own versions record that consent was
 * given there and what was shown: `version` without the age statement, and
 * `sixteenVersion` with it, while `waitlist.age_13` is on. The signup form
 * never submits either.
 */
export const marketingQuestionCopy = {
  version: 'v6',
  sixteenVersion: 'v7',
  heading: 'Want email updates from Valstara?',
  note: 'News and offers by email. Unsubscribe anytime.',
  ageStatement: "By choosing yes, you confirm you're 16 or over.",
  yes: 'Yes, send me email updates',
  no: 'No, just my waitlist place',
  accepted: "Done. We'll send you email updates.",
  declined:
    'No problem. Your waitlist place is saved. You can turn updates on from your status page.',
} as const;

/** Keep every rendered signup wording here so an open form can submit after a deployment. */
export const marketingOptInWordingByVersion = {
  v1: 'Yes, email me weekly updates and product news from Valstara. I can switch this off at any time.',
  // E11.8-06: the 16+ box shown while `waitlist.age_13` is on. Draft wording;
  // E11.8-07 replaces it with P12's reviewed wording as a new version.
  v2: "Yes, email me weekly updates and product news from Valstara. I'm 16 or over, and I can switch this off at any time.",
  // Founder, 2026-12-03.
  v3: 'Yes, email me weekly updates and product news from Valstara. Unsubscribe anytime.',
  // Founder, 2026-12-23: no weekly promise. v4 is the 18+ box, v5 the 16+ box.
  v4: 'Yes, send me email updates, news and offers from Valstara. Unsubscribe anytime.',
  v5: "Yes, send me email updates, news and offers from Valstara. I'm 16 or over, and I can unsubscribe anytime.",
  // The question on the confirmation page: v6, and v7 with the 16+ statement.
  v6: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.yes}`,
  v7: `${marketingQuestionCopy.heading} ${marketingQuestionCopy.note} ${marketingQuestionCopy.ageStatement} ${marketingQuestionCopy.yes}`,
} as const;

export type MarketingOptInVersion = keyof typeof marketingOptInWordingByVersion;

/**
 * The versions each age policy's form shows (E11.8-06, D-083). A retained
 * version stays accepted within its own policy, so a form left open across a
 * wording deployment still submits; a version from the other policy is a form
 * from before an age-policy change, and the visitor loads the current form.
 */
export const marketingOptInVersionsByAgePolicy = {
  '18_plus': ['v1', 'v3', 'v4'],
  '13_plus': ['v2', 'v5'],
} as const satisfies Record<'18_plus' | '13_plus', MarketingOptInVersion[]>;

/** Version of the wording displayed wherever marketing consent is requested. */
export const marketingOptInCopy = {
  version: 'v4',
  wording: marketingOptInWordingByVersion.v4,
} as const;

/**
 * The 16+ wording (E11.8-06), displayed and recorded instead of the above
 * while `waitlist.age_13` is on: at signup, and for a grant on `/me`.
 */
export const marketingOptInSixteenCopy = {
  version: 'v5',
  wording: marketingOptInWordingByVersion.v5,
} as const;

/** The current wording for an age policy. */
export function marketingOptInCopyFor(
  agePolicy: '18_plus' | '13_plus',
): typeof marketingOptInCopy | typeof marketingOptInSixteenCopy {
  return agePolicy === '13_plus'
    ? marketingOptInSixteenCopy
    : marketingOptInCopy;
}
