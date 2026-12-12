(function(){
'use strict';
var KEY='pk.golive.v1',$=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var L='https://learn.microsoft.com/microsoft-copilot-studio/';
/* Every Copilot Studio step below was checked on learn.microsoft.com on 12 Dec 2026. */
var C=[
 {k:'auth',sec:'Sign-in',must:1,q:'Is sign-in set for the people who will use it?',
  why:'Staff agents should make people sign in, so answers respect who can see what. Only a public website helper should run without sign-in, because then anyone with the link can chat.',
  how:['Open your agent, select <b>Settings</b>, then <b>Security</b>, then <b>Authentication</b>.','Pick <b>Authenticate with Microsoft</b> for Teams and Microsoft 365, <b>Authenticate manually</b> for other channels, or <b>No authentication</b> only for a public agent.','For sensitive information, use <b>Authenticate manually</b> and turn on <b>Require users to sign in</b>.','Select <b>Save</b>, then publish. The change only reaches users after you publish.'],
  src:[['Configure user authentication',L+'configuration-end-user-authentication']],
  fix:'Set Settings → Security → Authentication to fit your users, save, then publish again.'},
 {k:'owner',sec:'Ownership',must:1,q:'Does the agent have a named owner and a backup owner?',
  why:'Someone has to answer questions, fix wrong answers and pay attention to the bill. A backup means the agent isn\'t stuck when the owner is away or leaves.',
  how:['Agree an owner and a backup by name or role, and write them on the sign-off sheet below.','Open the agent, select the three dots (<b>…</b>) on the top menu bar, then <b>Share</b>.','Add the backup owner as a co-author, so they can edit and publish. Co-authors must be individual people, not groups.','Tell users who runs the agent, for example with an <a href="/agent-card/">Agent card</a>.'],
  src:[['Share agents with other users',L+'admin-share-bots']],
  fix:'Name an owner and a backup, and share the agent with the backup as a co-author (… → Share).'},
 {k:'mod',sec:'Safe answers',must:0,q:'Have you reviewed the content moderation setting?',
  why:'Moderation decides how strictly generated answers are filtered. Check it is a deliberate choice for your audience, not just whatever it was when you started.',
  how:['Open your agent and go to <b>Settings</b>, then <b>Generative AI</b>.','Find the <b>Moderation</b> setting and choose the level that suits who will use the agent.','Ask a few awkward or off-topic questions in the test panel and check the replies.'],
  src:[['Knowledge sources summary (Moderation)',L+'knowledge-copilot-studio']],
  fix:'Open Settings → Generative AI, choose a moderation level on purpose, and test a few awkward questions.'},
 {k:'tests',sec:'Testing',must:1,q:'Have you run a set of test questions and recorded the pass rate?',
  why:'A written set of questions with expected answers shows the agent works, and lets you check nothing broke after each change.',
  how:['Write 20 or more real questions with the answer you expect. The <a href="/testpack/">Test pack</a> builds them for you.','Ask each one in the test panel and mark it pass or fail.','Fix the failures, publish, and run the set again before launch.','Note: test panel chats don\'t show on the Monitor page, so keep your own record.'],
  src:[['Monitor overview',L+'analytics-overview']],
  extra:'rate',
  fix:'Run your test questions (the Test pack can write them), fix what fails, and record the pass rate.'},
 {k:'esc',sec:'Getting help',must:1,q:'Can users reach a real person when the agent can\'t help?',
  why:'People will ask things the agent can\'t answer. The built-in Escalate topic runs when someone asks to talk to a person, so it should say exactly who to contact and how.',
  how:['Open the <b>Topics</b> list and find the system topics <b>Escalate</b> and <b>Fallback</b>.','Edit <b>Escalate</b> so it gives a real contact: a team, inbox, phone number or a hand-off to live agents.','Edit <b>Fallback</b> so it tells people what to try next, not just "try again".','Ask "talk to a person" in the test panel and check the reply.'],
  src:[['Use system topics',L+'authoring-system-topics']],
  fix:'Edit the Escalate system topic so it gives a real contact, and make Fallback say what to try next.'},
 {k:'know',sec:'Knowledge',must:0,q:'Has someone reviewed every knowledge source?',
  why:'The agent repeats whatever its sources say. Old drafts, out-of-date policies or files only some people should see will turn up in answers.',
  how:['Open the <b>Knowledge</b> tab and list every source.','For each one, check it is current, has an owner, and is meant for everyone who can use the agent.','Remove drafts and duplicates. With generative orchestration you can add up to 25 SharePoint addresses and 25 public websites.','Not sure which source to use? Try the <a href="/knowledge/">Knowledge picker</a>.'],
  src:[['Knowledge sources summary',L+'knowledge-copilot-studio']],
  fix:'Go through the Knowledge tab: remove old or private sources and give each one an owner.'},
 {k:'cost',sec:'Cost',must:0,q:'Do you know the monthly cost, and will someone be told before credits run out?',
  why:'Agents use Copilot Credits with every answer and action. An estimate and an alert stop a surprise bill or an agent that suddenly stops working.',
  how:['Estimate the monthly cost with <a href="/agent/">Agent Bill</a> and agree a budget.','In the Power Platform admin center, use <b>Manage Agents</b> to set a monthly limit and a notification threshold where it is offered for your agent.','For a hard ceiling, give the environment a prepaid allocation and turn off <b>Draw from the available capacity in my tenant</b>.','After launch, watch real use with the <a href="/burn/">Credit burn reader</a>.'],
  src:[['Govern Copilot Credit consumption',L+'guidance/govern-credit-consumption']],
  fix:'Estimate the monthly cost with Agent Bill and set a limit and alert in the Power Platform admin center.'},
 {k:'chan',sec:'Channels and access',must:0,q:'Is it published only where it should be, to the right people?',
  why:'Each channel is a new door into the agent. Add only the ones you need, and share it with the people it is for.',
  how:['Select <b>Publish</b> and confirm. You must publish once before adding channels.','Select <b>Channels</b> on the top menu bar and connect only the channels you need.','To choose who can chat, use <b>…</b> → <b>Share</b>: pick security groups or <b>Everyone in</b> your organization. Sharing with groups needs <b>Authenticate manually</b> with Microsoft Entra ID and <b>Require users to sign in</b> on.','Remember to publish again after every change.'],
  src:[['Publish and deploy your agent',L+'publication-fundamentals-publish-channels'],['Share agents with other users',L+'admin-share-bots']],
  fix:'Remove channels you don\'t need, share with the right security groups, and publish again.'},
 {k:'data',sec:'Data and privacy',must:1,q:'Does the agent pass your data policies, and do users know what happens to their data?',
  why:'Data policies decide which connectors and features agents can use. If the agent breaks one, the Publish button is turned off, so it is better to find out now.',
  how:['Ask your admin which data policy covers your environment. It lives in the Power Platform admin center under <b>Security</b> → <b>Data and privacy</b> → <b>Data policy</b>.','Check the agent publishes without a policy error. If there is one, the <b>Channels</b> page lets you download the details.','Say in the greeting what the agent is for and what not to share with it.'],
  src:[['Configure data policies for agents',L+'admin-data-loss-prevention'],['Security and governance',L+'security-and-governance']],
  fix:'Check the agent publishes without a data policy error and add a short privacy line to the greeting.'},
 {k:'mon',sec:'After launch',must:0,q:'Is someone booked to check how it is doing after launch?',
  why:'The first weeks show which questions fail and where people give up. Without a named person and a date, nobody looks.',
  how:['Pick who checks the <b>Monitor</b> page (on the agent\'s top menu bar) and how often, for example every Friday for a month.','Look at sessions that were escalated or abandoned, and at user comments.','Session details are kept for 28 days, so review them before they go.','Compare results with your business case in the <a href="/tracker/">Tracker</a>.'],
  src:[['Monitor overview',L+'analytics-overview']],
  fix:'Book someone to review the Monitor page weekly for the first month.'}
];
var LBL={pass:'Pass',fail:'Fail',na:'Not applicable'};
var S={a:{},n:{},rate:'',f:{}},step=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify({a:S.a,n:S.n,rate:S.rate,f:S.f,s:step}))}catch(e){}}
function load(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){S.a=o.a||{};S.n=o.n||{};S.rate=o.rate||'';S.f=o.f||{};step=Math.max(0,Math.min(C.length,o.s|0))}}catch(e){}}
function srcHtml(c){return 'Source: '+c.src.map(function(s){return '<a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+' <span aria-hidden="true">↗</span><span class="pk-sr"> (opens Microsoft’s site)</span></a>'}).join(' · ')}
function show(){
 if(step>=C.length)return result();
 $('out').hidden=true;$('wiz').classList.remove('hidden');
 var c=C[step];
 $('qNum').textContent='Check '+(step+1)+' of '+C.length;
 $('qSec').textContent=c.sec;$('qTxt').textContent=c.q;$('qWhy').textContent=c.why;
 $('qHow').innerHTML=c.how.map(function(x){return'<li><span>'+x+'</span></li>'}).join('');
 $('qSrc').innerHTML=srcHtml(c);
 $('dots').innerHTML=C.map(function(x,i){var v=S.a[x.k];var bg=v==='pass'?'var(--gr)':v==='fail'?'#ef5a3c':v==='na'?'var(--mute)':i===step?'var(--or)':'var(--line)';return'<i style="width:18px;height:6px;border-radius:9px;background:'+bg+';transition:background .3s"></i>'}).join('');
 $('qExtra').innerHTML=c.extra==='rate'?'<label class="lab" for="qRate" style="font-size:15px">Pass rate, if you have one</label><div class="row" style="flex-wrap:nowrap"><input type="number" id="qRate" min="0" max="100" step="1" inputmode="numeric" placeholder="e.g. 92" style="max-width:140px"><span class="muted">%</span><span class="muted" id="rateHint" style="font-size:14px"></span></div>':'';
 if(c.extra==='rate'){var r=$('qRate');r.value=S.rate;var hint=function(){var v=parseFloat(r.value);$('rateHint').textContent=isNaN(v)?'':v>=90?'Good: most questions pass.':v>=75?'Close: fix the failures first.':'Too many failures to launch yet.'};hint();r.oninput=function(){S.rate=r.value;hint();save()}}
 var opts=[['pass','Pass','Done and checked'],['fail','Fail','Not done yet'],['na','Not applicable','Doesn\'t apply to this agent']];
 $('opts').innerHTML=opts.map(function(o,i){var on=S.a[c.k]===o[0];return'<button type="button" role="radio" aria-checked="'+on+'" data-v="'+o[0]+'" class="btn"><b>'+(i+1)+'. '+o[1]+'</b><small>'+o[2]+'</small></button>'}).join('');
 [].forEach.call($('opts').children,function(b){b.onclick=function(){S.a[c.k]=b.dataset.v;S.n[c.k]=$('qNote').value.trim();step++;save();setTimeout(show,140)}});
 $('qNote').value=S.n[c.k]||'';$('qNote').oninput=function(){S.n[c.k]=this.value.trim();save()};
 $('back').style.visibility=step?'visible':'hidden';
 if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#wiz'))$('qTxt').focus();
}
function tally(){var p=0,f=0,na=0,o=0;C.forEach(function(c){var v=S.a[c.k];if(v==='pass')p++;else if(v==='fail')f++;else if(v==='na')na++;else o++});return{p:p,f:f,na:na,o:o}}
function verdict(t){
 var mustFail=C.filter(function(c){return c.must&&S.a[c.k]==='fail'}).length,mustOpen=C.filter(function(c){return c.must&&!S.a[c.k]}).length;
 if(mustFail||mustOpen)return['Not yet','t-bad','Not ready to go live yet','Fix the must-have checks first: sign-in, owners, testing, getting help and data policies.'];
 if(t.f||t.o)return['Nearly','t-warn','Nearly ready','The must-haves pass. Close the remaining gaps or note why you are launching without them.'];
 return['Ready','t-ok','Ready to go live','Every check passes or doesn\'t apply. Fill in the sheet, get it signed, and launch.'];
}
function result(){
 $('wiz').classList.add('hidden');$('out').hidden=false;
 var t=tally(),den=t.p+t.f+t.o,pc=den?Math.round(100*t.p/den):0,v=verdict(t);
 $('score').textContent=pc+'%';$('verdictTag').textContent=v[0];$('verdictTag').className='tag '+v[1];$('verdict').textContent=v[2];$('verdictLine').textContent=v[3];
 $('nPass').textContent=t.p;$('nFail').textContent=t.f;$('nOpen').textContent=t.o;$('nNa').textContent=t.na?t.na+' not applicable':'';
 var bar=$('bar');bar.parentNode.className='meter'+(v[0]==='Ready'?'':v[0]==='Nearly'?' warn':' bad');bar.style.width='0';requestAnimationFrame(function(){setTimeout(function(){bar.style.width=pc+'%'},60)});
 var todo=C.filter(function(c){return S.a[c.k]==='fail'||!S.a[c.k]}).sort(function(a,b){return(b.must-a.must)||((S.a[a.k]==='fail'?0:1)-(S.a[b.k]==='fail'?0:1))});
 $('fixWrap').hidden=!todo.length;
 $('fixes').innerHTML=todo.map(function(c){var f=S.a[c.k]==='fail';return'<div class="gl-fix"><i class="'+(f?'':'o')+'" aria-hidden="true">'+(f?'!':'?')+'</i><b>'+esc(c.sec)+(c.must?' <span class="tag t-info" style="font-size:12px">Must-have</span>':'')+(f?'':' <span class="muted" style="font-weight:400">(not checked)</span>')+'</b><span>'+esc(c.fix)+' <a href="'+c.src[0][1]+'" target="_blank" rel="noopener" style="font-size:14px">How <span aria-hidden="true">↗</span><span class="pk-sr"> (opens Microsoft’s site)</span></a></span></div>'}).join('');
 table();
 $('out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
}
function table(){
 $('tbl').tBodies[0].innerHTML=C.map(function(c){var v=S.a[c.k],cls=v==='pass'?'t-ok':v==='fail'?'t-bad':v==='na'?'':'t-warn';var note=S.n[c.k]||'';if(c.k==='tests'&&S.rate!=='')note=(note?note+' · ':'')+'Pass rate '+S.rate+'%';
  return'<tr><td><b>'+esc(c.sec)+'</b><br><span class="muted" style="font-size:13px">'+esc(c.q)+'</span></td><td><span class="tag '+cls+'">'+(LBL[v]||'Not checked')+'</span></td><td>'+esc(note)+'</td></tr>'}).join('');
}
var F=['fAgent','fDate','fOwner','fBackup','fApprover','fSupport'];
F.forEach(function(id){var el=$(id);el.addEventListener('input',function(){S.f[id]=el.value;save()})});
function fillFields(){F.forEach(function(id){$(id).value=S.f[id]||''})}
function asText(){
 var t=tally(),v=verdict(t),den=t.p+t.f+t.o,lines=['GO-LIVE SIGN-OFF'+(S.f.fAgent?': '+S.f.fAgent:''),''];
 [['Go-live date','fDate'],['Owner','fOwner'],['Backup owner','fBackup'],['Approved by','fApprover'],['Support contact','fSupport']].forEach(function(p){lines.push(p[0]+': '+(S.f[p[1]]||'________'))});
 lines.push('','Result: '+v[2]+' ('+(den?Math.round(100*t.p/den):0)+'% of checks pass)','');
 C.forEach(function(c){var note=S.n[c.k]||'';if(c.k==='tests'&&S.rate!=='')note=(note?note+'; ':'')+'pass rate '+S.rate+'%';lines.push('['+(LBL[S.a[c.k]]||'Not checked')+'] '+c.sec+': '+c.q+(note?' ('+note+')':''))});
 lines.push('','Made with the free Go-Live Checklist: https://priceitkit.com/go-live/');
 return lines.join('\n');
}
$('copy').onclick=function(){var txt=asText(),done=function(){$('msg').textContent='Copied. Paste it into an email or Teams.'};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,function(){$('msg').textContent='Copy blocked by the browser. Use Print instead.'});else{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){}ta.remove()}};
$('print').onclick=function(){document.body.classList.add('gl-printing');try{if(window.pkCount&&pkCount.track)pkCount.track('pdf')}catch(e){}setTimeout(function(){window.print()},60)};
window.addEventListener('afterprint',function(){document.body.classList.remove('gl-printing')});
$('back').onclick=function(){if(step>0){step--;save();show()}};
$('skip').onclick=function(){step=C.length;save();result()};
$('again').onclick=function(){S={a:{},n:{},rate:'',f:S.f};step=0;save();show();window.scrollTo({top:0})};
$('edit').onclick=function(){step=0;save();show();$('wiz').scrollIntoView({block:'start'})};
document.addEventListener('keydown',function(e){if($('wiz').classList.contains('hidden')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||'')||e.ctrlKey||e.metaKey||e.altKey)return;var n=+e.key;if(n>=1&&n<=3){$('opts').children[n-1].click()}});
load();fillFields();
document.addEventListener('DOMContentLoaded',show);
})();
