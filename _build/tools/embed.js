(function(){
var $=function(id){return document.getElementById(id)},H=950;
var T=[['/agent/','Agent Bill: what will my agent cost?'],['/copilot/','Copilot licence: free Chat or paid?'],['/burn/','Credit Burn Reader'],['/worth/','Is my agent worth it?'],['/instructions/','Instructions Checker'],['/clashes/','Trigger Clash Finder'],['/knowledge/','Knowledge Picker'],['/picker/','Which agent to build first'],['/testpack/','Break-It Test Pack'],['/agent-card/','Agent Card'],['/charity/','Charity Agent Kit'],['/health/','Agent Health Check'],['/tracker/','Outcome Tracker']];
$('tool').innerHTML=T.map(function(t){return'<option value="'+t[0]+'">'+t[1]+'</option>'}).join('');
function upd(){var p=$('tool').value,name=T.filter(function(t){return t[0]===p})[0][1],src='https://priceitkit.com'+p+'?embed=1';
 $('code').value='<iframe src="'+src+'" title="'+name.replace(/"/g,'&quot;')+' (Price It Kit)" width="100%" height="'+H+'" style="border:0;border-radius:16px;max-width:1100px" loading="lazy"></iframe>';
 $('open').href=p;
 $('prev').innerHTML='';var f=document.createElement('iframe');f.src=p+'?embed=1';f.title=name;f.loading='lazy';f.style.cssText='width:100%;height:'+Math.min(H,720)+'px;border:0;border-radius:14px;background:var(--bg)';$('prev').appendChild(f)}
$('tool').onchange=upd;
[].forEach.call($('hs').children,function(b){b.onclick=function(){H=+b.dataset.h;[].forEach.call($('hs').children,function(x){x.setAttribute('aria-pressed',x===b)});upd()}});
$('copy').onclick=function(){navigator.clipboard.writeText($('code').value).then(function(){window.pkToast&&pkToast('Embed code copied.')})};
document.addEventListener('DOMContentLoaded',upd);
})();
