'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const external = (url, label) => '<a class="textlink" target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' '+icon("ne")+'</a>';
const github = "https://github.com/Harshxox/";
const mail = "harshdeep21sep2000@gmail.com";
const assets = "assets/images/";
const number = i => String(i+1).padStart(2,'0');
const tags = text => '<div class="tags">'+text.split(', ').map(t=>'<span>'+t+'</span>').join('')+'</div>';
const linkTo = (entry, label) => '<a class="textlink" href="#'+entry.id+'">'+label+' '+icon("next")+'</a>';
const links = entry => '<div class="links">'+[
  entry.repo && external(github+entry.repo,entry.label || "View on GitHub"),
  entry.link && external(entry.link,entry.label),
  entry.demo && external(entry.demo,"Watch demo"),
  entry.event && external(entry.event,"Hackathon"),
  entry.id==='ergocare' && linkTo({id:'studio-ergocare'},"View 3D concept"),
  entry.id==='rag' && linkTo({id:'studio-retrieval'},"View 3D illustration"),
  !entry.repo && !entry.link && external("mailto:"+mail+"?subject="+encodeURIComponent(entry.title),"Ask about this work")
].filter(Boolean).join('')+'</div>';

const artwork = {
  ergocare:'<div class="art ergo"><img width="1080" height="675" src="assets/images/ergo.webp" alt=""><img width="420" height="909" src="assets/images/mobile.webp" alt=""></div>',
  intentlock:'<div class="art intent"><div class="terminal"><div class="bar"><i></i><i></i><i></i><small>intent.yaml</small></div><div class="lines"><b>agent</b>: <em>report_helper</em><br><b>policy</b>:<br>  <b>allow</b>: [read, summarize]<br>  <b>deny</b>:  [network.write]</div><span>✓ &nbsp;Policy verified</span></div></div>',
  agora:'<div class="art agora"><img width="1060" height="665" src="assets/images/agora.webp" alt=""></div>'
};
$('#featured').innerHTML = projects.slice(0,3).map(p =>
  '<div class="project"><a href="#'+p.id+'"><div aria-hidden="true">'+artwork[p.id]+'</div><h3>'+p.title+icon('ne')+'</h3></a><p>'+p.intro+'</p>'+tags(p.tools)+'</div>'
).join('');

let category = "All";
const choices=["All","AI/ML","Software","Hardware","Vision","Data"];
$('#tabs').innerHTML=choices.map(t=>'<button aria-pressed="'+(t===category)+'">'+t+'</button>').join('');
$('#project-count').textContent='('+projects.length+')';
function listProjects(){
  const query=$('#query').value.trim().toLowerCase();
  const matches=projects.filter(p=>(category==='All'||p.type.includes(category))&&
    [p.title,p.type,p.intro,p.tools,...p.story].join(' ').toLowerCase().includes(query));
  $('#results').innerHTML=matches.map(p=>'<a class="row" href="#'+p.id+'"><strong>'+p.title+'</strong><span>'+p.tools+'</span>'+icon('ne')+'</a>').join('') ||
    '<div class="empty">No projects match these filters. <button class="textlink" id="reset">Clear filters</button></div>';
}
$('#tabs').addEventListener('click',e=>{
  if(!e.target.matches('button'))return;
  category=e.target.textContent;
  $$('#tabs button').forEach(b=>b.setAttribute("aria-pressed",String(b===e.target)));
  listProjects();
});
$('#query').addEventListener("input",listProjects);
$('#results').addEventListener('click',e=>{
  if(e.target.id==='reset'){$('#query').value='';$('#tabs button').click();$('#query').focus()}
});
listProjects();
const recording=$('#papers [data-recording]');
$('#papers').innerHTML=papers.map((p,i)=>
  '<details class="paper" id="'+p.id+'" '+(i===0?'open':'')+'><summary><small>'+number(i)+'</small><div><span class="mono">'+p.status+'</span><h3>'+p.title+'</h3><p>'+p.meta+'</p></div>'+icon('plus')+'</summary><div class="abstract"><p>'+p.body+'</p>'+links(p)+'</div></details>'
).join('');
// Keep the original Drive link usable without JS. Load the player only on request.
if(recording){
  const paper=document.getElementById(recording.dataset.recording);
  const player=document.createElement('div');
  player.id=paper.id+'-recording';
  player.className='presentation';
  player.hidden=true;
  const watch=document.createElement('button');
  watch.type='button';
  watch.className='btn blue watch';
  watch.setAttribute('aria-controls',player.id);
  const preview=new URL(recording.href);
  preview.pathname=preview.pathname.replace(/\/view$/, '/preview');
  preview.search='';
  recording.innerHTML='Open in Google Drive '+icon('ne');
  function showVideo(open){
    watch.setAttribute('aria-expanded',String(open));
    watch.innerHTML=open?icon('plus')+'Close video':'<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3.5v17L20 12Z"/></svg>Watch presentation';
    player.hidden=!open;
    player.replaceChildren();
    if(!open)return;
    const video=document.createElement('iframe');
    video.title=paper.querySelector('h3').textContent+' — conference presentation';
    video.allowFullscreen=true;
    video.src=preview.href;
    player.append(video,recording);
    player.scrollIntoView({block:'nearest'});
  }
  watch.onclick=()=>showVideo(player.hidden);
  paper.addEventListener('toggle',()=>{if(!paper.open&&!player.hidden)showVideo(false)});
  paper.querySelector('.links').prepend(watch);
  paper.querySelector('.abstract').append(player);
  showVideo(false);
}
$('#jobs').innerHTML=jobs.map(([time,org,role,desc,id])=>
  '<div class="job"><span class="mono">'+time+'</span><div><h3>'+org+'</h3><strong>'+role+'</strong></div><div><p>'+desc+'</p>'+(id?linkTo({id},id==='industry'?'Related research':'View project'):'')+'</div></div>'
).join('');
function rows(data){
  return data.map(([name,body,url])=>'<div class="entry"><h3>'+(url?'<a href="'+url+'">'+name+' '+icon(url[0]==='#'?'next':'ne')+'</a>':name)+'</h3><p>'+body+'</p></div>').join('');
}
$('#stack').innerHTML=rows(skills);
$('#courses').innerHTML=rows(courses);
$('#honors').innerHTML=rows(honors);
let shot=0;
function photo(step){
  shot=(shot+step+photos.length)%photos.length;
  const [file,caption,description,position]=photos[shot];
  const img=$('#stage');
  img.src=assets+file;img.alt=description;img.style.objectPosition=position;
  $('#caption').textContent=caption;
}
photo(0);
$('#prev').onclick=()=>photo(-1);
$('#next').onclick=()=>photo(1);
$('#articles').innerHTML=notes.map((n,i)=>'<a class="row" href="#note-'+(i+1)+'"><strong>'+n.title+'</strong><span>'+n.topic.split(' / ')[0]+'</span>'+icon('ne')+'</a>').join('');

// Fragment URLs allow project and article links to be shared and opened with Back.
const dialog=$('#detail');
let opener=null;
function showDetail(){
  const id=location.hash.slice(1);
  const p=projects.find(p=>p.id===id);
  const n=/^note-[1-9][0-9]*$/.test(id)?notes[Number(id.slice(5))-1]:null;
  if(!p&&!n){
    if(dialog.open)dialog.close();
    const target=document.getElementById(id==='blog'?'writing':id);
    if(target?.matches('details'))target.open=true;
    if(target && (id==='blog'||target.matches('details')))target.scrollIntoView();
    return;
  }
  let body='';
  if(p){
    body='<div class="mono">'+p.type+'</div><h2 id="detail-title">'+p.title+'</h2>'+tags(p.tools)+
      '<p class="lead">'+p.intro+'</p>'+p.story.map(t=>'<p>'+t+'</p>').join('')+links(p);
    if(p.id==='agriscan')body+='<figure><img src="assets/images/agri.webp" alt="Simulated leaf and an example heatmap"><figcaption>Illustrative input and Grad-CAM overlay</figcaption></figure>';
    if(p.id==='fire')body+='<img src="assets/images/journey-ev.jpg" alt="Presenting our battery project">';
    if(p.id==='ergocare'||p.id==='agora')body+='<img src="assets/images/'+(p.id==='agora'?'agora':'ergo')+'.webp" alt="'+p.title+' interface">';
  } else {
    body='<div class="mono">'+n.topic+'</div><h2 id="detail-title">'+n.title+'</h2>'+
      (['note-4','note-5'].includes(id)?'<img src="assets/images/radar-chart.png" alt="Personal assessment of theoretical and current AI capabilities">':'')+n.body.map(t=>'<p>'+t+'</p>').join('');
  }
  $('#body').innerHTML=body;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function closeDetail(){
  if(history.state?.detail){history.back();return}
  const anchor=location.hash.startsWith('#note-')?'#writing':'#projects';
  history.replaceState(null,'',anchor);dialog.close();$(anchor).scrollIntoView();
}
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDetail()});
dialog.addEventListener('close',()=>{if(opener?.isConnected)opener.focus({preventScroll:true});opener=null});
dialog.addEventListener('click',e=>{if(e.target===dialog)closeDetail()});
$('#close').onclick=closeDetail;
function menu(show){
  $('#nav').classList.toggle('shown',show);
  $('#menu').setAttribute("aria-expanded",String(show));
  $('#menu').setAttribute("aria-label",show?"Close navigation":"Open navigation");
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('shown'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#nav').classList.contains('shown')){menu(false);$('#menu').focus()}
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#menu'))menu(false);
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const id=a.hash.slice(1);
  if(projects.some(p=>p.id===id)||id.startsWith('note-')){
    e.preventDefault();opener=a;
    history.pushState({detail:true},'',a.hash);showDetail();
  }else if(document.getElementById(id)?.matches('details'))document.getElementById(id).open=true;
});
window.addEventListener('popstate',showDetail);
window.addEventListener('hashchange',showDetail);
showDetail();
const navItems=$$('#nav a');
function syncNav(){
  const active=navItems.filter(a=>$(a.hash).getBoundingClientRect().top<150).at(-1)||navItems[0];
  navItems.forEach(a=>{if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
syncNav();window.addEventListener('scroll',syncNav,{passive:true});
function theme(){
  const dark=document.documentElement.dataset.theme==='dark';
  $('#theme').setAttribute('aria-pressed',String(dark));
  $('meta[name="theme-color"]').content=dark?'#111317':'#fbfbf8';
}
$('#theme').onclick=()=>{
  const root=document.documentElement;
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem("hs-theme",root.dataset.theme)}catch{}
  theme();
};
theme();
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(mail);$('#copied').textContent='Copied'}
  catch{const s=window.getSelection();s.selectAllChildren($('.email a'));$('#copied').textContent='Select Copy'}
  setTimeout(()=>$('#copied').textContent='',2400);
};
$$('a[href^="https://"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
