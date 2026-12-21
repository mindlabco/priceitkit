(function(){
'use strict';
var KEY='pk.topicw.v1',$=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var STOP={};('i me my mine we our you your it its is are am was be been do does did can could would should will how what where when why who which the a an to of in on for with and or at by from about please hi hey need want get i\'m im there this that just like any some not dont don\'t cant can\'t also them they their user users people help helps question questions topic handle handles thing things')
 .split(' ').forEach(function(w){STOP[w]=1});
function norm(s){return String(s).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function stem(w){if(w.length>5&&/ing$/.test(w))return w.slice(0,-3);if(w.length>4&&/ed$/.test(w))return w.slice(0,-2);if(w.length>4&&/es$/.test(w))return w.slice(0,-2);if(w.length>3&&/s$/.test(w)&&!/ss$/.test(w))return w.slice(0,-1);return w}
function words(s){var o=[],seen={};norm(s).split(' ').forEach(function(w){if(w&&!STOP[w]&&w.length>2){var k=stem(w);if(!seen[k]){seen[k]=1;o.push({k:k,w:w})}}});return o}
function keys(s){return words(s).map(function(x){return x.k})}
function grams(s){var t=' '+norm(s)+' ',o={};for(var i=0;i<t.length-2;i++)o[t.substr(i,3)]=(o[t.substr(i,3)]||0)+1;return o}
function dice(a,b){var na=0,nb=0,x=0,k;for(k in a)na+=a[k];for(k in b){nb+=b[k];if(a[k])x+=Math.min(a[k],b[k])}return na+nb?2*x/(na+nb):0}
function jac(a,b){if(!a.length||!b.length)return 0;var s={},x=0;a.forEach(function(w){s[w]=1});b.forEach(function(w){if(s[w])x++});return x/(a.length+b.length-x)}

var GENERIC=/^(help|helper|misc|miscellaneous|general|other|others|faq|faqs|questions?|info|information|support|main|default|topic\s*\d*|new topic\s*\d*|untitled)$/i;
var T=[];
function blank(){return{n:'',d:'',x:'',no:'',auto:[]}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(T))}catch(e){}}

// ---------- description writer (rules-based) ----------
function tidy(s){return String(s||'').replace(/\s+/g,' ').trim().replace(/[.;:,\s]+$/,'')}
function lcFirst(s){return /^[A-Z][a-z]/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s}
function ucFirst(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function joinOr(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' or '+a[a.length-1]}
function examples(t){return String(t.x||'').split(/\r?\n/).map(function(l){return tidy(l.replace(/^([-*•]|\d+[.)])\s*/,'').replace(/^["“]|["”]$/g,''))}).filter(Boolean)}
function verbPhrase(d){
 d=tidy(d).replace(/^(this topic|the topic|topic|it|this|to)\s+/i,'');
 if(!d)return'';
 var first=d.split(' ')[0].toLowerCase();
 if(/^(helps|lets|gives|shows|answers|explains|checks|creates|books|finds|resets|tracks|sends|collects|logs|updates|cancels|changes|guides|walks|handles|covers|routes|escalates|reports|requests|submits|returns|lists|looks|takes|starts|opens|closes|connects)$/.test(first)||(/[^s]s$/.test(first)&&first.length>3&&!/(ss|us|is|ous)$/.test(first)))return ucFirst(d);
 if(/^help(s)?\s+(with|on)\s+/i.test(d))return'Helps '+d.replace(/^help(s)?\s+/i,'');
 if(/^(how|what|when|where|why|which|who|questions?|anything|everything|all|info|information|details)\b/i.test(d))return'Answers questions about '+lcFirst(d).replace(/^questions?\s+(about|on)\s+/i,'');
 return'Helps users '+lcFirst(d);
}
function nots(t){var a=String(t.no||'').split(/[,;\n]| or /).map(tidy).filter(Boolean).map(lcFirst);
 (t.auto||[]).forEach(function(n){var s=n+' questions';if(a.map(norm).indexOf(norm(s))<0)a.push(s)});return a}
function describe(t){
 var v=verbPhrase(t.d);if(!v)return'';
 var ex=examples(t).slice(0,2),s=v;
 if(ex.length)s+=', for example "'+ex.join('" or "')+'"';
 s+='.';
 var n=nots(t);if(n.length)s+=' Doesn\'t cover '+joinOr(n)+'.';
 return s;
}
function core(t){return[t.n,t.d,examples(t).join(' ')].join(' ')}
function missingWords(t,desc){var have={};keys(desc).forEach(function(k){have[k]=1});
 var out=[],seen={};examples(t).slice(2).concat(examples(t)).forEach(function(e){words(e).forEach(function(x){if(!have[x.k]&&!seen[x.k]){seen[x.k]=1;out.push(x.w)}})});return out.slice(0,5)}

// ---------- overlaps ----------
function overlaps(list){
 var out=[];
 for(var i=0;i<list.length;i++)for(var j=i+1;j<list.length;j++){
  var a=list[i],b=list[j];if(!a.d||!b.d)continue;
  var ka=keys(core(a)),kb=keys(core(b));
  var da=keys(a.n+' '+a.d),db=keys(b.n+' '+b.d),sd={},x=0;da.forEach(function(k){sd[k]=1});db.forEach(function(k){if(sd[k])x++});
  var oc=da.length&&db.length?x/Math.min(da.length,db.length):0;
  var na=keys(a.n),nb=keys(b.n),nameHit=na.some(function(k){return nb.indexOf(k)>=0})?.25:0;
  var ex=0,ea=examples(a),eb=examples(b);ea.forEach(function(p){var kp=keys(p);eb.forEach(function(q){var kq=keys(q);var s=norm(p)===norm(q)?1:jac(kp,kq);if(kp.length<2||kq.length<2)s=Math.min(s,norm(p)===norm(q)?.7:.5);if(s>ex)ex=s})});
  var v=Math.max(jac(ka,kb),oc*.8+nameHit,ex*.85,dice(grams(a.d),grams(b.d))*.85);
  if(norm(a.n)&&norm(a.n)===norm(b.n))v=1;
  if(v<.34)continue;
  var sb={},sa={};kb.forEach(function(k){sb[k]=1});ka.forEach(function(k){sa[k]=1});
  var onlyA=words(core(a)).filter(function(x){return!sb[x.k]}).map(function(x){return x.w}).slice(0,3);
  var onlyB=words(core(b)).filter(function(x){return!sa[x.k]}).map(function(x){return x.w}).slice(0,3);
  var shared=words(core(a)).filter(function(x){return sb[x.k]}).map(function(x){return x.w}).slice(0,4);
  var an=(a.auto||[]).map(norm),bn=(b.auto||[]).map(norm),done=an.indexOf(norm(lcFirst(tidy(b.n)||'Topic '+(j+1))))>=0&&bn.indexOf(norm(lcFirst(tidy(a.n)||'Topic '+(i+1))))>=0;
  out.push({i:i,j:j,v:v,onlyA:onlyA,onlyB:onlyB,shared:shared,done:done});
 }
 return out.sort(function(m,n){return(m.done-n.done)||(n.v-m.v)});
}

// ---------- input list ----------
function field(i,k,label,ph,multi,hint){var id='t'+i+k;
 return'<div><label class="lab" for="'+id+'">'+label+(hint?' <span class="muted" style="font-weight:400">'+hint+'</span>':'')+'</label>'+
 (multi?'<textarea id="'+id+'" data-i="'+i+'" data-k="'+k+'" rows="3" style="min-height:96px" placeholder="'+esc(ph)+'">'+esc(T[i][k])+'</textarea>':
 '<input type="text" id="'+id+'" data-i="'+i+'" data-k="'+k+'" maxlength="'+(k==='n'?80:240)+'" placeholder="'+esc(ph)+'" value="'+esc(T[i][k])+'">')+'</div>'}
function drawList(){
 $('list').innerHTML=T.map(function(t,i){
  return'<div class="soft tw-item"><div class="row" style="justify-content:space-between;align-items:center"><b>Topic '+(i+1)+'</b>'+(T.length>1?'<button class="btn ghost tw-del" type="button" data-del="'+i+'" aria-label="Remove topic '+(i+1)+'">Remove</button>':'')+'</div>'+
  '<div class="grid2 tw-f" style="margin-top:10px">'+field(i,'n','Topic name','Reset password')+field(i,'d','What it does','reset a forgotten or expired password')+'</div>'+
  '<div class="grid2 tw-f" style="margin-top:12px">'+field(i,'x','Example questions','I forgot my password\nmy password expired',1,'(optional, one per line)')+field(i,'no','What it doesn\'t do','locked accounts, new starters',0,'(optional)')+'</div>'+
  ((t.auto&&t.auto.length)?'<p class="muted" style="font-size:14px;margin:10px 0 0">Also says it doesn\'t cover: '+t.auto.map(function(n,k){return'<button class="tag t-info tw-chip" type="button" data-un="'+i+'|'+k+'" aria-label="Remove '+esc(n)+'">'+esc(n)+' ✕</button>'}).join(' ')+'</p>':'')+
  '</div>'}).join('');
}
$('list').addEventListener('input',function(e){var el=e.target,i=+el.dataset.i,k=el.dataset.k;if(!k||!T[i])return;T[i][k]=el.value;sched()});
$('list').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.dataset.del!=null){T.splice(+b.dataset.del,1);if(!T.length)T.push(blank());drawList();render()}
 if(b.dataset.un){var p=b.dataset.un.split('|');T[+p[0]].auto.splice(+p[1],1);drawList();render()}});
var tm;function sched(){clearTimeout(tm);tm=setTimeout(render,250)}

// ---------- output ----------
var lastOv=[];
function render(){
 save();
 var live=T.filter(function(t){return tidy(t.d)});
 if(!live.length){$('out').hidden=true;return}
 $('out').hidden=false;
 var ov=overlaps(T);lastOv=ov;
 var D=T.map(describe),hot={};ov.forEach(function(o){if(!o.done)hot[o.i]=hot[o.j]=1});var open=ov.filter(function(o){return!o.done}).length;
 var nWarn=0;
 $('cards').innerHTML=T.map(function(t,i){
  var d=D[i];if(!d)return'';
  var notes=[];
  if(!tidy(t.n))notes.push(['t-warn','Give this topic a short, clear name. The agent reads the name too.']);
  else if(GENERIC.test(tidy(t.n)))notes.push(['t-warn','"'+esc(tidy(t.n))+'" is a vague name. Use a short phrase that says what it does, like "Reset password".']);
  else if(tidy(t.n).length>60)notes.push(['t-info','The name is long. A short phrase works better.']);
  if(!examples(t).length)notes.push(['t-info','Add two or three example questions to put the words people really use into the description.']);
  var miss=missingWords(t,d);if(miss.length&&examples(t).length>2)notes.push(['t-info','Words people use that aren\'t in the description yet: <b>'+miss.map(esc).join(', ')+'</b>. Add them to "What it does" if they matter.']);
  if(d.length>320)notes.push(['t-warn','This is getting long. Microsoft suggests one or two sentences.']);
  if(hot[i])notes.push(['t-bad','Overlaps with another topic. See the suggestions above.']);
  nWarn+=notes.filter(function(x){return x[0]!=='t-info'}).length;
  return'<div class="soft pop" style="animation-delay:'+(i*40)+'ms"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">'+esc(tidy(t.n)||'Topic '+(i+1))+'</h3><span class="tag '+(hot[i]?'t-bad':notes.some(function(x){return x[0]==='t-warn'})?'t-warn':'t-ok')+'">'+(hot[i]?'Overlaps':notes.some(function(x){return x[0]==='t-warn'})?'Could be clearer':'Clear')+'</span></div>'+
  '<p class="tw-desc" style="margin:12px 0 0">'+esc(d)+'</p>'+
  '<div class="row" style="margin-top:10px;align-items:center"><button class="btn ghost" type="button" data-copy="'+i+'">Copy</button><span class="muted" style="font-size:14px">'+d.length+' characters</span></div>'+
  (notes.length?'<div style="margin-top:8px">'+notes.map(function(x){return'<p style="margin:8px 0 0;font-size:15px"><span class="tag '+x[0]+'">'+(x[0]==='t-bad'?'Fix':x[0]==='t-warn'?'Improve':'Tip')+'</span> '+x[1]+'</p>'}).join('')+'</div>':'')+
  '</div>'}).join('');
 $('stats').innerHTML=[['Topics',live.length,''],['Overlapping pairs',open,open?'fix these first':ov.length?'all told apart':'none found'],['Other things to improve',nWarn,'']].map(function(s){return'<div class="stat"><small>'+s[0]+'</small><b data-n="'+s[1]+'">0</b><span>'+esc(s[2])+'</span></div>'}).join('');
 [].forEach.call($('stats').querySelectorAll('b'),function(b){window.pkCount?pkCount(b,+b.dataset.n):b.textContent=b.dataset.n});
 $('overlaps').innerHTML=ov.length?'<h2 style="margin:0 0 6px">Topics that sound alike</h2><p class="muted" style="margin:0 0 14px">Your agent picks only one topic when descriptions are similar, so these could send people to the wrong place.</p>'+ov.slice(0,15).map(function(o,ix){
  var A=tidy(T[o.i].n)||'Topic '+(o.i+1),B=tidy(T[o.j].n)||'Topic '+(o.j+1);
  return'<div class="soft pop" style="animation-delay:'+(ix*40)+'ms;margin-top:12px"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">'+esc(A)+' <span class="muted" style="font-weight:400">and</span> '+esc(B)+'</h3><span class="tag '+(o.done?'t-ok':o.v>=.55?'t-bad':'t-warn')+'">'+(o.done?'Told apart':o.v>=.55?'Very similar':'Similar')+'</span></div>'+
  '<div class="meter '+(o.v>=.55?'bad':'warn')+'" style="margin-top:12px"><i style="width:'+Math.round(Math.min(1,o.v)*100)+'%"></i></div>'+
  (o.shared.length?'<p style="margin:12px 0 0;font-size:15px">Both talk about <b>'+o.shared.map(esc).join(', ')+'</b>.</p>':'')+
  '<p style="margin:8px 0 0;font-size:15px">Words that set them apart: '+
  (o.onlyA.length?'<b>'+esc(A)+'</b>: '+o.onlyA.map(esc).join(', '):'<b>'+esc(A)+'</b>: none yet, add some')+' · '+
  (o.onlyB.length?'<b>'+esc(B)+'</b>: '+o.onlyB.map(esc).join(', '):'<b>'+esc(B)+'</b>: none yet, add some')+'. Make sure each description uses its own words.</p>'+
  (o.v>=.8?'<p class="muted" style="margin:8px 0 0;font-size:15px">These may be the same job. Think about merging them into one topic.</p>':'')+
  (o.done?'<p class="muted" style="margin:10px 0 0;font-size:15px">Each description now says it doesn\'t cover the other. Test both in Copilot Studio to be sure.</p></div>':'<div class="row" style="margin-top:12px"><button class="btn ghost" type="button" data-fix="'+ix+'">Add "doesn\'t cover" lines to both</button></div></div>')}).join(''):
  '<div class="soft"><span class="tag t-ok">All clear</span><p style="margin:10px 0 0">No two descriptions look alike. Nice work.</p></div>';
}
$('out').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.dataset.copy!=null)copy(describe(T[+b.dataset.copy]),'Copied. Paste it into the topic\'s description in Copilot Studio.');
 if(b.dataset.fix!=null){var o=lastOv[+b.dataset.fix];if(!o)return;
  var A=tidy(T[o.i].n)||'Topic '+(o.i+1),B=tidy(T[o.j].n)||'Topic '+(o.j+1);
  T[o.i].auto=T[o.i].auto||[];T[o.j].auto=T[o.j].auto||[];
  if(T[o.i].auto.indexOf(lcFirst(B))<0)T[o.i].auto.push(lcFirst(B));
  if(T[o.j].auto.indexOf(lcFirst(A))<0)T[o.j].auto.push(lcFirst(A));
  drawList();render();msg('Added. Each description now says what it doesn\'t cover. Also add the words that set them apart.')}
});
function msg(s){$('msg').textContent=s;window.pkToast&&pkToast(s)}
function copy(txt,ok){var done=function(){msg(ok)};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,function(){msg('Copy was blocked by your browser. Select the text and copy it instead.')});
 else{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done()}catch(e){}ta.remove()}}
$('copyAll').onclick=function(){copy(T.map(function(t,i){var d=describe(t);return d?(tidy(t.n)||'Topic '+(i+1))+'\n'+d:''}).filter(Boolean).join('\n\n'),'All descriptions copied.')};
$('add').onclick=function(){T.push(blank());drawList();var f=document.getElementById('t'+(T.length-1)+'n');f&&f.focus()};
$('clr').onclick=function(){T=[blank()];drawList();render()};
var EX=[
 {n:'Reset password',d:'reset a forgotten or expired password',x:'I forgot my password\nmy password expired\nhow do I change my password',no:'',auto:[]},
 {n:'Account locked',d:'unlock an account after too many sign-in attempts',x:'my account is locked\nI can\'t sign in, it says locked\ntoo many attempts',no:'',auto:[]},
 {n:'Password help',d:'help with password problems and sign-in issues',x:'password not working\nI can\'t sign in',no:'',auto:[]},
 {n:'New laptop',d:'request a new or replacement laptop',x:'I need a new laptop\nmy laptop is too slow\norder a computer',no:'broken screens or keyboards',auto:[]},
 {n:'Leave balance',d:'shows how many holiday days you have left',x:'how much holiday do I have\nleave balance',no:'',auto:[]}
];
$('ex').onclick=function(){T=JSON.parse(JSON.stringify(EX));drawList();render()};
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(s)&&s.length)T=s.map(function(t){return{n:String(t.n||''),d:String(t.d||''),x:String(t.x||''),no:String(t.no||''),auto:Array.isArray(t.auto)?t.auto.map(String):[]}})}catch(e){}
if(!T.length)T=[blank()];
drawList();
document.addEventListener('DOMContentLoaded',render);
})();
