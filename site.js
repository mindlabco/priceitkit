/* Price It Kit shared behaviour: grouped menu, share link, save as PDF, display settings,
   "prices checked" badge, scroll reveal, and an anonymous visit counter (no cookies, no IP kept). */
(function(){
'use strict';
var d=document.documentElement,b=document.body,path=location.pathname.replace(/index\.html$/,'');
var FR=/^\/(copilot|agent)\/fr/.test(path),ES=/^\/(copilot|agent)\/es/.test(path),HI=/^\/copilot\/hi/.test(path),ZH=/^\/copilot\/zh/.test(path);
var T=FR?{copied:'Lien copié. Toute personne qui l’ouvre voit ces réponses.',plain:'Lien copié.',shared:'Vous voyez un résultat partagé.',back:'Revenir à mes réponses',checked:'Prix vérifiés en décembre 2026'}:
 ES?{copied:'Enlace copiado. Quien lo abra verá estas respuestas.',plain:'Enlace copiado.',shared:'Estás viendo un resultado compartido.',back:'Volver a mis respuestas',checked:'Precios revisados en diciembre de 2026'}:
 HI?{copied:'लिंक कॉपी हो गया। जो भी इसे खोलेगा, उसे ये जवाब दिखेंगे।',plain:'लिंक कॉपी हो गया।',shared:'आप एक साझा किया गया नतीजा देख रहे हैं।',back:'मेरे अपने जवाब पर लौटें',checked:'कीमतें दिसंबर 2026 में जाँची गईं'}:
 ZH?{copied:'链接已复制。打开它的人会看到这些答案。',plain:'链接已复制。',shared:'你正在查看别人分享的结果。',back:'回到我自己的答案',checked:'价格于 2026 年 12 月核对'}:
 {copied:'Link copied. Anyone who opens it sees these answers.',plain:'Link copied.',shared:'You are looking at a shared result.',back:'Go back to my own answers',checked:'Prices checked December 2026'};

/* ---------- toast ---------- */
var toastEl,toastT;
function toast(msg){if(!toastEl){toastEl=document.createElement('div');toastEl.className='pk-toast';toastEl.setAttribute('role','status');b.appendChild(toastEl)}
 toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('show')},3200)}
window.pkToast=toast;

/* ---------- skip link and main landmark ---------- */
var main=document.querySelector('main')||document.querySelector('h1')&&document.querySelector('h1').parentElement;
if(main){if(!main.id)main.id='pk-main';main.setAttribute('tabindex','-1');
 var sk=document.createElement('a');sk.className='pk-skip';sk.href='#'+main.id;sk.textContent=FR?'Aller au contenu':ES?'Ir al contenido':HI?'सामग्री पर जाएँ':ZH?'跳到内容':'Skip to content';b.insertBefore(sk,b.firstChild)}

/* ---------- grouped menu ---------- */
var nav=document.querySelector('.pk-nav');
function closeAll(except){document.querySelectorAll('.pk-g.open').forEach(function(g){if(g!==except){g.classList.remove('open');g.querySelector('.pk-gb').setAttribute('aria-expanded','false')}})}
if(nav){
 var cur=nav.querySelector('.pk-panel a[aria-current=page]');if(cur)cur.closest('.pk-g').querySelector('.pk-gb').classList.add('on');
 nav.querySelectorAll('.pk-g').forEach(function(g){
  var btn=g.querySelector('.pk-gb'),hoverT;
  btn.addEventListener('click',function(){var o=!g.classList.contains('open');closeAll(g);g.classList.toggle('open',o);btn.setAttribute('aria-expanded',o)});
  if(matchMedia('(hover:hover) and (min-width:1021px)').matches){
   g.addEventListener('mouseenter',function(){clearTimeout(hoverT);closeAll(g);g.classList.add('open');btn.setAttribute('aria-expanded','true')});
   g.addEventListener('mouseleave',function(){hoverT=setTimeout(function(){g.classList.remove('open');btn.setAttribute('aria-expanded','false')},180)});
  }
 });
 document.addEventListener('click',function(e){if(!e.target.closest('.pk-g'))closeAll()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){var o=document.querySelector('.pk-g.open');closeAll();if(o)o.querySelector('.pk-gb').focus();
  if(nav.classList.contains('open')){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');burger.focus()}}});
 var burger=nav.querySelector('.pk-burger');
 if(burger)burger.addEventListener('click',function(){var o=!nav.classList.contains('open');nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)});
}

/* ---------- display settings ---------- */
function isDark(){return d.dataset.theme!=='light'}
function syncDisplay(){document.querySelectorAll('[data-act=theme]').forEach(function(x){x.setAttribute('aria-pressed',isDark())});
 document.querySelectorAll('[data-act=contrast]').forEach(function(x){x.setAttribute('aria-pressed',d.dataset.contrast==='more')})}
function store(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}

/* ---------- share link ---------- */
function b64url(u8){var s='';for(var i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function share(){
 var keys=(window.PK_KEYS||function(){return[]})(location.pathname),o={},n=0;
 keys.forEach(function(k){try{var v=localStorage.getItem(k);if(v!=null){o[k]=v;n++}}catch(e){}});
 var base=location.origin+location.pathname;
 var go=function(url,msg){
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){navigator.share({title:document.title,url:url}).catch(function(){})}
  else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){toast(msg)},function(){prompt('Copy this link',url)})}
  else prompt('Copy this link',url);
  count('share');
 };
 if(!n||!window.CompressionStream)return go(base,T.plain);
 new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer().then(function(buf){go(base+'#pk='+b64url(new Uint8Array(buf)),T.copied)});
}

document.addEventListener('click',function(e){
 var a=e.target.closest('[data-act]');if(!a)return;var act=a.dataset.act;
 if(act==='share')share();
 else if(act==='pdf'){count('pdf');closeAll();if(nav)nav.classList.remove('open');setTimeout(function(){window.print()},60)}
 else if(act==='theme'){var t=isDark()?'light':'dark';d.dataset.theme=t;store('pk.theme',t);syncDisplay()}
 else if(act==='contrast'){if(d.dataset.contrast==='more'){delete d.dataset.contrast;store('pk.contrast',null)}else{d.dataset.contrast='more';store('pk.contrast','more')}syncDisplay()}
});
syncDisplay();

/* ---------- shared-result banner ---------- */
var bk=null;try{bk=JSON.parse(sessionStorage.getItem('pk.shared'))}catch(e){}
if(bk&&nav){
 var ban=document.createElement('div');ban.className='pk-banner';ban.setAttribute('role','status');
 ban.innerHTML='<span></span><button type="button"></button>';
 ban.firstChild.textContent=T.shared;ban.lastChild.textContent=T.back;
 ban.lastChild.addEventListener('click',function(){Object.keys(bk).forEach(function(k){bk[k]==null?localStorage.removeItem(k):localStorage.setItem(k,bk[k])});sessionStorage.removeItem('pk.shared');location.reload()});
 nav.parentNode.insertBefore(ban,nav.nextSibling);
}

/* ---------- "prices checked" badge ---------- */
var RATES={'/copilot/':'https://www.microsoft.com/en-us/microsoft-365-copilot/pricing',
 '/agent/':'https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management',
 '/worth/':'https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management',
 '/burn/':'https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management',
 '/charity/':'https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management',
 '/picker/':'https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management'};
var rk=/^\/copilot\//.test(path)?'/copilot/':/^\/agent\//.test(path)?'/agent/':path,h1=[].slice.call(document.querySelectorAll('h1')).filter(function(x){return x.offsetParent&&x.textContent.trim()})[0];
if(RATES[rk]&&h1&&!document.querySelector('.pk-badge')){var bd=document.createElement('a');bd.className='pk-badge pk-noprint';bd.href=RATES[rk];bd.target='_blank';bd.rel='noopener';
 bd.textContent=T.checked+' · Microsoft';bd.title='Open the Microsoft page the prices come from';
 var wrap=document.createElement('div');wrap.appendChild(bd);h1.parentNode.insertBefore(wrap,h1.nextSibling)}

/* ---------- "ask for a tweak" link on every tool ---------- */
var TOOLP=['/copilot/','/agent/','/worth/','/case/','/burn/','/tracker/','/picker/','/knowledge/','/charity/','/agent-card/','/health/','/instructions/','/clashes/','/testpack/','/go-live/','/topic-writer/'];
var tp=/^\/copilot\//.test(path)?'/copilot/':/^\/agent\//.test(path)?'/agent/':path,ft=document.querySelector('footer');
if(TOOLP.indexOf(tp)>=0&&ft){var tw=document.createElement('p');tw.className='pk-tweak pk-noprint';
 tw.innerHTML='<a href="/lab/?tool='+encodeURIComponent(tp)+'#tweak"></a>';
 tw.firstChild.textContent=(FR?'Une idée pour améliorer cet outil ? Demander un changement':ES?'¿Algo que mejorar en esta herramienta? Pedir un cambio':HI?'इस टूल में कुछ बदलना है? बदलाव माँगें':ZH?'想改进这个工具？提出修改':'Something to change on this tool? Ask for a tweak')+' →';
 ft.parentNode.insertBefore(tw,ft)}

/* ---------- real tool use (counted once per visit, anonymous) ----------
   A visit counts as "used" after two changes to the tool's own fields, or one press of one of its buttons.
   Menus, share/PDF, the newsletter and the feedback box do not count. */
if(TOOLP.indexOf(tp)>=0&&!EMB){
 var used=false,edits=0,skip='.pk-nav,.pk-fb,.pk-news,.pk-tweak,.pk-watch,.pk-blogban,footer,.pk-ask';
 function mark(){if(used)return;used=true;count('use')}
 document.addEventListener('change',function(e){if(used||e.target.closest(skip))return;if(++edits>=2)mark()},true);
 document.addEventListener('click',function(e){if(used)return;var t=e.target.closest('button,[role=button],input[type=submit],input[type=file]');if(!t||t.closest(skip))return;mark()},true);
 document.addEventListener('drop',function(e){if(!e.target.closest(skip))mark()},true);
}

/* ---------- "Was this useful?" on every tool ---------- */
if(TOOLP.indexOf(tp)>=0&&ft&&!EMB){
 var FT=FR?['Cet outil vous a-t-il été utile ?','Oui','Pas vraiment','Merci !','Qu\'est-ce qui le rendrait meilleur ? (facultatif)','Envoyer','Merci, c\'est envoyé.','Une phrase ou deux, au moins 10 caractères.','Ça n\'a pas marché. Réessayez plus tard.']:
  ES?['¿Te ha sido útil esta herramienta?','Sí','No mucho','¡Gracias!','¿Qué la mejoraría? (opcional)','Enviar','Gracias, enviado.','Una o dos frases, al menos 10 caracteres.','No funcionó. Inténtalo más tarde.']:
  HI?['क्या यह टूल काम का था?','हाँ','ज़्यादा नहीं','धन्यवाद!','इसे बेहतर क्या बनाएगा? (वैकल्पिक)','भेजें','धन्यवाद, भेज दिया।','एक-दो वाक्य, कम से कम 10 अक्षर।','नहीं हो पाया। बाद में फिर कोशिश करें।']:
  ZH?['这个工具有用吗？','有用','不太有用','谢谢！','怎样能让它更好？（可选）','发送','谢谢，已发送。','写一两句，至少 10 个字符。','发送失败，请稍后再试。']:
  ['Was this tool useful?','Yes','Not really','Thanks!','What would make it better? (optional)','Send','Thanks, sent. It goes to the Lab.','A sentence or two, at least 10 characters.','That didn\'t go through. Please try again later.'];
 var fb=document.createElement('section');fb.className='pk-fb pk-noprint';fb.setAttribute('aria-labelledby','pk-fb-h');
 fb.innerHTML='<div><b id="pk-fb-h"></b><span class="pk-fb-b"><button type="button" data-v="up"><span aria-hidden="true">👍</span> <i></i></button><button type="button" data-v="down"><span aria-hidden="true">👎</span> <i></i></button></span>'+
  '<form class="pk-fb-f" hidden novalidate><label for="pk-fb-t"></label><textarea id="pk-fb-t" rows="3" maxlength="1000"></textarea><button type="submit"></button><p class="pk-fb-m" aria-live="polite"></p></form></div>';
 fb.querySelector('b').textContent=FT[0];var bs=fb.querySelectorAll('.pk-fb-b button');bs[0].querySelector('i').textContent=FT[1];bs[1].querySelector('i').textContent=FT[2];
 var fm=fb.querySelector('form');fm.querySelector('label').textContent=FT[4];fm.querySelector('button').textContent=FT[5];
 var KEY='pk.fb.'+path,t0=Date.now(),vote=null;try{vote=localStorage.getItem(KEY)}catch(e){}
 function voted(v){fb.classList.add('done');bs.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.v===v?'true':'false');x.disabled=true});fb.querySelector('b').textContent=FT[3]}
 if(vote)voted(vote);
 bs.forEach(function(x){x.addEventListener('click',function(){var v=x.dataset.v;count(v);try{localStorage.setItem(KEY,v)}catch(e){}voted(v);fb.querySelector('b').textContent=FT[3];fm.hidden=false;fm.querySelector('textarea').focus()})});
 fm.addEventListener('submit',function(e){e.preventDefault();var t=fm.querySelector('textarea').value.trim(),m=fm.querySelector('.pk-fb-m');
  if(t.length<10){m.textContent=FT[7];return}
  m.textContent='…';var v=null;try{v=localStorage.getItem(KEY)}catch(e){}
  fetch('https://blog.dodhia.co/pk/lab.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind:'tweak',tool:tp,title:'Feedback: '+(v==='down'?'not useful':'useful'),what:t,ms:Math.max(Date.now()-t0,4000)})})
   .then(function(r){if(!r.ok)throw 0;m.textContent=FT[6];fm.querySelector('textarea').disabled=true;fm.querySelector('button').disabled=true})
   .catch(function(){m.textContent=FT[8]});
 });
 var tw3=document.querySelector('.pk-tweak');ft.parentNode.insertBefore(fb,tw3||ft);
}

/* ---------- "Ask Price It Kit" helper (Copilot Studio web chat) ----------
   Shown only once ASK_URL is set to the agent's published web-chat link. */
var ASK_URL='';
if(ASK_URL&&/^https:\/\//.test(ASK_URL)&&!EMB&&!FR&&!ES&&!HI&&!ZH){
 var ab=document.createElement('button');ab.type='button';ab.className='pk-ask-b pk-noprint';ab.innerHTML='<span aria-hidden="true">💬</span> Ask Price It Kit';
 var dl=document.createElement('dialog');dl.className='pk-ask';dl.setAttribute('aria-label','Ask Price It Kit');
 dl.innerHTML='<div class="pk-ask-h"><b>Ask Price It Kit</b><button type="button" aria-label="Close">✕</button></div><p>An AI helper built in Copilot Studio. Answers can be wrong: check them against the tools. Don\'t share personal or company details.</p>';
 b.appendChild(ab);b.appendChild(dl);
 ab.addEventListener('click',function(){if(!dl.querySelector('iframe')){var f=document.createElement('iframe');f.src=ASK_URL;f.title='Ask Price It Kit chat';dl.appendChild(f)}dl.showModal();count('ask')});
 dl.querySelector('.pk-ask-h button').addEventListener('click',function(){dl.close()});
}

/* ---------- click-to-play YouTube player ---------- */
document.addEventListener('click',function(e){
 var f=e.target.closest('.ytf');if(!f)return;
 var w=document.createElement('div');w.className='ytw'+(f.classList.contains('v')?' v':'');
 var fr=document.createElement('iframe');
 fr.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(f.dataset.yt)+'?autoplay=1&rel=0&playsinline=1';
 fr.title=f.dataset.title||'YouTube video';fr.allow='autoplay; encrypted-media; picture-in-picture; fullscreen; web-share';
 fr.setAttribute('allowfullscreen','');fr.referrerPolicy='strict-origin-when-cross-origin';
 w.appendChild(fr);f.replaceWith(w);count('play');
});
window.pkYT=function(v,big){
 var vert=v.kind!=='episode',src=v.thumb?'/img/yt/'+v.id+'.webp':'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';
 var b=document.createElement('button');b.type='button';b.className='ytf'+(vert?' v':'');b.dataset.yt=v.id;b.dataset.title=v.title;
 b.setAttribute('aria-label','Play video: '+v.title);
 var im=document.createElement('img');im.src=src;if(v.thumb)im.onerror=function(){if(/\.webp$/.test(im.src)){im.src='/img/yt/'+v.id+'.jpg';return}im.onerror=null;im.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg'};im.alt='';im.loading=big?'eager':'lazy';im.decoding='async';
 var p=document.createElement('span');p.className='ytp';p.setAttribute('aria-hidden','true');
 b.appendChild(im);b.appendChild(p);return b;
};

/* ---------- "from the channel" on tool pages ---------- */
if(TOOLP.indexOf(tp)>=0&&ft&&!FR&&!ES&&!HI&&!ZH){
 fetch('/videos/videos.json').then(function(r){return r.ok?r.json():null}).then(function(d){
  if(!d)return;var ep=d.items.filter(function(v){return v.kind==='episode'})[0];if(!ep)return;
  var box=document.createElement('section');box.className='pk-watch pk-noprint';box.setAttribute('aria-label','From the channel');
  box.innerHTML='<div><span></span><span><small>Watch a real build</small><b></b><a href="/videos/">More videos →</a></span></div>';
  box.querySelector('span').appendChild(window.pkYT(ep));box.querySelector('b').textContent=ep.title;
  var tw=document.querySelector('.pk-tweak');ft.parentNode.insertBefore(box,tw||ft);
 }).catch(function(){});
}

/* ---------- print header ---------- */
var ph=document.createElement('div');ph.className='pk-print-head';
ph.innerHTML='<span></span><span></span>';ph.firstChild.textContent='Price It Kit · '+document.title.split(/[:|·]/)[0].trim();
ph.lastChild.textContent=new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})+' · priceitkit.com'+path;
b.insertBefore(ph,b.firstChild);

/* ---------- scroll reveal ---------- */
var rv=document.querySelectorAll('[data-reveal]');
if(rv.length&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('pk-in');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px'});
 rv.forEach(function(x){io.observe(x)});
}else rv.forEach(function(x){x.classList.add('pk-in')});

/* ---------- count-up for big numbers (used by the newer tools) ---------- */
window.pkCount=function(el,to,fmt){fmt=fmt||function(v){return Math.round(v).toLocaleString()};
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=fmt(to);return}
 var from=+el.dataset.v||0,t0=performance.now(),dur=650;el.dataset.v=to;
 (function step(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=fmt(from+(to-from)*e);if(k<1)requestAnimationFrame(step)})(t0)};

/* ---------- embedded on another site ---------- */
var EMB=d.classList.contains('pk-embed');
if(EMB){var cr=document.createElement('a');cr.className='pk-credit';cr.href=location.origin+path;cr.target='_blank';cr.rel='noopener';
 cr.innerHTML='<span class="pk-dot"></span>Made with <b>Price It Kit</b> · free tools for Copilot ↗';b.appendChild(cr)}

/* ---------- The Signal blog banner (every page) ---------- */
if(!EMB&&ft){
 var BT=FR?['Le blog','The Signal : des articles chaque semaine sur Copilot Studio et Power Platform.','Lire le blog']:ES?['El blog','The Signal: artículos cada semana sobre Copilot Studio y Power Platform.','Leer el blog']:HI?['ब्लॉग','The Signal: Copilot Studio और Power Platform पर हर हफ़्ते लेख।','ब्लॉग पढ़ें']:ZH?['博客','The Signal：每周关于 Copilot Studio 和 Power Platform 的文章。','阅读博客']:['Every Monday on LinkedIn','The Signal newsletter: one real Copilot Studio build a week, where it broke and what it really costs to run. Free to subscribe.','Subscribe on LinkedIn'];
 var EN=!(FR||ES||HI||ZH);
 var bl=document.createElement('a');bl.className='pk-blogban pk-noprint';bl.href=EN?'https://www.linkedin.com/newsletters/ai-this-month-7530151324554813440/':'https://blog.dodhia.co/?utm_source=priceitkit&utm_medium=banner';if(EN){bl.target='_blank';bl.rel='noopener'}
 bl.innerHTML='<span class="pk-bb-ic" aria-hidden="true">✍️</span><span class="pk-bb-t"><small></small><b></b></span><span class="pk-bb-btn"></span>';
 bl.querySelector('small').textContent=BT[0];bl.querySelector('b').textContent=BT[1];bl.querySelector('.pk-bb-btn').textContent=BT[2]+' →';
 ft.parentNode.insertBefore(bl,ft);
}

/* ---------- newsletter sign-up ---------- */
var NEWS=['/','/lab/','/whats-new/','/guides/','/videos/','/showcase/'].concat(TOOLP);
if(!EMB&&!FR&&!ES&&!HI&&!ZH&&(NEWS.indexOf(tp)>=0||/^\/guides\//.test(path))&&ft){
 var nw=document.createElement('section');nw.className='pk-news pk-noprint';nw.setAttribute('aria-labelledby','pk-news-h');
 nw.innerHTML='<div><div><b id="pk-news-h">Get new tools by email</b><span>Price It Kit monthly, on the 1st: new free tools, what\'s coming next, Copilot news in plain English and one tip. Unsubscribe in one click.</span></div>'+
  '<form novalidate><label class="pk-vh" for="pk-news-e">Email address</label><input id="pk-news-e" type="email" name="email" autocomplete="email" placeholder="you@work.com" required><button type="submit">Sign me up</button></form><p class="pk-news-m" aria-live="polite"></p></div>';
 var tw2=document.querySelector('.pk-watch')||document.querySelector('.pk-tweak');ft.parentNode.insertBefore(nw,tw2||ft);
 nw.querySelector('form').addEventListener('submit',function(e){e.preventDefault();
  var em=nw.querySelector('input').value.trim(),msg=nw.querySelector('.pk-news-m');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){msg.textContent='That email doesn\'t look right.';return}
  var fd=new FormData();fd.append('email',em);fd.append('list','pk');msg.textContent='Signing you up…';
  fetch('https://blog.dodhia.co/subscribe.php',{method:'POST',body:fd}).then(function(r){if(!r.ok)throw 0;msg.textContent='You\'re in. Check your inbox for a welcome email.';nw.querySelector('form').reset()})
   .catch(function(){msg.innerHTML='That didn\'t work. <a href="https://blog.dodhia.co/newsletter/pk/">Sign up here instead</a>.'});
 });
}

/* ---------- installable app and offline use ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:'&&!EMB){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}

/* ---------- anonymous visit counter ---------- */
function count(ev){
 if(location.hostname!=='priceitkit.com'&&location.hostname!=='www.priceitkit.com')return;
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 try{fetch('https://blog.dodhia.co/pk/hit.php',{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify({p:path,e:ev||'view'})})}catch(e){}
}
window.pkCount.track=count;

/* ---------- Microsoft Clarity (usage analytics, cookie-free) ----------
   Only on priceitkit.com, never in embeds, never with Do Not Track / Global Privacy Control.
   Consent is set to "denied" before Clarity loads, so it sets no cookies and keeps nothing between visits. */
var CLARITY_ID='zrqou4wvf6'; /* Clarity project "Price It Kit" (separate from The Signal's) */
if(CLARITY_ID&&!EMB&&/(^|\.)priceitkit\.com$/.test(location.hostname)&&!(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)){
 b.setAttribute('data-clarity-mask','True'); /* hide all page text and typed answers from recordings */
 (function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
  c[a]('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
  t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
 })(window,document,'clarity','script',CLARITY_ID);
 try{window.clarity('set','site','priceitkit')}catch(e){}
}

/* ---------- "Go deeper with Microsoft": links each tool to Microsoft's own official tool ---------- */
(function(){
 if(d.classList.contains('pk-embed')||FR||ES||HI||ZH)return;
 var L='https://learn.microsoft.com/microsoft-copilot-studio/';
 var M={
  '/agent/':[['Agent usage estimator',L+'agent-usage-estimator'],['FastTrack Agents Cost Calculator','https://microsoft.github.io/FastTrack/r/agents-cost-calculator/']],
  '/copilot/':[['Microsoft Copilot Dashboard','https://learn.microsoft.com/viva/insights/org-team-insights/copilot-dashboard'],['Copilot Scenario Library','https://adoption.microsoft.com/copilot-scenario-library/']],
  '/worth/':[['Agent usage estimator',L+'agent-usage-estimator'],['Copilot Studio Kit: Agent Value',L+'guidance/kit-overview']],
  '/tracker/':[['Copilot Studio Kit: Conversation KPIs and Agent Value',L+'guidance/kit-overview'],['Microsoft Copilot Dashboard','https://learn.microsoft.com/viva/insights/org-team-insights/copilot-dashboard']],
  '/burn/':[['Copilot Credits and billing rates',L+'requirements-messages-management'],['Agent usage estimator',L+'agent-usage-estimator']],
  '/testpack/':[['Agent evaluation in Copilot Studio',L+'analytics-agent-evaluation-intro'],['Copilot Studio Kit test automation',L+'guidance/kit-test-capabilities']],
  '/health/':[['Copilot Studio Kit: Agent Review Tool',L+'guidance/kit-overview'],['Copilot Studio security and governance',L+'guidance/sec-gov-intro']],
  '/instructions/':[['Copilot Studio Kit: Agent Review Tool',L+'guidance/kit-overview'],['Agent evaluation in Copilot Studio',L+'analytics-agent-evaluation-intro']],
  '/clashes/':[['Copilot Studio Kit: Agent Review Tool',L+'guidance/kit-overview'],['Agent evaluation in Copilot Studio',L+'analytics-agent-evaluation-intro']],
  '/knowledge/':[['Knowledge sources summary',L+'knowledge-copilot-studio']],
  '/topic-writer/':[['Orchestrate agent behavior with generative AI',L+'advanced-generative-actions']],
  '/go-live/':[['Copilot Studio security and governance',L+'security-and-governance'],['Publish and deploy your agent',L+'publication-fundamentals-publish-channels']],
  '/picker/':[['Copilot Scenario Library','https://adoption.microsoft.com/copilot-scenario-library/']],
  '/agent-card/':[['Copilot Studio security and governance',L+'guidance/sec-gov-intro'],['Copilot Studio Kit: Compliance Hub',L+'guidance/kit-overview']]
 };
 var links=M[path];if(!links)return;
 var box=document.createElement('aside');box.className='pk-deeper';box.setAttribute('aria-labelledby','pk-deeper-h');
 box.innerHTML='<div><h2 id="pk-deeper-h">Go deeper with Microsoft</h2><p>This tool gives you a quick, plain-English answer. Microsoft’s own tools go further:</p><ul>'+
  links.map(function(l){return '<li><a href="'+l[1]+'" target="_blank" rel="noopener">'+l[0]+' <span aria-hidden="true">↗</span><span class="pk-sr"> (opens Microsoft’s site)</span></a></li>'}).join('')+'</ul></div>';
 var foot=document.querySelector('body > footer')||document.querySelector('footer');
 if(foot)foot.parentNode.insertBefore(box,foot);else if(main)main.appendChild(box);
})();
count();if(EMB)count('embed');
})();
