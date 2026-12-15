// Hypothetical decisions for existing portfolio examples.
export const lunaDecisions = [
  {
    "id": 2,
    "route": "skills",
    "text": "If reviewers say correcting drafts takes longer, I’d compare total effort with the manual route. If they value the judgment in writing the reply, I’d offer AI only for routine preparation. Either answer could change the pilot, and the manual route stays available."
  },
  {
    "id": 4,
    "route": "vendor",
    "text": "Before switching, I’d ask a replacement assistant to use the same approved knowledge, respect department access and pass the existing checks. If portability is unproven, I’d run a limited trial before committing."
  }
];
export function decisionNotes(route) {
  const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return lunaDecisions.filter(n => n.route === route).map(n => `<p class="decision-example">${escape(n.text)}</p>`).join("");
}
