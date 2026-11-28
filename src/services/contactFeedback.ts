/** Send an explicitly submitted form to the existing Pentulaskuri feedback inbox. */
export function sendContactFeedback(data: FormData) {
  return fetch("https://formspree.io/f/xbdlaeel", {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" },
  });
}
