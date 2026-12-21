/* Which saved answers each page may share. */
window.PK_KEYS=function(p){
 var c=p.match(/^\/copilot\/(fr|es|hi|zh)(\.html)?$/);
 if(c)return['copilot-be-v4-'+c[1]];
 if(/^\/agent\/(fr|es)(\.html)?$/.test(p))return['agentbill.v1','agentbill.v1.m','agentbill.v1.w'];
 return({'/copilot/':['copilot-be-v4-en'],'/copilot/index.html':['copilot-be-v4-en'],
  '/agent/':['agentbill.v1','agentbill.v1.m','agentbill.v1.w'],
  '/worth/':['worth.v1','worth.v1.m','agentbill.v1.result'],
  '/picker/':['picker.v1'],'/testpack/':['testpack.v1'],'/tracker/':['pik.tracker.v1'],
  '/agent-card/':['pk-agent-card-v1'],'/charity/':['pik.charity'],
  '/instructions/':['pk.instr.v1'],'/clashes/':['pk.clash.v1'],'/burn/':['pk.burn.v1'],'/case/':['case.v1','worth.v1','agentbill.v1.result'],'/knowledge/':['pk.know.v1'],'/go-live/':['pk.golive.v1'],'/topic-writer/':['pk.topicw.v1']})[p]||[];
};
/* Runs first, in <head>: applies display settings before paint, and unpacks a shared result link.
   A shared link looks like /agent/#pk=<compressed answers>. Only this page's own keys are accepted.
   The person's own saved answers are backed up so they can go back to them. */
(function(){
 var d=document.documentElement;d.classList.add('pk-js');
 if(/[?&]embed=1\b/.test(location.search)){d.classList.add('pk-embed')}
 try{var t=localStorage.getItem('pk.theme');if(t==='light'||t==='dark')d.dataset.theme=t;
  if(localStorage.getItem('pk.contrast')==='more')d.dataset.contrast='more'}catch(e){}
 var h=location.hash;if(h.indexOf('#pk=')!==0||!window.DecompressionStream)return;
 var keys=window.PK_KEYS(location.pathname);if(!keys.length)return clean();
 d.style.visibility='hidden';
 try{
  var b=atob(h.slice(4).replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);
  for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().then(function(txt){
   var o=JSON.parse(txt),bk={},n=0;
   keys.forEach(function(k){if(typeof o[k]==='string'&&o[k].length<200000){bk[k]=localStorage.getItem(k);localStorage.setItem(k,o[k]);n++}});
   if(n)sessionStorage.setItem('pk.shared',JSON.stringify(bk));
   location.replace(location.pathname+location.search);
  }).catch(function(){d.style.visibility='';clean()});
 }catch(e){d.style.visibility='';clean()}
 function clean(){history.replaceState(null,'',location.pathname+location.search)}
})();
