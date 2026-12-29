/* Original parametric meshes. Coordinate system: Y up, camera looking down -Z.
   The identical geometry drives the GPU renderer and the static previews. */
(function (host) {
  'use strict';
  const {PI, sin, cos, abs, sqrt, hypot, pow, sign} = Math;
  const TAU = PI * 2, I = [0,0,0], Y = [PI/2,0,0], X = [0,PI/2,0];
  const white=0, ink=1, blue=2, steel=3, rubber=4, light=5, mint=6, slate=7;
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const signedPow=(v,p)=>abs(v)<1e-8?0:sign(v)*pow(abs(v),p);
  const unit=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]};

  // Local transforms are rigid except for uniform scaling and an eye blink.
  function matrix([x,y,z],[a,b,c],k=1){
    const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);
    return [k*C*E,k*C*F,-k*D,0, k*(B*D*E-A*F),k*(B*D*F+A*E),k*B*C,0,
      k*(A*D*E+B*F),k*(A*D*F-B*E),k*A*C,0, x,y,z,1];
  }
  function mul(a,b){
    const m=[];
    for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)
      m[i+j]=a[j]*b[i]+a[j+4]*b[i+1]+a[j+8]*b[i+2]+a[j+12]*b[i+3];
    return m;
  }
  function surface(n,m,sample){
    const data=[],indices=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      data.push(...sample(i/n,j/m));
      if(i<n&&j<m){
        const a=i+j*(n+1),b=a+n+1;
        indices.push(a,a+1,b,b,a+1,b+1);
      }
    }
    return {v:new Float32Array(data),f:new Uint16Array(indices)};
  }
  function makeScene(id){
    const meshes=[],groups=[],cache=new Map();
    function group(parent,p=I,r=I){
      const obj={parent,p:[...p],r:[...r],s:1,blink:1};
      groups.push(obj);return obj;
    }
    function add(parent,key,build,p,r,mat){
      if(!cache.has(key))cache.set(key,build());
      const obj=group(parent,p,r);
      obj.geo=cache.get(key);obj.mat=mat;obj.brightness=1;meshes.push(obj);return obj;
    }
    // Superellipsoid exponents allow curved housings, round discs and lenses.
    function form(parent,p,d,mat,e=1,r=I,shadow=0,steps=0){
      const [rx,ry,rz]=d;
      const [h,v]=Array.isArray(e)?e:[e,e];
      const n=steps||(Math.max(...d)>.85?48:Math.max(...d)>.27?28:16);
      const m=Math.max(10,n/2);
      return add(parent,[...d,h,v,shadow,n].join(','),()=>surface(n,m,(u,w)=>{
        const a=(u-.5)*TAU,b=(w-.5)*PI;
        const co=cos(b),cx=sin(a),cz=cos(a),cy=sin(b);
        const x=signedPow(cx,h)*signedPow(co,v),y=signedPow(cy,v),z=signedPow(cz,h)*signedPow(co,v);
        const normal=unit(signedPow(cx,2-h)*signedPow(co,2-v)/rx,signedPow(cy,2-v)/ry,signedPow(cz,2-h)*signedPow(co,2-v)/rz);
        let ao=1;
        if(shadow===1)ao=1-.32*clamp((y-.12)*1.3)-.20*clamp((-y-.55)*2);
        if(shadow===2)ao=1-.32*clamp((-y-.42)*1.7);
        if(shadow===3)ao=1-.32*clamp((.15-z)*1.3);
        if(shadow===4)ao=1-.35*clamp((y+.3)*1.2);
        return [rx*x,ry*y,rz*z,...normal,ao];
      }),p,r,mat);
    }
    function ball(g,p,s,m){return form(g,p,[s,s,s],m)}
    function disc(g,p,radius,half,mat,r=I){
      return form(g,p,[radius,half,radius],mat,[1,.24],r,0,radius>.2?40:20);
    }
    function ring(g,p,major,minor,mat,r=I){
      return add(g,'r'+[major,minor],()=>surface(major>.3?48:24,12,(u,v)=>{
        const a=TAU*u,b=TAU*v,d=major+minor*cos(b);
        return [cos(a)*d,sin(a)*d,minor*sin(b),cos(a)*cos(b),sin(a)*cos(b),sin(b),1];
      }),p,r,mat);
    }
    function rod(g,a,b,r,mat){
      const [x,y,z]=b.map((q,i)=>q-a[i]);
      const mid=b.map((q,i)=>(q+a[i])/2);
      return form(g,mid,[r,hypot(x,y,z)/2+.001,r],mat,[1,.2],
        [Math.atan2(z,hypot(x,y)),0,-Math.atan2(x,y)],0,12);
    }
    function path(g,points,r,mat){
      points.forEach((p,i)=>{if(i)rod(g,points[i-1],p,r,mat);ball(g,p,r,mat)});
    }
    const root=group(null);
    let animate;
    if(id===0){
      const bot=group(root,[-.12,-.04,0]);
      const head=group(bot,[0,.66,0]);
      form(head,I,[1.59,1.085,1.05],white,.67,I,2,64);
      form(head,[0,0,-.22],[1.596,1.091,.032],steel,[.69,.68],I,0,48);
      // Face gasket, blue inset rim and curved smoked glass.
      form(head,[0,-.015,.704],[1.475,.946,.419],steel,.60,I,0,64);
      form(head,[0,-.015,.752],[1.443,.919,.424],rubber,.60,I,0,64);
      form(head,[0,-.015,.79],[1.413,.889,.426],ink,.63,I,0,64).visor=true;
      const eyes=group(head,[0,.09,1.215]);
      for(const s of [-1,1]){
        form(eyes,[s*.555,0,-.004],[.118,.257,.046],light,[1,.70],[0,s*.052,0],0,28).expression=true;
        for(let j=0;j<3;j++)form(head,[s*(.865+j*.065),-.23,1.188-j*.007],[.014,.044,.014],blue,.8,[0,0,-.33]).expression=true;
        const ear=group(head,[s*1.546,-.01,0],[0,0,-s*PI/2]);
        disc(ear,[0,0,0],.548,.102,rubber);
        disc(ear,[0,.092,0],.528,.08,steel);
        disc(ear,[0,.185,0],.505,.125,blue);
        disc(ear,[0,.302,0],.403,.048,ink);
        ring(ear,[0,.353,0],.356,.015,light,Y);
        disc(ear,[0,.353,0],.304,.037,slate);
        for(let i=-1;i<=1;i++)form(ear,[i*.093,.39,0],[.023,.012,i===0?.158:.096],rubber,.65);
      }
      const smile=[];
      for(let i=-5;i<=5;i++)smile.push([i*.045,-.338+.11*(i/5)**2,1.207]);
      const mouth=meshes.length;
      path(head,smile,.031,light);
      for(const piece of meshes.slice(mouth))piece.expression=true;
      const antenna=group(head,[.73,.88,-.15],[0,0,-.34]);
      disc(antenna,[0,.075,0],.163,.095,steel);
      disc(antenna,[0,.16,0],.112,.07,rubber);
      rod(antenna,[0,.14,0],[0,.64,0],.045,steel);
      ball(antenna,[0,.64,0],.173,blue);
      ring(antenna,[0,.625,0],.171,.009,light,Y);
      // Rear service port.
      disc(head,[0,0,-1.05],.272,.035,steel,Y);
      disc(head,[0,0,-1.08],.235,.038,blue,Y);
      for(let i=-2;i<=2;i++)form(head,[i*.115,-.63,-.94],[.025,.086,.026],rubber,.56);
      const torso=group(bot,[0,-1.07,0]);
      disc(torso,[0,.67,0],.51,.18,rubber);
      ring(torso,[0,.57,0],.515,.026,light,Y);
      form(torso,I,[1,.793,.733],white,.8,I,1,48);
      disc(torso,[0,-.68,0],.57,.106,blue);
      disc(torso,[0,-.77,0],.454,.071,ink);
      ring(torso,[0,-.83,0],.325,.035,light,Y);
      // Raised HS monogram.
      const mark=group(torso,[-.027,.008,.738]);
      const stroke=(x1,y1,x2,y2)=>rod(mark,[x1,y1,0],[x2,y2,0],.034,blue);
      stroke(-.253,-.143,-.253,.143);stroke(-.092,-.143,-.092,.143);stroke(-.25,.002,-.10,.002);
      path(mark,[[.176,.091,0],[.136,.127,0],[.054,.127,0],[.012,.091,0],[.012,.048,0],[.051,.016,0],[.151,-.014,0],[.186,-.05,0],[.186,-.092,0],[.146,-.124,0],[.049,-.124,0],[.011,-.094,0]],.033,blue);
      ball(mark,[.292,-.098,0],.039,ink);
      for(let i=-1;i<=1;i++)form(torso,[i*.097,-.439,.658],[.026,.023,.02],i===0?light:steel);
      const left=group(bot,[-1.1,-.78,0]);
      ball(left,I,.277,ink);
      disc(left,[0,-.124,0],.288,.105,blue);
      form(left,[0,-.56,0],[.348,.566,.397],white,.88,I,4,32);
      disc(left,[0,-1.025,0],.18,.051,steel);
      const arm=group(bot,[1.06,-.925,.01]);
      ball(arm,I,.274,ink);
      rod(arm,[.08,-.032,0],[.69,-.258,.13],.182,blue);
      form(arm,[.45,-.179,.10],[.446,.262,.29],white,.8,[0,-.18,-.334]);
      const wrist=group(arm,[.832,-.19,.19]);
      ball(wrist,I,.23,rubber);
      const hand=group(wrist,[0,.1,0]);
      disc(hand,[0,.026,0],.243,.104,blue);
      form(hand,[0,.354,0],[.39,.384,.227],white,.76,I,2,32);
      disc(hand,[0,.345,.209],.175,.031,steel,Y);
      disc(hand,[0,.345,.236],.135,.022,blue,Y);
      ring(hand,[0,.345,.258],.091,.009,light);
      for(let i=-1;i<=1;i++){
        const finger=group(hand,[i*.229,.565,0],[0,0,-i*.175]);
        ball(finger,[0,.072,0],.108,rubber);
        form(finger,[0,i===0?.317:.259,0],[.117,i===0?.266:.215,.131],white,.78,I,2,24);
      }
      form(hand,[-.377,.396,.057],[.125,.244,.148],white,.83,[.28,0,.76]);
      // Independently floating hardware details.
      const cube=group(root,[-2.15,1.58,-.25]);
      form(cube,I,[.28,.28,.28],blue,.32);
      for(const s of [-1,1])path(cube,[[s*.08,.091,.285],[s*.173,0,.285],[s*.08,-.091,.285]],.021,white);
      const orbit=group(root,[-2.18,-.85,.27]);
      ring(orbit,I,.292,.085,blue);
      const small=ball(root,[2.31,1.386,-.04],.132,steel);
      animate=(t,dx,dy,wave)=>{
        bot.p[1]=.02+.073*sin(t*1.82);bot.r[1]=-.23+.045*sin(t*.86);
        bot.r[0]=.074;bot.r[2]=-.027;
        head.r=[-.01+dy*.16+.033*cos(t*1.45),-.045+dx*.28,.069+.026*sin(t*1.7)+.08*wave];
        const blink=(t+2.5)%4.7;
        eyes.blink=1-.91*Math.exp(-((blink-.24)**2)/.0036);
        eyes.p[0]=.036*dx;eyes.p[1]=.09-.028*dy;
        left.r[2]=-.46+.09*cos(t*1.7);left.r[0]=-.18+.12*sin(t*1.6);
        wrist.r[2]=-.43+.078*sin(t*1.65)+.315*wave*sin(t*12);
        wrist.r[1]=.14;wrist.r[0]=.06;
        arm.r[2]=.055*cos(1.7*t)+wave*.165;
        cube.r=[.45+.12*sin(t),.52+.3*sin(.67*t),.3+.09*sin(.91*t)];
        cube.p[1]=1.62+.085*cos(t*1.4);
        orbit.r=[.37+.22*sin(t*.9),-.94+.18*sin(t),.53];orbit.p[1]=-.947+.13*sin(1.38*t);
        small.p[1]=1.36+.16*cos(t*1.43);
      };
    }
    if(id===1){
      const band=group(root,[0,0,-.44]);
      // Continuous curved silicone strap on the YZ plane.
      add(band,'strap',()=>surface(96,24,(u,v)=>{
        const a=TAU*u,b=TAU*v,r=signedPow(sin(b),.32);
        const n=unit(signedPow(cos(b),1.68)/.72,sin(a)*signedPow(sin(b),1.68)/.121,cos(a)*signedPow(sin(b),1.68)/.121);
        return [.72*signedPow(cos(b),.32),(1.93+.121*r)*sin(a),(1.29+.121*r)*cos(a),...n,.82+.18*r];
      }),I,I,blue);
      for(let i=-4;i<=4;i++){
        const a=i*.166;
        form(band,[0,2.054*sin(a),-1.414*cos(a)],[.22,.065,.023],ink,.58,[a,0,0]);
      }
      for(const s of [-1,1]){
        for(let j=0;j<5;j++){
          const a=s*(.70+j*.103);
          form(band,[0,2.044*sin(a),1.409*cos(a)],[.615,.024,.025],slate,[.55,.7],[-a,0,0]);
        }
      }
      const dial=group(band,[0,0,1.252]);
      form(dial,I,[.963,1.14,.32],steel,.38,I,0,56);
      form(dial,[0,0,.123],[.944,1.123,.315],slate,.39,I,0,56);
      form(dial,[0,0,.232],[.886,1.059,.269],ink,.388,I,0,56);
      disc(dial,[.983,.336,.075],.157,.079,steel,[0,0,-PI/2]);
      disc(dial,[1.055,.336,.075],.115,.019,blue,[0,0,-PI/2]);
      form(dial,[.95,-.231,0],[.052,.21,.078],rubber,.6);
      const signal=group(dial,[0,-.096,.504]);
      path(signal,[[-.71,0,0],[-.41,0,0],[-.29,.114,0],[-.165,-.131,0],[.012,.345,0],[.151,-.279,0],[.293,.087,0],[.39,0,0],[.7,0,0]],.022,light);
      const heart=group(dial,[0,.52,.501]);
      for(const s of [-1,1])form(heart,[s*.083,0,0],[.116,.2,.035],mint,.85,[0,0,-s*.79]);
      for(let i=-3;i<=3;i++)form(dial,[i*.125,-.68,.5],[.044,.032,.014],i>1?slate:light,.65);
      const float=group(root,[-1.94,1.27,0],[.35,-.48,.4]);ring(float,I,.27,.084,steel);
      ball(root,[1.935,-.86,.11],.141,blue);
      animate=(t,dx,dy)=>{
        band.r=[.18+dy*.15+.058*cos(t),-.53+dx*.27+.08*sin(t),-.234];
        band.p[1]=.072*sin(1.78*t);float.p[1]=1.27+.09*sin(t);
        heart.s=1+.16*pow(Math.max(0,sin(t*5.3)),6);
      };
    }
    if(id===2){
      const core=group(root);
      const plates=[];
      for(let i=0;i<3;i++){
        const slab=group(core,[0,.85*(i-1),0]);plates.push(slab);
        form(slab,I,[1.5,.173,1.5],i===1?blue:white,[.235,.49],I,0,48);
        form(slab,[0,-.1,0],[1.456,.099,1.456],i===1?light:steel,[.238,.42],I,0,48);
        form(slab,[0,.159,0],[1.36,.03,1.36],i===1?ink:slate,[.22,.55],I,0,48);
        for(let j=0;j<4;j++)form(slab,[-.94+.166*j,0,1.498],[.049,.042,.019],i===1?light:blue,.55);
        for(let j=0;j<5;j++)form(slab,[1.5,0,j*.19-.48],[.012,.023,.068],ink,.42);
        for(let j=0;j<5;j++)rod(slab,[-1.17,.203,j*.4-.8],[1.12,.203,j*.4-.8],.009,steel);
      }
      const points=[[-.97,.35,-.69],[.23,.37,-.94],[.98,.37,-.27],[.73,.36,.79],[-.47,.32,.87],[-.96,.34,.1],[0,.83,.04]];
      for(let i=0;i<6;i++){
        const p=points[i];
        rod(plates[2],p,points[6],.025,light);
        rod(plates[2],p,points[(i+1)%6],.016,blue);
        ball(plates[2],p,.143,i%2===0?blue:steel);
      }
      const node=ball(plates[2],points[6],.29,blue);
      const halo=ring(plates[2],points[6],.387,.022,light,Y);
      const signals=[];
      for(let i=0;i<6;i++)signals.push(ball(plates[2],[...points[i]],.053,mint));
      animate=(t,dx,dy)=>{
        core.r=[.45+.12*dy,-.64+.25*dx+.12*sin(.68*t),-.05];
        core.p[1]=-.24+.043*cos(1.4*t);
        plates.forEach((slab,i)=>slab.p[1]=(.77+.075*sin(1.4*t))*(i-1));
        node.s=1+.09*sin(3*t);halo.r=[1.15,.3,.22*sin(2*t)];
        signals.forEach((s,i)=>{const a=(t*.54+i*.333)%1;s.p=points[i].map((v,j)=>v+(points[6][j]-v)*a)});
      };
    }
    return {meshes,pose(t=0,yaw=0,tilt=0,dx=0,dy=0,wave=0,scale=1){
      root.r=[tilt,yaw,0];root.s=scale;
      animate(t,dx,dy,wave);
      for(const g of groups){
        const m=matrix(g.p,g.r,g.s);
        if(g.blink!==1){m[4]*=g.blink;m[5]*=g.blink;m[6]*=g.blink}
        g.world=g.parent?mul(g.parent.world,m):m;
      }
      return meshes;
    }};
  }
  host.studioScene=makeScene;
})(typeof module==='object'?module.exports:window);

