// E11.9-01 changes shared primitives. Page tickets add their rendered paths
// here as they remove the old scroll reveals.
// E11.9-12 (D-109 item 3): /verify renders no scroll reveal.
// E11.9-17: the task pages and the 404 page render none either. The 500 page
// has no URL of its own (docs/brand/page-design.md, Task pages), so its
// card is covered by test/task-pages-final-design-rendered.test.mjs, which
// serves the built 500.html.
// E11.9-16: /prices and /price-index render whatever the price data holds.
// Every other price page kind comes from the data, so
// test/price-pages-redesign-rendered.test.mjs checks one of each for scroll
// reveals.
// E11.9-14: the trust, legal and rules pages render none. /trust-ledger
// answers 404 here, with no entry committed, so the Trust Ledger browser
// suite checks it.
// E11.9-13: /me is checked here without a bearer and in its own suite
// with an authenticated dashboard.
// E11.9-15: the partner pages render none. Without a dashboard link the
// dashboard and the flyer render their invalid-link card;
// test/partner-pages-rendered.test.mjs checks the signed-in states.
export const redesignedRoutes = [
  '/verify',
  '/me',
  '/leaderboard',
  '/unsubscribe',
  '/dsr',
  '/giveaway/award',
  '/404',
  '/prices',
  '/price-index',
  '/legit',
  '/guarantee',
  '/about',
  '/privacy',
  '/privacy/storage',
  '/terms',
  '/giveaway/rules',
  '/partners',
  '/partners/apply',
  '/partners/dashboard',
  '/partners/dashboard/flyer',
];

export async function scrollRevealCount(page) {
  return page.locator('[data-reveal]').count();
}
