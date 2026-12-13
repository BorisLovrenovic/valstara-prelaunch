// The confirmation page sends its form as soon as it is shown (founder
// decision 2026-12-13). A test of the confirmation card itself, which a person
// sees only without JavaScript or for the moment before the form is sent,
// holds that send: the POST to /verify (under any language prefix) answers
// 204 No Content, and a 204 ends a navigation without replacing the page.
// Imported by tests; run on its own it does nothing.

/** @param {import('playwright').Page | import('playwright').BrowserContext} target */
export async function holdAutoConfirm(target) {
  await target.route(
    (url) => /^(?:\/[a-z]{2})?\/verify$/u.test(url.pathname),
    (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 204, body: '' })
        : route.fallback(),
  );
}
