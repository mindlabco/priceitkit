(function(){
var $=function(id){return document.getElementById(id)},t0=Date.now();
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
document.addEventListener('DOMContentLoaded',function(){
 fetch('/showcase/showcase.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
  var it=d.items||[];$('empty').classList.toggle('hidden',!!it.length);
  $('wall').innerHTML=it.map(function(x,i){var safe=/^https:\/\//.test(x.link||'');
   return'<article class="soft pop" style="animation-delay:'+i*50+'ms;display:flex;flex-direction:column;gap:8px"><span class="tag t-ok" style="align-self:start">'+esc(x.tools||'Built with the kit')+'</span><h3>'+esc(x.name)+'</h3><p class="muted" style="margin:0">'+esc(x.text)+'</p>'+(x.org?'<b style="font-size:14px">'+esc(x.org)+'</b>':'')+(safe?'<a href="'+esc(x.link)+'" rel="noopener nofollow ugc" target="_blank" style="font-weight:600;color:var(--gr-ink)">Visit →</a>':'')+'</article>'}).join('');
 }).catch(function(){$('empty').classList.remove('hidden')});
});
$('f').onsubmit=function(e){e.preventDefault();var m=$('msg');m.style.color='var(--rd-ink)';
 if($('sTitle').value.trim().length<3){m.textContent='Please add the agent\'s name.';return}
 if($('sWhat').value.trim().length<10){m.textContent='Please say a little about what it does.';return}
 var link=$('sLink').value.trim();if(link&&!/^https:\/\/\S+$/.test(link)){m.textContent='Links must start with https://';return}
 if(!$('sOk').checked){m.textContent='Please tick the box to say we can show it.';return}
 m.style.color='';m.textContent='Sending…';
 fetch('https://blog.dodhia.co/pk/lab.php',{method:'POST',body:JSON.stringify({kind:'showcase',title:$('sTitle').value,what:$('sWhat').value,who:$('sWho').value,link:link,name:$('sName').value,email:$('sEmail').value.trim(),ok_publish:1,hp:$('sHp').value,ms:Date.now()-t0})})
  .then(function(r){return r.json()}).then(function(j){if(!j.ok)throw new Error(j.error);$('f').reset();m.style.color='var(--gr-ink)';m.textContent='Thank you! We\'ll check it and add it to the wall within a few days.'})
  .catch(function(){m.style.color='var(--rd-ink)';m.textContent='It didn\'t send. Please try again in a minute.'});
};
})();
