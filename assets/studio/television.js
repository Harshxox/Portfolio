/* The visor is a separate texture in local 3D coordinates. The television
   advances only when visible and uploads a new frame only while tuning. */
(function (host) {
  'use strict';
  const W=512,H=320,DELAY=1.1,END=1.36,FPS=24;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function blend(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
  function portrait(source){
    const canvas=document.createElement('canvas');
    canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    // Reuse the silhouette of the portrait from the original home page.
    const outline=new Path2D('M0 384 Q26 375 41 365 Q57 358 88 351 L147 329 Q162 321 179 305 L181 281 Q167 257 163 237 Q147 244 144 193 Q141 164 147 161 L141 138 Q133 123 136 108 L132 110 L138 97 Q133 88 139 74 L143 79 Q140 68 148 60 L151 66 Q150 47 164 48 Q165 42 179 40 Q199 13 224 14 Q264 15 278 26 Q306 32 327 51 Q352 66 354 111 Q354 129 343 152 L344 167 Q356 157 351 193 Q345 247 328 239 Q322 247 314 265 L315 297 Q329 315 351 325 Q393 334 409 341 L466 362 L500 377 L500 510 H0Z');
    const sky=ctx.createRadialGradient(239,166,28,249,172,248);
    sky.addColorStop(0,'#73cdff');sky.addColorStop(.58,'#356bec');sky.addColorStop(1,'#0d2166');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate(W/2-245*.735,18);ctx.scale(.735,.735);
    ctx.clip(outline);ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,0,0,500,500);ctx.restore();
    const pixels=ctx.getImageData(0,0,W,H).data;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=4*(y*W+x);
      const u=x/W-.5,v=y/H-.5;
      const edge=1-.43*(u*u+v*v);
      const line=edge*(.955+.045*Math.cos(y*Math.PI*.46));
      const grey=(pixels[i]*.3+pixels[i+1]*.55+pixels[i+2]*.15);
      pixels[i]=(pixels[i]*.84+grey*.115)*line;
      pixels[i+1]=(pixels[i+1]*.93+grey*.09)*line+3;
      pixels[i+2]=(pixels[i+2]*.938+grey*.16)*line+10;
    }
    return pixels;
  }
  // Small, low-contrast snow, a travelling sync band and a short horizontal
  // tear before the two colour channels converge. No full-screen flashing.
  function tune(out,photo,t,frame){
    if(t>=END){out.set(photo);return}
    let seed=1773+frame*7733;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const lock=blend(.38,1.22,t);
    const roll=.59*(1-blend(.47,.98,t));
    const strength=1-blend(.49,END,t);
    const noise=(.32+.68*blend(0,.14,t))*(1-blend(.44,1.16,t));
    const drift=Math.round(roll*H);
    const separation=Math.round(6*strength);
    const center=(t*1.24+.14)%1;
    for(let y=0;y<H;y++){
      const distance=Math.abs(y/H-center);
      const band=Math.max(0,1-distance*11);
      const tear=band*band;
      const phase=Math.sin(y*.168+t*32)*3+Math.sin(y*.046+t*12)*4;
      const dx=Math.round(strength*(phase+tear*(26+random()*30)+(random()-.5)*5));
      const sourceY=(y+drift)%H;
      const row=4*sourceY*W;
      const striation=(random()-.5)*29+Math.sin(y*1.57)*11;
      const brightness=(.64+.36*blend(0,.115,t))*(1-.21*band);
      const mix=clamp(noise+tear*strength*.43);
      let grain=0;
      for(let x=0;x<W;x++){
        const at=(y*W+x)*4;
        if(!(x&1))grain=(random()+random()-1)*137;
        const snow=(99+grain+striation+tear*66)*brightness;
        const ix=Math.min(W-1-separation,Math.max(separation,x+dx));
        const from=row+ix*4;
        const pic=(1-mix)*(.3+.7*lock);
        out[at]=photo[from+separation*4]*pic+snow*mix*.89;
        out[at+1]=photo[from+1]*pic+snow*mix;
        out[at+2]=photo[from+2-separation*4]*pic+snow*mix*1.06;
        out[at+3]=255;
      }
    }
  }

  host.visorTV=function(onLoad){
    const img=new Image();
    const frame={width:W,height:H,pixels:new Uint8ClampedArray(W*H*4),version:0};
    let image=null,clock=-DELAY,last=-1,smiling=false;
    img.onload=()=>{
      try{image=portrait(img)}catch{return}
      onLoad();
    };
    img.src='assets/images/harshdeep.webp';
    return {
      get running(){return image&&!smiling&&clock<END},
      get showing(){return !!image&&!smiling&&clock>=END},
      get loaded(){return !!image},
      replay(still){smiling=false;clock=still?END:-DELAY;last=-1},
      toggle(still){
        if(smiling){smiling=false;clock=still?END:0}
        else if(clock<END)clock=END;
        else smiling=true;
        last=-1;
      },
      advance(dt,still){
        if(!image||smiling)return null;
        clock=still?END:Math.min(END,clock+dt);
        if(clock<0)return null;
        const index=clock>=END?Math.ceil(END*FPS):Math.floor(clock*FPS);
        if(index!==last){
          tune(frame.pixels,image,clock,index);
          last=index;frame.version++;
        }
        return frame;
      }
    };
  };
})(window);
