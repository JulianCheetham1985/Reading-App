/* Current-bundle Ridge Rally presentation hook. No physics or scoring changes. */
window.RQ_RALLY = (() => {
  function mount({THREE:T,scene,renderer,track,groundAt,rider,root,quality}) {
    if(new URLSearchParams(location.search).get('look')==='original')return;
    if(scene.userData.rqRally)return;scene.userData.rqRally=true;
  const low=quality==='low';
  renderer.toneMappingExposure=1.05;
  scene.traverse(o=>{
    if(o.isHemisphereLight){o.color.set('#eaf8ff');o.groundColor.set('#d9a47a');o.intensity=1.83}
    if(o.isDirectionalLight){o.color.set('#ffdfb3');o.intensity=3.15}
  });
  const sea=scene.userData.sea,sky=scene.userData.sky.material;
  const t={value:0},reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const old=scene.onBeforeRender;
  scene.onBeforeRender=function(...args){old?.apply(this,args);t.value=reduced?0:performance.now()*.001};
  scene.fog.color.set('#d9d6c6');scene.fog.near=88;scene.fog.far=843;
  scene.add(new T.HemisphereLight('#e2f6ff','#dbc0ab',1.05));
  const fill=new T.DirectionalLight('#daedff',1.3);
  fill.position.set(85,27,75);scene.add(fill);
  sky.uniforms.top.value.set('#3a6997');sky.uniforms.mid.value.set('#9acbe0');
  sky.uniforms.hor.value.set('#ffe0ac');
  const noise=`
float rnd(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2d(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);}
`;
  sky.fragmentShader=noise+sky.fragmentShader.replace('smoothstep(0.0, -0.1, h)','1.-smoothstep(-.08,0.,h)').replace('gl_FragColor = vec4(c, 1.0);',`
    vec2 cloud=d.xz/(max(.0,d.y)+.075)*.86;
    float vapor=.55*noise2d(cloud)+.27*noise2d(cloud*2.55)+.13*noise2d(cloud*6.7)+.05*noise2d(cloud*18.);
    vec3 bank=mix(vec3(.47,.58,.69),vec3(1.,.95,.79),smoothstep(.44,.79,vapor));
    c=mix(c,bank,.88*smoothstep(.45,.68,vapor)*smoothstep(.01,.11,h));
    gl_FragColor=vec4(c,1.);
  `);
  // A world-aligned ambient occlusion atlas for trees, posts and track furniture.
  const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=768;
  const pen=atlas.getContext('2d');
  pen.fillStyle='#fff';pen.fillRect(0,0,1024,768);
  function stamp(x,z,w,h,density){
    pen.save();pen.translate(512+x*1.5,384+z*1.5);pen.scale(w*1.5,h*1.5);
    const g=pen.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(0,0,0,'+density+')');g.addColorStop(1,'rgba(0,0,0,0)');
    pen.fillStyle=g;pen.fillRect(-1,-1,2,2);pen.restore();
  }
  const matrix=new T.Matrix4(),point=new T.Vector3();
  for(const o of scene.children){
    if(!o.isInstancedMesh)continue;
    o.geometry.computeBoundingBox();
    const high=o.geometry.boundingBox.max.y;
    if(high<.8||high>18)continue;
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix);point.setFromMatrixPosition(matrix);
      const wide=matrix.getMaxScaleOnAxis()*Math.min(high*.70,5);
      stamp(point.x,point.z,wide,wide*.83,high>4?.68:.34);
      if(high>4)stamp(point.x+wide*.33,point.z-wide*.30,wide*1.4,wide,.38);
    }
  }
  const grid=track.at(0,{});
  for(let side of [-1,1])stamp(grid.x+side*10.25*grid.rx,grid.z+side*10.25*grid.rz,2.1,2.1,.81);
  const shade=new T.CanvasTexture(atlas);
  shade.flipY=false;
  const bikes=scene.userData.bikes||[];
  const wheels=new Float32Array(16);
  const originalRender=scene.onBeforeRender;
  scene.onBeforeRender=function(...args){
    originalRender.apply(this,args);
    for(let i=0;i<bikes.length;i++){
      const {k,state}=bikes[i],p=k.g.position;
      const altitude=state.air?Math.max(0,p.y-track.at(state.dist,{}).h):0;
      wheels[4*i]=p.x;wheels[4*i+1]=p.z;
      wheels[4*i+2]=k.g.rotation.y;wheels[4*i+3]=1/(1+.51*altitude);
    }
  };
  const dispose=renderer.dispose.bind(renderer);
  renderer.dispose=()=>{shade.dispose();scene.userData.bikes=null;dispose();};
  function texture(mat,key,code){
    mat.customProgramCacheKey=()=>key;
    mat.onBeforeCompile=s=>{
      s.uniforms.uT=t;s.uniforms.riders={value:wheels};s.uniforms.occlusion={value:shade};
      s.vertexShader='varying vec3 vLand;\n'+s.vertexShader.replace('#include <project_vertex>','vLand=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
      s.fragmentShader=noise+'uniform vec4 riders[4];uniform sampler2D occlusion;varying vec3 vLand;uniform float uT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 p=vLand.xz;\n'+code);
    };
  }
  sea.material.transparent=false;sea.material.opacity=1;sea.material.roughness=.63;sea.material.metalness=.04;
  texture(sea.material,'ridge-firth',`
    float a=noise2d(p*vec2(.14,.45)+vec2(-.11,.25)*uT);
    float b=noise2d(p*vec2(.71,2.2)-vec2(.17,.64)*uT);
    float swell=noise2d(p*.057+uT*.04);
    float sparkle=smoothstep(.68,.83,b)*smoothstep(.42,.91,a);
    vec3 ocean=mix(vec3(.009,.074,.14),vec3(.018,.31,.33),.34*a+.63*swell);
    ocean+=vec3(.08,.15,.18)*b*.28+sparkle*.46*vec3(.69,.64,.58);
    diffuseColor.rgb=ocean;
  `);
  const land=scene.children.filter(o=>o.isMesh&&o.material?.vertexColors&&!o.isInstancedMesh);
  const soil=land.find(o=>o.geometry.index&&o.geometry.attributes.position.count>6000);
  const road=land.find(o=>!o.geometry.index&&o.material.roughness===.96);
  const occlusion=`
    diffuseColor.rgb*=texture2D(occlusion,p/vec2(682.6667,512.)+.5).r;
  `;
  if(soil){
    // The original material is also used by the player model. Isolate the dirt pass.
    soil.material=soil.material.clone();
    texture(soil.material,'ridge-verge',`
      float bracken=noise2d(.13*p)+.38*noise2d(.5*p);
      vec3 earth=diffuseColor.rgb;
      float side=1.-smoothstep(.3,.89,abs(normalize(cross(dFdx(vLand),dFdy(vLand))).y));
      vec3 clay=mix(vec3(.32,.087,.052),vec3(.79,.38,.17),.41+.24*bracken+.09*sin(vLand.y+bracken));
      diffuseColor.rgb=mix(earth,clay,side*.75)*(.66+.45*bracken+.12*noise2d(1.35*p));
    ${occlusion}
    `);
  }
  if(road)texture(road.material,'ridge-road',`
    float lod=1.-smoothstep(.03,.13,max(length(dFdx(p)),length(dFdy(p))));
    float grit=noise2d(p*8.);
    float gravel=noise2d(p*2.16);
    float worn=.81+.22*noise2d(p*.17)+.16*gravel+lod*((grit-.5)*.26+.17*smoothstep(.81,.96,grit));
    diffuseColor.rgb*=worn;
    ${occlusion}
    for(int i=0;i<4;i++){
      vec4 pose=riders[i]; vec2 rel=p-pose.xy;
      if(dot(rel,rel)>6.)continue;
      vec2 dir=vec2(sin(pose.z),cos(pose.z));
      vec2 q=vec2(dot(rel,dir.yx*vec2(1.,-1.)),dot(rel,dir));
      float spread=1.-smoothstep(.02,1.,length(q/vec2(.72,1.62)));
      float tire=1.-smoothstep(.03,.39,length(vec2(q.x,abs(q.y)-.74)));
      diffuseColor.rgb*=1.-pose.w*min(.84,.54*spread+.62*tire);
    }
  `);
  const tau=Math.PI*2;let seed=8012;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const obj=new T.Object3D();
  function batch(geo,rows){
    const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true,roughness:.93}),rows.length);
    rows.forEach(([x,y,z,rx,ry,rz,c,tilt=0],i)=>{
      obj.position.set(x,y,z);obj.rotation.set(0,r()*6.28,tilt);obj.scale.set(rx,ry,rz);obj.updateMatrix();
      m.setMatrixAt(i,obj.matrix);m.setColorAt(i,new T.Color(c));
    });
    m.computeBoundingSphere();m.receiveShadow=true;scene.add(m);
  }
  const sprigs=[],rocks=[],fins=[];
  for(let j=0;j<(low?780:1850);j++){
    const a=track.at(r()*track.L,{}),side=r()<.5?1:-1,u=(10.25+r()**2*24)*side;
    const x=a.x+u*a.rx,z=a.z+u*a.rz,y=groundAt(x,z);
    if(y<.6||Math.abs(y-a.h)>3.3||track.nearest(x,z,45)[0]<9.8)continue;
    for(let l=0;l<(low?4:7);l++){
      const h=.13+r()**2*.68;
      sprigs.push([x+r()*.52,y+h*.22-.07,z+r()*.5,.052,h,.051,['#c2ae4b','#9b9141','#dba85a','#507443','#879445'][l%5],r()*1.6-.8]);
    }
    if(Math.abs(u)>13&&r()<.27){
      const w=.16+r()**3*1.2;
      rocks.push([x,y-.07,z,w,w*.72,w*.79,['#8e6456','#c68256','#8b7563'][j%3]]);
    }
  }
  // In small staggered groups, eroded fins back the inland half of the course.
  for(let j=0;j<27;j++){
    const X=r()*700-350,Z=-95-r()*210,H=16+r()**2*63;
    for(let k=0;k<(low?4:9);k++){
      const x=X+r()*52-26,z=Z+r()*38-19;
      if(track.nearest(x,z,90)[0]<54)continue;
      const h=(.45+r()*.64)*H,w=6+r()*.27*h,y=groundAt(x,z);
      if(y<3)continue;
      fins.push([x,y-7+h*.38,z,w,h,w*(.56+r()*.49),['#d59361','#b5734e','#c78663','#e2a872'][k%4],.16*r()-.08]);
    }
  }
  batch(new T.ConeGeometry(1,1,4),sprigs);
  batch(new T.IcosahedronGeometry(1,0),rocks);
  // Tail light, number plate and helmet band are attached to the sprung body.
  for(const [i,{k}] of bikes.entries()){
    const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.48});
    const tail=new T.Mesh(new T.BoxGeometry(.153,.054,.05),new T.MeshStandardMaterial({
      color:'#f14420',emissive:'#ec2f0f',emissiveIntensity:.68}));
    tail.position.set(0,1.03,-1.19);tail.rotation.x=-.28;k.body.add(tail);
    const band=new T.Mesh(new T.CylinderGeometry(.207,.208,.053,14),mat(['#143c49','#12464c','#591822','#f7eed9'][i]));
    band.position.set(0,1.883,.14);band.scale.z=1.10;k.body.add(band);
    const jersey=document.createElement('canvas');jersey.width=128;jersey.height=96;
    const c=jersey.getContext('2d');
    c.fillStyle=i?'#fff8dc':'#ffcb65';c.fillRect(0,0,128,96);
    c.font='bold 84px Arial';c.fillStyle='#133245';c.textAlign='center';c.fillText([7,2,9,4][i],64,78);
    const tag=new T.CanvasTexture(jersey);tag.colorSpace=T.SRGBColorSpace;
    const raceID=new T.Mesh(new T.PlaneGeometry(.244,.188),new T.MeshBasicMaterial({map:tag}));
    raceID.rotation.order='XYZ';raceID.rotation.set(.48,Math.PI,0);raceID.position.set(0,1.483,-.300);k.body.add(raceID);
  }
  const profile=new T.CylinderGeometry(.26,1,1,9,6),attr=profile.attributes.position;
  for(let i=0;i<attr.count;i++){
    const y=attr.getY(i),a=Math.atan2(attr.getX(i),attr.getZ(i)),b=1+.08*Math.sin(a*4+y*7)+.06*Math.cos(y*20+a);
    attr.setXYZ(i,b*attr.getX(i)+.14*y,y*(1+.075*Math.sin(2*a)),b*attr.getZ(i));
  }
  profile.computeVertexNormals();batch(profile,fins);
  // Overlapping ridgelines with gullies and a cool aerial perspective.
  for(let layer=0;layer<2;layer++){
    const pos=[],colors=[],index=[],n=low?192:384;
    for(let j=0;j<=n;j++){
      const a=j*tau/n,theta=a+layer*.87;
      const ridge= .48+.19*Math.cos(theta*7)+.12*Math.sin(theta*13)+.06*Math.sin(theta*23)+.04*Math.cos(theta*59)+.016*Math.sin(theta*81);
      const height=layer?44+ridge*123:8+ridge**2*133;
      for(let k=0;k<=7;k++){
        const t=k/7,R=(layer?646:488)-118*t+13*Math.sin(theta*14+t*4)+4*Math.cos(theta*57)+4*Math.cos(theta*33+t*3);
        const y=(1-t)**1.48*height-8*t+3*Math.sin(theta*36+t*6)*Math.sin(t*3.14);
        const b=a+.036*t*Math.cos(theta*12);
        pos.push(R*Math.cos(b),y,R*Math.sin(b));
        const color=new T.Color(layer?'#7087a2':'#645867');
        if(layer)color.lerp(new T.Color('#efe7dd'),Math.min(1,Math.max(0,(y+5*Math.cos(a*52)-116)/15)));
        color.multiplyScalar(.84+.12*Math.sin(theta*28+t*5)+.1*Math.cos(theta*42));
        colors.push(color.r,color.g,color.b);
        const i=pos.length/3-1;if(j&&k)index.push(i-9,i-1,i,i-9,i,i-8);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));
    geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
    geo.setIndex(index);geo.computeVertexNormals();
    scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:2})));
  }
    // A real circuit map, generated from the actual track, gives a sense of
    // place and helps riders anticipate bends without obscuring word choices.
    const samples=[];
    for(let j=0;j<100;j++){const a=track.at(j/100*track.L,{});samples.push({x:a.x,z:a.z});}
    const minX=Math.min(...samples.map(a=>a.x)),maxX=Math.max(...samples.map(a=>a.x));
    const minZ=Math.min(...samples.map(a=>a.z)),maxZ=Math.max(...samples.map(a=>a.z));
    const scale=80/Math.max(maxX-minX,maxZ-minZ),px=x=>50+(x-(minX+maxX)/2)*scale,py=z=>50+(z-(minZ+maxZ)/2)*scale;
    const path=samples.map((a,j)=>`${j?'L':'M'}${px(a.x).toFixed(1)},${py(a.z).toFixed(1)}`).join('')+'Z';
    const panel=document.createElement('div');panel.className='rq-circuit';panel.setAttribute('aria-label','Circuit map');
    panel.innerHTML=`<svg viewBox="0 25 100 50" aria-hidden="true"><path d="${path}" fill="none" stroke="#172c35" stroke-width="9"/><path d="${path}" fill="none" stroke="#b9ddd9" stroke-width="3"/><circle r="4" fill="#f7d38a" stroke="#142733" stroke-width="2"/></svg><div><span>REDROCK CIRCUIT</span><strong>Ridge Rally</strong></div>`;
    const hud=root.querySelector('.mr-hud');if(hud)hud.appendChild(panel);
    const previous=scene.onBeforeRender;let tick=0;
    scene.onBeforeRender=function(...args){
      if(previous)previous.apply(this,args);
      const now=performance.now();if(now-tick<32)return;tick=now;
      const a=track.at(((rider.dist%track.L)+track.L)%track.L,{}),dot=panel.querySelector('circle');dot.setAttribute('cx',px(a.x));dot.setAttribute('cy',py(a.z));
    };
    document.documentElement.dataset.rqRally='cinematic';
  }
  return {mount};
})();
