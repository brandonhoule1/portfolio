import fs from 'node:fs';
const graphics={
 board:'workforce',vendor:'foundations','first-90':'practice',incident:'judgment',
 readiness:'stalls',roi:'value',skills:'adoption',governance:'autonomy',dashboard:'quality',
 roadmap:'pilot',strategy:'capability',brief:'investment',opportunity:'inaction',operating:'ownership'
};
export function illustration(route){
 if(route==='/resources/brief/')return '';
 const key=route==='/how-i-work/'?'confidence':graphics[route.split('/')[2]];
 if(!key)return '';
 const url='/images/'+key+'.svg';
 const svg=fs.readFileSync('public'+url,'utf8');
 const title=svg.match(/<title[^>]*>(.*?)<\/title>/)[1];
 const summary=svg.match(/<desc[^>]*>(.*?)<\/desc>/)[1];
 return `<figure class="ai-illustration"><a href="${url}"><img width="1080" height="1200" loading="lazy" src="${url}" alt="${title}. ${summary}"><span>Open full-size graphic ↗</span></a></figure>`;
}
