/* Map dioramas. All decoration follows the game's own ground sampler.
   Element positions, projected station pins and camera controls stay in the game. */
window.RQLandscape=(()=>{
  function map(T,scene,renderer,page){
    const ground=scene.userData.rqGround;
    if(!ground)return;
    const night=page==='level3';
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let water,land;
    scene.traverse(o=>{
      if(o.userData.far&&o.geometry)water=o;
      if(o.geometry?.attributes.color&&o.material?.vertexColors&&o.geometry.attributes.position.count>25000&&!o.isInstancedMesh)land=o;
    });
    if(!water||!land)return;
    const low=water.geometry.attributes.position.count<10000;
    let seed=night?761:452;
    const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
    if(!night)scene.fog.color.set("#bfd5df");
    const group=new T.Group();scene.add(group);
    const clock={value:0};
    const prior=scene.onBeforeRender;
    scene.onBeforeRender=function(...args){prior?.apply(this,args);clock.value=still?0:performance.now()*.001;};
    // A broad cool fill keeps north-facing slopes legible through dusk.
    group.add(new T.HemisphereLight(night?'#b5dcff':'#fff6da',night?'#6a8196':'#bb987c',night?.42:1.04));
    const rim=new T.DirectionalLight(night?'#93dfff':'#ffd891',night?.78:1.13);
    rim.position.set(40,46,60);group.add(rim);
    scene.fog.near=night?109:126;scene.fog.far=night?312:337;
    const noise=`
float rqHash(vec2 v){
vec3 a=fract(v.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float rqNoise(vec2 v){
vec2 q=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);
return mix(mix(rqHash(q),rqHash(q+vec2(1,0)),f.x),mix(rqHash(q+vec2(0,1)),rqHash(q+1.),f.x),f.y);}`;
    function shader(mat,code,version,extra='',uniforms={}){
      mat.customProgramCacheKey=()=>version+page;
      mat.onBeforeCompile=s=>{
        Object.assign(s.uniforms,uniforms);
        s.vertexShader='varying vec3 loc;\n'+s.vertexShader.replace('#include <project_vertex>',`
          vec4 rqAt=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            rqAt=instanceMatrix*rqAt;
          #endif
          loc=(modelMatrix*rqAt).xyz;
          #include <project_vertex>`);
        s.fragmentShader='varying vec3 loc;\n'+noise+extra+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code);
      };mat.needsUpdate=true;
    }
    const sand=`
float rough=rqNoise(loc.xz*.47+loc.y*.37);
float layer=loc.y+.46*rough+.8*sin(loc.z*.16+loc.x*.05)+.16*loc.x;
float band=rqNoise(vec2(layer*.42,0.));
float strata=.5+.5*sin(layer*.71+3.*band);
float grains=rqNoise(loc.xz*2.9+loc.y)*.14;
`;
    const rock=night?'vec3(.115,.136,.199)':'vec3(.58,.207,.108)';
    const light=night?'vec3(.275,.252,.299)':'vec3(.934,.612,.36)';
    // The map mesh is too coarse to colour narrow paths per triangle.
    const trails=night?'':`
float segment(vec2 p,vec2 a,vec2 b){
  vec2 ab=b-a;return length(p-a-ab*clamp(dot(p-a,ab)/dot(ab,ab),0.,1.));
}`;
    shader(land.material,sand+`
vec3 N=normalize(cross(dFdx(loc),dFdy(loc)));
float wall=1.-smoothstep(.55,.91,abs(N.y));
vec3 base=mix(diffuseColor.rgb,diffuseColor.rgb*${night?'vec3(.36,.75,1.02)':'vec3(1.21,.9,.74)'},.79);
vec3 stone=mix(${rock},${light},.21+band*.17+strata*.09+rough*.26);
base=mix(base,stone,wall*.83);
base*=.83+grains+rough*.15+rqNoise(loc.xz*.12)*.13;
base=mix(base,vec3(.63,.49,.36),.63*(1.-smoothstep(0.,1.35,abs(loc.y))));
 ${night?'':`
if(loc.y>4.&&loc.x>-54.&&loc.x<32.&&loc.z>-23.&&loc.z<16.){
  vec2 uv=loc.xz;
  vec2 rel=uv+vec2(31.,3.);
  vec2 unit=rel/vec2(15.,8.5);
  float d=length(rel)-length(rel/max(length(unit),.001));
  if(length(unit)<.001)d=-8.5;
  uv.x+=.74*(rqNoise(uv*.17)-.5);
  vec2 hub=vec2(4.,9.),fork=vec2(8.,0.);
  float trail=min(segment(uv,vec2(-16.,-1.),vec2(-8.,5.)),segment(uv,vec2(-8.,5.),hub));
  trail=min(trail,min(segment(uv,hub,vec2(10.5,11.5)),segment(uv,hub,fork)));
  trail=min(trail,segment(uv,fork,vec2(5.5,-15.)));
  trail=min(trail,min(segment(uv,fork,vec2(18.,-4.)),segment(uv,vec2(18.,-4.),vec2(26.,-5.5))));
  float wear=rough*.36+grains-.25;
  float lane=1.-smoothstep(2.26,2.62,abs(d)+wear*.58);
  float rut=1.-smoothstep(.10,.24,abs(abs(d)-1.35)+wear*.24);
  vec3 grit=mix(vec3(.32,.116,.056),vec3(.57,.254,.093),rough*.54+grains);
  base=mix(base,grit*1.36,1.-smoothstep(1.,1.56,trail+wear));
  base=mix(base,grit*(1.-.28*rut),lane);
}`}
diffuseColor.rgb=base;
`,'rq-coast',trails);
    // Bake bathymetry so the breaker follows the inlet even as the camera rotates.
    const size=low?192:384,pixels=new Uint8Array(size*size*4);
    for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++){
      const x=(i+.5)/size*300-150,z=(j+.5)/size*300-180;
      pixels[k++]=Math.round(Math.max(0,Math.min(1,(ground(x,z)+10)/20))*255);
      pixels[k++]=0;pixels[k++]=0;pixels[k++]=255;
    }
    const bath=new T.DataTexture(pixels,size,size);
    bath.minFilter=bath.magFilter=1006;bath.needsUpdate=true;
    if(night){
      // Blend the duplicate face normals along the exposed cliffs. Retain the
      // hand-painted vertex colours and the hard silhouettes at the cliff tops.
      const g=land.geometry, pos=g.attributes.position, normal=g.attributes.normal;
      const shared=new Map();
      const index=i=>pos.getX(i)+','+pos.getZ(i);
      for(let i=0;i<pos.count;i++){
        const key=index(i);
        if(!shared.has(key))shared.set(key,new T.Vector3());
        shared.get(key).add(new T.Vector3().fromBufferAttribute(normal,i));
      }
      const v=new T.Vector3();
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(normal,i).lerp(shared.get(index(i)).normalize(),.76).normalize();
        normal.setXYZ(i,v.x,v.y,v.z);
      }
      normal.needsUpdate=true;
      land.material.flatShading=false;
    }
    const wet=water.material;
    wet.roughness=.47;wet.metalness=.02;wet.opacity=.96;
    shader(wet,`
float tm=uTide;
vec2 p=loc.xz;
float chop=rqNoise(p*vec2(.38,1.5)+vec2(.13,-.58)*tm);
float longwave=rqNoise(p*vec2(.13,.55)-vec2(.15,.23)*tm);
float depth=10.-20.*texture2D(uFloor,(p+vec2(150.,180.))/300.).r;
float curl=.46*sin(depth*2.8+tm*1.65+longwave*3.)+.73*chop;
float crest=1.-smoothstep(.12,1.55,depth-curl);
float rimlight=pow(max(0.,1.-abs(.50-chop)*2.),10.)*smoothstep(.61,.9,longwave);
vec3 sea=mix(${night?'vec3(.021,.084,.177)':'vec3(.028,.178,.25)'},${night?'vec3(.055,.41,.45)':'vec3(.062,.55,.49)'},1.-smoothstep(.0,8.,depth+longwave));
sea+=vec3(.043,.088,.103)*longwave+.12*rimlight;
float streak=rqNoise(vec2(p.x*.38,p.y*3.1-tm*.77));
sea+=vec3(.21,.29,.31)*smoothstep(.78,.95,streak)*longwave;
sea=mix(sea,vec3(.81,.93,.90),crest*(.27+.61*chop));
diffuseColor.rgb=sea;
`,'rq-tide','uniform sampler2D uFloor;uniform float uTide;',{uFloor:{value:bath},uTide:clock});
    const temp=new T.Object3D();
    function batch(geometry,mat,items){
      if(!items.length)return;
      const mesh=new T.InstancedMesh(geometry,mat,items.length);
      items.forEach(([x,y,z,sx,sy,sz,rot,c],i)=>{
        temp.position.set(x,y,z);temp.scale.set(sx,sy,sz);temp.rotation.set(0,rot,0);temp.updateMatrix();
        mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,new T.Color(c));
      });
      mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
    }
    const peaks=[],pines=[],trunks=[],boulders=[],lamps=[],lights=[],shadows=[];
    const pick=arr=>arr[Math.floor(random()*arr.length)];
    // Serrated ridgelines grouped around broad shoulders. Avoid the navigable canyon.
    for(let j=0;j<(19);j++){
      let x=-159+random()*318,z=-44-random()*130;
      if(j<(night?5:4)){x=(j%2===0?-1:1)*(62+random()*33);z=12-random()*53}
      if(night&&Math.abs(x)<22)continue;
      let h=Math.min(1,(-z+Math.abs(x)*.48)/125)*(night?32:28);
      if(h<6)continue;
      for(let k=0;k<(low?6:11);k++){
        const xx=x+(random()-.5)*30,zz=z+(random()-.5)*18;
        if(night&&Math.abs(xx)<15||Math.abs(xx)<47&&zz>-42)continue;
        const y=ground(xx,zz);if(y<2)continue;
        const height=(.58+random()*.66)*h, w=(night?.96:.66)*height*(.45+random());
        peaks.push([xx,y-6,zz,w,height+4,w*(.55+random()*.4),random()*6,pick(['#fffbea','#dfd6c9','#c7c3c3'])]);
      }
    }
    const ridge=new T.CylinderGeometry(night?.23:.39,1,1,10,8);
    ridge.translate(0,.5,0);
    const attr=ridge.attributes.position;
    for(let i=0;i<attr.count;i++){
      const h=attr.getY(i),a=Math.atan2(attr.getZ(i),attr.getX(i));
      const b=.95+.15*Math.sin(a*5+h)+.07*Math.cos(h*21+a*3);
      attr.setXYZ(i,attr.getX(i)*b+.18*h,h*(1+.07*Math.sin(a*3+1)),attr.getZ(i)*b);
    }
    ridge.computeVertexNormals();
    const geology=new T.MeshStandardMaterial({flatShading:true,roughness:1,side:2});
    shader(geology,sand+`
vec3 rock=mix(${rock},${light},.27+.14*band+.1*strata+.16*rough);
${night?'rock=mix(rock,vec3(.64,.76,.85),smoothstep(48.,63.,loc.y+rough*14.));':''}
diffuseColor.rgb*=rock*(.84+grains);
`,'rq-rock');
    batch(ridge,geology,peaks);
    for(let j=0;j<(low?44:105);j++){
      const x=-108+random()*216,z=33-random()*134;
      if(Math.abs(x)<38&&z>-35)continue;
      for(let k=0;k<(night?22:10);k++){
        const xx=x+(random()-.5)*19,zz=z+(random()-.5)*15,y=ground(xx,zz);
        if(y<2||(!night&&zz>19||[ground(xx,zz+1.6),ground(xx,zz-1.6),ground(xx-1.6,zz),ground(xx+1.6,zz)].some(v=>Math.abs(v-y)>.65))||Math.abs(xx)<38&&zz>-31||!night&&Math.hypot((xx+31)/21,(zz+3)/14)<1.1||Math.abs(y-ground(xx+1,zz))>1.2)continue;
        const h=(1.1+random()**2*4.1)*(night?1:.85),w=h*(night?.2:.41);
        shadows.push([xx,y+.08,zz,w*1.6,.05,w,random()*6,'#192025']);
        trunks.push([xx,y-.14,zz,w*.16,h*.65,w*.16,0,'#513027']);
        if(night){
          for(let k=0;k<3;k++)pines.push([xx,y+h*(.43+.19*k),zz,w*(1-.19*k),h*.50,w*(1-.19*k),random()*6,pick(['#24504c','#347164','#446e58','#245c5d'])]);
        }else pines.push([xx,y+h*.55,zz,w,w*.79,w*.89,random()*6,pick(['#757c3c','#545f31','#a3a050','#8e8a40'])]);
      }
    }
    for(let j=0;j<1300;j++){
      const x=random()*168-84,z=random()*98-44,y=ground(x,z);
      if(y>3.6||y< -2.1)continue;
      const scale=.24+random()**3*1.57;
      boulders.push([x,y-.12,z,scale,scale*.72,scale*.77,random()*6,pick(['#483d3f','#766c65','#494453','#8d795d'])]);
    }
    const rough=()=>new T.MeshStandardMaterial({flatShading:true,roughness:.95});
    batch(new T.CylinderGeometry(.58,1,1,5),rough(),trunks);
    batch(night?new T.ConeGeometry(1,1,7):new T.IcosahedronGeometry(1,0),rough(),pines);
    batch(new T.IcosahedronGeometry(1,0),rough(),boulders);
    const disc=new T.CircleGeometry(1,9);disc.rotateX(-Math.PI/2);
    batch(disc,new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false}),shadows);
    // Pin lights lead along the high side of the headlands.
    if(night)for(let side of [-1,1])for(let j=0;j<11;j++){
      const x=(11+j*2.7)*side,z=6+Math.sin(j*.42)*2,y=ground(x,z);
      if(y<4||Math.abs(ground(x,z+1)-y)>1)continue;
      lamps.push([x,y+.35,z,.11,1.36,.11,0,'#192b3e']);
      lights.push([x,y+1.07,z,.19,.26,.19,0,'#fff2ad']);
    }
    batch(new T.CylinderGeometry(.8,1,1,6),rough(),lamps);
    batch(new T.SphereGeometry(1,7,4),new T.MeshBasicMaterial({toneMapped:false}),lights);
    const close=renderer.dispose.bind(renderer);
    renderer.dispose=()=>{bath.dispose();group.traverse(m=>{if(m.isInstancedMesh)m.dispose?.();m.material?.dispose();});close();};
  }
  return {map};
})();
