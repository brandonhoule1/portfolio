export const phases = [
 {label:'Phase 1 · Adoption',title:'Help teams use AI with confidence',text:'I would start with a small group handling repeat status requests. I would observe their work, train them to check draft replies against the source and collect examples of what they correct. I would expand only if staff find the drafts useful and accuracy holds.',link:'/resources/skills/',linkText:'See the coaching example'},
 {label:'Phase 2 · Department knowledge',title:'Give assistants approved context',text:'If the pilot earns trust, I would work with service and policy owners to connect approved guidance and request records. I would test whether answers cite the current source and keep access limited to the assigned reviewer. Owners would resolve conflicting guidance.',link:'/resources/governance/',linkText:'See the governance example'},
 {label:'Phase 3 · Coordinated workflows',title:'Coordinate across teams with clear authority',text:'For a request spanning service, HR and IT, I would explore how specialized assistants could prepare context for each owner. People would approve commitments and sensitive handoffs. I would track resolution time, corrections and missed handoffs before recommending expansion.',link:'/resources/operating/',linkText:'See the operating model example'}
];
export const phaseNotes = {
 '/resources/operating/':['Phase 2–3 · Connected work','For a request spanning service, HR and IT, I would define who owns each handoff. Assistants could summarize approved context for the next team. People would resolve conflicting commitments.'],
 '/resources/governance/':['Phase 2–3 · Authority','As assistants gain access to department knowledge, I would verify role-based access and require owner approval for commitments or external messages.'],
 '/resources/roadmap/':['Phase 1–3 · Expansion','I would move from a small coached pilot to approved department knowledge, then consider coordinated handoffs only when quality and ownership are clear.'],
 '/resources/dashboard/':['Phase 3 · Outcomes','For coordinated requests, I would compare resolution time, correction rates and missed handoffs with the baseline. A faster handoff is useful only if the request gets resolved.'],
 '/resources/skills/':['Phase 1 · Adoption','I would coach a small group using real request examples, ask them to verify AI drafts and use their corrections to improve training.']
};
export function phaseOverview(){
 return '<section class="phase-overview" aria-labelledby="phase-title"><h2 id="phase-title">How AI enablement grows</h2><p>Illustrative example · Employee request support. Each phase earns the next investment.</p><div class="w-stages">'+phases.map(p=>'<section><small>'+p.label+'</small><h3>'+p.title+'</h3><p>'+p.text+'</p><a href="'+p.link+'">'+p.linkText+' →</a></section>').join('')+'</div></section>';
}
export function phaseNote(route){
 const n=phaseNotes[route];return n?'<section class="phase-note"><small>'+n[0]+'</small><p>'+n[1]+'</p><a href="/how-i-work/#phase-title">See the three-phase approach →</a></section>':'';
}
