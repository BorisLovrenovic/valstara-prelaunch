/** The submitted language describes the wording the form displayed. */
export function allowsMarketingGrant(
  language: FormDataEntryValue | null,
): boolean {
  // FOUNDER-INPUT P-038: only English has a recorded marketing wording version.
  return language === null || language === 'en';
}
