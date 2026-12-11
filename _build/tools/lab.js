(function(){
'use strict';
var $=function(id){return document.getElementById(id)},API='https://blog.dodhia.co/pk/lab.php',t0=Date.now();
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var TOOLS=[['/copilot/','Copilot licence calculator'],['/agent/','Agent Bill (agent cost)'],['/worth/','Is it worth it?'],['/burn/','Credit Burn Reader'],['/tracker/','Outcome Tracker'],['/picker/','Use case picker'],['/knowledge/','Knowledge Picker'],['/charity/','Charity kit'],['/agent-card/','Agent card'],['/health/','Health check'],['/instructions/','Instructions Checker'],['/clashes/','Trigger Clash Finder'],['/testpack/','Test pack'],['/','Home page or menu']];
var G={build:['Build it','var(--gr)','var(--gr-soft)','var(--gr-ink)'],break:['Break it','var(--pk)','var(--pk-soft)','var(--pk-ink)'],price:['Price it','var(--or)','var(--or-soft)','var(--or-ink)']};
// release schedule
fetch('/lab/roadmap.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
 var now=new Date(),items=d.items.slice().sort(function(a,b){return a.date<b.date?-1:1});
 var upcoming=items.filter(function(x){return x.status!=='live'}),recent=items.filter(function(x){return x.status==='live'}).slice(-3);
 $('road').innerHTML=upcoming.concat(recent.reverse()).map(function(x,i){
  var g=G[x.group]||G.build,dt=new Date(x.date+'T07:00:00-05:00'),days=Math.ceil((dt-now)/864e5),live=x.status==='live';
  var when=live?'Live now':days<=0?'Launching today':days===1?'Tomorrow':'In '+days+' days';
  var st=live?['Live','t-ok']:x.status==='built'?['Ready to launch','t-ok']:x.status==='building'?['Building','t-warn']:['Planned','t-info'];
  return'<'+(live?'a href="/'+esc(x.slug)+'/"':'div')+' class="soft rm'+(live?' live':'')+'" data-reveal style="--d:'+(i*.05)+'s;text-decoration:none">'+
   '<div class="row" style="justify-content:space-between"><span class="tag" style="background:'+g[2]+';color:'+g[3]+'">'+g[0]+'</span><span class="tag '+st[1]+'">'+st[0]+'</span></div>'+
   '<h3 style="margin:4px 0 0">'+esc(x.name)+'</h3><p class="muted" style="margin:0;font-size:15px">'+esc(x.desc)+'</p>'+
   '<div class="row" style="justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--line);font-size:14px"><b class="when">'+when+'</b><span class="muted">'+dt.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})+'</span></div></'+(live?'a':'div')+'>';
 }).join('');
 [].forEach.call($('road').querySelectorAll('[data-reveal]'),function(x){x.classList.add('pk-in')});
}).catch(function(){$('road').innerHTML='<p class="muted">The schedule could not load. Try again in a moment.</p>'});
// tabs
function tab(w){var idea=w==='idea';$('tIdea').setAttribute('aria-pressed',idea);$('tIdea').setAttribute('aria-selected',idea);$('tTweak').setAttribute('aria-pressed',!idea);$('tTweak').setAttribute('aria-selected',!idea);
 $('fIdea').classList.toggle('hidden',!idea);$('fTweak').classList.toggle('hidden',idea);$('thanks').classList.add('hidden')}
$('tIdea').onclick=function(){tab('idea')};$('tTweak').onclick=function(){tab('tweak')};
$('wTool').innerHTML='<option value="">Choose a tool</option>'+TOOLS.map(function(t){return'<option value="'+t[0]+'">'+esc(t[1])+'</option>'}).join('');
var qp=new URLSearchParams(location.search),qt=qp.get('tool');
if(qt&&TOOLS.some(function(t){return t[0]===qt})){$('wTool').value=qt}
function route(){if(location.hash==='#tweak'||qt){tab('tweak')}else if(location.hash==='#idea')tab('idea');if(location.hash==='#tweak'||location.hash==='#idea'||qt)setTimeout(function(){$('forms').scrollIntoView({block:'start'})},50)}
window.addEventListener('hashchange',route);
var size='';[].forEach.call($('iSize').children,function(b){b.onclick=function(){size=b.getAttribute('aria-pressed')==='true'?'':b.dataset.v;[].forEach.call($('iSize').children,function(x){x.setAttribute('aria-pressed',x.dataset.v===size)})}});
function send(form,data){
 var msg=form.querySelector('.fmsg'),btn=form.querySelector('button[type=submit]');
 if((data.what||'').trim().length<10){msg.textContent='Please add a little more detail (at least a sentence).';msg.style.color='var(--rd-ink)';form.querySelector('textarea').focus();return}
 if(data.kind==='tweak'&&!data.tool){msg.textContent='Please choose which tool.';msg.style.color='var(--rd-ink)';$('wTool').focus();return}
 if(data.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)){msg.textContent='That email doesn\'t look right. You can leave it empty.';msg.style.color='var(--rd-ink)';return}
 data.ms=Date.now()-t0;btn.disabled=true;msg.style.color='';msg.textContent='Sending…';
 fetch(API,{method:'POST',body:JSON.stringify(data)}).then(function(r){return r.json()}).then(function(j){
  btn.disabled=false;if(!j.ok)throw new Error(j.error||'fail');
  form.reset();size='';[].forEach.call($('iSize').children,function(x){x.setAttribute('aria-pressed','false')});msg.textContent='';
  $('fIdea').classList.add('hidden');$('fTweak').classList.add('hidden');$('thanks').classList.remove('hidden');
  $('thanksTxt').textContent='Reference '+j.id+'. It will appear on the public tracker within about half an hour'+(data.email?', and we\'ll reply to your email.':'.');$('thanks').focus();
 }).catch(function(e){btn.disabled=false;msg.style.color='var(--rd-ink)';
  msg.innerHTML=e.message==='too fast'?'That was quick! Wait a few seconds and try again.':e.message==='busy'?'We\'ve had a lot of requests today. Please try again tomorrow.':'It didn\'t send. Try again, or <a href="https://github.com/mindlabco/priceitkit/issues/new">open an issue on GitHub</a>.'});
}
$('fIdea').onsubmit=function(e){e.preventDefault();send(this,{kind:'idea',title:$('iTitle').value,what:$('iWhat').value,who:$('iWho').value,size:size,name:$('iName').value,email:$('iEmail').value.trim(),hp:$('iHp').value})};
$('fTweak').onsubmit=function(e){e.preventDefault();send(this,{kind:'tweak',tool:$('wTool').value,title:$('wTitle').value,what:$('wWhat').value,name:$('wName').value,email:$('wEmail').value.trim(),hp:$('wHp').value})};
$('another').onclick=function(){tab($('tTweak').getAttribute('aria-pressed')==='true'?'tweak':'idea')};
document.addEventListener('DOMContentLoaded',route);
})();
