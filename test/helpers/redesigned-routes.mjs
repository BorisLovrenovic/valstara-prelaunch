// E11.9-01 changes shared primitives. Page tickets add their rendered paths
// here as they remove the old scroll reveals.
// E11.9-12 (D-109 item 3): /verify renders no scroll reveal.
export const redesignedRoutes = ['/verify'];

export async function scrollRevealCount(page) {
  return page.locator('[data-reveal]').count();
}
