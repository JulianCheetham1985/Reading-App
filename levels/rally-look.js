/* Current-bundle Ridge Rally presentation hook. No physics or scoring changes. */
window.RQ_RALLY = (() => {
  function mount({THREE:T,scene,renderer,track,groundAt,rider,root,quality}) {
    if(new URLSearchParams(location.search).get('look')==='original')return;
    if(scene.userData.rqRally)return;scene.userData.rqRally=true;
    let seed=6391;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
    const low=quality==='low',materials=new Set();
    renderer.toneMappingExposure=.93;
    scene.fog.color.set('#b8a49d');scene.fog.near=180;scene.fog.far=1200;
    scene.traverse(o=>{
      if(o.isHemisphereLight){o.color.set('#9bb4df');o.groundColor.set('#715048');o.intensity=1.65;}
      if(o.isDirectionalLight){o.color.set('#ffd2a1');o.intensity=3.2;}
      for(const m of (Array.isArray(o.material)?o.material:[o.material])) {
        if(!m||materials.has(m))continue;materials.add(m);
        if(m.isMeshStandardMaterial&&!m.map&&m.vertexColors&&m.roughness>.8) {
          const previous=m.onBeforeCompile;
          m.onBeforeCompile=function(shader,...args){
            if(previous)previous.call(this,shader,...args);
            shader.vertexShader='varying vec3 rqWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrqWorld=(modelMatrix*vec4(position,1.)).xyz;');
            shader.fragmentShader='varying vec3 rqWorld;\nfloat rqNoise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grit=rqNoise(floor(rqWorld.xz*17.));float gravel=rqNoise(floor(rqWorld.xz*2.4));diffuseColor.rgb*=.77+.25*grit+.16*gravel;');
          };
          m.customProgramCacheKey=()=> 'rq-rally-gravel-v1';m.needsUpdate=true;
        }
        if(m.isMeshStandardMaterial&&!m.map&&!m.vertexColors&&m.color) {
          // Subtle material separation on hard surfaces and bike components.
          if(m.color.r>.7&&m.color.g>.7&&m.color.b>.65){m.roughness=.42;m.metalness=.24;}
        }
      }
    });
    const sky=scene.userData.sky && scene.userData.sky.material;
    if(sky && sky.uniforms.top) {
      sky.uniforms.top.value.set('#253553');sky.uniforms.mid.value.set('#bd8989');sky.uniforms.hor.value.set('#edc1a0');
      sky.fragmentShader=`float rqSkyHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rqSkyNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rqSkyHash(i),rqSkyHash(i+vec2(1.,0.)),f.x),mix(rqSkyHash(i+vec2(0.,1.)),rqSkyHash(i+vec2(1.,1.)),f.x),f.y);}
`+sky.fragmentShader.replace('gl_FragColor = vec4(c, 1.0);',`vec2 uv=d.xz/max(.12,d.y+.18)*1.8;
float cloud=rqSkyNoise(uv)*.58+rqSkyNoise(uv*2.1)*.28+rqSkyNoise(uv*4.4)*.14;
cloud=smoothstep(.49,.74,cloud)*smoothstep(.01,.18,d.y)*(1.-smoothstep(.55,.9,d.y));
c=mix(c,vec3(.83,.68,.67),cloud*.66);
gl_FragColor = vec4(c, 1.0);`);
      sky.needsUpdate=true;
    }
    // Eroded sandstone towers outside the racing corridor, in two instanced
    // draws. Track geometry, hazards, ramps and spelling gates are untouched.
    const geometry=new T.CylinderGeometry(.72,1,1,9,7),p=geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const y=p.getY(j),r=1+.11*Math.sin(y*38)+.06*Math.cos(Math.atan2(p.getZ(j),p.getX(j))*7+y*12);
      p.setXYZ(j,p.getX(j)*r,y,p.getZ(j)*r);
    }
    geometry.computeVertexNormals();
    const material=new T.MeshStandardMaterial({color:'#c18263',roughness:.98,flatShading:true,vertexColors:false});
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 rqRock;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrqRock=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec3 rqRock;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat band=sin(rqRock.y*1.7+sin(rqRock.x*.13)*2.)*.5+.5;diffuseColor.rgb*=mix(vec3(.68,.67,.7),vec3(1.12,1.02,.89),smoothstep(.16,.8,band));');
    };
    const count=low?28:58,towers=new T.InstancedMesh(geometry,material,count),obj=new T.Object3D();let used=0;
    for(let j=0;j<count*25&&used<count;j++) {
      const x=-650+rand()*1100,z=-650+rand()*950;
      if(track.nearest(x,z,44)[0]<90)continue;
      const y=groundAt(x,z);if(y<3)continue;
      const height=28+rand()*85;
      obj.position.set(x,y+height*.36-8,z);obj.scale.set(12+rand()*26,height,12+rand()*22);obj.rotation.set(0,rand()*6.28,(rand()-.5)*.1);obj.updateMatrix();towers.setMatrixAt(used,obj.matrix);
      towers.setColorAt(used,new T.Color().setHSL(.045+rand()*.02,.22,.43+rand()*.15));used++;
    }
    towers.count=used;towers.computeBoundingSphere();scene.add(towers);
    const sea=scene.userData.sea;if(sea){sea.material.color.set('#226c7d');sea.material.roughness=.26;}
    // A real circuit map, generated from the actual track, gives a sense of
    // place and helps riders anticipate bends without obscuring word choices.
    const samples=[];
    for(let j=0;j<100;j++){const a=track.at(j/100*track.L,{});samples.push({x:a.x,z:a.z});}
    const minX=Math.min(...samples.map(a=>a.x)),maxX=Math.max(...samples.map(a=>a.x));
    const minZ=Math.min(...samples.map(a=>a.z)),maxZ=Math.max(...samples.map(a=>a.z));
    const scale=80/Math.max(maxX-minX,maxZ-minZ),px=x=>10+(x-minX)*scale,py=z=>10+(z-minZ)*scale;
    const path=samples.map((a,j)=>`${j?'L':'M'}${px(a.x).toFixed(1)},${py(a.z).toFixed(1)}`).join('')+'Z';
    const panel=document.createElement('div');panel.className='rq-circuit';panel.setAttribute('aria-label','Circuit map');
    panel.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" fill="none" stroke="#172c35" stroke-width="9"/><path d="${path}" fill="none" stroke="#c5c4b1" stroke-width="2"/><circle r="4" fill="#f7d38a" stroke="#142733" stroke-width="2"/></svg><div><span>REDROCK CIRCUIT</span><strong>Ridge Rally</strong><small>Hold W to ride · A / D to steer</small></div>`;
    const hud=root.querySelector('.mr-hud');if(hud)hud.appendChild(panel);
    const previous=scene.onBeforeRender;let tick=0;
    scene.onBeforeRender=function(...args){
      if(previous)previous.apply(this,args);
      const now=performance.now();if(now-tick<100)return;tick=now;
      const a=track.at(((rider.dist%track.L)+track.L)%track.L,{}),dot=panel.querySelector('circle');dot.setAttribute('cx',px(a.x));dot.setAttribute('cy',py(a.z));
    };
    document.documentElement.dataset.rqRally='cinematic';
  }
  return {mount};
})();
