(function(){
'use strict';
const $=id=>document.getElementById(id);
const WKEY='worth.v1',KEY='case.v1';
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const lc=t=>t&&!/^[A-Z]{2}/.test(t)?t.charAt(0).toLowerCase()+t.slice(1):t;

/* Same tasks and starting numbers as Is It Worth It?, so both pages agree. */
const TASKS={
 questions:['Answer staff questions','HR, IT or policy questions','People spend time hunting for answers to HR, IT and policy questions, and the same questions reach the help desk again and again. Answers depend on who you ask, and the people who know are pulled away from their own work.'],
 writing:['Write emails, reports or summaries','First drafts and recaps','Staff spend hours writing first drafts of emails, reports and summaries from scratch. The work is repetitive, and quality varies from person to person.'],
 docs:['Read invoices, forms or contracts','Pull out the details and check them','Invoices, forms and contracts are read and checked by hand. It is slow, details get missed, and the queue grows at busy times.'],
 customers:['Answer customer questions','On a website or in chat','Customers wait for answers to simple questions on our website and in chat. Staff answer the same questions many times a day.'],
 find:['Find information across files','SharePoint, Teams and email','Information is spread across SharePoint, Teams and email. People lose time searching, or ask a colleague instead.'],
 other:['Something else','','Describe the task today: who does it, how long it takes, and what goes wrong.']};
const WDEF={task:'questions',people:100,freq:4,mins:5,adopt:50,rate:40,run:25,build:0,name:'',cur:'$'};
const CDEF={for:'',by:'',prob:null,ask:'pilot',pilot:60,risks:{wrong:1,adopt:1,cost:1,data:1,owner:0}};

let saved=null,S,C,AB=null;
try{saved=JSON.parse(localStorage.getItem(WKEY))}catch(e){}
S={...WDEF,...(saved&&typeof saved==='object'?saved:{})};
if(!TASKS[S.task])S.task='questions';
try{C=JSON.parse(localStorage.getItem(KEY))}catch(e){}
C={...CDEF,...(C&&typeof C==='object'?C:{})};C.risks={...CDEF.risks,...(C.risks||{})};
try{AB=JSON.parse(localStorage.getItem('agentbill.v1.result'))}catch(e){}
if(!(AB&&AB.mo>=0))AB=null;
if(!saved&&AB&&S.cur==='$')S.run=Math.round(AB.mo*100)/100;

/* ---------- maths (identical to Is It Worth It?) ---------- */
function calc(s=S){
 const uses=s.people*s.freq*s.adopt/100;
 const hours=uses*s.mins/60,value=hours*s.rate,net=value-s.run;
 const year1Cost=s.run*12+s.build,year1Value=value*12,year1Net=year1Value-year1Cost;
 const payback=s.build<=0?(net>0?0:Infinity):(net>0?s.build/net:Infinity);
 const perUse=s.mins/60*s.rate;
 const breakEven=perUse>0?(s.run+s.build/12)/perUse:Infinity;
 const roi=year1Cost>0?year1Value/year1Cost:(year1Value>0?Infinity:0);
 let v;if(net<=0||!isFinite(payback)||payback>12)v='no';else if(payback<=6&&roi>=2)v='ok';else v='mid';
 return {uses,hours,value,net,year1Cost,year1Value,year1Net,payback,perUse,breakEven,roi,v};
}
const money=n=>{const a=Math.abs(n),v=a>=100?Math.round(a).toLocaleString('en-US'):a.toFixed(a%1?2:0);return (n<0?'−':'')+S.cur+v};
const fmt=n=>Math.round(n).toLocaleString('en-US');
const payT=r=>!isFinite(r.payback)?'Never at these numbers':r.payback===0?'Right away':r.payback<1?'Under a month':(r.payback<10?r.payback.toFixed(1).replace(/\.0$/,''):Math.round(r.payback))+' months';
const roiT=r=>isFinite(r.roi)?r.roi.toFixed(1)+'×':'–';
const beT=r=>isFinite(r.breakEven)?fmt(Math.ceil(r.breakEven)):'–';
const VERD={ok:'Worth it',mid:'Borderline',no:'Not yet'};

const ASK={pilot:['Approve a pilot','Try it with a small group first'],build:['Budget to build and run it','Setup and monthly running cost'],live:['Approval to go live','For everyone who could use it']};
const RISKS={
 wrong:['Wrong or made-up answers','Test it before launch with real questions and expected answers, let it answer only from approved sources, and show where each answer came from.'],
 adopt:['People don\'t use it','Launch with a short demo and an announcement, put it where people already work, and check usage every month.'],
 cost:['Costs run higher than planned','Agree a monthly budget, check the usage report every month, and review the plan if the bill goes over it.'],
 data:['People see information they shouldn\'t','Use only approved knowledge sources that respect who can see what, and publish a short card listing the owner, sources and limits.'],
 owner:['No clear owner after launch','Name an owner who keeps sources up to date, reads feedback and checks the agent every quarter.']};

/* ---------- the document, as a list of blocks ---------- */
function model(){
 const r=calc(),name=S.name.trim()||TASKS[S.task][0],T=TASKS[S.task];
 const date=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
 const meta=[C.for.trim()&&'Prepared for: '+C.for.trim(),C.by.trim()&&'Prepared by: '+C.by.trim(),date].filter(Boolean).join('   ·   ');
 const pilotN=Math.min(Math.max(1,Math.round(S.people)),Math.max(10,Math.round(S.people*0.1)));
 const B=[];
 B.push({t:'h1',x:'Business case: '+name},{t:'meta',x:meta});

 // 1. recommendation
 let say,ask;
 if(r.v==='ok')say=`At our estimates, ${name} gives back about ${fmt(r.hours)} hours a month, worth ${money(r.value)}, for ${money(S.run)} a month to run. It pays back its setup cost in ${payT(r).toLowerCase()} and returns ${roiT(r)} its cost in year one.`;
 else if(r.v==='mid')say=`${name} pays for itself, but slowly. It gives back about ${fmt(r.hours)} hours a month, worth ${money(r.value)}, for ${money(S.run)} a month to run. Payback takes ${payT(r).toLowerCase()} and year one returns ${roiT(r)} its cost, so the real usage needs proving before a wider rollout.`;
 else say=r.net<=0?`At these numbers, ${name} costs more to run (${money(S.run)} a month) than the time it saves (${money(r.value)} a month).`:`At these numbers, ${name} would take ${payT(r).toLowerCase()} to earn back its setup cost.`;
 if(r.v==='no')ask=`We recommend holding off on a full rollout. A short ${C.pilot}-day pilot with about ${fmt(pilotN)} people would show whether real usage and time saved are higher than estimated.`;
 else if(C.ask==='pilot')ask=`We ask for approval to run a ${C.pilot}-day pilot with about ${fmt(pilotN)} people, then decide on a full rollout using real usage numbers.`;
 else if(C.ask==='build')ask=`We ask for a one-time setup budget of ${money(S.build)} and a running budget of ${money(S.run)} a month.`;
 else ask=`We ask for approval to make ${name} available to all ${fmt(S.people)} people who could use it.`;
 B.push({t:'h2',x:'1. Recommendation'},{t:'rec',v:r.v,h:VERD[r.v],x:say+' '+ask});

 // 2. problem
 B.push({t:'h2',x:'2. The problem today'},{t:'p',x:(C.prob==null?T[2]:C.prob).trim()||T[2]});

 // 3. proposal
 const does=S.task==='other'?'take on the task described above':lc(T[0])+(T[1]?' ('+lc(T[1])+')':'');
 B.push({t:'h2',x:'3. What we propose'},{t:'p',x:`${name} is an AI agent built with Microsoft Copilot Studio. It will ${does}. Up to ${fmt(S.people)} people could use it, and we expect about ${S.adopt}% of them to use it regularly.`});

 // 4. costs and benefits
 B.push({t:'h2',x:'4. Costs and benefits'},
  {t:'table',head:['What we assumed','Amount'],rows:[
   ['People who could use it',fmt(S.people)],['Uses per person, per month',String(S.freq)],['Share who really use it',S.adopt+'%'],
   ['Minutes saved each use',String(S.mins)],['Cost of an hour of their time',money(S.rate)],['Running cost per month',money(S.run)],['One-time setup cost',money(S.build)]]},
  {t:'table',head:['What that adds up to','Amount'],rows:[
   ['Hours saved a month',fmt(r.hours)],['Value of that time a month',money(r.value)],['Cost in year one',money(r.year1Cost)],
   ['Value in year one',money(r.year1Value)],['Net value in year one',money(r.year1Net)],['Payback of the setup cost',payT(r)],
   ['Uses a month needed to break even',beT(r)],['Year-one return',roiT(r)]]});
 const lo={...S,adopt:Math.round(S.adopt/2)},hi={...S,adopt:Math.min(100,S.adopt+25)},rl=calc(lo),rh=calc(hi);
 B.push({t:'p',x:'If fewer or more people use it:'},
  {t:'table',head:['','Low','Expected','High'],rows:[
   ['Share who really use it',lo.adopt+'%',S.adopt+'%',hi.adopt+'%'],
   ['Hours saved a month',fmt(rl.hours),fmt(r.hours),fmt(rh.hours)],
   ['Net value in year one',money(rl.year1Net),money(r.year1Net),money(rh.year1Net)],
   ['Payback',payT(rl),payT(r),payT(rh)]]});

 // 5. what would change the answer
 const ch=[];
 if(isFinite(r.breakEven))ch.push(r.uses>=r.breakEven?`It breaks even at ${beT(r)} uses a month. We expect ${fmt(r.uses)}, so there is room to spare.`:`It needs ${beT(r)} uses a month to break even. We expect ${fmt(r.uses)}.`);
 if(r.v!=='ok'&&S.adopt<100&&rh.v!==r.v)ch.push(`If ${hi.adopt}% of people used it, the verdict would change to ${VERD[rh.v].toLowerCase()}. Training and a good launch matter.`);
 if(r.v!=='ok'&&S.mins>0){const need=S.run>0||S.build>0?((S.run+S.build/6)/(r.uses||1))/(S.rate||1)*60:0;if(need>S.mins&&need<240)ch.push(`Each use would need to save about ${Math.ceil(need)} minutes to pay back within 6 months.`)}
 if(r.v!=='ok'&&S.run>0)ch.push('A lower running cost helps most, for example scripted answers for common questions instead of generated ones.');
 ch.push('Time saved only becomes value when people spend it on other work. We plan to use it for: [add the work here].');
 B.push({t:'h2',x:'5. What would change the answer'},{t:'ul',x:ch});

 // 6. risks
 const rk=Object.keys(RISKS).filter(k=>C.risks[k]);
 if(rk.length)B.push({t:'h2',x:'6. Risks and how we will manage them'},{t:'table',head:['Risk','How we will manage it'],wide:1,rows:rk.map(k=>[RISKS[k][0],RISKS[k][1]])});
 const n=rk.length?7:6;

 // 7. measure
 B.push({t:'h2',x:`${n}. How we will measure success`},
  {t:'p',x:`Each month we will record real uses, minutes saved and the bill, and compare them with this estimate. We will report back at day 30${C.ask==='pilot'||r.v==='no'?' and at the end of the pilot':' and every quarter'}.`},
  {t:'ul',x:[`At least ${beT(r)} uses a month (the break-even point).`,`About ${S.mins} minutes saved each use, checked by timing a few real uses.`,`Running cost at or under ${money(S.run)} a month.`,'Most people who use it say the answers helped.']});

 // 8. next steps
 let st;
 if(r.v==='no'||C.ask==='pilot')st=[`Approve a ${C.pilot}-day pilot.`,`Choose a pilot group of about ${fmt(pilotN)} people.`,'Test the agent with real questions before anyone uses it.','Track uses, minutes saved and cost every month.',`Review the results at day ${C.pilot} and decide on a full rollout.`];
 else if(C.ask==='build')st=[`Approve the setup budget of ${money(S.build)} and the running budget of ${money(S.run)} a month.`,'Build the agent and test it with real questions.',`Launch to the ${fmt(S.people)} people who could use it.`,'Track uses, minutes saved and cost every month.','Review the results after 90 days.'];
 else st=['Approve go-live.','Test the agent with real questions one last time.',`Announce it to the ${fmt(S.people)} people who could use it, with a short demo.`,'Track uses, minutes saved and cost every month.','Review the results after 90 days.'];
 B.push({t:'h2',x:`${n+1}. Next steps`},{t:'ol',x:st});

 B.push({t:'foot',x:'Estimates made with Price It Kit (priceitkit.com), a free, independent community tool. They support a decision and are not financial advice. Microsoft and Copilot Studio are trademarks of the Microsoft group of companies.'});
 return B;
}

/* ---------- render: page preview ---------- */
function toHtml(B){return B.map(b=>{
 if(b.t==='h1')return `<h1>${esc(b.x)}</h1>`;
 if(b.t==='meta')return `<p class="meta">${esc(b.x)}</p>`;
 if(b.t==='h2')return `<h2>${esc(b.x)}</h2>`;
 if(b.t==='p')return `<p>${esc(b.x)}</p>`;
 if(b.t==='rec')return `<div class="rec ${b.v}"><b class="v">${esc(b.h)}</b>${esc(b.x)}</div>`;
 if(b.t==='ul'||b.t==='ol')return `<${b.t}>${b.x.map(i=>`<li>${esc(i)}</li>`).join('')}</${b.t}>`;
 if(b.t==='table'){const num=b.head.length>2||!b.wide;return `<table><thead><tr>${b.head.map((h,i)=>`<th${i&&num?' class="n"':''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map((c,i)=>`<td${i&&num?' class="n"':''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
 if(b.t==='foot')return `<p class="foot">${esc(b.x)}</p>`;
 return '';}).join('')}

/* ---------- render: plain text ---------- */
function toText(B){return B.map(b=>{
 if(b.t==='h1')return b.x.toUpperCase();
 if(b.t==='h2')return '\n'+b.x.toUpperCase();
 if(b.t==='rec')return b.h+'. '+b.x;
 if(b.t==='ul')return b.x.map(i=>'• '+i).join('\n');
 if(b.t==='ol')return b.x.map((i,n)=>(n+1)+'. '+i).join('\n');
 if(b.t==='table')return [b.head.filter(Boolean).join(' | ')].concat(b.rows.map(r=>r.join(b.wide?': ':' | '))).join('\n');
 if(b.t==='foot')return '\n'+b.x;
 return b.x;}).join('\n')}

/* ---------- render: Word (.docx), built in the browser ---------- */
const xe=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const run=(t,o='')=>`<w:r>${o?`<w:rPr>${o}</w:rPr>`:''}<w:t xml:space="preserve">${xe(t)}</w:t></w:r>`;
const para=(t,ppr='',rpr='')=>`<w:p>${ppr?`<w:pPr>${ppr}</w:pPr>`:''}${run(t,rpr)}</w:p>`;
function toDocx(B){
 let nums=1;const body=[];
 const VC={ok:['EBF9F1','3CC47D'],mid:['FFF8E6','F5A524'],no:['FDEEEE','EF5A3C']};
 B.forEach(b=>{
  if(b.t==='h1')body.push(para(b.x,'<w:pStyle w:val="Title"/>'));
  else if(b.t==='meta')body.push(para(b.x,'<w:spacing w:after="240"/>','<w:color w:val="5D6372"/><w:sz w:val="20"/>'));
  else if(b.t==='h2')body.push(para(b.x,'<w:pStyle w:val="Heading1"/>'));
  else if(b.t==='p')body.push(para(b.x));
  else if(b.t==='foot')body.push(para(b.x,'<w:pBdr><w:top w:val="single" w:sz="4" w:space="8" w:color="E3E5EA"/></w:pBdr><w:spacing w:before="360"/>','<w:color w:val="5D6372"/><w:sz w:val="18"/>'));
  else if(b.t==='rec'){const c=VC[b.v];body.push(`<w:p><w:pPr><w:pBdr><w:left w:val="single" w:sz="36" w:space="8" w:color="${c[1]}"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="${c[0]}"/><w:ind w:left="180" w:right="120"/><w:spacing w:before="60" w:after="120"/></w:pPr>${run(b.h+'. ','<w:b/><w:sz w:val="26"/>')}${run(b.x)}</w:p>`)}
  else if(b.t==='ul'||b.t==='ol'){const id=b.t==='ul'?1:++nums;if(b.t==='ol')b._n=id;b.x.forEach(i=>body.push(para(i,`<w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr><w:spacing w:after="60"/>`)))}
  else if(b.t==='table'){
   const cols=b.head.length,num=cols>2||!b.wide,W=9360,first=cols>2?3360:(b.wide?3000:6360),rest=Math.round((W-first)/(cols-1));
   const ws=[first].concat(Array(cols-1).fill(rest));
   const cell=(t,i,h)=>`<w:tc><w:tcPr><w:tcW w:w="${ws[i]}" w:type="dxa"/>${h?'<w:shd w:val="clear" w:color="auto" w:fill="F6F6F8"/>':''}</w:tcPr><w:p><w:pPr><w:spacing w:before="40" w:after="40"/>${i&&num?'<w:jc w:val="right"/>':''}</w:pPr>${run(t,h?'<w:b/>':'')}</w:p></w:tc>`;
   const row=(r,h)=>`<w:tr>${h?'<w:trPr><w:tblHeader/></w:trPr>':''}${r.map((t,i)=>cell(t,i,h)).join('')}</w:tr>`;
   const bd=['top','left','bottom','right','insideH','insideV'].map(s=>`<w:${s} w:val="single" w:sz="4" w:space="0" w:color="D9DCE3"/>`).join('');
   body.push(`<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${bd}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${ws.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${row(b.head,1)}${b.rows.map(r=>row(r)).join('')}</w:tbl>`,para('','<w:spacing w:after="60"/>'))}
 });
 const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
 const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1080" w:right="1440" w:bottom="1080" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
 const F='<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/>';
 const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr>${F}<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:rPr><w:color w:val="1D2129"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:color w:val="17191F"/><w:sz w:val="44"/><w:szCs w:val="44"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="80"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="9A4512"/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:ind w:left="720"/></w:pPr></w:style>
<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
 const lvl=(f,t)=>`<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${f}"/><w:lvlText w:val="${t}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>${f==='bullet'?'<w:rPr><w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/></w:rPr>':''}</w:lvl>`;
 let nm='';for(let i=2;i<=nums;i++)nm+=`<w:num w:numId="${i}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`;
 const numbering=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>${lvl('bullet','')}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="singleLevel"/>${lvl('decimal','%1.')}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${nm}</w:numbering>`;
 const title=xe(B[0].x);
 const z=new JSZip(),add=z.file.bind(z);z.file=(n,d)=>add(n,d,{createFolders:false});
 z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>');
 z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>');
 z.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>');
 z.file('docProps/core.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${title}</dc:title><dc:creator>${xe(C.by.trim()||'Price It Kit')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().replace(/\.\d+Z$/,'Z')}</dcterms:created></cp:coreProperties>`);
 z.file('word/document.xml',doc);z.file('word/styles.xml',styles);z.file('word/numbering.xml',numbering);
 return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
}
/* File names: letters, digits, spaces, dashes and underscores only, and no dots before the extension. */
function fileBase(){const n=(S.name.trim()||TASKS[S.task][0]).replace(/[^\p{L}\p{N} _-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,50);return 'Business case - '+(n||'agent')}

/* ---------- form ---------- */
function chips(el,list,cur,on){el.innerHTML=list.map(([v,l,s])=>`<button type="button" class="chip" data-v="${v}" aria-pressed="${String(v)===String(cur)}"${s?` title="${esc(s)}"`:''}>${esc(l)}</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;el.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x===b));on(b.dataset.v)}}
function drawForm(){
 $('c_name').value=S.name;$('c_for').value=C.for;$('c_by').value=C.by;$('c_prob').value=C.prob==null?TASKS[S.task][2]:C.prob;
 chips($('ask'),Object.entries(ASK).map(([k,v])=>[k,v[0],v[1]]),C.ask,v=>{C.ask=v;upd()});
 chips($('pilot'),[[30,'30 days'],[60,'60 days'],[90,'90 days']],C.pilot,v=>{C.pilot=+v;upd()});
 $('risks').innerHTML=Object.entries(RISKS).map(([k,v])=>`<label class="cz-risk"><input type="checkbox" data-r="${k}"${C.risks[k]?' checked':''}><span><b>${esc(v[0])}</b><span>${esc(v[1])}</span></span></label>`).join('');
 $('n_cur').value=S.cur;['people','freq','adopt','mins','rate','run','build'].forEach(k=>$('n_'+k).value=S[k]);
 const s=$('src');
 if(saved){s.style.cssText+=';background:var(--gr-soft);color:var(--gr-ink)';s.innerHTML=`Filled in from your <a href="/worth/">Is It Worth It?</a> answers. Change anything below and the case updates as you type.`}
 else{s.style.cssText+=';background:var(--am-soft);color:var(--am-ink)';s.innerHTML=`No saved answers yet, so these are sample numbers${AB?' (with your Agent Bill running cost)':''}. For your own, answer <a href="/worth/">Is It Worth It?</a> first (about 1 minute), or change them in step 5.`}
 if(AB){$('abHint').hidden=false;$('abHint').innerHTML=`Your last Agent Bill estimate was <b>$${AB.mo<100?AB.mo.toFixed(2):fmt(AB.mo)}</b> a month (US dollars). <button type="button" class="chip" id="useAB">Use it</button>`}
}
function upd(){
 $('pilotF').hidden=C.ask!=='pilot'&&calc().v!=='no';
 $('doc').innerHTML=toHtml(model());
 try{localStorage.setItem(KEY,JSON.stringify(C));localStorage.setItem(WKEY,JSON.stringify(S))}catch(e){}
}
$('form').addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='c_name')S.name=e.target.value.slice(0,60);
 else if(id==='c_for')C.for=e.target.value;else if(id==='c_by')C.by=e.target.value;
 else if(id==='c_prob')C.prob=e.target.value;
 else if(e.target.dataset.r)C.risks[e.target.dataset.r]=e.target.checked?1:0;
 else if(id==='n_cur')S.cur=e.target.value;
 else{const m=id.match(/^n_(\w+)$/);if(!m)return;let v=parseFloat(e.target.value);if(isNaN(v)||v<0)v=0;if(m[1]==='adopt')v=Math.min(100,v);S[m[1]]=v}
 upd();
});
$('form').addEventListener('click',e=>{if(e.target.id==='useAB'){S.run=Math.round(AB.mo*100)/100;S.cur='$';$('n_run').value=S.run;$('n_cur').value='$';upd();say('Running cost set from Agent Bill.')}});

/* ---------- actions ---------- */
function say(t){$('msg').textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>$('msg').textContent='',6000)}
const track=ev=>{try{window.pkCount&&window.pkCount.track&&window.pkCount.track(ev)}catch(e){}};
$('dlWord').addEventListener('click',async()=>{
 if(!window.JSZip){say('Still loading. Try again in a second.');return}
 try{const blob=await toDocx(model()),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fileBase()+'.docx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);say('Downloaded. Open it in Word to add your logo or change any wording.');track('docx')}
 catch(e){say('Sorry, the Word file could not be made in this browser. Try Save as PDF.')}
});
$('dlPdf').addEventListener('click',()=>{const t=document.title;document.title=fileBase();track('pdf');setTimeout(()=>{window.print();document.title=t},60)});
$('copyTxt').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(toText(model()));say('Copied. Paste it into an email, Teams or your own template.')}catch(e){say('Copy was blocked by your browser.')}});

drawForm();upd();
})();
