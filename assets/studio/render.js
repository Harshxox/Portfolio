/* Mesh renderer for the portfolio studio. No third-party runtime. */
(function(host) {
  'use strict';
  function gpu(canvas,atlas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false});
    if(!gl)return null;
    const program=gl.createProgram();
    function shader(type,source){
      const s=gl.createShader(type);
      gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER,`
      precision highp float;
      attribute vec3 pos,normal;
      attribute float shade;
      varying mediump vec3 panel;
      uniform mat4 model;
      uniform float aspect;
      varying vec3 N;
      varying float ao;
      void main(){
        vec3 p=(model*vec4(pos,1.)).xyz;
        float h=1.0-p.z/12.;
        gl_Position=vec4(p.x/3.025,p.y*aspect/3.025,-p.z/6.,h);
        N=normalize(mat3(model)*normal);
        ao=shade;
        panel=pos/vec3(1.413,.889,.426);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 N;
      varying float ao;
      uniform sampler2D materials;
      uniform sampler2D television;
      uniform bool broadcast;
      varying mediump vec3 panel;
      uniform float material;
      void main(){
        vec2 xy=normalize(N).xy*vec2(.5,-.5)+.5;
        vec2 uv=(xy*191.+.5)/192.;
        uv.y=(uv.y+material)/8.;
        vec3 color=texture2D(materials,uv).rgb*ao;
        if(broadcast){
          vec2 p=panel.xy;
          vec2 screen=.5+vec2(.5,-.5)*p*(1.+.032*dot(p,p));
          vec3 signal=texture2D(television,screen).rgb;
          // Retain the outer rim and studio reflections on top of the video.
          float glass=smoothstep(.54,.789,panel.z);
          color=mix(color,signal*.96+color*.45,glass);
        }
        gl_FragColor=vec4(color,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const model=gl.getUniformLocation(program,'model'),mat=gl.getUniformLocation(program,'material');
    const aspect=gl.getUniformLocation(program,'aspect');
    const xyz=gl.getAttribLocation(program,'pos'),nor=gl.getAttribLocation(program,'normal'),shade=gl.getAttribLocation(program,'shade');
    for(const n of [xyz,nor,shade])gl.enableVertexAttribArray(n);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    const broadcast=gl.getUniformLocation(program,'broadcast');
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.uniform1i(gl.getUniformLocation(program,'television'),1);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    let uploaded=-1;
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
    gl.clearColor(0,0,0,0);
    const cache=new WeakMap();
    function buffer(target,data){
      const b=gl.createBuffer();
      gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);
      return b;
    }
    return {hardware:true,draw(meshes,tv){
      if(tv&&tv.version!==uploaded){
        const data=new Uint8Array(tv.pixels.buffer);
        if(uploaded<0)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,tv.width,tv.height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
        else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,tv.width,tv.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
        uploaded=tv.version;
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(aspect,canvas.width/canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      for(const part of meshes){
        if(tv&&part.expression)continue;
        if(tv&&part.visor)gl.uniform1i(broadcast,1);
        const geom=part.geo;
        if(!cache.has(geom))cache.set(geom,[buffer(gl.ARRAY_BUFFER,geom.v),buffer(gl.ELEMENT_ARRAY_BUFFER,geom.f)]);
        const [v,f]=cache.get(geom);
        gl.bindBuffer(gl.ARRAY_BUFFER,v);
        gl.vertexAttribPointer(xyz,3,gl.FLOAT,false,28,0);
        gl.vertexAttribPointer(nor,3,gl.FLOAT,false,28,12);
        gl.vertexAttribPointer(shade,1,gl.FLOAT,false,28,24);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,f);
        gl.uniformMatrix4fv(model,false,part.world);
        gl.uniform1f(mat,part.mat);
        gl.drawElements(gl.TRIANGLES,geom.f.length,gl.UNSIGNED_SHORT,0);
        if(tv&&part.visor)gl.uniform1i(broadcast,0);
      }
    }};
  }
  // Software depth buffer for devices without WebGL, used during interaction only.
  function cpu(canvas,atlas){
    const temp=document.createElement('canvas');
    const D=temp.width=atlas.naturalWidth;
    temp.height=atlas.naturalHeight;
    const tc=temp.getContext('2d'),context=canvas.getContext('2d');
    tc.drawImage(atlas,0,0);
    const pixels=tc.getImageData(0,0,D,D*8).data,tex=new Uint8Array(D*D*24);
    for(let i=0;i<pixels.length;i+=4){
      const j=i*.75;
      tex[j]=pixels[i];tex[j+1]=pixels[i+1];tex[j+2]=pixels[i+2];
    }
    let frame,depth;
    return {hardware:false,draw(meshes,tv){
      const {width:w,height:h}=canvas;
      if(!frame||w!==frame.width||h!==frame.height){
        frame=context.createImageData(w,h);depth=new Float32Array(w*h);
      }
      paint(frame.data,depth,w,h,meshes,tex,D,tv);
      context.putImageData(frame,0,0);
    }};
  }
  host.studioRenderer=(canvas,atlas)=>gpu(canvas,atlas)||cpu(canvas,atlas);
// Software rendering with matching perspective, depth test and material sampling.
function paint(pixels,depth,W,H,meshes,tex,D,tv){
  pixels.fill(0);depth.fill(-100);
  const focal=W/6.05;
  for(const m of meshes){
    if(tv&&m.expression)continue;
    const screen=tv&&m.visor;
    const a=m.world,{v,f}=m.geo;
    const l=v.length,coords=m.xy||(m.xy=new Float32Array(l));
    for(let i=0;i<l;i+=7){
      let x=v[i],y=v[i+1],z=v[i+2];
      let px=x*a[0]+y*a[4]+z*a[8]+a[12],py=x*a[1]+y*a[5]+z*a[9]+a[13],pz=x*a[2]+y*a[6]+z*a[10]+a[14];
      let w=focal/(1-pz/12);
      coords[i]=W/2+px*w;coords[i+1]=H/2-py*w;coords[i+2]=pz;
      x=v[i+3];y=v[i+4];z=v[i+5];
      let nx=x*a[0]+y*a[4]+z*a[8],ny=x*a[1]+y*a[5]+z*a[9],nz=x*a[2]+y*a[6]+z*a[10];
      const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
      coords[i+3]=nx*inv;coords[i+4]=ny*inv;coords[i+5]=nz*inv;coords[i+6]=v[i+6];
    }
    for(let i=0;i<f.length;i+=3){
      const a=f[i]*7,b=f[i+1]*7,c=f[i+2]*7;
      const ax=coords[a],ay=coords[a+1],bx=coords[b],by=coords[b+1],cx=coords[c],cy=coords[c+1];
      const px=bx-ax,py=by-ay,qx=cx-ax,qy=cy-ay;
      const det=px*qy-py*qx;
      if(det>=-.0000001)continue;
      const minX=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),maxX=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
      const minY=Math.max(0,Math.ceil(Math.min(ay,by,cy))),maxY=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
        const B=((x-ax)*qy-(y-ay)*qx)/det,C=((y-ay)*px-(x-ax)*py)/det,A=1-B-C;
        if(A<-.0001||B<-.0001||C<-.0001)continue;
        const z=A*coords[a+2]+B*coords[b+2]+C*coords[c+2],i=y*W+x;
        if(z<=depth[i])continue;
        depth[i]=z;
        const nx=A*coords[a+3]+B*coords[b+3]+C*coords[c+3],ny=A*coords[a+4]+B*coords[b+4]+C*coords[c+4],nz=A*coords[a+5]+B*coords[b+5]+C*coords[c+5];
        const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
        const tx=Math.round((D-1)*(.5+.5*nx*inv)),ty=Math.round((D-1)*(.5-.5*ny*inv));
        const j=(m.mat*D*D+ty*D+tx)*3,k=i*4;
        const ao=(A*coords[a+6]+B*coords[b+6]+C*coords[c+6]);
        pixels[k]=tex[j]*ao;pixels[k+1]=tex[j+1]*ao;pixels[k+2]=tex[j+2]*ao;pixels[k+3]=255;
        if(screen){
          // Interpolate in visor coordinates, independent of the head pose.
          const u=(A*v[a]+B*v[b]+C*v[c])/1.413;
          const vY=(A*v[a+1]+B*v[b+1]+C*v[c+1])/.889;
          const vZ=(A*v[a+2]+B*v[b+2]+C*v[c+2])/.426;
          const edge=Math.min(1,Math.max(0,(vZ-.54)/.249));
          const glass=edge*edge*(3-2*edge);
          const curve=.5+.016*(u*u+vY*vY);
          const x0=Math.min(tv.width-1,Math.max(0,Math.floor(tv.width*(.5+curve*u))));
          const y0=Math.min(tv.height-1,Math.max(0,Math.floor(tv.height*(.5-curve*vY))));
          const base=4*(y0*tv.width+x0);
          for(let i=0;i<3;i++)pixels[k+i]=pixels[k+i]*(1-.55*glass)+tv.pixels[base+i]*.96*glass;
        }
      }
    }
  }
}

})(window);
