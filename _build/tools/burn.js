(function(){
'use strict';
var KEY='pk.burn.v1',$=function(id){return document.getElementById(id)},S={mode:'up',cap:25000,rate:.01,pack:200,man:{used:14000,day:new Date().getDate(),len:new Date(new Date().getFullYear(),new Date().getMonth()+1,0).getDate()},rows:null,map:null};
var RAW=null;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function fmt(n){return Math.round(n).toLocaleString()}
function money(n){return'$'+(n>=100?Math.round(n).toLocaleString():n.toFixed(2))}
function save(){try{var o=JSON.parse(JSON.stringify(S));var j=JSON.stringify(o);if(j.length>150000){o.rows=null;j=JSON.stringify(o)}localStorage.setItem(KEY,j)}catch(e){}}

/* CSV */
function parseCSV(t){var rows=[],row=[],f='',q=false;t=t.replace(/^﻿/,'');
 var sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':(t.split('\n')[0].indexOf('\t')>=0?'\t':',');
 for(var i=0;i<t.length;i++){var c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===sep){row.push(f);f=''}else if(c==='\n'){row.push(f);rows.push(row);row=[];f=''}else if(c!=='\r')f+=c}
 if(f||row.length){row.push(f);rows.push(row)}
 return rows.filter(function(r){return r.some(function(x){return x.trim()})})}
function num(v){if(v==null)return NaN;v=String(v).replace(/[\s$€£,]/g,'');return v===''?NaN:+v}
function date(v){v=String(v||'').trim();if(!v)return null;var m;
 if((m=v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)))return new Date(+m[1],m[2]-1,+m[3]);
 if((m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/))){var a=+m[1],b=+m[2];return a>12?new Date(+m[3],b-1,a):new Date(+m[3],a-1,b)}
 var d=new Date(v);return isNaN(d)?null:new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function guess(head,body){
 var H=head.map(function(h){return h.toLowerCase()}),pick=function(test){for(var i=0;i<H.length;i++)if(test(H[i],i))return i;return-1};
 var sample=body.slice(0,30),isNum=function(i){return sample.filter(function(r){return!isNaN(num(r[i]))}).length>=sample.length*.8},isDate=function(i){return sample.filter(function(r){return date(r[i])}).length>=sample.length*.8&&!isNum(i)};
 var d=pick(function(h,i){return/date|day|period|time/.test(h)&&isDate(i)});if(d<0)d=pick(function(h,i){return isDate(i)});
 var c=pick(function(h,i){return/credit/.test(h)&&isNum(i)});if(c<0)c=pick(function(h,i){return/(consum|quantity|usage|billed|units|amount)/.test(h)&&isNum(i)});if(c<0)c=pick(function(h,i){return isNum(i)&&i!==d});
 var a=pick(function(h,i){return/(agent|bot|copilot name|resource name)/.test(h)&&!isNum(i)});if(a<0)a=pick(function(h,i){return/(name|resource|flow|product|feature)/.test(h)&&!isNum(i)&&i!==d});
 var e=pick(function(h,i){return/environment|env\b/.test(h)&&!isNum(i)});
 return{d:d,c:c,a:a,e:e};
}
function load(text,name){
 var rows=parseCSV(text);if(rows.length<2){$('msg').textContent='That file looks empty.';return}
 var hi=0;for(var i=0;i<Math.min(10,rows.length);i++){if(rows[i].filter(function(x){return x.trim()&&isNaN(num(x))}).length>=2){hi=i;break}}
 RAW={head:rows[hi],body:rows.slice(hi+1)};S.map=guess(RAW.head,RAW.body);S.mode='up';
 $('msg').textContent='Read '+RAW.body.length.toLocaleString()+' rows from '+name+'.';buildMaps();aggregate();
}
function buildMaps(){
 $('mapWrap').classList.remove('hidden');
 var opts=function(sel,none){return(none?'<option value="-1">None</option>':'')+RAW.head.map(function(h,i){return'<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(h||('Column '+(i+1)))+'</option>'}).join('')};
 $('maps').innerHTML=[['d','Date'],['c','Credits'],['a','Agent or item',1],['e','Environment',1]].map(function(x){return'<div><label class="lab" for="map_'+x[0]+'" style="font-size:14px">'+x[1]+'</label><select id="map_'+x[0]+'" data-k="'+x[0]+'">'+opts(S.map[x[0]],x[2])+'</select></div>'}).join('');
 [].forEach.call($('maps').querySelectorAll('select'),function(s){s.onchange=function(){S.map[s.dataset.k]=+s.value;aggregate()}});
}
function aggregate(){
 var m=S.map,by={};
 RAW.body.forEach(function(r){var d=date(r[m.d]),c=num(r[m.c]);if(!d||isNaN(c))return;
  var k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),a=m.a>=0?(r[m.a]||'(blank)').trim().slice(0,80):'All',e=m.e>=0?(r[m.e]||'').trim().slice(0,60):'';
  var n=a+(e?' · '+e:'');(by[k]=by[k]||{})[n]=(by[k][n]||0)+c});
 S.rows=by;if(!Object.keys(by).length){$('msg').textContent='No rows had both a date and a number of credits. Check the column choices.';$('out').hidden=true;return}
 calc();
}

/* forecast */
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function calc(){
 save();var cap=Math.max(0,+S.cap||0),rate=+S.rate||0,daily,used,day,len,month,days=[],agents={};
 if(S.mode==='man'){used=+S.man.used||0;day=Math.max(1,Math.min(31,+S.man.day||1));len=Math.max(day,+S.man.len||30);daily=used/day;var t=new Date();month=new Date(t.getFullYear(),t.getMonth(),1)}
 else{if(!S.rows)return;var keys=Object.keys(S.rows).sort(),last=keys[keys.length-1].split('-');
  month=new Date(+last[0],last[1]-1,1);len=new Date(+last[0],+last[1],0).getDate();day=+last[2];
  var tot=function(k){var s=0,o=S.rows[k]||{};for(var n in o)s+=o[n];return s};
  used=0;for(var i=1;i<=day;i++){var k=iso(new Date(month.getFullYear(),month.getMonth(),i)),v=tot(k);days.push(v);used+=v}
  var lastDate=new Date(+last[0],last[1]-1,+last[2]),win=0,cnt=0;for(var j=0;j<14;j++){var dk=iso(new Date(lastDate.getFullYear(),lastDate.getMonth(),lastDate.getDate()-j));if(S.rows[dk]!==undefined||keys[0]<=dk){win+=tot(dk);cnt++}}
  daily=cnt?win/cnt:used/day;
  keys.forEach(function(k){var o=S.rows[k];for(var n in o)agents[n]=(agents[n]||{all:0,m:0,r:0,p:0}),agents[n].all+=o[n]});
  keys.filter(function(k){return k>=iso(month)}).forEach(function(k){var o=S.rows[k];for(var n in o)agents[n].m+=o[n]});
  for(var q=0;q<14;q++){var a1=iso(new Date(lastDate.getFullYear(),lastDate.getMonth(),lastDate.getDate()-q)),a2=iso(new Date(lastDate.getFullYear(),lastDate.getMonth(),lastDate.getDate()-q-14));
   for(var n2 in S.rows[a1]||{})agents[n2].r+=S.rows[a1][n2];for(var n3 in S.rows[a2]||{})agents[n3].p+=S.rows[a2][n3]}
 }
 var forecast=used+daily*(len-day),left=cap-used,runDay=daily>0&&left>0?day+Math.ceil(left/daily):null,enfDay=daily>0&&cap>0?day+Math.ceil((cap*1.25-used)/daily):null;
 var md=function(dn){return new Date(month.getFullYear(),month.getMonth(),dn).toLocaleDateString(undefined,{weekday:'short',month:'long',day:'numeric'})};
 $('out').hidden=false;
 var tag=$('verdictTag'),big=$('big');
 if(cap>0&&used>=cap){tag.className='tag t-bad';tag.textContent='Over your credits';$('bigLbl').textContent='You have already used';big.textContent=Math.round(used/cap*100)+'%';$('bigSub').textContent='of this month\'s '+fmt(cap)+' credits. '+(enfDay&&enfDay<=len?'At this pace you reach the 125% enforcement line around '+md(Math.max(day,enfDay))+'.':'')}
 else if(runDay&&runDay<=len){tag.className='tag t-warn';tag.textContent='Runs out this month';$('bigLbl').textContent='At this pace your credits run out on';big.textContent=new Date(month.getFullYear(),month.getMonth(),runDay).toLocaleDateString(undefined,{month:'short',day:'numeric'});$('bigSub').textContent=fmt(len-runDay+1)+' day'+(len-runDay?'s':'')+' before the month ends. You are using about '+fmt(daily)+' credits a day.'}
 else{tag.className='tag t-ok';tag.textContent='On track';$('bigLbl').textContent='You will use about';big.textContent=cap?Math.round(forecast/cap*100)+'%':fmt(forecast);$('bigSub').textContent=cap?'of your '+fmt(cap)+' credits this month ('+fmt(forecast)+' credits).':'credits this month.'}
 var pct=cap?Math.min(100,used/cap*100):0,mt=$('capMeter');mt.className='meter'+(used>=cap&&cap?' bad':forecast>cap&&cap?' warn':'');mt.firstChild.style.width=pct+'%';$('capLbl').textContent=fmt(used)+' of '+fmt(cap)+' used';
 var over=Math.max(0,forecast-cap),packsNeeded=Math.ceil(forecast/25000);
 $('tiles').innerHTML=[['Used this month',fmt(used),'by day '+day],['A day, lately',fmt(daily),S.mode==='man'?'average so far':'last 14 days'],['Forecast for the month',fmt(forecast),cap?Math.round(forecast/cap*100)+'% of your credits':''],['Overage at pay-as-you-go',money(over*rate),over?fmt(over)+' credits over':'none forecast']]
  .map(function(t,i){return'<div class="stat pop" style="animation-delay:'+i*60+'ms"><small>'+t[0]+'</small><b>'+t[1]+'</b><span>'+t[2]+'</span></div>'}).join('');
 // chart
 if(S.mode==='up'&&days.length)chart(days,len,cap,daily);else{$('chart').innerHTML='';$('chartWrap').classList.add('hidden')}
 if(S.mode==='up')$('chartWrap').classList.remove('hidden');
 // agents
 var list=Object.keys(agents).map(function(n){return[n,agents[n]]}).sort(function(a,b){return b[1].m-a[1].m||b[1].all-a[1].all});
 if(S.mode==='up'&&list.length>1){$('agentsWrap').classList.remove('hidden');var top=list[0][1].m||1;
  $('agents').innerHTML='<div class="scroll"><table class="t"><thead><tr><th>Agent or item</th><th style="text-align:right">This month</th><th style="width:34%">Share</th><th>Trend</th></tr></thead><tbody>'+list.slice(0,10).map(function(x){var a=x[1],tr=a.p?Math.round((a.r-a.p)/a.p*100):null;
   return'<tr><td>'+esc(x[0])+'</td><td style="text-align:right;font-variant-numeric:tabular-nums">'+fmt(a.m)+'</td><td><div class="meter"><i style="width:'+(a.m/top*100)+'%"></i></div></td><td>'+(tr===null?'<span class="tag t-info">new</span>':tr>20?'<span class="tag t-bad">▲ '+tr+'%</span>':tr<-20?'<span class="tag t-ok">▼ '+Math.abs(tr)+'%</span>':'<span class="tag t-ok">steady</span>')+'</td></tr>'}).join('')+'</tbody></table></div><p class="muted" style="font-size:13px">Trend compares the last 14 days with the 14 before.</p>'}
 else $('agentsWrap').classList.add('hidden');
 // to-do
 var todo=[];
 if(cap&&forecast>cap){var extra=Math.ceil((forecast-cap)/25000),packCost=extra*(+S.pack||0),payg=(forecast-cap)*rate;
  todo.push('You are heading for about '+fmt(forecast-cap)+' credits more than you have. Pay-as-you-go for the extra would cost about '+money(payg)+'; '+extra+' more pack'+(extra>1?'s':'')+' would cost '+money(packCost)+' a month. '+(payg<packCost?'Pay-as-you-go is cheaper for a gap this size.':'Another pack is cheaper if this level continues.'));
  todo.push('Set up pay-as-you-go or add capacity before you reach 125% of your credits, the point where Microsoft enforces limits and agents can stop.')}
 else if(cap&&forecast<cap*.5&&cap>=25000)todo.push('You are forecast to use under half your credits. Credits don\'t roll over, so you may be able to drop a pack at renewal.');
 else todo.push('You are on track. Check again in a week, or after launching a new agent.');
 var hot=list.filter(function(x){var a=x[1];return a.p&&(a.r-a.p)/a.p>.5&&a.r>daily});if(hot.length)todo.push(esc(hot[0][0])+' is growing fast. Check whether it uses tenant graph grounding (10 credits a message) or a premium AI prompt where a cheaper option would do.');
 if(S.mode==='up'&&days.length>4){var sorted=days.slice().sort(function(a,b){return a-b}),med=sorted[Math.floor(sorted.length/2)];var spikes=days.map(function(v,i){return[i+1,v]}).filter(function(x){return med&&x[1]>med*2.5});if(spikes.length)todo.push('Spike'+(spikes.length>1?'s':'')+' on day '+spikes.slice(0,4).map(function(x){return x[0]}).join(', ')+': more than double a normal day. Look for an autonomous agent or flow that ran more than expected.')}
 todo.push('Price new agents before you build them with <a href="/agent/">Agent Bill</a>, so they fit your credits.');
 $('todo').innerHTML='<ol class="steps">'+todo.map(function(t){return'<li><span>'+t+'</span></li>'}).join('')+'</ol>';
}
function chart(days,len,cap,daily){
 var W=760,H=280,pl=48,pr=12,pt=12,pb=28,iw=W-pl-pr,ih=H-pt-pb,cum=[],s=0;days.forEach(function(v){s+=v;cum.push(s)});
 var fc=s+daily*(len-days.length),top=Math.max(fc,cap*1.05,s)*1.08||1,x=function(i){return pl+iw*(i/len)},y=function(v){return pt+ih*(1-v/top)},bw=iw/len*.62;
 var maxD=Math.max.apply(null,days)||1,yb=function(v){return pt+ih-(ih*.35)*(v/maxD)};
 var g='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Daily credits and running total this month"><defs><linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".28"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></linearGradient></defs>';
 for(var k=0;k<=4;k++){var v=top*k/4;g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="currentColor" stroke-opacity=".08"/><text x="'+(pl-8)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="11" fill="currentColor" opacity=".55">'+(v>=1000?Math.round(v/1000)+'k':Math.round(v))+'</text>'}
 days.forEach(function(v,i){g+='<rect class="bar" x="'+(x(i+.5)-bw/2)+'" y="'+yb(v)+'" width="'+bw+'" height="'+(pt+ih-yb(v))+'" rx="3" fill="#3cc47d" fill-opacity=".45" style="animation-delay:'+i*18+'ms"/>'});
 if(cap){g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+y(cap)+'" y2="'+y(cap)+'" stroke="#ef5a3c" stroke-width="1.5" stroke-dasharray="2 4"/><text x="'+(W-pr)+'" y="'+(y(cap)-6)+'" text-anchor="end" font-size="12" fill="#ef5a3c" font-weight="600">Your credits: '+fmt(cap)+'</text>'}
 var pts=cum.map(function(v,i){return x(i+1)+','+y(v)}).join(' ');
 g+='<polygon points="'+x(0)+','+y(0)+' '+pts+' '+x(cum.length)+','+y(0)+'" fill="url(#ar)"/>';
 g+='<polyline class="line" points="'+x(0)+','+y(0)+' '+pts+'" fill="none" stroke="#ff8a3d" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 if(days.length<len)g+='<line x1="'+x(cum.length)+'" y1="'+y(s)+'" x2="'+x(len)+'" y2="'+y(fc)+'" stroke="#ff8a3d" stroke-width="2.5" stroke-dasharray="6 6"/><circle cx="'+x(len)+'" cy="'+y(fc)+'" r="5" fill="#ff8a3d"/>';
 [1,Math.ceil(len/2),len].forEach(function(dn){g+='<text x="'+x(dn-.5)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">Day '+dn+'</text>'});
 $('chart').innerHTML=g+'</svg><style>@media (prefers-reduced-motion:no-preference){#chart .bar{transform-box:fill-box;transform-origin:bottom;animation:grow .6s cubic-bezier(.2,.8,.2,1) both}#chart .line{stroke-dasharray:3000;stroke-dashoffset:3000;animation:draw 1.4s .2s ease-out forwards}@keyframes grow{from{transform:scaleY(0)}}@keyframes draw{to{stroke-dashoffset:0}}}</style>';
}

/* sample */
function sampleCSV(){var t=new Date(),end=new Date(t.getFullYear(),t.getMonth(),Math.max(5,t.getDate()-1)),rows=['Date,Environment,Agent name,Copilot Credits'],seed=7,rnd=function(){seed=(seed*16807)%2147483647;return seed/2147483647};
 var A=[['Production','HR Helper',260,0],['Production','IT Helpdesk',340,0],['Production','Invoice Reader',180,6],['Sandbox','Sales Coach (pilot)',40,0]];
 for(var i=55;i>=0;i--){var d=new Date(end.getFullYear(),end.getMonth(),end.getDate()-i),wk=d.getDay()%6===0?.35:1;
  A.forEach(function(a,j){var grow=j===2?1+(55-i)/18:1,v=a[2]*wk*grow*(.75+rnd()*.5);if(j===1&&i===9)v*=3.2;rows.push(iso(d)+','+a[0]+','+a[1]+','+v.toFixed(1))})}
 return rows.join('\n')}
$('sample').onclick=function(){load(sampleCSV(),'the sample file')};
$('dl').onclick=function(){this.href=URL.createObjectURL(new Blob([sampleCSV()],{type:'text/csv'}))};
var drop=$('drop'),file=$('file');
drop.onclick=function(){file.click()};drop.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click()}};
['dragenter','dragover'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add('over')})});
['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove('over')})});
drop.addEventListener('drop',function(e){if(e.dataTransfer.files[0])readF(e.dataTransfer.files[0])});
file.onchange=function(){if(file.files[0])readF(file.files[0])};
function readF(f){if(f.size>30e6){$('msg').textContent='That file is over 30 MB. Export a shorter date range.';return}var r=new FileReader();r.onload=function(){load(r.result,f.name)};r.readAsText(f)}
function tab(m){S.mode=m;$('tabUp').setAttribute('aria-pressed',m==='up');$('tabUp').setAttribute('aria-selected',m==='up');$('tabMan').setAttribute('aria-pressed',m==='man');$('tabMan').setAttribute('aria-selected',m==='man');
 $('upPane').classList.toggle('hidden',m!=='up');$('manPane').classList.toggle('hidden',m!=='man');if(m==='man'||S.rows)calc();else $('out').hidden=true}
$('tabUp').onclick=function(){tab('up')};$('tabMan').onclick=function(){tab('man')};
[['cap','cap'],['rate','rate'],['packPrice','pack']].forEach(function(x){$(x[0]).oninput=function(){S[x[1]]=+this.value;if(S.mode==='man'||S.rows)calc();else save()}});
[['mUsed','used'],['mDay','day'],['mLen','len']].forEach(function(x){$(x[0]).oninput=function(){S.man[x[1]]=+this.value;calc()}});
try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){S.cap=o.cap;S.rate=o.rate;S.pack=o.pack||200;if(o.man)S.man=o.man;S.mode=o.mode||'up';S.rows=o.rows||null}}catch(e){}
$('cap').value=S.cap;$('rate').value=S.rate;$('packPrice').value=S.pack;$('mUsed').value=S.man.used;$('mDay').value=S.man.day;$('mLen').value=S.man.len;
document.addEventListener('DOMContentLoaded',function(){tab(S.mode)});
})();
