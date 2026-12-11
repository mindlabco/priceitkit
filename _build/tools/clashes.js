(function(){
'use strict';
var KEY='pk.clash.v1',$=function(id){return document.getElementById(id)},txt=$('txt');
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var STOP={};('i me my mine we our you your it its is are am was be been do does did can could would should will how what where when why who which the a an to of in on for with and or at by from about please hi hey need want get i\'m im there this that just like any some')
 .split(' ').forEach(function(w){STOP[w]=1});
function norm(s){return s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function stem(w){if(w.length>5&&/ing$/.test(w))return w.slice(0,-3);if(w.length>4&&/ed$/.test(w))return w.slice(0,-2);if(w.length>4&&/es$/.test(w))return w.slice(0,-2);if(w.length>3&&/s$/.test(w)&&!/ss$/.test(w))return w.slice(0,-1);return w}
function toks(s){var o={};norm(s).split(' ').forEach(function(w){if(w&&!STOP[w])o[stem(w)]=1});return Object.keys(o)}
function grams(s){var t=' '+norm(s)+' ',o={};for(var i=0;i<t.length-2;i++)o[t.substr(i,3)]=(o[t.substr(i,3)]||0)+1;return o}
function dice(a,b){var na=0,nb=0,x=0,k;for(k in a)na+=a[k];for(k in b){nb+=b[k];if(a[k])x+=Math.min(a[k],b[k])}return na+nb?2*x/(na+nb):0}
function jac(a,b){if(!a.length||!b.length)return 0;var s={},x=0;a.forEach(function(w){s[w]=1});b.forEach(function(w){if(s[w])x++});return x/(a.length+b.length-x)}
function sim(p,q){if(p.n===q.n)return 1;return Math.max(jac(p.t,q.t),dice(p.g,q.g)*.95)}

function parse(t){
 var topics=[],cur=null;
 t.replace(/\r/g,'').split('\n').forEach(function(line){
  var l=line.trim();
  if(!l){cur=null;return}
  var desc=l.match(/^description\s*:\s*(.+)$/i);
  if(!cur){cur={name:l.replace(/^#+\s*|:$/g,'').slice(0,80),ph:[],desc:''};topics.push(cur);return}
  if(desc){cur.desc=desc[1];return}
  l=l.replace(/^([-*•]|\d+[.)])\s*/,'');if(l)cur.ph.push(l);
 });
 return topics.filter(function(x){return x.ph.length||x.desc});
}
function analyse(topics){
 var P=[];topics.forEach(function(tp,ti){tp.ph.forEach(function(ph){P.push({ti:ti,s:ph,n:norm(ph),t:toks(ph),g:grams(ph)})})});
 var pairs={},dups=[];
 for(var i=0;i<P.length;i++)for(var j=i+1;j<P.length;j++){
  var a=P[i],b=P[j];var v=sim(a,b);
  if(a.ti===b.ti){if(v>=.9)dups.push([topics[a.ti].name,a.s,b.s]);continue}
  if(v<.5)continue;
  var k=Math.min(a.ti,b.ti)+'|'+Math.max(a.ti,b.ti);
  (pairs[k]=pairs[k]||{a:Math.min(a.ti,b.ti),b:Math.max(a.ti,b.ti),list:[],w:0});
  var x=a.ti<b.ti?[a.s,b.s,v]:[b.s,a.s,v];pairs[k].list.push(x);pairs[k].w+=v>=.75?1:.5;
 }
 var D=[];
 for(var x=0;x<topics.length;x++)for(var y=x+1;y<topics.length;y++){
  if(topics[x].desc&&topics[y].desc){var dv=Math.max(jac(toks(topics[x].desc),toks(topics[y].desc)),dice(grams(topics[x].desc),grams(topics[y].desc))*.9);if(dv>=.5)D.push([topics[x].name,topics[y].name,dv])}
 }
 var list=Object.keys(pairs).map(function(k){var p=pairs[k];p.list.sort(function(m,n){return n[2]-m[2]});return p}).sort(function(m,n){return n.w-m.w});
 return{P:P,list:list,dups:dups,D:D};
}
function render(){
 var t=txt.value;try{localStorage.setItem(KEY,JSON.stringify({t:t}))}catch(e){}
 var topics=parse(t);
 if(topics.length<2){$('empty').classList.remove('hidden');$('res').classList.add('hidden');$('cardsWrap').hidden=true;return}
 var r=analyse(topics),same=0;r.list.forEach(function(p){p.list.forEach(function(x){if(x[2]>=.75)same++})});
 $('empty').classList.add('hidden');$('res').classList.remove('hidden');
 $('stats').innerHTML=[['Topics',topics.length,''],['Phrases',r.P.length,''],['Clashing pairs',r.list.reduce(function(s,p){return s+p.list.length},0),same+' are the same question']].map(function(s){return'<div class="stat"><small>'+s[0]+'</small><b data-n="'+s[1]+'">0</b><span>'+esc(s[2])+'</span></div>'}).join('');
 [].forEach.call($('stats').querySelectorAll('b'),function(b){window.pkCount?pkCount(b,+b.dataset.n):b.textContent=b.dataset.n});
 // overlap map: share of each topic's phrases involved in a clash with the other
 var show=topics.map(function(_,i){return i});
 if(topics.length>14){var inv={};r.list.forEach(function(p){inv[p.a]=(inv[p.a]||0)+p.w;inv[p.b]=(inv[p.b]||0)+p.w});show=show.sort(function(a,b){return(inv[b]||0)-(inv[a]||0)}).slice(0,14)}
 var M={};r.list.forEach(function(p){M[p.a+'|'+p.b]=M[p.b+'|'+p.a]=Math.min(1,p.w/Math.max(2,Math.min(topics[p.a].ph.length,topics[p.b].ph.length)))});
 var n=show.length,cell=Math.max(26,Math.min(40,Math.floor(320/n)));
 var h='<div style="display:grid;grid-template-columns:minmax(90px,160px) repeat('+n+','+cell+'px);gap:3px;align-items:center;font-size:12px">';
 h+='<span></span>'+show.map(function(i){return'<span title="'+esc(topics[i].name)+'" style="writing-mode:vertical-rl;transform:rotate(180deg);height:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mute)">'+esc(topics[i].name)+'</span>'}).join('');
 show.forEach(function(i){h+='<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600" title="'+esc(topics[i].name)+'">'+esc(topics[i].name)+'</span>';
  show.forEach(function(j){var v=i===j?-1:(M[i+'|'+j]||0);
   var bg=v<0?'var(--card)':v===0?'var(--gr-soft)':'color-mix(in srgb,var(--pk) '+Math.round(18+v*70)+'%,var(--panel))';
   h+='<span class="pop" style="animation-delay:'+((i+j)*12)+'ms;height:'+cell+'px;border-radius:7px;background:'+bg+'" title="'+(v<0?'':esc(topics[i].name+' and '+topics[j].name+(v?': clashing':': no clash')))+'"></span>'})});
 $('map').innerHTML=h+'</div>';
 // cards
 $('cardsWrap').hidden=false;
 if(!r.list.length)$('cards').innerHTML='<div class="soft"><span class="tag t-ok">All clear</span><p style="margin:10px 0 0">No two topics share near-identical phrases. Nice work.</p></div>';
 else $('cards').innerHTML=r.list.slice(0,25).map(function(p,ix){
  var A=topics[p.a].name,B=topics[p.b].name,hi=p.list.filter(function(x){return x[2]>=.75}).length;
  return'<div class="soft pop" style="animation-delay:'+(ix*40)+'ms"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+esc(A)+' <span class="muted" style="font-weight:400">and</span> '+esc(B)+'</h3><span class="tag '+(hi?'t-bad':'t-warn')+'">'+(hi?hi+' same question'+(hi>1?'s':''):p.list.length+' close')+'</span></div>'+
  '<div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>'+esc(A)+'</th><th>'+esc(B)+'</th><th style="width:120px">Match</th></tr></thead><tbody>'+
  p.list.slice(0,8).map(function(x){return'<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td><div class="meter '+(x[2]>=.75?'bad':'warn')+'"><i style="width:'+Math.round(x[2]*100)+'%"></i></div></td></tr>'}).join('')+
  '</tbody></table></div><p class="muted" style="margin:12px 0 0;font-size:15px"><b style="color:var(--ink)">Fix:</b> '+(hi>=3?'These look like the same job. Consider merging them into one topic.':'Remove the shared phrases from one topic, and add words that make each different, like what makes "'+esc(A)+'" unlike "'+esc(B)+'".')+'</p></div>';
 }).join('');
 var notes=[];
 topics.forEach(function(tp){if(tp.ph.length>200)notes.push(['t-bad',esc(tp.name)+' has '+tp.ph.length+' phrases. Copilot Studio allows up to 200 per topic.']);else if(tp.ph.length&&tp.ph.length<5)notes.push(['t-warn',esc(tp.name)+' has only '+tp.ph.length+' phrase'+(tp.ph.length>1?'s':'')+'. Add a few more ways people really ask.'])});
 r.dups.slice(0,10).forEach(function(d){notes.push(['t-info','In '+esc(d[0])+', "'+esc(d[1])+'" and "'+esc(d[2])+'" say the same thing. Keep one and use a different wording for the other.'])});
 r.D.forEach(function(d){notes.push(['t-warn','The descriptions of '+esc(d[0])+' and '+esc(d[1])+' overlap. With generative orchestration the agent chooses topics by description, so make each one say what is different.'])});
 $('notes').innerHTML=notes.length?'<div class="soft"><h3>Other things we noticed</h3>'+notes.map(function(x){return'<p style="margin:8px 0"><span class="tag '+x[0]+'">'+(x[0]==='t-bad'?'Fix':x[0]==='t-warn'?'Improve':'Tidy')+'</span> '+x[1]+'</p>'}).join('')+'</div>':'';
}
var tm;txt.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(render,300)});
var EX='Reset password\nI forgot my password\nreset my password\nchange my password\nI can\'t log in\npassword not working\n\nAccount locked\nmy account is locked\nI am locked out\nunlock my account\nI can\'t log in\ntoo many password attempts\n\nNew laptop\nI need a new laptop\norder a laptop\nmy laptop is broken\nreplace my computer\nlaptop request\n\nBroken equipment\nmy laptop is broken\nmy monitor is not working\nkeyboard broken\nreport broken equipment\n\nVPN help\nVPN not connecting\nhow do I set up VPN\nVPN keeps dropping\nwork from home access';
$('ex').onclick=function(){txt.value=EX;render()};
$('clr').onclick=function(){txt.value='';render();$('zipMsg').textContent=''};
// agent export
var drop=$('drop'),file=$('file');
drop.onclick=function(){file.click()};drop.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click()}};
['dragenter','dragover'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add('over')})});
['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove('over')})});
drop.addEventListener('drop',function(e){if(e.dataTransfer.files[0])readZip(e.dataTransfer.files[0])});
file.onchange=function(){if(file.files[0])readZip(file.files[0])};
function yamlList(src,key){var lines=src.split(/\r?\n/),out=[],ind=-1;
 for(var i=0;i<lines.length;i++){var m=lines[i].match(/^(\s*)([A-Za-z]+):\s*(.*)$/);
  if(ind<0){if(m&&m[2]===key){ind=m[1].length}continue}
  var it=lines[i].match(/^(\s*)-\s+(.*)$/);
  if(it&&it[1].length>=ind){out.push(it[2].replace(/^["']|["']$/g,''));continue}
  if(lines[i].trim()&&lines[i].match(/^\s*/)[0].length<=ind)break}
 return out}
function yamlVal(src,key){var m=src.match(new RegExp('^\\s*'+key+':\\s*(.*)$','m'));if(!m)return'';
 if(/^[|>]-?\s*$/.test(m[1])){var after=src.slice(src.indexOf(m[0])+m[0].length).split(/\r?\n/).slice(1),ind=null,o=[];
  for(var i=0;i<after.length;i++){var l=after[i];if(!l.trim()){o.push('');continue}var w=l.match(/^\s*/)[0].length;if(ind===null)ind=w;if(w<ind)break;o.push(l.slice(ind))}return o.join(' ').trim()}
 return m[1].replace(/^["']|["']$/g,'')}
function readZip(f){
 $('zipMsg').textContent='Reading '+f.name+'…';
 if(!window.JSZip){$('zipMsg').textContent='Still loading the zip reader. Try again in a second.';return}
 JSZip.loadAsync(f).then(function(z){
  var jobs=[];
  z.forEach(function(p,entry){if(/botcomponents\/[^/]*\.topic\.[^/]*\/data$/i.test(p))jobs.push(entry.async('string').then(function(s){
   var folder=p.split('/').slice(-2)[0],name=yamlVal(s,'displayName')||folder.split('.topic.').pop();
   return{name:name.slice(0,80),ph:yamlList(s,'triggerQueries'),desc:yamlVal(s,'modelDescription')}}))});
  if(!jobs.length){$('zipMsg').textContent='No topics found. Make sure this is a Copilot Studio solution export.';return}
  return Promise.all(jobs).then(function(ts){
   ts=ts.filter(function(t){return t.ph.length||t.desc}).sort(function(a,b){return a.name.localeCompare(b.name)});
   txt.value=ts.map(function(t){return t.name+'\n'+(t.desc?'Description: '+t.desc.replace(/\n/g,' ')+'\n':'')+t.ph.join('\n')}).join('\n\n');
   $('zipMsg').textContent='Read '+ts.length+' topics from '+f.name+'. You can edit them below.';render();
  });
 }).catch(function(){$('zipMsg').textContent='That file could not be read as a zip.'});
}
try{var s=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof s.t==='string')txt.value=s.t}catch(e){}
document.addEventListener('DOMContentLoaded',render);
})();
