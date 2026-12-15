export const stages = [
 [
  "Understand",
  "Where does the work get stuck?",
  "I listen to the people doing the work and the people waiting for an answer. Their perspectives help me identify the friction worth addressing.",
  "Agree on the problem and its business impact.",
  0
 ],
 [
  "Identify",
  "What could we remove entirely?",
  "I compare process improvements, conventional automation and AI assistance. A clearer status field may solve the problem on its own.",
  "Choose the simplest credible option.",
  1
 ],
 [
  "Evaluate",
  "Would the change be worth maintaining?",
  "I consider the time people spend reviewing outputs, the cost of operating the service and the value of better outcomes.",
  "Separate available capacity from cash savings.",
  2
 ],
 [
  "Design",
  "Who can make a promise?",
  "I clarify which decisions belong to people and how an assistant should handle conflicting information.",
  "Confirm accountable owners and boundaries.",
  5
 ],
 [
  "Prove",
  "What would change my mind?",
  "I ask the team to demonstrate quality on representative cases before putting a change in front of employees.",
  "Agree on evidence that would justify proceeding or pausing.",
  4
 ],
 [
  "Enable",
  "Could the next person run it tomorrow?",
  "I prepare the team to review AI output, recognize uncertainty and use a manual fallback.",
  "Check that the team can operate the service independently.",
  9
 ],
 [
  "Measure",
  "Did the employee get a better answer?",
  "I compare service outcomes, quality and effort against the baseline. Faster replies matter when people get a reliable answer.",
  "Review results and remaining uncertainty with owners.",
  8
 ],
 [
  "Improve",
  "What should we keep, change or stop?",
  "I use feedback to decide whether to improve the workflow, expand it or retire an unnecessary step.",
  "Agree on the next decision with the service owner.",
  14
 ]
];
export const resources = [
['readiness','AI readiness assessment','Find the missing evidence before starting a pilot.',[
'Can the team describe one recurring task?','Has someone observed a complete handoff?','Is the current wait time recorded?','Do we know how often work comes back?',
'Is there a named decision owner?','Is access to each source approved?','Can reviewers verify the original record?','Do we know when records expire?',
'Can someone stop the workflow immediately?','Can staff complete the work manually?','Have we tested incorrect and ambiguous inputs?','Can affected people request a correction?',
'Has a reviewer practiced escalation?','Is review time in the budget?','Is there a measurable stop condition?','Is a follow-up meeting scheduled?']],
['opportunity','AI opportunity evaluator','Compare AI assistance with a simpler fix.',[
'Would making an existing field visible or adding a rule solve the problem?','Does the work require interpreting varied language?','Is the source approved for this use?','Can a named person catch mistakes before they affect someone?','Can the team reverse a bad result?','Is there enough recurring work to measure a change?']],
['roi','ROI calculator','Separate recovered time from actual first-year cash returns.',[
['Requests per month',600],['Minutes per request today',10],['Minutes after change, including review',6],['Expected adoption (%)',75],['One-time setup cost ($)',3000],['Monthly running cost ($)',250],['Documented monthly spending avoided ($)',0]]],
['strategy','AI strategy blueprint','Choose one outcome and name the work you will leave alone.',[
['Outcome','Employees can find a reliable update without chasing a coordinator.'],['First investment','Make the ticket status visible and timestamp it. Test summaries only for long histories.'],['Outside scope','No automated promises, personnel decisions or changes to access rights.'],['Investment decision','Fund a four-week comparison only if the portal change leaves a measurable gap.']]],
['brief','Executive decision brief','Put a specific decision, its alternatives and its limits on one page.',[
['Decision requested','I’d test whether showing the current status answers the employee’s question before funding AI drafts.'],
['Options','Keep manual replies, display status directly, or let staff review a draft. The service team would keep control of replies.'],
['Exposure','An unconfirmed date can become a promise. The service owner should confirm commitments.'],
['Decision rule','I’d expand only if employees get reliable answers with less follow-up.'],
['Accountability','The service lead would review outcomes and flag unresolved risks before any expansion.']]],
['governance','Governance framework','Decide who can act, who reviews and when work stops.',[
['Permitted','Summarize approved notes from a single request for its assigned reviewer.'],['Human decision','The coordinator checks the source and sends the reply. The delivery owner approves any date.'],['Escalate','If records disagree, show both timestamps to the service lead and leave the draft unsent.'],['Evidence','Record request ID, source version, approver and disposition under existing retention rules.']]],
['roadmap','Implementation roadmap','Make each phase earn the next investment.',[
['Week 1 · Observe','Service lead records handling time, repeat contacts and correction rate.'],['Week 2 · Simplify','Portal owner shows verified status to authorized employees. Review remaining questions.'],['Weeks 3–4 · Replay','Reviewers compare drafts with manual answers on the same closed cases.'],['Week 5 · Decide','Sponsor reviews errors, costs and capacity. Retain the simpler solution if outcomes match.']]],
['vendor','Vendor evaluation scorecard','Compare vendors on the same difficult cases.',[
['Candidate and alternative','Compare each candidate against the existing portal. Use identical synthetic cases.'],['Pass or fail','Require access isolation, documented retention, deletion and an export path. Ask a replacement provider to complete the workflow with approved data and ordinary staff permissions. A demo that only displays a ticket cannot prove routing works. Unknown means pending.'],['Scored evidence','Score accuracy, review effort and integration from 0 to 2 each. Zero means failed, one needs help, two passes unaided. Attach observed results.'],['Exit cost','Price twelve months of use plus migration. Compare totals only for candidates that pass every required control.']]],
['dashboard','Executive dashboard','Review service, quality and cost in one meeting.',[
['Service','Repeat inquiries within seven days divided by closed requests. Compare equal observation windows.'],['Quality','Count replies requiring a correction and record the most serious error separately.'],['Capacity','Compare median handling minutes including review. Ask where released time went.'],['Decision','If time falls while repeat contacts rise, pause expansion and inspect the reopened cases.']]],
['skills','Skills and coaching plan','Check whether staff can challenge a plausible answer.',[
['Practice case','A draft quotes a date from a superseded ticket. The current record has no date.'],['Demonstration','Find both records, remove the promise, explain the uncertainty and route to the owner.'],['Observer notes','Mark each action independent, prompted or missed. Repeat missed steps with another case.'],['Follow-up','Team lead reviews three exceptions with the new reviewer next week.']]],
['incident','AI incident response plan','Give the first person who notices a problem a clear next move.',[
['Trigger','A reply references another employee’s request.'],['Contain','Stop outbound drafts, switch to manual handling and alert the designated incident lead.'],['Assess','Preserve authorized audit references, identify affected recipients and involve privacy and security owners.'],['Restart','Reproduce the failure with synthetic records. Require isolation checks and incident-owner signoff before resuming.']]],
['operating','AI operating model','Define the work that continues after launch.',[
['Daily · Service team','Review drafts, resolve exceptions and tag recurring problems.'],['Weekly · Product owner','Sample corrections with reviewers and prioritize source fixes.'],['Monthly · Sponsor','Review costs, recovered time and unresolved risk. Decide whether to continue funding.'],['Change authority','The service lead can pause immediately. The owner approves restart after a documented retest.']]],
['board','Board presentation','Frame an investment decision in five slides.',[
['01 · The decision','Should we expand beyond the current service queue? I recommend holding expansion until repeat contacts are measured.'],['02 · The problem','Employees chase updates across systems. Show a single request journey and its wait time.'],['03 · The alternatives','Compare a visible status field, manual support and reviewed summaries.'],['04 · The exposure','Show the largest error, who can stop replies and whether the fallback worked.'],['05 · The ask','Approve one more measurement cycle. Bring comparable costs and error rates to the next meeting.']]],
['first-90','First 90 days worksheet','Turn a leadership transition into three concrete decisions.',[
['Days 1–30 · Listen','Shadow a service coordinator. Validate the main delay with employees and agree on a baseline.'],['Days 31–60 · Test','Choose one reversible change. Compare it with the current workflow and review exceptions weekly.'],['Days 61–90 · Decide','Present evidence, unresolved questions and ongoing cost. Name the person accountable for the next review.']]],
['ledger','Results ledger','See what I can substantiate and where the evidence ends.',[]]
];
