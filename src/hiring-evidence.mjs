export const hiringEvidence = [
  { id: 'case-1', title: 'AI-Powered Acquisition Command Center', mandate: 'Enterprise AI delivery', need: 'Deliver a time-critical enterprise capability', firstDecision: 'What must remain available on Day 1, and who owns recovery?', contribution: 'I deferred another application deadline to protect acquisition Day 1, led daily delivery and worked with my technical lead on architecture.', team: 'A team of five developers, including a technical lead, delivered the capability.', outcome: 'Delivered for acquisition Day 1 in three months. The dashboard was restored before Day 2.', limit: 'Audience size is a personal estimate. I don’t have measured adoption or ROI figures for this project.', fragment: 'case-1', lens: 'lens-delivery' },
  { id: 'case-2', title: 'AI-Assisted Quality Engineering', mandate: 'Quality engineering leadership', need: 'Help engineers use AI without giving up release accountability', firstDecision: 'What must a developer verify before relying on generated guidance?', contribution: 'I introduced AI-assisted test writing and created shared instructions so testers could turn their scenarios into detailed steps. Developers still had to check what users could actually do.', team: 'Developers supervised manual Playwright execution.', outcome: 'Direct reports adopted reusable guidance.', limit: 'Broader adoption and defect reduction were not measured.', fragment: 'case-2', lens: 'lens-quality' },
  { id: 'case-3', title: 'Enterprise Self-Service Platform', mandate: 'AI enablement and adoption', need: 'Reduce repeated work for employees', firstDecision: 'Could a visible status field eliminate the question?', contribution: 'I built a working prototype in a day, chose the application stack and designed how uploads would be stored. I prioritized reliability before rollout.', team: 'The team delivered a production portal with status visibility and conversational guidance through established request workflows.', outcome: 'The team observed fewer repetitive status inquiries.', limit: 'Business requirements were set outside the team. The size and cause of the inquiry change have not been verified. Conversational assistance guided established request workflows; no autonomous execution is claimed.', fragment: 'case-3', lens: 'lens-adoption' }
];

const required = ['id', 'title', 'mandate', 'need', 'firstDecision', 'contribution', 'outcome', 'limit', 'fragment', 'lens'];
const expectedIds = ['case-1', 'case-2', 'case-3'];
const expectedLenses = { 'case-1': 'lens-delivery', 'case-2': 'lens-quality', 'case-3': 'lens-adoption' };
export function validateHiringEvidence(records, { caseHtml, planHtml }) {
  if (!Array.isArray(records) || records.length !== expectedIds.length) throw new Error('Expected exactly three hiring evidence records.');
  const ids = records.map(record => record?.id);
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate hiring evidence ID.');
  if (expectedIds.some(id => !ids.includes(id)) || ids.some(id => !expectedIds.includes(id))) throw new Error('Hiring evidence IDs must be exactly case-1, case-2, and case-3.');
  if (new Set(records.map(record => record?.fragment)).size !== records.length || new Set(records.map(record => record?.lens)).size !== records.length) throw new Error('Duplicate case or plan mapping.');
  for (const record of records) {
    for (const field of required) if (typeof record[field] !== 'string' || !record[field].trim()) throw new Error(`Missing ${field} on ${record.id || 'record'}.`);
    if (record.lens !== expectedLenses[record.id]) throw new Error('Case-to-plan mapping mismatch.');
    if (record.fragment !== record.id) throw new Error(`Case fragment mismatch on ${record.id}.`);
    if (!caseHtml.includes(`id="${record.fragment}"`)) throw new Error(`Missing case destination ${record.fragment}.`);
    if (!planHtml.includes(`id="${record.lens}"`)) throw new Error(`Missing plan destination ${record.lens}.`);
  }
  if (!caseHtml.includes('id="case-1-recovery"')) throw new Error('Missing recovery account destination.');
  return true;
}

export function renderHiringEvidenceSummary(record) {
  return `<article><p><small>${record.mandate}</small></p><h3>${record.title}</h3><p><b>My contribution</b> · ${record.contribution}</p>${record.team ? `<p><b>Team</b> · ${record.team}</p>` : ''}<p><b>Outcome</b> · ${record.outcome}</p><p><b>Evidence limit</b> · ${record.limit}</p><a href="/case-studies.html#${record.id}">Full case study →</a></article>`;
}

export function renderHiringNeed(record) {
  return `<article id="fit-${record.lens.slice('lens-'.length)}"><h3>${record.need}</h3><p><a href="/case-studies.html#${record.id}">Evidence · ${record.title}</a>${record.id === 'case-1' ? ` · <a href="/case-studies.html#case-1-recovery">Recovery account</a>` : ''}</p><p><b>My contribution</b> · ${record.contribution}</p><p>${record.outcome}</p><p class="evidence-limit">${record.limit}</p><p><strong>First decision:</strong> ${record.firstDecision}</p><a href="/first-90-days.html#${record.lens}">See this role lens in the 90-day plan →</a></article>`;
}
