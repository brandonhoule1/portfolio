import {phaseOverview,phaseNote} from './ai-phases.mjs';
import {decisionNotes} from './luna-decisions.mjs';
import {illustration} from './illustration.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {applySiteShell} from './site-shell.mjs';
import {stages,resources} from './work-content.mjs';
import {hiringEvidence, validateHiringEvidence, renderHiringEvidenceSummary} from './hiring-evidence.mjs';
export function buildWork(out){
 const cases = fs.readFileSync(path.join(out,'case-studies.html'),'utf8');
 const plan = fs.readFileSync(path.join(process.cwd(),'public/first-90-days.html'),'utf8');
 validateHiringEvidence(hiringEvidence,{caseHtml:cases,planHtml:plan});
 const url=i=>`/resources/${resources[i][0]}/`;
 const seq=i=>String(i+1).padStart(2,'0');
 function page(route,title,desc,body){
 const dir=path.join(out,route);fs.mkdirSync(dir,{recursive:true});
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Brandon Houle</title><meta name="description" content="${desc}"><link rel="canonical" href="https://brandonhoule.com${route}"><link rel="stylesheet" href="/site.css"><script src="/scripts/work.js" defer></script></head><body class="work-page"><!--SITE_HEADER--><main class="workbook"><nav aria-label="Practice sections"><a href="/how-i-work/" ${route==='/how-i-work/'?'aria-current="page"':''}>How I Work</a><a href="/resources/" ${route.startsWith('/resources/')?'aria-current="page"':''}>Examples of My Work</a></nav>${body}${phaseNote(route)}${illustration(route)}</main><!--SITE_FOOTER--></body></html>`;
 fs.writeFileSync(path.join(dir,'index.html'),applySiteShell(html,'work'));
 const map=path.join(out,'sitemap.xml');fs.writeFileSync(map,fs.readFileSync(map,'utf8').replace('</urlset>',`  <url><loc>https://brandonhoule.com${route}</loc></url>\n</urlset>`))
 }
 const head=(tag,title,desc,side)=>`<div class="w-head"><div><small>${tag}</small><h1>${title}</h1><p>${desc}</p></div><aside>${side}</aside></div>`;
 page('/how-i-work/','How I Work','My eight steps for deciding where AI belongs in everyday work.',head('How I Work · AI enablement','Start with the work.','Before I ask what AI can do, I ask someone to show me the last request that took too long.',`<small>One example through eight steps</small><blockquote>“Can you tell me where my request stands?”</blockquote><a href="/resources/">See examples of my work →</a>`)+`${phaseOverview()}<h2>How I decide where AI belongs</h2><p>Follow a hypothetical service team through the decisions below. I return to an earlier step whenever the evidence changes.</p><div class="w-stages">${stages.map(([name,q,story,output,i],n)=>`<section><small>${seq(n)} &nbsp; ${name}</small><h3>${q}</h3><p>${story}</p><p><b>Next step</b> · ${output}</p><a href="${url(i)}">${resources[i][1]} →</a></section>`).join('')}</div><h2>Where I’ve applied this thinking</h2><p>Our employee portal gave people one place to check request status. The team noticed fewer follow-ups, but we didn’t measure the change. Today I’d capture that baseline first.</p><a href="/case-studies.html#case-3">Read the self-service case study →</a>`);
 page('/resources/','Examples of My Work','Practical tools for deciding, testing and measuring AI investments.',head('Examples of My Work','What decision are you facing?','Try three interactive tools, read a sample decision brief or see what I measured in my own projects.',`<small>Start here</small><blockquote>Would a simpler fix work?</blockquote><a href="${url(1)}">Evaluate an opportunity →</a>`)+['Assess the opportunity','Plan and govern the work','Run the service','Report and decide'].map((group,j)=>`<h2>${group}</h2><div class="w-list">${resources.map(([slug,title,desc],i)=>i>=[0,3,8,12][j]&&i<[3,8,12,15][j]?`<a href="${url(i)}"><small>${seq(i)} · ${i===0?'Quick check':i<3?'Interactive':i===14?'Evidence':i===13?'Worksheet':i===4?'Decision brief':'Excerpt'}</small><strong>${title} →</strong><span>${desc}</span></a>`:'').join('')}</div>`).join(''));
 resources.forEach(([slug,title,desc,fields],i)=>{
 if(slug==='readiness'){
   fields=[0,4,5,8,9,14].map(n=>fields[n]);
   title='AI readiness · Six questions';
   desc='A quick check for one proposed workflow. A full review would also cover data quality, training, costs and performance.';
 }
  if(i>=3 && slug!=='first-90'){
   if(slug==='ledger'){
    const rows=hiringEvidence.map(renderHiringEvidenceSummary).join('');
    const brief=head('Results ledger','Hiring brief','Evidence for a hiring conversation: role fit, contributions, outcomes and limits in one printable page.',`<small>Role focus</small><p>AI enablement · Quality engineering · Enterprise delivery</p><p><a href="/downloads/Brandon-Houle-Resume.pdf">Résumé PDF</a> · <a href="/first-90-days.html">Full first 90 days</a> · <a href="/case-studies.html#case-1-recovery">Delivery recovery account</a></p><p><strong>brandonhoule.com/contact/</strong></p>`);
    page(url(i),title,desc,brief+`<div class="hiring-brief-print"><p><strong>Brandon Houle · AI Enablement Leader</strong></p><p>Role focus · AI enablement, quality engineering, and enterprise delivery</p><p>I connect practical AI enablement with engineering delivery, quality, and clear human accountability.</p><p>Contact · brandonhoule.com/contact/</p><h2>How I contribute</h2>${rows}<h2>First-quarter direction</h2><p>Listen and baseline by day 30. Compare a simple change with a scoped trial by day 60. Review quality, cost, adoption and limitations by day 90 before recommending whether to expand.</p><a href="/first-90-days.html">Read the full plan →</a></div><div class="w-buttons"><button type="button" id="print-brief">Print / Save PDF</button><a href="/contact/#contact-form">Discuss a role</a></div>`);
    return;
   }
   const sample=slug==='brief'?fields:fields.slice(0,2);
   const takeaway={strategy:'I would fund visibility into request status before investing in automated replies.',brief:'I would check whether clear status information solves the problem before funding AI drafts.',governance:'The person who can make a commitment should be the one who approves it.',roadmap:'If a clear status field solves the problem, I would stop there.',vendor:'A strong demo cannot compensate for an unresolved access issue.',dashboard:'A faster reply means little if employees have to ask again.',skills:'I want to see a reviewer challenge an answer that sounds convincing.',incident:'I would pause outbound replies before investigating the scope of the error.',operating:'The service team needs a way to turn repeated corrections into product changes.',board:'Expansion can wait until we know whether employees get an answer they can use.'}[slug];
   const tag=slug==='brief'?'Sample decision brief':'Selected excerpt';
   const context='Illustrative scenario · A service team wants to reduce repeat requests for status updates.';
   page(url(i),title,desc,head(tag,title,takeaway,`<small>Context</small><p>${context}</p><a href="/how-i-work/">How I approach the work →</a>`)+`<div class="w-sample">${sample.map(([heading,copy])=>`<section><h2>${heading}</h2><p>${copy}</p></section>`).join('')}</div>${decisionNotes(slug)}<div class="w-buttons"><a href="/resources/">← All examples</a><a href="/contact/#contact-form">Discuss a challenge with me →</a></div>`);
   return;
  }
 const label=i<2?'Answer from evidence':i===2?'Illustrative inputs':'Illustrative service team example';
 const more=i===13?'<a href="/first-90-days.html">See my full 90-day plan →</a>':'<a href="/how-i-work/">Explore my approach →</a>';
 const body=fields.map((f,n)=>`<label>${i<2?f:f[0]}${i<2?`<select name="q${n}"><option>Unknown</option><option>Yes</option><option>No</option></select>`:i===2?`<input name="q${n}" type="number" min="0" step="${n===0?1:'any'}" max="${n===3?100:1000000000}" required value="${f[1]}">`:`<textarea name="q${n}" rows="4">${f[1]}</textarea>`}</label>`).join('');
 page(url(i),title,desc,head(`Examples of My Work · ${seq(i)}`,title,desc,`<small>${label}</small><p>${i===2?'Annual cash ROI uses avoided spending only. Time saved is shown separately.':i<2?'An unknown answer flags a question to investigate. This is a planning aid, not certification.':'Edit the sample or clear it to start your own worksheet.'}</p>${more}`)+`<p>Changes stay in this tab until you leave or reload. Download a copy to keep your work. Use nonconfidential details only.</p><form id="worksheet" data-tool="${slug}"><div class="w-fields">${body}</div><output aria-live="polite"></output><div class="w-buttons"><button type="button" id="save">Download notes (.txt)</button><button type="button" id="print">Print / Save PDF</button>${i>2?'<button type="button" id="clear">Clear sample</button>':''}<button type="reset">Reset</button></div></form><a href="/resources/">← All examples</a>`);});
}

