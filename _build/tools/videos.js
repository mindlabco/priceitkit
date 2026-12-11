(function(){
'use strict';
var $=function(id){return document.getElementById(id)},D=[],K='all';
var LBL={episode:['Episode','t-info'],short:['Short','t-warn'],tip:['Copilot tip','t-ok']};
function date(s){return s?new Date(s+'T12:00:00Z').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):''}
function card(v,i){
 var c=document.createElement('article');c.className='vc pop';c.style.animationDelay=Math.min(i,12)*40+'ms';
 c.appendChild(window.pkYT(v));
 var h=document.createElement('h3');h.textContent=v.title;c.appendChild(h);
 var m=document.createElement('div');m.className='meta';
 var t=document.createElement('span');t.className='tag '+LBL[v.kind][1];t.textContent=LBL[v.kind][0];m.appendChild(t);
 if(v.published){var d=document.createElement('span');d.textContent=date(v.published);m.appendChild(d)}
 var a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+encodeURIComponent(v.id);a.rel='noopener';a.textContent='Open on YouTube';a.style.marginLeft='auto';m.appendChild(a);
 c.appendChild(m);return c;
}
function render(){
 var list=D.filter(function(v){return K==='all'||v.kind===K});
 var eps=list.filter(function(v){return v.kind==='episode'}),vert=list.filter(function(v){return v.kind!=='episode'});
 $('eps').innerHTML='';$('vert').innerHTML='';
 eps.forEach(function(v,i){$('eps').appendChild(card(v,i))});vert.forEach(function(v,i){$('vert').appendChild(card(v,i))});
 $('vertH').classList.toggle('hidden',!(K==='all'&&vert.length&&eps.length));$('none').classList.toggle('hidden',!!list.length);
}
[].forEach.call($('tabs').children,function(b){b.onclick=function(){K=b.dataset.k;[].forEach.call($('tabs').children,function(x){x.setAttribute('aria-pressed',x===b);x.setAttribute('aria-selected',x===b)});render()}});
document.addEventListener('DOMContentLoaded',function(){
 fetch('/videos/videos.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
  D=d.items||[];var ep=D.filter(function(v){return v.kind==='episode'})[0];
  if(ep){var f=$('featured');f.innerHTML='<div class="panel feat" data-reveal><div></div><div><span class="tag t-info">Latest episode</span><h2 style="margin:12px 0 8px;font-size:clamp(24px,3vw,34px)"></h2><p class="muted" style="margin:0 0 16px"></p><div class="row"><a class="btn" href="https://www.youtube.com/channel/UCFiRpU5xbnfX-CkaYZa9eqw?sub_confirmation=1" rel="noopener">Subscribe for the next one</a></div></div></div>';
   f.querySelector('.feat>div').appendChild(window.pkYT(ep,true));f.querySelector('h2').textContent=ep.title;f.querySelector('p').textContent=(ep.published?date(ep.published)+' · ':'')+(ep.blurb||'');
   f.querySelector('[data-reveal]').classList.add('pk-in')}
  render();
 }).catch(function(){$('none').classList.remove('hidden');$('none').textContent='The video list could not load. Try again in a moment.'});
});
})();
