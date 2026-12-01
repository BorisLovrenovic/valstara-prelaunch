// E11.9-01 changes shared primitives. Page tickets add their rendered paths
// here as they remove the old scroll reveals.
// E11.9-12 (D-109 item 3): /verify renders no scroll reveal.
// E11.9-17: the task pages and the 404 page render none either. The 500 page
// has no URL of its own (docs/brand/page-design.md, Task pages), so its
// card is covered by test/task-pages-final-design-rendered.test.mjs, which
// serves the built 500.html.
export const redesignedRoutes = [
  '/verify',
  '/unsubscribe',
  '/dsr',
  '/giveaway/award',
  '/404',
];

export async function scrollRevealCount(page) {
  return page.locator('[data-reveal]').count();
}
