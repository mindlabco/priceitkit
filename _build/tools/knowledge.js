(function(){
'use strict';
var KEY='pk.know.v1',$=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var Q=[
 {k:'where',q:'Where does the information live today?',h:'Pick the main place. You can add more sources later.',o:[['sp','SharePoint or OneDrive','Policies, guides, team sites'],['files','Files on someone\'s computer','PDFs, Word or PowerPoint files'],['web','A public website','Pages anyone can visit'],['table','Rows in a table','A list, Dataverse table or spreadsheet of records'],['sys','A business system','Such as ServiceNow, Salesforce or a ticket system']]},
 {k:'who',q:'Who will ask the agent questions?',h:'This decides whether people sign in.',o:[['staff','Staff who sign in with a work account'],['public','The public, on a website','No sign-in']]},
 {k:'perm',q:'Should people only get answers from things they\'re allowed to open?',h:'For example, managers see the pay policy and others don\'t.',o:[['yes','Yes, respect who can see what'],['no','No, the same answers for everyone']]},
 {k:'change',q:'How often does the information change?',o:[['daily','Every day or week'],['monthly','Every month or so'],['rarely','Rarely']]},
 {k:'size',q:'Roughly how much is there?',o:[['few','A few files or pages','Under 50'],['hundreds','Hundreds'],['thousands','Thousands or more']]},
 {k:'kind',q:'What do people mostly ask about?',o:[['docs','What a document says','"What is our leave policy?"'],['records','A specific record or number','"What is the status of order 1042?"'],['both','Both']]}
];
var IC={sp:'<path d="M4 6h16v12H4z"/><path d="M4 10h16M9 6v12"/>',up:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',dv:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',con:'<path d="M9 7H6a4 4 0 0 0 0 8h3M15 7h3a4 4 0 0 1 0 8h-3M8 11h8"/>'};
var SRC={
 sp:{name:'SharePoint',line:'Point the agent at your SharePoint sites or folders.',setup:['Open your agent and go to the <b>Knowledge</b> tab.','Select <b>Add knowledge</b>, then <b>SharePoint</b>.','Paste the site or folder address (up to 25 with generative orchestration), then <b>Add</b>.','In <b>Settings</b> → <b>Security</b>, make sure people sign in with Microsoft so answers respect their access.','Test with a question only some people should see.']},
 up:{name:'Uploaded files',line:'Upload your files straight into the agent.',setup:['Open your agent and go to the <b>Knowledge</b> tab.','Select <b>Add knowledge</b>, then <b>Upload file</b>.','Drag in your files (up to 512 MB each, 500 files in total).','Write down who owns each file and a date to re-upload new versions.','Test with a question from each file.']},
 web:{name:'Public website',line:'Let the agent answer from your public web pages.',setup:['Open your agent and go to the <b>Knowledge</b> tab.','Select <b>Add knowledge</b>, then <b>Public website</b>.','Enter your site address, as specific as you can (for example a /help section).','Turn off <b>Use information from the Web</b> in Settings so it doesn\'t wander to other sites.','Test with a question whose answer is only on your site.']},
 dv:{name:'Dataverse table',line:'Answer from rows in a table, always up to date.',setup:['Put the records in a Dataverse table (or connect your list to one).','Open your agent and go to the <b>Knowledge</b> tab.','Select <b>Add knowledge</b>, then <b>Dataverse</b>, and pick the table.','Add a short description of each column so the agent knows what it means.','Test with a question about one specific record.']},
 con:{name:'Connector to your system',line:'Fetch answers live from the system people already use.',setup:['Open your agent and go to the <b>Knowledge</b> tab.','Select <b>Add knowledge</b> and look for your system in the list.','If it isn\'t listed, add a <b>tool</b> using a Power Platform connector that looks up a record.','Sign in with an account that has only the access the agent needs.','Test with a question about one record, then one it shouldn\'t see.']}
};
var A={},step=0;
function score(){var s={sp:0,up:0,web:0,dv:0,con:0},why={sp:[],up:[],web:[],dv:[],con:[]},watch={sp:[],up:[],web:[],dv:[],con:[]};
 function add(k,n,w){s[k]+=n;if(w)(n>0?why:watch)[k].push(w)}
 var W=A.where;
 add('sp',W==='sp'?4:W==='files'?1:0,W==='sp'?'Your information is already in SharePoint, so there is nothing to move.':W==='files'?'Moving your files to SharePoint keeps one copy that people can update.':'');
 add('up',W==='files'?4:W==='sp'?1:0,W==='files'?'Your files are ready to upload as they are.':'');
 add('web',W==='web'?5:0,W==='web'?'Your information is already on a public site.':'');
 add('dv',W==='table'?5:0,W==='table'?'Your information is already rows in a table.':'');
 add('con',W==='sys'?5:0,W==='sys'?'Your information lives in a business system, so the agent can read it there.':'');
 if(A.who==='public'){add('sp',-5,'SharePoint needs people to sign in, so it doesn\'t suit a public website.');add('up',2,'Uploaded files work without sign-in, so they suit a public agent.');add('web',3,'A public site suits a public agent.');add('con',-1,'Public visitors usually shouldn\'t reach a business system.');add('dv',-1,'A public agent would need a service account to read the table.')}
 else{add('sp',1,'Your staff already sign in, so SharePoint can use their access.')}
 if(A.perm==='yes'){add('sp',4,'Answers respect each person\'s SharePoint access.');add('up',-4,'Uploaded files are open to everyone who can use the agent: there is no per-person access.');add('web',-3,'Anything on a public site is visible to everyone.');add('con',1,'Most connectors can use each person\'s own sign-in.');add('dv',1,'Dataverse security roles can limit who sees which rows.')}
 if(A.change==='daily'){add('up',-4,'Daily changes mean re-uploading files all the time.');add('sp',2,'Edits in SharePoint show up without re-uploading.');add('dv',2,'Table changes are read straight away.');add('con',2,'A connector reads the live system.')}
 else if(A.change==='monthly'){add('up',-1,'Monthly changes mean someone must remember to re-upload.')}
 else add('up',1,'Rarely-changing files suit uploads well.');
 if(A.size==='thousands'){add('up',-3,'Uploads stop at 500 files per agent.');add('sp',1,'The 500-file limit doesn\'t apply to SharePoint.')}
 if(A.kind==='records'){add('dv',4,'Questions about one record are what tables are good at.');add('con',3,'A connector can fetch one record by its number.');add('sp',-2,'Documents are poor at answering "what is the status of order 1042?"');add('up',-2,'');add('web',-2,'')}
 else if(A.kind==='docs'){add('dv',-2,'Tables are poor at answering what a document says.');add('con',-1,'')}
 if(A.who==='staff'&&A.where==='sp')watch.sp.push('Without Microsoft 365 Copilot licences in your tenant, generative answers only read SharePoint files up to 7 MB. Split big files.');
 watch.sp.push('Agents with generative orchestration can point at up to 25 SharePoint site addresses.');
 watch.up.push('Someone must own each file and re-upload it when it changes, or answers go stale.');
 watch.web.push('Only public pages work. Pages behind a sign-in are invisible to it.');
 watch.dv.push('Give the table and its columns clear names and descriptions, or answers get muddled.');
 watch.con.push('Use an account with only the access the agent needs. Anything it can read, people can ask about.');
 Object.keys(s).forEach(function(k){if(A.kind!=='records'&&k!=='dv'&&k!=='con')watch[k].push('Each generative answer costs 2 Copilot Credits.')});
 var rank=Object.keys(s).sort(function(a,b){return s[b]-s[a]});
 return{s:s,why:why,watch:watch,rank:rank};
}
function ico(k,sz){return'<svg width="'+(sz||30)+'" height="'+(sz||30)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'}
function show(){
 if(step>=Q.length)return result();
 $('out').hidden=true;$('wiz').classList.remove('hidden');
 var q=Q[step];$('qNum').textContent='Question '+(step+1)+' of '+Q.length;$('qTxt').textContent=q.q;$('qHelp').textContent=q.h||'';$('qHelp').style.display=q.h?'':'none';
 $('dots').innerHTML=Q.map(function(_,i){return'<i style="width:26px;height:6px;border-radius:9px;background:'+(i<=step?'var(--gr)':'var(--line)')+';transition:background .3s"></i>'}).join('');
 $('opts').innerHTML=q.o.map(function(o,i){var on=A[q.k]===o[0];return'<button type="button" role="radio" aria-checked="'+on+'" data-v="'+o[0]+'" class="btn pop" style="animation-delay:'+i*40+'ms;justify-content:flex-start;text-align:left;min-height:64px;padding:12px 16px;gap:14px;'+(on?'border-color:var(--gr);background:var(--gr-soft)':'')+'"><span style="width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:var(--card);flex:none;font-size:14px">'+(i+1)+'</span><span><b style="font-weight:650">'+esc(o[1])+'</b>'+(o[2]?'<br><span class="muted" style="font-weight:400;font-size:14px">'+esc(o[2])+'</span>':'')+'</span></button>'}).join('');
 [].forEach.call($('opts').children,function(b){b.onclick=function(){A[q.k]=b.dataset.v;save();step++;setTimeout(show,140)}});
 $('back').style.visibility=step?'visible':'hidden';
 if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#wiz'))$('qTxt').focus();
}
function result(){
 var r=score(),b=r.rank[0],S=SRC[b];$('wiz').classList.add('hidden');$('out').hidden=false;
 $('bestIc').innerHTML=ico(b==='up'?'up':b,34);$('bestName').textContent=S.name;$('bestLine').textContent=S.line;
 var li=function(a){return a.filter(Boolean).slice(0,5).map(function(x){return'<li style="margin:6px 0">'+esc(x)+'</li>'}).join('')};
 $('why').innerHTML=li(r.why[b])||'<li>It fits your answers best overall.</li>';$('watch').innerHTML=li(r.watch[b]);
 $('setup').innerHTML=S.setup.map(function(x){return'<li><span>'+x+'</span></li>'}).join('');
 var mx=Math.max.apply(null,r.rank.map(function(k){return r.s[k]})),mn=Math.min.apply(null,r.rank.map(function(k){return r.s[k]}));
 $('board').innerHTML=r.rank.map(function(k,i){var pct=mx===mn?100:Math.round(15+85*(r.s[k]-mn)/(mx-mn));
  return'<div style="display:grid;grid-template-columns:40px minmax(120px,200px) 1fr;gap:12px;align-items:center"><span style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:'+(i?'var(--card)':'var(--gr-soft)')+';color:'+(i?'var(--mute)':'var(--gr-ink)')+'">'+ico(k,20)+'</span><b style="font-weight:'+(i?500:700)+'">'+SRC[k].name+'</b><div class="meter'+(i?' warn':'')+'"><i style="width:0" data-w="'+pct+'"></i></div></div>'}).join('');
 requestAnimationFrame(function(){[].forEach.call($('board').querySelectorAll('i[data-w]'),function(x,i){setTimeout(function(){x.style.width=x.dataset.w+'%'},80+i*90)})});
 $('out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({a:A,s:step+1}))}catch(e){}}
$('back').onclick=function(){if(step>0){step--;show()}};
$('again').onclick=function(){A={};step=0;save();show();window.scrollTo({top:0})};
document.addEventListener('keydown',function(e){if($('wiz').classList.contains('hidden')||/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;var n=+e.key;if(n>=1&&n<=Q[step].o.length){$('opts').children[n-1].click()}});
try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.a){A=o.a;step=Math.min(Q.length,o.s||0);Q.forEach(function(q,i){if(!A[q.k]&&i<step)step=i})}}catch(e){}
document.addEventListener('DOMContentLoaded',show);
})();
