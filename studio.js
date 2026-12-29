/* Animation and input are independent of the project catalogue and navigation. */
(()=>{
  'use strict';
  const doc=document.documentElement;
  const stage=document.querySelector('.studio');
  const canvas=stage.querySelector('canvas');
  const poster=stage.querySelector('.poster');
  const controls=stage.querySelector('.model-controls');
  const buttons=[...stage.querySelectorAll('.models button')];
  const reset=stage.querySelector('.reset-view');
  const motion=stage.querySelector('.motion');
  const link=stage.querySelector('.scene-info a');
  const state=stage.querySelector('#scene-state');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover: hover) and (pointer:fine)');
  const saver=navigator.connection?.saveData;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const names=['Robot assistant','ErgoCare wristband concept','Conceptual retrieval pipeline'];
  const targets=['','#ergocare','#rag'];
  const captions=['','Explore ErgoCare AI','Read the retrieval study'];
  const models=[];
  const atlas=new Image();
  const faceButton=stage.querySelector('.screen-switch');
  const tv=window.visorTV?.(requestDraw);
  const backup=stage.querySelector('.visor-backup');
  const portraitAlt=poster.alt;
  let firstFrame=true;
  let currentFace='';
  function syncFace(){
    const face=scene||!tv?.loaded||!renderer?'':tv.showing?'photo':tv.running?'tuning':'smile';
    if(currentFace===face)return;
    currentFace=face;
    stage.classList.toggle('show-smile',face==='smile');
    faceButton.hidden=!face;
    if(!face)return;
    faceButton.textContent=face==='photo'?'Show robot face':face==='tuning'?'Skip intro':'Show portrait';
    canvas.setAttribute('aria-label',face==='photo'?'3D robot displaying Harshdeep Sharma’s portrait':'3D robot assistant');
  }
  function changeFace(){
    if(scene!==0)return;
    if(tv?.loaded)tv.toggle(paused);
    if(!paused)wave=1.4;
    requestDraw();
  }
  faceButton.onclick=changeFace;
  let renderer,paused=reduced.matches||!!saver,visible=false,scene=0;
  let t=.4,raf=0,last=0,previous=0,wave=0,angle=0,pitch=0,speed=0;
  let mouseX=0,mouseY=0,lookX=0,lookY=0,held=null,dirty=true,transitionStart=0;
  let sizeFactor=1,slowFrames=0;
  try{paused=paused||localStorage.getItem('hs-motion')==='off'}catch{}
  function setMotion(value,persist=false){
    paused=value;
    doc.toggleAttribute('data-still',paused);
    motion.title=paused?'Play animations':'Pause animations';
    motion.setAttribute('aria-label',motion.title);
    if(persist)try{localStorage.setItem('hs-motion',paused?'off':'on')}catch{}
    if(paused){
      speed=wave=transitionStart=0;
      document.getAnimations().filter(a=>a.id==='studio-enter').forEach(a=>a.cancel());
      document.querySelectorAll('.art').forEach(clearTilt);
    }
    last=0;requestDraw();
  }
  function ready(){return visible&&!document.hidden&&!document.querySelector('dialog[open]')}
  function requestDraw(){
    dirty=true;
    if(!raf&&ready()&&renderer)raf=requestAnimationFrame(draw);
  }
  function cancel(){
    if(raf)cancelAnimationFrame(raf);
    raf=last=0;
  }
  function resize(){
    if(!renderer)return;
    const rect=canvas.getBoundingClientRect();
    const dpr=clamp(devicePixelRatio||1,1.25,2);
    const width=Math.max(2,Math.round(Math.min(renderer.hardware?1190:560,rect.width*dpr)*sizeFactor));
    if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*954/1080)}
    requestDraw();
  }
  function draw(now){
    raf=0;
    if(!renderer||!ready())return;
    // Leave the CSS portrait in place while the photo decodes, or if it fails.
    if(!scene&&!tv?.loaded)return;
    if(!stage.classList.contains('interactive')){
      stage.classList.add('interactive');
      canvas.tabIndex=0;
      canvas.removeAttribute('aria-hidden');
    }
    const hardware=renderer.hardware;
    const interval=hardware?(fine.matches?15:31):40;
    if(!dirty&&now-last<interval){raf=requestAnimationFrame(draw);return}
    let elapsed=last?clamp((now-last)/1000,0,.33):0;
    if(firstFrame&&!scene){
      // If loading was slow, join the fallback where it left off.
      const intro=backup.getAnimations?.().find(a=>a.animationName==='visor-on');
      elapsed=(intro?.currentTime||0)/1000;
    }
    firstFrame=false;
    const signal=scene===0&&tv?tv.advance(elapsed,paused):null;
    syncFace();
    const dt=last?clamp((now-last)*.001,0,.064):0;
    last=now;
    const moving=!paused&&(hardware||(!scene&&tv?.running)||wave>0||Math.abs(speed)>.06||transitionStart>0);
    if(moving){
      if(!held){
        angle+=speed*dt;speed*=Math.exp(-dt*5);
        if(Math.abs(speed)<.055)speed=0;
      }
      t+=dt;
      wave=Math.max(0,wave-dt);
      const easing=1-Math.exp(-dt*7);
      lookX+=(mouseX-lookX)*easing;lookY+=(mouseY-lookY)*easing;
    }
    const amount=wave?Math.sin(Math.PI*wave/1.4):0;
    let scale=1-Math.min(.075,Math.abs(pitch)*.23)-Math.abs(Math.sin(angle))*.04;
    let spin=0;
    if(transitionStart){
      const progress=clamp((now-transitionStart)/480,0,1),e=(1-progress)**3;
      scale*=1-.13*e;
      spin=-.84*e;
      if(progress===1)transitionStart=0;
    }
    // Poster rendering is sharper than redrawing at the software buffer size.
    if(!signal&&!hardware&&!moving&&!held&&!angle&&!pitch&&poster.complete&&poster.naturalWidth){
      stage.classList.remove('rendered');dirty=false;return;
    }
    const start=performance.now();
    try{
      const model=models[scene]||(models[scene]=window.studioScene(scene));
      const meshes=model.pose(t,angle+spin,pitch,lookX,lookY,amount,scale);
      renderer.draw(meshes,signal);
    }catch{usePoster();return}
    if(!stage.classList.contains('rendered'))stage.classList.add('rendered');
    if(moving)stage.style.setProperty('--spread',(1-.095*Math.sin(1.82*t)).toFixed(3));
    // Adapt a slow device's render buffer, never the layout or text resolution.
    if((hardware && previous&&now-previous>44&&!dirty)||(!hardware&&performance.now()-start>39))slowFrames++;
    else slowFrames=Math.max(0,slowFrames-1);
    if(slowFrames>8&&sizeFactor>.64){sizeFactor*=.8;slowFrames=0;resize()}
    previous=now;
    dirty=false;
    if(moving&&!raf)raf=requestAnimationFrame(draw);

  }
  function usePoster(){
    cancel();renderer=null;
    stage.classList.remove('interactive','rendered','show-smile');
    stage.classList.add('no-spin');
    canvas.tabIndex=-1;
    canvas.setAttribute('aria-hidden','true');
    syncFace();
  }
  function initialize(){
    try{
      renderer=window.studioRenderer(canvas,atlas);
      if(!renderer)throw Error('Renderer unavailable');
      stage.classList.toggle('software',!renderer.hardware);
      stage.classList.remove('no-spin');
      resize();
    }catch{usePoster()}
  }
  function home(){
    angle=pitch=speed=mouseX=mouseY=lookX=lookY=0;
    stage.classList.remove('turned');reset.hidden=true;requestDraw();
  }
  function turned(){
    stage.classList.add('turned');reset.hidden=false;
  }
  function choose(i){
    firstFrame=false;
    if(i===0)tv?.replay(paused);
    if(scene===i){home();if(i===0&&!paused)wave=1.4;return}
    scene=i;
    poster.src='assets/studio/scene-'+i+'.webp';
    poster.alt=i?names[i]:portraitAlt;
    canvas.setAttribute('aria-label',names[i]+', interactive 3D model');
    syncFace();
    stage.dataset.scene=String(i);
    if(!i&&!tv?.loaded){stage.classList.remove('rendered','interactive');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true')}
    buttons.forEach((b,index)=>b.setAttribute('aria-pressed',String(index===scene)));
    link.hidden=!i;
    stage.querySelector('.hint').lastChild.textContent=i===0?' Drag to rotate':' Concept model';
    if(i)link.href=targets[i];else link.removeAttribute('href');
    link.querySelector('span').textContent=captions[i];
    state.textContent=names[i];
    home();wave=0;transitionStart=paused?0:performance.now();
    requestDraw();
  }
  // Project and research entries have a shareable route back to their model.
  const modelRoutes=['#studio-robot','#studio-ergocare','#studio-retrieval'];
  function readRoute(){
    const i=modelRoutes.indexOf(location.hash);
    if(i<0)return;
    if(i!==scene)choose(i);
    requestAnimationFrame(()=>{
      if(document.querySelector('dialog[open]'))return;
      stage.scrollIntoView({block:'center'});
      buttons[i].focus({preventScroll:true});
    });
  }
  window.addEventListener('hashchange',readRoute);
  controls.hidden=false;
  readRoute();
  buttons.forEach((b,i)=>b.onclick=()=>{
    choose(i);
    if(modelRoutes.includes(location.hash))history.replaceState(null,'',modelRoutes[i]);
  });
  reset.onclick=()=>{home();canvas.focus({preventScroll:true})};
  motion.onclick=()=>setMotion(!paused,true);
  reduced.addEventListener('change',()=>setMotion(reduced.matches));
  function dragEnd(e){
    if(!held||held.id!==e.pointerId)return;
    if(!held.moved&&e.type==='pointerup'){
      if(scene===0){speed=0;changeFace()}
      else{angle+=.35;turned()}
    }
    if(e.type==='pointercancel'||e.timeStamp-held.time>85||paused)speed=0;
    held=null;
    stage.classList.remove('dragging');requestDraw();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!renderer||held||e.button!==0||!e.isPrimary)return;
    held={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,moved:false};
    speed=transitionStart=0;
    canvas.setPointerCapture(e.pointerId);
    stage.classList.add('dragging');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!held||held.id!==e.pointerId)return;
    const x=e.clientX-held.x,y=e.clientY-held.y;
    if(!held.moved&&Math.hypot(x,y)<4)return;
    held.moved=true;
    const unit=5.6/canvas.clientWidth;
    angle+=x*unit;
    if(e.pointerType!=='touch')pitch=clamp(pitch+y*unit*.6,-.44,.44);
    speed=paused?0:clamp(x*unit*1000/Math.max(10,e.timeStamp-held.time),-5,5);
    held.x=e.clientX;held.y=e.clientY;held.time=e.timeStamp;
    turned();requestDraw();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,dragEnd);
  document.querySelector('.hero').addEventListener('pointermove',e=>{
    if(paused||held||!renderer?.hardware||e.pointerType!=='mouse'||!visible)return;
    const b=canvas.getBoundingClientRect();
    mouseX=clamp(2*(e.clientX-b.left)/b.width-1,-1,1);
    mouseY=clamp(2*(e.clientY-b.top)/b.height-1,-1,1);
  });
  document.querySelector('.hero').addEventListener('pointerleave',()=>{mouseX=mouseY=0});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home')home();
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){angle+=e.key==='ArrowRight'?.28:-.28;turned()}
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){pitch=clamp(pitch+(e.key==='ArrowDown'?.12:-.12),-.44,.44);turned()}
    else if(e.key==='Enter'&&!scene)changeFace();
    else return;
    speed=0;e.preventDefault();requestDraw();
  });
  const visibility=()=>{if(ready()){last=previous=0;requestDraw()}else cancel()};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}).observe(canvas);
  new ResizeObserver(resize).observe(stage);
  new MutationObserver(visibility).observe(document.getElementById('detail'),{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',visibility);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();usePoster();
  });
  canvas.addEventListener('webglcontextrestored',initialize);
  poster.addEventListener('load',requestDraw);
  atlas.onload=initialize;
  atlas.onerror=usePoster;
  atlas.src='assets/studio/studio.webp';
  setMotion(paused);

  function clearTilt(art){
    for(const key of ['--tx','--ty','--sx','--sy'])art.style.removeProperty(key);
  }
  document.querySelectorAll('.project a').forEach(a=>{
    const art=a.querySelector('.art');
    a.addEventListener('pointermove',e=>{
      if(paused||!fine.matches||e.pointerType!=='mouse')return;
      const b=art.getBoundingClientRect();
      const x=clamp((e.clientX-b.left)/b.width,0,1),y=clamp((e.clientY-b.top)/b.height,0,1);
      art.style.setProperty('--tx',(0.5-y)*12+'deg');
      art.style.setProperty('--ty',(x-.5)*14+'deg');
      art.style.setProperty('--sx',x*100+'%');art.style.setProperty('--sy',y*100+'%');
    });
    a.addEventListener('pointerleave',()=>clearTilt(art));
  });
  if(!paused){
    const observer=new IntersectionObserver(observations=>{
      for(const item of observations)if(item.isIntersecting){
        const el=item.target;
        observer.unobserve(el);
        if(!paused&&el.getBoundingClientRect().top>60&&el.animate){
          const anim=el.animate([{opacity:.4,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{
            duration:510,delay:el.matches('.project')?[...el.parentNode.children].indexOf(el)*65:0,
            easing:'cubic-bezier(.24,.75,.22,1)',fill:'backwards'});
          anim.id='studio-enter';
        }
      }
    },{threshold:.06});
    document.querySelectorAll('.project,.block .section-top,.bio,.gallery figure,#articles').forEach(el=>observer.observe(el));
  }
})();
