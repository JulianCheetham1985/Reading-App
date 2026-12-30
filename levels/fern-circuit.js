/* Coastal route. World-space grain and moving wave fronts remain fixed to
   their surfaces as the camera turns. One draw call per instanced detail. */
window.FernCircuit=({T,scene,track,ground,low,driver,rivals})=>{
  const sea=scene.userData.sea,sky=scene.userData.sky.material;
  const t={value:0},reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const old=scene.onBeforeRender;
  scene.onBeforeRender=function(...args){old?.apply(this,args);t.value=reduced?0:performance.now()*.001};
  scene.fog.color.set('#b0d1df');scene.fog.near=85;scene.fog.far=680;
  scene.add(new T.HemisphereLight('#e2f6ff','#dbc0ab',1.05));
  const fill=new T.DirectionalLight('#daedff',1.3);
  fill.position.set(85,27,75);scene.add(fill);
  sky.uniforms.top.value.set('#27568a');sky.uniforms.mid.value.set('#82bde1');
  sky.uniforms.hor.value.set('#ffdfb1');
  const noise=`
float rnd(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise2d(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),f.x),f.y);}
`;
  sky.fragmentShader=noise+sky.fragmentShader.replace('smoothstep(0.0, -0.08, h)','1.-smoothstep(-.08,0.,h)').replace('gl_FragColor = vec4(c, 1.0);',`
    vec2 cloud=d.xz/(max(.0,d.y)+.075)*.86;
    float vapor=.55*noise2d(cloud)+.27*noise2d(cloud*2.55)+.13*noise2d(cloud*6.7)+.05*noise2d(cloud*18.);
    vec3 bank=mix(vec3(.47,.58,.69),vec3(1.,.95,.79),smoothstep(.44,.79,vapor));
    c=mix(c,bank,.88*smoothstep(.45,.68,vapor)*smoothstep(.01,.11,h));
    gl_FragColor=vec4(c,1.);
  `);
  function texture(mat,key,code){
    mat.customProgramCacheKey=()=>key;
    mat.onBeforeCompile=s=>{
      s.uniforms.uT=t;
      s.vertexShader='varying vec3 vLand;\n'+s.vertexShader.replace('#include <project_vertex>','vLand=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
      s.fragmentShader=noise+'varying vec3 vLand;uniform float uT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 p=vLand.xz;\n'+code);
    };
  }
  sea.material.transparent=false;sea.material.opacity=1;sea.material.roughness=.63;sea.material.metalness=.04;
  texture(sea.material,'fern-firth',`
    float a=noise2d(p*vec2(.14,.45)+vec2(-.11,.25)*uT);
    float b=noise2d(p*vec2(.71,2.2)-vec2(.17,.64)*uT);
    float swell=noise2d(p*.057+uT*.04);
    float sparkle=smoothstep(.68,.83,b)*smoothstep(.42,.91,a);
    vec3 ocean=mix(vec3(.009,.074,.14),vec3(.018,.31,.33),.34*a+.63*swell);
    ocean+=vec3(.08,.15,.18)*b*.28+sparkle*.46*vec3(.69,.64,.58);
    diffuseColor.rgb=ocean;
  `);
  const terrain=scene.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial&&o.material.vertexColors&&!o.isInstancedMesh);
  const soil=terrain.find(o=>o.geometry.index&&o.geometry.attributes.position.count>6000);
  const street=terrain.find(o=>!o.geometry.index&&o.geometry.attributes.position.count>8000);
  if(soil)texture(soil.material,'fern-moss',`
    float clump=noise2d(p*.2)+noise2d(p*.68)*.28;
    float cover=noise2d(p*1.2)*.26+noise2d(p*4.)*.1;
    vec3 turf=mix(vec3(.051,.114,.046),vec3(.32,.36,.095),clump*.76)*(.78+cover);
    vec3 edge=mix(vec3(.28,.19,.12),vec3(.69,.52,.34),clump*.7+cover*.4);
    diffuseColor.rgb=mix(edge,turf,smoothstep(.4,1.9,vLand.y+.45*clump));
  `);
  if(street)texture(street.material,'fern-tarmac',`
    float distFade=1.-smoothstep(8.,40.,distance(cameraPosition,vLand));
    float grain=noise2d(p*11.);
    float wear=.84+noise2d(p*1.7)*.15+noise2d(p*.17)*.12+(grain-.5)*.38*distFade;
    if(diffuseColor.g<.15&&diffuseColor.r<.2)diffuseColor.rgb*=vec3(.56,.68,.85);
    diffuseColor.rgb*=wear;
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
  const sprigs=[],rocks=[],stems=[],canopy=[],poles=[],caps=[];
  for(let j=0;j<(low?720:1840);j++){
    const a=r()*6.283,[width]=track.polar(a),out=r()<.42;
    const R=width+(out?1:-1)*(10.3+r()**2*15);
    const x=R*Math.cos(a),z=R*Math.sin(a),y=ground(x,z);
    if(y<.56)continue;
    for(let l=0;l<(low?4:7);l++){
      const h=.21+r()**2*.78;
      sprigs.push([x+r()*.5,y+h*.23-.035,z+r()*.58,.058,h,.06,['#aeb04f','#889139','#cdb962','#496e37','#6b903d'][l%5],r()*1.36-.68]);
    }
  }
  for(let j=0;j<560;j++){
    const a=r()*6.283,[width]=track.polar(a);
    const R=width+16+r()*26,x=R*Math.cos(a),z=R*Math.sin(a),y=ground(x,z),h=.25+r()**3*3;
    if(y< -h*.35||y>2)continue;
    rocks.push([x,y-.25,z,h,h*.79,h*.76,['#897069','#635959','#4a5556','#705e50'][j%4]]);
  }
  for(let k=0;k<48;k++){
    const a=r()*6.283,[width]=track.polar(a);
    for(let j=0;j<(low?6:15);j++){
      const b=a+r()*.21,R=width*.53+r()*width*.31,x=R*Math.cos(b),z=R*Math.sin(b),y=ground(x,z);
      if(R>track.polar(b)[0]-17)continue;
      const h=3+r()**2*12;
      stems.push([x,y+h*.19,z,h*.04,h*.76,h*.04,'#4d3c31']);
      for(let l=0;l<4;l++)canopy.push([x,y+h*(.41+.15*l),z,h*(.26-.043*l),h*.48,h*(.25-.04*l),['#144539','#215342','#35634a','#587850'][l]]);
    }
  }
  for(let i=0;i<130;i++){
    const a=6.283*i/130,[width]=track.polar(a);
    for(const side of [-1,1]){
      const R=width+side*10.2,x=R*Math.cos(a),z=R*Math.sin(a),y=ground(x,z);
      poles.push([x,y+.39,z,.062,1.05,.062,'#f4eddc']);caps.push([x,y+.8,z,.071,.18,.071,side>0?'#d84b22':'#187972']);
    }
  }
  // Overlapping ridgelines with gullies and a cool aerial perspective.
  for(let layer=0;layer<2;layer++){
    const pos=[],colors=[],index=[],n=low?192:384;
    for(let j=0;j<=n;j++){
      const a=j*tau/n,theta=a+layer*.87;
      const ridge= .48+.19*Math.cos(theta*7)+.12*Math.sin(theta*13)+.06*Math.sin(theta*23)+.04*Math.cos(theta*59)+.016*Math.sin(theta*81);
      const height=layer?28+ridge*99:4+ridge**2*82;
      for(let k=0;k<=7;k++){
        const t=k/7,R=(layer?548:398)-118*t+13*Math.sin(theta*14+t*4)+4*Math.cos(theta*57)+4*Math.cos(theta*33+t*3);
        const y=(1-t)**1.48*height-8*t+3*Math.sin(theta*36+t*6)*Math.sin(t*3.14);
        const b=a+.036*t*Math.cos(theta*12);
        pos.push(R*Math.cos(b),y,R*Math.sin(b));
        const color=new T.Color(layer?'#7087a2':'#36586a');
        if(layer)color.lerp(new T.Color('#efe7dd'),Math.min(1,Math.max(0,(y+5*Math.cos(a*52)-80)/13)));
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
  for(let j=0;j<16;j++){
    const a=j*tau/16+.07*r(),R=track.polar(a)[0]+52+r()*65;
    const x=R*Math.cos(a),z=R*Math.sin(a),s=.55+.75*r();
    const hull=new T.Mesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:'#6a4033'}));
    hull.position.set(x,.13,z);hull.scale.set(2.6*s,.65*s,.87*s);scene.add(hull);
    const sails=new T.BufferGeometry();
    sails.setAttribute('position',new T.BufferAttribute(new Float32Array([0,.91,0,0,6.7,0,-2.3,1,0,.25,.93,0,1.95,1,0,.25,5.8,0]),3));
    const sail=new T.Mesh(sails,new T.MeshBasicMaterial({color:j%4?'#fffaec':'#f79458',side:2}));
    sail.position.set(x,0,z);sail.scale.setScalar(s);sail.rotation.y=hull.rotation.y=-a+r()*.8;scene.add(sail);
  }
  batch(new T.ConeGeometry(1,1,4),sprigs);
  batch(new T.IcosahedronGeometry(1,0),rocks);
  batch(new T.CylinderGeometry(.6,1,1,6),stems);
  batch(new T.ConeGeometry(1,1,8),canopy);
  batch(new T.CylinderGeometry(1,1,1,6),poles.concat(caps));
  // Colour and detail on the rear of the four vehicles.
  for(const car of [driver,...rivals]){
    if(!car?.inner)continue;
    for(const side of [-1,1]){
      const lamp=new T.Mesh(new T.BoxGeometry(.38,.116,.049),new T.MeshStandardMaterial({color:'#e84124',emissive:'#ff230c',emissiveIntensity:.95}));
      lamp.position.set(side*.68,.427,-1.71);car.inner.add(lamp);
      const pipe=new T.Mesh(new T.CylinderGeometry(.077,.077,.03,8),new T.MeshBasicMaterial({color:'#141b22'}));
      pipe.rotation.x=Math.PI*.5;pipe.position.set(side*.25,.86,-1.78);car.inner.add(pipe);
      const support=new T.Mesh(new T.BoxGeometry(.07,.44,.12),new T.MeshStandardMaterial({color:'#242d38'}));
      support.position.set(side*.41,1.17,-1.39);car.inner.add(support);
    }
    const spoiler=new T.Mesh(new T.BoxGeometry(1.73,.09,.33),new T.MeshStandardMaterial({color:car===driver?'#ffad2e':'#222b36'}));
    spoiler.position.set(0,1.39,-1.43);car.inner.add(spoiler);
    const shade=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:'#0b161c',transparent:true,opacity:.39,depthWrite:false}));
    shade.rotation.x=-Math.PI*.5;shade.position.y=.105;shade.scale.set(1.38,1.97,1);car.g.add(shade);
    if(car===driver){
      const cap=new T.Mesh(new T.SphereGeometry(.325,15,7,0,tau,0,1.37),new T.MeshStandardMaterial({color:'#b53b24'}));
      cap.position.set(0,1.856,-.33);car.inner.add(cap);
    }
  }
};