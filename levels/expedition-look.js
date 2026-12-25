/* Fern Valley art direction, applied to the current live renderer.
   No engine rebuild, physics changes, word changes or progress writes. */
window.RQ_EXPEDITION = (() => {
  function mount({ THREE:T, scene, terrain, terrainMesh, environment, avatar, renderer, camera, lighting, time, quality }) {
    if (new URLSearchParams(location.search).get('look') === 'original') return;
    if (scene.userData.rqExpedition) return;
    scene.userData.rqExpedition = true;
    const low = quality === 'low';
    let currentQuality=quality;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let seed = 3801;
    const random = () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; };
    const group = new T.Group(); group.name = 'Expedition scenery'; scene.add(group);
    const mat = (color, extra={}) => new T.MeshStandardMaterial({color,roughness:.87,...extra});
    const stone = mat('#364a55',{flatShading:true}), cutStone = mat('#66787b'), bronze = mat('#9b8060',{metalness:.55,roughness:.5});
    const glow = new T.MeshBasicMaterial({color:'#74e9d7'});
    const dark = mat('#192b36');
    const mesh = (geo, material, x,y,z, parent=group) => {
      const m = new T.Mesh(geo,material); m.position.set(x,y,z);
      m.receiveShadow=true; parent.add(m); return m;
    };
    // A cooler shadow / warm key split gives the terrain shape and stops the
    // original tan ground, brown mountains and olive canopy blending together.
    lighting.hemi.color.set('#a5d7f0'); lighting.hemi.groundColor.set('#354f57');
    lighting.hemi.intensity=1.5;
    lighting.sun.color.set('#ffd0a1'); lighting.sun.intensity=3.1;
    renderer.toneMappingExposure=.94;
    scene.fog.color.set('#a5bcc1'); scene.fog.near=65; scene.fog.far=300;
    const sky=lighting.dome.material.uniforms;
    sky.uTop.value.set('#172c48');sky.uMid.value.set('#536c86');sky.uHor.value.set('#d9b4a4');
    // Fine procedural surface breakup replaces the empty, flat triangle look.
    // It is one extra ALU-only shader operation, without downloaded textures.
    const groundMaterial=terrainMesh.material;
    if(!terrainMesh.geometry.attributes.uv){
      const positions=terrainMesh.geometry.attributes.position,uv=new Float32Array(positions.count*2);
      for(let j=0;j<positions.count;j++){uv[j*2]=positions.getX(j)*.14;uv[j*2+1]=positions.getZ(j)*.14;}
      terrainMesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
    }
    const groundTexture={value:null},groundReady={value:0};
    const surfaceImage=new Image();surfaceImage.onload=()=>{
      const texture=new T.Texture(surfaceImage);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=1000;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;
      groundTexture.value=texture;groundReady.value=1;groundMaterial.bumpMap=currentQuality==='low'?null:texture;groundMaterial.bumpScale=.035;groundMaterial.needsUpdate=true;
    };surfaceImage.src='../assets/expedition-ground.png';
    const originalCompile=groundMaterial.onBeforeCompile;
    groundMaterial.onBeforeCompile=function(shader,...args) {
      if(originalCompile)originalCompile.call(this,shader,...args);
      shader.uniforms.rqSurface=groundTexture;shader.uniforms.rqSurfaceReady=groundReady;
      shader.vertexShader='varying vec3 rqGround;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrqGround = (modelMatrix * vec4(position,1.0)).xyz;');
      shader.fragmentShader='varying vec3 rqGround;\nuniform sampler2D rqSurface;uniform float rqSurfaceReady;\nfloat rqHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float rqGrain = rqHash(floor(rqGround.xz*28.0)); diffuseColor.rgb *= .9 + .12*rqGrain;
if(rqSurfaceReady>.5){
 vec3 mineral=texture2D(rqSurface,rqGround.xz*.14).rgb;
 float camp=1.-smoothstep(15.,22.,length(rqGround.xz-vec2(0.,70.)));
 float track=1.-smoothstep(2.,3.8,abs(rqGround.x));
 float green=step(diffuseColor.r*1.12,diffuseColor.g);
 float coverage=max(camp*.95,(1.-green)*.8);
 diffuseColor.rgb=mix(diffuseColor.rgb,mineral*.78,coverage);
}`);
    };
    groundMaterial.customProgramCacheKey=()=> 'rq-ground-v1';groundMaterial.needsUpdate=true;
    function joinGeometry(parts) {
      const result=new T.BufferGeometry();
      for(const attr of ['position','normal','uv','color']) {
        const size=attr==='uv'?2:3;
        const count=parts.reduce((sum,g)=>sum+g.attributes.position.count,0);
        const data=new Float32Array(count*size);let offset=0;
        for(const g of parts){if(g.attributes[attr])data.set(g.attributes[attr].array,offset);offset+=g.attributes.position.count*size;}
        result.setAttribute(attr,new T.BufferAttribute(data,size));
      }
      result.computeBoundingSphere();return result;
    }
    function coloured(geometry, base, crown) {
      const g=geometry.index?geometry.toNonIndexed():geometry;
      const p=g.attributes.position,c=new Float32Array(p.count*3),colour=new T.Color();
      for(let j=0;j<p.count;j++) {
        const height=Math.max(0,Math.min(1,p.getY(j)/6));
        colour.set(base).lerp(new T.Color(crown),height*.65);
        colour.multiplyScalar(.9+.12*Math.sin(p.getX(j)*19+p.getY(j)*12+p.getZ(j)*11));
        c[j*3]=colour.r;c[j*3+1]=colour.g;c[j*3+2]=colour.b;
      }
      g.setAttribute('color',new T.BufferAttribute(c,3));return g;
    }
    // Replace the four existing instanced tree geometries in place. Their exact
    // transforms, count, wind shader, quality scaling and trunk collisions survive.
    for(let type=0;type<4;type++) {
      const tree=environment.meshes[type];if(!tree||!tree.isInstancedMesh)continue;
      const parts=[];
      const height=type<2?6.4:5.2;
      parts.push(coloured(new T.CylinderGeometry(.07,.19,height,8).translate(0,height/2,0),'#3a3830','#82765a'));
      if(type<2) {
        for(let tier=0;tier<8;tier++) {
          const radius=1.55-tier*.175, y=1.2+tier*.59;
          const canopy=new T.ConeGeometry(radius,1.55,13,2,true);
          const p=canopy.attributes.position;
          for(let j=0;j<p.count;j++) {
            const x=p.getX(j),z=p.getZ(j),angle=Math.atan2(z,x);
            const ripple=1+.13*Math.sin(angle*7+tier*2)+.07*Math.cos(angle*11-tier);
            p.setXYZ(j,x*ripple,p.getY(j)+.12*Math.sin(angle*5+tier),z*ripple);
          }
          canopy.translate(0,y+.7,0);canopy.computeVertexNormals();
          parts.push(coloured(canopy,'#193f38',type===0?'#649575':'#588574'));
        }
      } else {
        for(let branch=0;branch<9;branch++) {
          const angle=branch*2.4, radius=branch===8?0:.55+random()*.65,y=3.1+(branch%3)*.65;
          const crown=new T.SphereGeometry(1,10,6);
          crown.scale(1+random()*.35,.55+random()*.3,.85+random()*.35);
          crown.translate(Math.cos(angle)*radius,y,Math.sin(angle)*radius);
          parts.push(coloured(crown,'#234b40',type===2?'#90a36c':'#718e68'));
        }
      }
      const previousGeometry=tree.geometry;tree.geometry=joinGeometry(parts);previousGeometry.dispose();parts.forEach(g=>g.dispose());
      tree.material.flatShading=false;tree.material.needsUpdate=true;tree.computeBoundingSphere();
    }
    // Keep the original animated water shader, but give the shallows a strong
    // mineral turquoise identity and the deep water a blue rather than brown cast.
    scene.traverse(o => {
      const u=o.material && o.material.uniforms;
      if (u && u.uShallow) {u.uShallow.value.set('#47c5b5');u.uMidC.value.set('#147b8a');u.uDeep.value.set('#153b61');}
      if (o.isMesh && o.geometry && o.geometry.attributes.color && !o.isInstancedMesh) {
        const c=o.geometry.attributes.color;
        // The broad triangulated island mesh is the only huge vertex-colour mesh.
        if(c.count>20000 && o.material && o.material.vertexColors) {
          for(let j=0;j<c.count;j++) {
            let r=c.getX(j),g=c.getY(j),b=c.getZ(j);
            if(g>r*1.04 && g>b*1.2) {r*=.69;g*=1.05;b*=1.25;}
            else if(r>b*1.45 && g>b*1.25) {r*=.85;g*=.94;b*=1.14;}
            c.setXYZ(j,r,g,b);
          }
          c.needsUpdate=true;
        }
      }
    });
    // Distant sea stacks and the broken observatory ring are outside the
    // walkable island. They create a silhouette and destination, not obstacles.
    const rockGeo = new T.CylinderGeometry(.65,1,1,8,5);
    const rockPositions=rockGeo.attributes.position;
    for(let j=0;j<rockPositions.count;j++) {
      const y=rockPositions.getY(j),factor=1+.13*Math.sin(y*30+rockPositions.getX(j)*8);
      rockPositions.setXYZ(j,rockPositions.getX(j)*factor, y,rockPositions.getZ(j)*factor);
    }
    rockGeo.computeVertexNormals();
    const rocks = new T.InstancedMesh(rockGeo,stone,low?24:42);
    const transform = new T.Object3D();
    for(let j=0;j<rocks.count;j++) {
      const angle=Math.PI+(j/rocks.count)*Math.PI;
      const radius=190+random()*65, height=18+random()*34;
      transform.position.set(Math.cos(angle)*radius,-8+height*.5,Math.sin(angle)*radius-20);
      transform.scale.set(7+random()*11,height,8+random()*12);
      transform.rotation.set((random()-.5)*.12,random()*Math.PI,(random()-.5)*.13);
      transform.updateMatrix();rocks.setMatrixAt(j,transform.matrix);
      rocks.setColorAt(j,new T.Color().setHSL(.54,.14,.32+random()*.18));
    }
    group.add(rocks);
    const monument=new T.Group();monument.position.set(-53,0,-125);group.add(monument);
    mesh(new T.CylinderGeometry(15,24,29,9,3),stone,0,8,0,monument);
    mesh(new T.CylinderGeometry(5.2,6.5,30,12),cutStone,0,36,0,monument);
    mesh(new T.CylinderGeometry(5.6,5.6,1.2,12),bronze,0,50.5,0,monument);
    mesh(new T.CylinderGeometry(4.1,4.1,5.5,12),new T.MeshBasicMaterial({color:'#f3d9a7'}),0,54,0,monument);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;mesh(new T.BoxGeometry(.42,6,.42),dark,Math.cos(a)*4.3,54,Math.sin(a)*4.3,monument);}
    mesh(new T.ConeGeometry(6.4,4,12),mat('#344a56',{metalness:.35}),0,59,0,monument);
    mesh(new T.CylinderGeometry(.2,.28,4,6),bronze,0,63,0,monument);
    // Staggered standing stones frame the camp, safely away from the main path.
    for(const [x,z,h] of [[-18,55,4],[20,51,5.5],[-23,38,6],[23,27,4]]) {
      const base=terrain.groundH(x,z);
      const pillar=mesh(new T.CylinderGeometry(1.2,1.7,h,5),stone,x,base+h/2,z);
      pillar.rotation.z=x<0?.08:-.07;pillar.castShadow=true;
      mesh(new T.BoxGeometry(.12,h*.55,.07),glow,x,base+h*.56,z+1.45);
      mesh(new T.CylinderGeometry(1.45,1.6,.22,5),bronze,x,base+h*.76,z);
    }
    // The camp's silhouette and material language are now a coastal field
    // station. Original doors, lantern and interactions remain underneath.
    const hutY=terrain.groundH(-10.5,66),cladding=mat('#3f5862',{metalness:.28,roughness:.72});
    const roof=mat('#233d49',{metalness:.38,roughness:.62}),trim=mat('#acb8ac',{metalness:.25});
    for(let j=0;j<10;j++) {
      const x=-12.58+j*.46;
      mesh(new T.BoxGeometry(.45,2.25,.08),cladding,x,hutY+1.51,68.57);
      mesh(new T.BoxGeometry(.035,2.25,.06),roof,x-.2,hutY+1.51,68.65);
    }
    const gable=new T.BufferGeometry();gable.setAttribute('position',new T.BufferAttribute(new Float32Array([-12.6,hutY+2.64,68.66,-8.4,hutY+2.64,68.66,-10.5,hutY+4,68.66]),3));gable.computeVertexNormals();mesh(gable,cladding,0,0,0);
    for(const side of [-1,1]) {
      const panel=mesh(new T.BoxGeometry(2.96,.12,5.95),roof,-10.5+side*1.27,hutY+3.37,66);
      panel.rotation.z=-side*.485;
      for(let j=0;j<6;j++){const rib=mesh(new T.BoxGeometry(.035,.05,5.98),trim,-1.3+j*.5,.09,0,panel);rib.castShadow=false;}
    }
    mesh(new T.BoxGeometry(1.65,.88,.09),dark,-10.5,hutY+1.64,68.7);
    mesh(new T.BoxGeometry(1.43,.66,.07),mat('#163541',{metalness:.55,roughness:.16}),-10.5,hutY+1.64,68.77);
    mesh(new T.BoxGeometry(.04,.75,.1),trim,-10.5,hutY+1.64,68.83);
    mesh(new T.BoxGeometry(1.5,.04,.1),trim,-10.5,hutY+1.64,68.83);
    // Ground-hugging timber breaks up the empty foreground and leads naturally
    // toward the camp. Its surface stays within centimetres of the collision ground.
    const timberCanvas=document.createElement('canvas');timberCanvas.width=512;timberCanvas.height=128;
    const timberContext=timberCanvas.getContext('2d');
    timberContext.fillStyle='#716a58';timberContext.fillRect(0,0,512,128);
    for(let j=0;j<180;j++){const y=random()*128;timberContext.strokeStyle=random()<.5?'rgba(26,38,34,.25)':'rgba(220,214,185,.13)';timberContext.lineWidth=.3+random();timberContext.beginPath();timberContext.moveTo(0,y);timberContext.bezierCurveTo(140,y+random()*4-2,380,y+random()*6-3,512,y);timberContext.stroke();}
    const timberTexture=new T.CanvasTexture(timberCanvas);timberTexture.colorSpace=T.SRGBColorSpace;timberTexture.anisotropy=4;
    const timber=mat('#c1baa5',{roughness:.96,map:timberTexture});
    for(let j=0;j<96;j++) {
      const z=62+j*.24,y=terrain.groundH(1.5,z);
      const plank=mesh(new T.BoxGeometry(3.8,.055,.215),timber,1.5,y+.01,z);
      plank.rotation.y=(random()-.5)*.012;
      for(const x of [-.12,3.12])mesh(new T.BoxGeometry(.045,.015,.18),bronze,x,y+.043,z);
    }
    // Stone pavers connect the boardwalk to the existing crafting station.
    for(let j=0;j<7;j++){const x=2.8+j*.65,z=68.7,y=terrain.groundH(x,z);mesh(new T.BoxGeometry(.58,.055,1.3),cutStone,x,y+.01,z);}
    // Fine ground cover uses two instanced draws. No random clutter in the path
    // or around interactables. Every placement samples the existing terrain.
    const grassCount=low?230:950, grassGeo=new T.ConeGeometry(.22,1,3);
    grassGeo.translate(0,.5,0);
    const grass=new T.InstancedMesh(grassGeo,mat('#51816a',{side:T.DoubleSide}),grassCount);
    let placed=0;
    for(let attempt=0;attempt<grassCount*25&&placed<grassCount;attempt++) {
      const x=(random()-.5)*110,z=-45+random()*122,y=terrain.groundH(x,z);
      const distanceToCamp=Math.hypot(x,z-70);
      // Keep all central navigation corridors, signs and camp clear.
      if(y<2||terrain.slopeAt(x,z)>.45||Math.abs(x)<11||distanceToCamp<13)continue;
      transform.position.set(x,y-.08,z);transform.rotation.set((random()-.5)*.3,random()*6.28,(random()-.5)*.4);
      transform.scale.set(.6+random(),.3+random()*.8,.6+random());transform.updateMatrix();grass.setMatrixAt(placed,transform.matrix);
      grass.setColorAt(placed,new T.Color().setHSL(.37+random()*.07,.2,.25+random()*.18));placed++;
    }
    grass.count=placed;group.add(grass);
    const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(.12,0),mat('#9dc2c5'),Math.floor(placed/8));
    for(let j=0;j<flowers.count;j++) {grass.getMatrixAt(j*8,transform.matrix);transform.matrix.decompose(transform.position,transform.quaternion,transform.scale);transform.position.y+=.5;transform.scale.set(1,1.6,1);transform.updateMatrix();flowers.setMatrixAt(j,transform.matrix);}
    group.add(flowers);
    // Low, legible wayfinding lights: the path remains the original collision mesh.
    const route=[[4.8,63],[-6.4,52],[6.8,41],[-4.3,31],[4.6,17],[10,6],[1,-8],[-5,-22],[-7,-40]];
    for(const [x,z] of route) {
      const y=terrain.groundH(x,z);
      mesh(new T.CylinderGeometry(.18,.3,.85,5),dark,x,y+.42,z);
      mesh(new T.CylinderGeometry(.25,.25,.1,6),glow,x,y+.83,z);
    }
    // Layered, broad clouds instead of a blank sky. Shared geometry and no lights.
    const cloudMaterial=new T.MeshBasicMaterial({color:'#dfc0bc',transparent:true,opacity:.19,depthWrite:false,fog:false});
    const cloudGeo=new T.SphereGeometry(1,10,6);
    const clouds=new T.InstancedMesh(cloudGeo,cloudMaterial,low?7:13);
    for(let j=0;j<clouds.count;j++) {
      transform.position.set(-190+j*33,82+random()*23,-150-random()*50);
      transform.rotation.set(0,0,0);transform.scale.set(23+random()*20,2.5+random()*3,8+random()*8);
      transform.updateMatrix();clouds.setMatrixAt(j,transform.matrix);
    }
    group.add(clouds);
    // Expedition equipment attaches to the original animated character root;
    // the movement rig, collision dimensions and wardrobe remain intact.
    avatar.root.scale.set(1.12,1.16,1.12);
    avatar.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){const c=o.material.color;if(c.r>.7&&c.g>.7&&c.b>.65){o.material.color.set('#34434a');o.material.roughness=.82;}}});
    const pack=new T.Group();avatar.root.add(pack);
    mesh(new T.BoxGeometry(.29,.39,.17),mat('#304751'),0,1.04,-.19,pack);
    mesh(new T.BoxGeometry(.23,.14,.05),mat('#182d38'),0,.91,-.29,pack);
    for(const x of [-.095,.095])mesh(new T.BoxGeometry(.027,.33,.012),bronze,x,1.05,-.284,pack);
    mesh(new T.CylinderGeometry(.045,.045,.24,8),mat('#96c8c3',{metalness:.5,roughness:.3}),.19,.99,-.19,pack);
    mesh(new T.BoxGeometry(.31,.36,.1),mat('#35464c'),0,1.1,.13,pack);
    for(const x of [-.09,.09])mesh(new T.BoxGeometry(.1,.12,.045),mat('#23383f'),x,.98,.2,pack);
    mesh(new T.BoxGeometry(.015,.3,.025),bronze,0,1.12,.195,pack);
    // Batch static architecture by material instead of paying one draw per slab.
    // This keeps the skyline inexpensive on integrated Chromebook graphics.
    group.updateMatrixWorld(true);
    const batches=new Map(),remove=[];
    group.traverse(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return;
      const key=o.material.uuid+':'+o.castShadow;
      if(!batches.has(key))batches.set(key,{material:o.material,shadow:o.castShadow,geometries:[]});
      const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      geo.applyMatrix4(o.matrixWorld);
      batches.get(key).geometries.push(geo);remove.push(o);
    });
    for(const batch of batches.values()) {
      const merged=new T.BufferGeometry();
      for(const attribute of ['position','normal','uv']) {
        const size=attribute==='uv'?2:3;
        let length=0;for(const geo of batch.geometries)length+=geo.attributes.position.count*size;
        const data=new Float32Array(length);let offset=0;
        for(const geo of batch.geometries){const a=geo.attributes[attribute];if(a)data.set(a.array,offset);offset+=geo.attributes.position.count*size;}
        merged.setAttribute(attribute,new T.BufferAttribute(data,size));
      }
      merged.computeBoundingSphere();
      const m=new T.Mesh(merged,batch.material);m.castShadow=batch.shadow;m.receiveShadow=true;group.add(m);
      batch.geometries.forEach(g=>g.dispose());
    }
    remove.forEach(o=>o.parent.remove(o));
    const capacities={grass:grass.count,flowers:flowers.count,rocks:rocks.count,clouds:clouds.count};
    scene.userData.rqSetQuality=value=>{
      currentQuality=value;
      const ratio=value==='low'?.55:1;
      grass.count=Math.floor(capacities.grass*ratio);flowers.count=Math.floor(capacities.flowers*ratio);
      rocks.count=Math.floor(capacities.rocks*ratio);clouds.count=Math.max(3,Math.floor(capacities.clouds*ratio));
      const bump=value==='low'?null:groundTexture.value;
      if(groundMaterial.bumpMap!==bump){groundMaterial.bumpMap=bump;groundMaterial.needsUpdate=true;}
    };
    // A small, readable expedition objective replaces the overwhelming first
    // impression of five equally loud tasks. The full checklist remains usable.
    let hudReady=false,lastMission=-1,mission=null,lastTick=0;
    const missions=[['01','Craft a lantern','Find the workbench beside camp.'],['02','Open the stone gate','Follow the trail. Read the carving.'],['03','Reach the river gate','Keep exploring beyond the first gate.'],['04','Explore the cave','Collect the word parts in order.'],['05','Take on Sky Run','Build, jump and read your way through.'],['06','Race the island','Find the kart track and complete three laps.'],['✓','Expedition complete','Explore again or beat your best time.']];
    const previous=scene.onBeforeRender;
    scene.onBeforeRender=function(...args) {
      if(previous)previous.apply(this,args);
      const now=performance.now();
      if(now-lastTick<300)return;lastTick=now;
      const shell=window.__shell;
      if(!shell)return;
      if(!hudReady) {
        const hud=document.querySelector('.sh-hud');if(!hud)return;
        mission=document.createElement('div');mission.className='rq-mission';mission.setAttribute('aria-live','polite');
        mission.innerHTML='<span class="rq-mission-index"></span><div><span class="rq-mission-label">NEXT OBJECTIVE</span><strong></strong><span class="rq-mission-hint"></span></div>';
        hud.appendChild(mission);
        const toggle=document.querySelector('.sh-q-head');if(toggle&&toggle.getAttribute('aria-expanded')==='true')toggle.click();
        hudReady=true;
      }
      const s=shell.state;
      const index=!s.lanternCrafted?0:!s.gates.gate1?1:!s.gates.gate2?2:!s.caveCleared?3:!s.skyCleared?4:!s.kartDone?5:6;
      if(index!==lastMission) {
        const data=missions[index];mission.querySelector('.rq-mission-index').textContent=data[0];mission.querySelector('strong').textContent=data[1];mission.querySelector('.rq-mission-hint').textContent=data[2];lastMission=index;
        mission.classList.remove('rq-new');if(!reduced.matches)requestAnimationFrame(()=>mission.classList.add('rq-new'));
      }
    };
    document.documentElement.dataset.rqLook='expedition';
    let draws=0;group.traverse(o=>{if(o.isMesh)draws++});
    document.documentElement.dataset.rqExtraDraws=String(draws);
    // The original scene update loop owns all animation and renderer lifetime.
    return {group};
  }
  return {mount};
})();
