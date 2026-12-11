(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var NAME={'/':'Home','/copilot/':'Copilot licence','/copilot/fr':'Copilot licence (FR)','/copilot/es':'Copilot licence (ES)','/copilot/hi':'Copilot licence (HI)','/copilot/zh':'Copilot licence (ZH)','/agent/':'Agent Bill','/worth/':'Worth it?','/tracker/':'Tracker','/burn/':'Credit burn','/picker/':'Use cases','/knowledge/':'Knowledge picker','/charity/':'Charity kit','/agent-card/':'Agent card','/health/':'Health check','/instructions/':'Instructions checker','/clashes/':'Trigger clashes','/testpack/':'Test pack','/lab/':'Lab','/about/':'About','/privacy/':'Privacy','/impact/':'Impact'};
function tiles(d){var id=d.ideas||{},n=(id.idea||0)+(id.tweak||0);
 $('tiles').innerHTML=[['Visits, last 30 days',d.last30.view||0],['Visits, all time',d.total.view||0],['Results shared',(d.total.share||0)],['PDFs saved',(d.total.pdf||0)],].concat(n?[['Ideas and tweaks sent',n]]:[]).map(function(t,i){return'<div class="stat pop" style="animation-delay:'+i*70+'ms"><small>'+t[0]+'</small><b data-n="'+t[1]+'">0</b></div>'}).join('');
 [].forEach.call($('tiles').querySelectorAll('b'),function(b){window.pkCount?pkCount(b,+b.dataset.n):b.textContent=(+b.dataset.n).toLocaleString()})}
function load(){fetch('https://blog.dodhia.co/pk/stats.php',{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){
 tiles(d);
 var days=Object.keys(d.daily||{}),vals=days.map(function(k){return d.daily[k]}),mx=Math.max.apply(null,vals.concat([1])),W=760,H=140;
 if(days.length){var bw=W/Math.max(days.length,30);$('spark').innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Visits per day">'+vals.map(function(v,i){var h=Math.max(2,(H-20)*v/mx);return'<rect x="'+(i*bw+1)+'" y="'+(H-h)+'" width="'+Math.max(2,bw-2)+'" height="'+h+'" rx="2" fill="#3cc47d" fill-opacity=".7"><title>'+days[i]+': '+v+'</title></rect>'}).join('')+'</svg>'}
 else $('spark').textContent='No visits counted yet.';
 var P=Object.keys(d.pages||{}).map(function(p){return[p,d.pages[p].view30||0,d.pages[p].share30||0,d.pages[p].pdf30||0]}).filter(function(x){return x[1]}).sort(function(a,b){return b[1]-a[1]}),top=(P[0]||[0,1])[1];
 $('byTool').innerHTML=P.length?'<div class="scroll"><table class="t"><thead><tr><th>Page</th><th style="text-align:right">Visits</th><th style="width:40%"></th><th style="text-align:right">Shared</th><th style="text-align:right">PDFs</th></tr></thead><tbody>'+P.map(function(x){return'<tr><td><a href="'+esc(x[0])+'">'+esc(NAME[x[0]]||x[0])+'</a></td><td style="text-align:right">'+x[1].toLocaleString()+'</td><td><div class="meter"><i style="width:'+(x[1]/top*100)+'%"></i></div></td><td style="text-align:right">'+x[2]+'</td><td style="text-align:right">'+x[3]+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted">No visits in the last 30 days yet.</p>';
 if(d.since)$('since').textContent='Counting since '+new Date(d.since+'T12:00:00Z').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})+'. People who turn on "Do Not Track" or Global Privacy Control are not counted.';
}).catch(function(){$('tiles').innerHTML='';$('spark').textContent='The counts are not available right now. They start once the counter goes live.';$('byTool').innerHTML=''})}
document.addEventListener('DOMContentLoaded',load);
})();
