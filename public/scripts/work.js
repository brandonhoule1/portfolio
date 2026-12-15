(function work(){
const briefButton=document.querySelector('#print-brief');
if(briefButton)briefButton.addEventListener('click',()=>window.print());
const form=document.querySelector('#worksheet');
if(!form)return;
const fields=[...form.querySelectorAll('select,input,textarea')],output=form.querySelector('output'),tool=form.dataset.tool;
const title=document.querySelector('h1').textContent;
function result(){
 const v=fields.map(f=>f.value);
 if(tool==='readiness'){
 const gaps=v.map((x,i)=>x==='Yes'?'':fields[i].parentNode.firstChild.textContent).filter(Boolean);
 const critical=[1,2,3,4,5].some(i=>v[i]!=='Yes');
 return `${v.length-gaps.length} of ${v.length} confirmed. ${critical?'Hold live use until ownership, data access, stop controls, fallback and stop criteria are confirmed.':gaps.length?'Close the remaining gaps before a live trial.':'Initial checks passed. Review data quality, training and costs before proposing a trial.'}${gaps.length?'\nNext question · '+gaps[0]:''}`;
 }
 if(tool==='opportunity'){
 if(v[0]==='Yes'||v[1]==='No')return 'Try a visible status field or a rule first. Measure the remaining work before considering AI.';
 if(v.slice(2,5).includes('No'))return 'Hold the pilot. Resolve source permissions, human review and reversibility first.';
 if(v.includes('Unknown'))return 'Gather evidence for each unknown before choosing a pilot.';
 return v[5]==='No'?'Keep a manual process and record more examples.':'Propose a supervised replay on closed cases. Compare errors and review time with a manual baseline.';
 }
 if(tool!=='roi')return '';
 if(!form.checkValidity())return 'Complete all fields with nonnegative values. Use whole requests and adoption from 0 to 100%.';
 const [qty,before,after,rate,setup,monthly,avoided]=v.map(Number),hours=qty*(before-after)*rate/6000,cost=setup+monthly*12,net=avoided*12-cost;
 const usd=x=>x.toLocaleString('en-US',{style:'currency',currency:'USD'});
 return `${Math.abs(hours).toFixed(1)} hours ${hours<0?'added':'recovered'} per month at ${rate}% adoption.
Year-one cost ${usd(cost)} · Net cash impact ${usd(net)}
Cash ROI ${cost?(100*net/cost).toFixed(1)+'%':'undefined because cost is zero'}
Net cash = 12 × monthly spending avoided at the stated adoption − setup − 12 × running cost. ROI = net cash ÷ year-one cost.`;
}
function update(){output.textContent=result();fields.forEach(f=>{if(f.tagName==='TEXTAREA'){f.style.height='auto';f.style.height=f.scrollHeight+6+'px'}})}
form.oninput=update;form.onreset=()=>setTimeout(update);form.onsubmit=e=>e.preventDefault();
const clear=form.querySelector('#clear');
if(clear)clear.onclick=()=>{fields.forEach(f=>f.value='');update();fields[0].focus()};
form.querySelector('#save').onclick=()=>{
 if(!form.reportValidity())return;
 const content=[title,...fields.map(f=>f.parentNode.firstChild.textContent+'\n'+f.value),result()].join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=tool+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
form.querySelector('#print').onclick=()=>{if(form.reportValidity())window.print()};
window.onbeforeprint=()=>fields.forEach(f=>{const el=document.createElement('div');el.className='w-print';el.textContent=f.value;f.after(el)});
window.onafterprint=()=>document.querySelectorAll('.w-print').forEach(el=>el.remove());
update();
})();
