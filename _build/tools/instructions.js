(function(){
'use strict';
var KEY='pk.instr.v1',LIMIT=8000,$=function(id){return document.getElementById(id)};
var txt=$('txt');
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}

var FIX={
 role:'## Role\nYou are the [AGENT NAME] for [ORGANIZATION]. Your job is to help [WHO] with [WHAT].',
 audience:'## Who you help\nYou help [employees / customers / volunteers] who [their situation, for example "are new to the company"].',
 scope:'## What you help with\nOnly answer questions about [TOPIC 1], [TOPIC 2] and [TOPIC 3].\nIf a question is about anything else, say kindly that it is outside what you can help with, and suggest where to go.',
 fallback:'## When you don\'t know\nIf the answer is not in your knowledge sources, say you don\'t know. Never guess or make up policies, prices, dates, names or links.',
 handoff:'## Getting a person\nIf someone asks for a person, seems upset, or the matter is urgent, give them [CONTACT: email, phone or link] and tell them a person will help.',
 sources:'## Where answers come from\nAnswer only from the knowledge sources added to this agent. Include a link to the source when you can.',
 tone:'## Tone\nWrite in plain, friendly language. Use short sentences. Avoid jargon and explain any term you must use.',
 format:'## Answer format\nKeep answers under 120 words. Use numbered steps for how-to answers. End with one short follow-up question only if it helps.',
 privacy:'## Privacy\nNever ask for passwords, card numbers or government ID numbers. If someone shares one, tell them not to, and don\'t repeat it.'
};
var CORE={role:1,scope:1,fallback:1,handoff:1};

function run(t){
 var n=t.length,words=(t.match(/\S+/g)||[]).length,R=[];
 function add(id,st,title,msg,fix){R.push({id:id,st:st,title:title,msg:msg,fix:fix})}
 // length
 if(n>LIMIT)add('len','bad','Too long to save','It is '+(n-LIMIT).toLocaleString()+' characters over the 8,000 limit. Copilot Studio will not save it. Move reference material, like policy text, into a knowledge source.');
 else if(n>5000)add('len','warn','Long','At '+n.toLocaleString()+' characters it fits, but long instructions are easier for the model to half-follow. Keep rules here and move reference facts into knowledge.');
 else if(n<250)add('len','warn','Very short','The agent will have to guess a lot. Add the sections below.');
 else add('len','ok','Good length',n.toLocaleString()+' characters, well inside the 8,000 limit.');
 function has(re){return re.test(t)}
 var checks=[
  ['role',/\b(you are|you're|your (job|role|purpose|goal) is|act as|you (help|assist|support|answer))\b/i,'Says who the agent is','No sentence tells the agent who it is or what its job is.'],
  ['audience',/\b(users?|employees?|staff|colleagues|customers?|visitors?|members?|students?|clients?|volunteers?|patients?|residents?|donors?|people who)\b/i,'Says who it helps','It doesn\'t say who will be asking the questions.'],
  ['scope',/(only (answer|help|respond|discuss|talk)|out of scope|outside (of )?(your|the) scope|(do not|don't|never) (answer|help with|discuss|give)|not (able|allowed) to help|stay on topic|limited to|politely decline|decline)/i,'Sets what it won\'t answer','Nothing tells it what is off limits, so it will try to answer anything.'],
  ['fallback',/(if you (don't|do not|can't|cannot) (know|find)|if (the )?answer is(n't| not)|not sure|unsure|say (that )?you (don't|do not) know|(never|don't|do not) (guess|make up|invent|speculate))/i,'Says what to do when it doesn\'t know','Without this, agents tend to guess. That is how wrong answers happen.'],
  ['handoff',/\b(contact|e-?mail|phone|call|human|real person|a person|escalate|hand ?off|transfer|help ?desk|service desk|ticket|support team)\b/i,'Gives a way to reach a person','There is no route to a real person when the agent can\'t help.'],
  ['sources',/\b(knowledge|documents?|sources?|cite|citations?|link to|based on|use only|handbook|policy|policies|website)\b/i,'Points to where answers come from','It doesn\'t say to answer from your knowledge sources.'],
  ['tone',/\b(tone|friendly|warm|plain (english|language|words)|simple (words|language)|professional|polite|empathetic|kind|calm|jargon)\b/i,'Sets a tone','No tone is set, so replies may feel robotic or inconsistent.'],
  ['format',/\b(bullets?|bullet points|steps|numbered|sentences|paragraphs?|short answers?|under \d+ words|table|list|words or fewer)\b/i,'Sets an answer format','No length or format is set, so answers may be long walls of text.'],
  ['privacy',/(personal (data|information|details)|passwords?|confidential|sensitive|private|PII|card numbers?|ID numbers?|health information|(don't|do not|never) (ask|share|store))/i,'Covers private information','It doesn\'t say what to do with passwords or personal details.']
 ];
 checks.forEach(function(c){
  if(has(c[1]))add(c[0],'ok',c[2],'Found.');
  else add(c[0],CORE[c[0]]?'bad':'warn',c[2].replace(/^Says|^Sets|^Points|^Gives|^Covers/,function(w){return{Says:'Doesn\'t say',Sets:'Doesn\'t set',Points:'Doesn\'t point',Gives:'No way',Covers:'Doesn\'t cover'}[w]}).replace(/^No way a way/,'No way'),c[3],FIX[c[0]]);
 });
 // risky content
 var ph=t.match(/\[[A-Z][A-Z0-9 _\/-]{2,}\]|\{\{[^}]+\}\}|\b(TODO|TBD|XXX|FIXME)\b|lorem ipsum/g);
 if(ph)add('ph','bad','Leftover placeholders','Fill these in before you publish: '+uniq(ph).slice(0,6).join(', ')+'.');
 var sec=t.match(/(api[_ -]?key|client[_ -]?secret|password|token)\s*[:=]\s*\S{6,}|\bsk-[A-Za-z0-9]{16,}|\beyJ[A-Za-z0-9_-]{20,}|https?:\/\/\S*[?&](sig|token|key|code)=\S{8,}/i);
 if(sec)add('sec','bad','Looks like a secret','Something that looks like a password, key or secret link is in the text. Remove it: anything in instructions can end up in an answer.');
 // wording
 var vague=t.match(/\b(etc\.?|and so on|as appropriate|if needed|when necessary|try to|maybe|somehow|various|stuff|things like that|and more)(?=\W|$)/gi)||[];
 if(vague.length>=3)add('vague','warn','Vague words','Found '+vague.length+': '+uniq(vague.map(function(v){return'"'+v.toLowerCase()+'"'})).slice(0,6).join(', ')+'. Say exactly what you mean instead.');
 else add('vague','ok','Specific wording','Few vague words.');
 var caps=(t.match(/\b[A-Z]{5,}\b/g)||[]).filter(function(w){return!/^(HTTPS?|ADHD|EMAIL)$/.test(w)}),bang=(t.match(/!{2,}/g)||[]).length;
 if(caps.length>=3||bang)add('shout','warn','Shouting','Capitals and exclamation marks don\'t make a rule stronger. Write it calmly and say why it matters.');
 var C=[[/be (brief|concise|short)/i,/be (detailed|thorough|comprehensive)/i,'"be brief" and "be detailed"'],[/always ask/i,/never ask/i,'"always ask" and "never ask"'],[/only (use|answer from) (the |your )?(knowledge|documents|sources)/i,/(use|from) (your own|general) knowledge/i,'"only use the knowledge sources" and "use general knowledge"'],[/always use emojis?/i,/(never|don't|do not) use emojis?/i,'"always use emoji" and "never use emoji"']];
 var con=C.filter(function(c){return c[0].test(t)&&c[1].test(t)});
 if(con.length)add('con','warn','Rules that contradict','These pull against each other: '+con.map(function(c){return c[2]}).join('; ')+'. Keep one, or say when each applies.');
 var lines=t.split(/\n/).filter(function(l){return/^\s*(#|[-*•]|\d+[.)])\s/.test(l)}).length;
 if(n>1500&&lines<3)add('struct','warn','One big block','Break it up with short headings like "Role", "Scope" and "When you don\'t know" so each rule is easy to find.');
 // score
 var s=100;R.forEach(function(r){if(r.st==='bad')s-=(r.id==='len'||r.id==='sec')?30:(CORE[r.id]?14:15);else if(r.st==='warn')s-=6});
 s=Math.max(0,Math.min(100,s));if(n>LIMIT)s=Math.min(s,35);
 return{n:n,words:words,R:R,score:s};
}
function uniq(a){return a.filter(function(v,i){return a.indexOf(v)===i})}

var last='';
function render(){
 var t=txt.value,n=t.length;
 $('cc').textContent=n.toLocaleString()+' of 8,000 characters';
 $('cw').textContent=((t.match(/\S+/g)||[]).length).toLocaleString()+' words';
 var m=$('cm');m.className='meter'+(n>LIMIT?' bad':n>5000?' warn':'');m.firstChild.style.width=Math.min(100,n/LIMIT*100)+'%';
 try{localStorage.setItem(KEY,JSON.stringify({t:t}))}catch(e){}
 if(!t.trim()){$('empty').classList.remove('hidden');$('res').classList.add('hidden');$('fixWrap').hidden=true;return}
 if(t===last)return;last=t;
 var r=run(t);$('empty').classList.add('hidden');$('res').classList.remove('hidden');
 var col=r.score>=85?'var(--gr)':r.score>=65?'#f5a524':r.score>=40?'var(--or)':'#ef5a3c';
 var ring=$('ring');ring.style.stroke=col;ring.style.strokeDashoffset=339.3*(1-r.score/100);
 if(window.pkCount)window.pkCount($('scoreTxt'),r.score);else $('scoreTxt').textContent=r.score;
 var g=r.score>=85?['Ready','t-ok']:r.score>=65?['Nearly there','t-warn']:r.score>=40?['Needs work','t-info']:['Start here','t-bad'];
 $('grade').textContent=g[0];$('grade').className='tag '+g[1];
 var bad=r.R.filter(function(x){return x.st==='bad'}).length,warn=r.R.filter(function(x){return x.st==='warn'}).length;
 $('scoreLbl').textContent=r.score+' out of 100';
 $('sumLine').textContent=(bad?bad+' to fix':'Nothing serious to fix')+(warn?' · '+warn+' to improve':'')+'.';
 var order={bad:0,warn:1,ok:2};
 $('list').innerHTML=r.R.slice().sort(function(a,b){return order[a.st]-order[b.st]}).map(function(x){
  var sym=x.st==='ok'?'✓':x.st==='warn'?'!':'×';
  return'<div class="check"><span class="dot '+x.st+'" aria-hidden="true">'+sym+'</span><b>'+esc(x.title)+'</b><p>'+esc(x.msg)+'</p></div>';
 }).join('');
 var fixes=r.R.filter(function(x){return x.fix&&x.st!=='ok'}).map(function(x){return x.fix});
 $('fixWrap').hidden=!fixes.length;$('fixTxt').textContent=fixes.join('\n\n');
}
var tm;txt.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(render,250)});
var WEAK='You are a helpful assistant. Answer any questions people have about HR stuff, benefits, leave etc. Try to be helpful and ALWAYS BE ACCURATE!!! Be brief. Be detailed when needed. If needed, look things up. Contact [HR EMAIL] for more.';
var GOOD='## Role\nYou are the People Helper for Riverbend Library. Your job is to help staff and volunteers find answers about leave, pay dates, training and workplace policies.\n\n## Who you help\nYou help library staff and volunteers. Many are part-time and new, so assume no HR knowledge.\n\n## What you help with\nOnly answer questions about leave, pay dates, training, expenses and workplace policies. If a question is about anything else, say kindly that it is outside what you can help with and suggest the staff intranet.\n\n## Where answers come from\nAnswer only from the knowledge sources added to this agent. Include a link to the policy you used.\n\n## When you don\'t know\nIf the answer is not in your knowledge sources, say you don\'t know. Never guess or make up policies, dates or amounts.\n\n## Getting a person\nIf someone asks for a person, seems upset, or mentions a complaint, illness or safety issue, give them people@riverbendlibrary.example and tell them a person will reply within one working day.\n\n## Tone and format\nWrite in plain, friendly language with short sentences. Keep answers under 120 words. Use numbered steps for how-to answers.\n\n## Privacy\nNever ask for passwords, bank details or government ID numbers. If someone shares one, tell them not to and don\'t repeat it.';
$('exWeak').onclick=function(){txt.value=WEAK;render()};
$('exGood').onclick=function(){txt.value=GOOD;render()};
$('clr').onclick=function(){txt.value='';last='';render();txt.focus()};
$('copyFix').onclick=function(){navigator.clipboard.writeText($('fixTxt').textContent).then(function(){window.pkToast&&pkToast('Fixes copied. Paste them at the end of your instructions.')})};
try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof s.t==='string')txt.value=s.t}catch(e){}
document.addEventListener('DOMContentLoaded',render);
})();
