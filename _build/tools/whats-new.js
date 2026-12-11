(function(){
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
document.addEventListener('DOMContentLoaded',function(){
 fetch('/whats-new/changelog.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
  document.getElementById('log').innerHTML=d.items.map(function(it,i){
   var dt=new Date(it.date+'T12:00:00Z').toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
   return'<li class="soft pop" style="animation-delay:'+Math.min(i,10)*50+'ms;display:grid;grid-template-columns:120px 1fr;gap:16px"><span class="muted" style="font-size:14px;font-weight:600">'+esc(dt)+'</span><span><b style="font-size:18px">'+esc(it.title)+'</b><span class="muted" style="display:block;margin:4px 0 8px">'+esc(it.text)+'</span><a href="'+esc(it.link)+'" style="font-weight:600;color:var(--or-ink)">Take a look →</a></span></li>'}).join('');
 });
});
})();
