// E11.9-01 changes shared primitives. Page tickets add their rendered paths
// here as they remove the old scroll reveals.
export const redesignedRoutes = [];

export async function scrollRevealCount(page) {
  return page.locator('[data-reveal]').count();
}
