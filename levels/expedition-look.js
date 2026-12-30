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
    // Numeric values are Three r170 texture constants omitted from the bundled namespace.
    const repeat=1000,linear=1006,trilinear=1008;
    let seed = 3801;
    const random = () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296; };
    const group = new T.Group(); group.name = 'Expedition scenery'; scene.add(group);
    const mat = (color, extra={}) => new T.MeshStandardMaterial({color,roughness:.87,...extra});
    const stone = mat('#364a55',{flatShading:true}), cutStone = mat('#908578'), bronze = mat('#9b8060',{metalness:.55,roughness:.5});
    const glow = new T.MeshBasicMaterial({color:'#74e9d7'});
    const dark = mat('#192b36');
    const mesh = (geo, material, x,y,z, parent=group) => {
      const m = new T.Mesh(geo,material); m.position.set(x,y,z);
      m.receiveShadow=true; parent.add(m); return m;
    };
    // A cooler shadow / warm key split gives the terrain shape and stops the
    // original tan ground, brown mountains and olive canopy blending together.
    lighting.hemi.color.set('#bbd8f7'); lighting.hemi.groundColor.set('#ac9784');
    lighting.hemi.intensity=2.36;
    lighting.sun.color.set('#ffc37e'); lighting.sun.intensity=3.65;
    renderer.toneMappingExposure=1.04;
    scene.fog.color.set('#91adc0'); scene.fog.near=1; scene.fog.far=248;
    const fill=new T.DirectionalLight('#c8e2ff',.75);
    fill.position.set(6,4,8);scene.add(fill);
    const sky=lighting.dome.material.uniforms;
    sky.uSun.value.set(-.64,.265,-.84).normalize();
    sky.uTop.value.set('#234e78');sky.uMid.value.set('#5285a7');sky.uHor.value.set('#ffd89f');
    // Average the duplicated vertices across triangle edges. Keep the exact
    // collision heights, but interpolate colour and lighting across the slope.
    const groundMaterial=terrainMesh.material;
    const attrs=terrainMesh.geometry.attributes;
    const smooth=new Map(), keys=[];
    for(let i=0;i<attrs.position.count;i++){
      const x=attrs.position.getX(i),z=attrs.position.getZ(i),key=(x+256)*4096+z;
      keys.push(key);
      if(!smooth.has(key))smooth.set(key,[0,0,0,0,0,0,0]);
      const a=smooth.get(key);
      for(let j=0;j<3;j++){
        a[j]+=attrs.color.array[3*i+j];a[j+3]+=attrs.normal.array[3*i+j];
      }
      a[6]++;
    }
    const coords=new Float32Array(keys.length*2);
    for(let i=0;i<keys.length;i++){
      const a=smooth.get(keys[i]);
      const len=Math.hypot(a[3],a[4],a[5])||1;
      attrs.normal.setXYZ(i,a[3]/len,a[4]/len,a[5]/len);
      attrs.color.setXYZ(i,a[0]/a[6],a[1]/a[6],a[2]/a[6]);
      coords[i*2]=attrs.position.getX(i)*.14;coords[i*2+1]=attrs.position.getZ(i)*.14;
    }
    terrainMesh.geometry.setAttribute('uv',new T.BufferAttribute(coords,2));
    groundMaterial.flatShading=false;
    const groundTexture={value:null},groundReady={value:0};
    const surfaceImage=new Image();surfaceImage.onload=()=>{
      const texture=new T.Texture(surfaceImage);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=repeat;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());texture.needsUpdate=true;
      groundTexture.value=texture;groundReady.value=1;groundMaterial.bumpMap=currentQuality==='low'?null:texture;groundMaterial.bumpScale=.028;groundMaterial.needsUpdate=true;
    };surfaceImage.src='../assets/expedition-ground.png';
    groundMaterial.onBeforeCompile=shader=>{
      shader.uniforms.rqOcclusion=occlusion;shader.uniforms.rqSurface=groundTexture;shader.uniforms.rqSurfaceReady=groundReady;
      shader.vertexShader='varying vec3 rqGround;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrqGround = position;');
      shader.fragmentShader='varying vec3 rqGround;\nuniform sampler2D rqOcclusion;uniform sampler2D rqSurface;uniform float rqSurfaceReady;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=rqGround.xz;
        vec3 a=texture2D(rqSurface,p*.14).rgb;
        vec3 b=texture2D(rqSurface,mat2(.052,-.041,.041,.052)*p).rgb;
        float grain=dot(a,vec3(.3,.6,.1));
        float grass=smoothstep(-.018,.047,diffuseColor.g-diffuseColor.r+(b.g-.14)*.14);
        vec3 soil=mix(diffuseColor.rgb,vec3(.185,.138,.095),.56);
        soil*=clamp(.39+grain*2.7+b.g*.96,.45,1.5);
        vec3 moss=vec3(.112,.203,.069)*clamp(.39+diffuseColor.g*2.6+b.g*.83+grain*.65,.58,1.55);
        vec3 rock=mix(a,b,.55)*vec3(1.27,1.39,1.51);
        float verge=smoothstep(4.,8.6,abs(p.x-1.5)+b.r*3.0)*smoothstep(3.3,7.,abs(p.y-69.5));
        float camp=1.-smoothstep(12.,18.,length(p-vec2(0.,70.)));
        vec3 surface=mix(soil,moss,max(grass,verge*camp*.94));
        vec3 beach=vec3(.36,.295,.21)*(.59+grain*2.1+b.g*.68);
        surface=mix(beach,surface,smoothstep(.65,1.95,rqGround.y+b.g*.85));
        surface=mix(surface,rock,smoothstep(8.,19.,rqGround.y)*.64);
        diffuseColor.rgb=mix(diffuseColor.rgb,surface,rqSurfaceReady*smoothstep(-.24,.49,rqGround.y));
        float shade=exp(-dot((p-vec2(7.,68.))/vec2(1.7,.78),(p-vec2(7.,68.))/vec2(1.7,.78)));
        shade+=1.-smoothstep(.0,1.35,length(max(abs(p-vec2(-10.5,66.))-vec2(2.12,2.55),0.)));
        diffuseColor.rgb*=texture2D(rqOcclusion,p/256.+.5).r*(1.-shade*.58);
      `);
    };
    groundMaterial.customProgramCacheKey=()=> 'rq-ground-v2';groundMaterial.needsUpdate=true;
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
    // A mipmapped atlas of two sprays. A pale patch in the corner gives
    // branches and trunks a solid UV within the same instanced draw.
    function canopyAtlas() {
      const canvas=document.createElement('canvas');
      canvas.width=1024;canvas.height=512;
      const ctx=canvas.getContext('2d');
      function stroke(x,y,u,v,width,shade) {
        ctx.strokeStyle='rgb('+[shade,shade,shade]+')';
        ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
      }
      ctx.lineCap='round';
      for(let type=0;type<2;type++){
        const mid=256+512*type;
        stroke(mid,490,mid,60,12,145);
        for(let row=0;row<20;row++)for(const sign of [-1,1]){
          const t=row/20, y=475-t*402;
          const open=!type&&(row+(sign===1?1:0))%3===0;
          const length=(open?.3:1)*(type?Math.sin(.35+2.55*t):1-t*.78)*(140+random()*67);
          const tip=mid+sign*length,end=y-(.44+random()*.42)*length;
          stroke(mid,y,tip,end,type?7:5,163);
          for(let j=0;j<23;j++){
            const f=j/24,x=mid+(tip-mid)*f,z=y+(end-y)*f;
            const tone=Math.floor(151+f*45+random()*59);
            const len=(.6+random()*.6)*(type?33:45)*(1.15-.54*f);
            const a=(j%2?-.25:1.12)+random()*.46;
            const dx=Math.sin(a)*sign*len,dz=-Math.cos(a)*len;
            if(type){
              ctx.fillStyle='rgb('+[tone,tone,tone]+')';
              ctx.beginPath();ctx.ellipse(x+dx*.5,z+dz*.5,len*.7,len*.39,Math.atan2(dz,dx),0,Math.PI*2);ctx.fill();
            }else{
              stroke(x,z,x+dx,z+dz,5,tone);
              for(let k=0;k<6;k++){
                const u=x+dx*k/7,v=z+dz*k/7;
                stroke(u,v,u+dx*.42+dz*(k%2?.23:-.23),v+dz*.42-dx*(k%2?.23:-.23),3,tone);
              }
            }
          }
        }
      }
      ctx.fillStyle='#eee';ctx.fillRect(0,0,40,192);
      for(let j=0;j<42;j++){
        const x=2+(j*13)%36;
        stroke(x,(j*29)%167,x+Math.sin(j)*2,(j*29)%167+28,1+j%3,142+j%9*10);
      }
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      return map;
    }
    const leaves=canopyAtlas();
    const windMaterial=environment.meshes[0].material;
    const wind=windMaterial.onBeforeCompile;
    windMaterial.onBeforeCompile=function(shader,...args){
      wind.call(this,shader,...args);
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
        transformed.z+=sin(uTime*1.37+instanceMatrix[3].x*.6+position.y*.96)*length(position.xz)*.047;
        #include <project_vertex>`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*.82+diffuseColor.rgb*.29; vec3 ray=normalize(vViewPosition*mat3(viewMatrix));float haze=pow(max(dot(ray,normalize(vec3(.64,-.265,.84))),0.),7.)*smoothstep(4.,54.,length(vViewPosition)); outgoingLight+=haze*vec3(.176,.083,.029);\n#include <opaque_fragment>');
    };
    for(let type=0;type<4;type++){
      const tree=environment.meshes[type];
      if(!tree?.isInstancedMesh)continue;
      const fir=type<2, height=[7.45,6.1,5.3,5.9][type];
      const parts=[],p=[],uv=[],col=[],norm=[];
      function limb(x,y,z,dx,dy,dz,base,tip){
        const v=new T.Vector3(dx,dy,dz);
        const g=new T.CylinderGeometry(tip,base,v.length(),6,1,true);
        g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
        g.translate(x+dx*.5,y+dy*.5,z+dz*.5);
        for(let i=0;i<g.attributes.uv.count;i++)g.attributes.uv.setXY(i,.005+g.attributes.uv.getX(i)*.029,.656+g.attributes.uv.getY(i)*.319);
        parts.push(coloured(g,'#514137','#9a8867'));
      }
      limb(0,-.25,0,0,height*(fir?.99:.77),0,.225,.04);
      // Each spray bends over its ridge, with the tips dropping independently.
      function spray(x,y,z,a,length,width,lift,sag,tint,tilt){
        const c=Math.cos(a),s=Math.sin(a);
        function point(t,side){
          const w=width*side*(.75+.25*Math.sin(t*3.14));
          const h=lift*t+Math.sin(t*3.14)*sag-Math.abs(side)*width*(.16+.18*Math.sin(t*5.1+a))+w*tilt;
          p.push(x+c*length*t-s*w,y+h,z+s*length*t+c*w);
          uv.push((fir?0:.5)+.25+side*.205,.012+.975*t);
          const b=tint.clone().multiplyScalar(.46+.78*t-.12*Math.abs(side));
          col.push(b.r,b.g,b.b);
          const n=new T.Vector3(c*.46-s*side*.45,.9,s*.46+c*side*.45).normalize();
          norm.push(n.x,n.y,n.z);
        }
        for(const edge of [-1,0])for(let j=0;j<2;j++){
          const t=j*.5;
          point(t,edge);point(t,edge+1);point(t+.5,edge);
          point(t+.5,edge);point(t,edge+1);point(t+.5,edge+1);
        }
      }
      const base=new T.Color(['#27564d','#346050','#426937','#236055'][type]);
      const tip=new T.Color(['#8eb579','#bdc677','#c6cd71','#98bb61'][type]);
      if(fir){
        for(let j=0;j<64;j++){
          const t=j/64,a=j*2.4+random()*.48;
          const l=(type?2.16:1.82)*(1-.84*t)*(.62+random()*.69);
          const y=1.75+(height-1.75)*t;
          const tint=base.clone().lerp(tip,.09+.5*t).multiplyScalar(.72+random()*.56);
          spray(0,y,0,a,l,.43*l+.13,(t-.49)*.88+random()*.4,.16*l,tint,random()*.6-.3);
        }
      }else{
        for(let j=0;j<12;j++){
          const t=j/12,a=j*2.4,rad=(1.5-.9*t)*(.74+random()*.55);
          const x=Math.cos(a)*rad,z=Math.sin(a)*rad,y=height*(.49+.43*t);
          limb(0,y-1.4,0,x,1.4,z,.102,.034);
          for(let k=0;k<7;k++){
            const l=.73+random()*.8;
            const tint=base.clone().lerp(tip,t*.64+random()*.2).multiplyScalar(.8+random()*.42);
            spray(x,y-.08,z,a+k*2.4,l,l*.76,random()*.94-.17,.34,tint,random()*.65-.325);
          }
        }
      }
      const foliage=new T.BufferGeometry();
      for(const [key,arr] of Object.entries({position:p,uv,color:col,normal:norm}))
        foliage.setAttribute(key,new T.BufferAttribute(new Float32Array(arr),key==='uv'?2:3));
      parts.push(foliage);
      tree.geometry.dispose();tree.geometry=joinGeometry(parts);
      const instance=new T.Matrix4();
      for(let i=0;i<tree.count;i++){
        tree.getMatrixAt(i,instance);
        const x=instance.elements[12],z=instance.elements[14];
        const corridor=z>22&&z<66&&Math.abs(x-1.5)<4.8;
        const w=corridor?.52:.82+.30*random();
        const h=corridor?.84:.78+.48*random();
        instance.scale(new T.Vector3(w,h,w));tree.setMatrixAt(i,instance);
      }
      tree.computeBoundingSphere();
      Object.assign(tree.material,{flatShading:false,side:T.DoubleSide,map:leaves,alphaTest:.35,alphaToCoverage:!low,needsUpdate:true});
      tree.material.shadowSide=T.DoubleSide;
      tree.material.roughness=1;
      parts.forEach(g=>g.dispose());
    }
    // Low, fractured headlands. Overlap sloping strata in groups, leaving
    // stretches of open ocean between them.
    const rockGeo=new T.CylinderGeometry(.6,1,1,18,13);
    const rp=rockGeo.attributes.position;
    for(let i=0;i<rp.count;i++){
      const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),a=Math.atan2(z,x);
      const k=1+.16*Math.sin(3*a+.86*y)+.096*Math.sin(7*a+y)+.024*Math.cos(27*y+Math.sin(a*4))+.042*Math.cos(a*11-y);
      rp.setXYZ(i,x*k,y+.145*x-.1*z+.072*Math.sin(4*a)*Math.hypot(x,z),z*k);
    }
    rockGeo.computeVertexNormals();
    const rocks=new T.InstancedMesh(rockGeo,stone,64);
    const transform=new T.Object3D();
    const headlands=[[-151,-46,31],[-73,-174,43],[145,-76,22],[177,36,29],[92,142,15],[-130,89,22],[-58,187,12],[15,-177,32]];
    for(let j=0;j<rocks.count;j++){
      const [x,z,h]=headlands[j%headlands.length],k=Math.floor(j/headlands.length);
      const height=h*(1.12-k*.10)*(.68+random()*.78);
      transform.position.set(x+Math.cos(k*2.4)*k*5,height*.34-2,z+Math.sin(k*2.4)*k*4);
      transform.scale.set(8+random()*16,height,8+random()*12);
      transform.rotation.set(0,random()*6.28,0);
      transform.updateMatrix();rocks.setMatrixAt(j,transform.matrix);
    }
    group.add(rocks);
    const monument=new T.Group();monument.position.set(-57,0,-125);monument.scale.set(.8,.87,.8);group.add(monument);
    mesh(new T.CylinderGeometry(15,24,29,9,3),stone,0,8,0,monument);
    mesh(new T.CylinderGeometry(5.2,6.5,30,12),cutStone,0,36,0,monument);
    mesh(new T.CylinderGeometry(5.6,5.6,1.2,12),bronze,0,50.5,0,monument);
    mesh(new T.CylinderGeometry(4.1,4.1,5.5,12),new T.MeshBasicMaterial({color:'#fff0b0',fog:false}),0,54,0,monument);
    for(let j=0;j<8;j++){const a=j*Math.PI/4;mesh(new T.BoxGeometry(.42,6,.42),dark,Math.cos(a)*4.3,54,Math.sin(a)*4.3,monument);}
    const signal=mat('#ac4329');
    for(const y of [41,47])mesh(new T.CylinderGeometry(5.45+(50-y)*.05,5.57+(50-y)*.05,2.35,16),signal,0,y,0,monument);
    mesh(new T.CylinderGeometry(6.19,6.22,.4,16),dark,0,51,0,monument);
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
    const pane=document.createElement('canvas');pane.width=256;pane.height=128;
    const glass=pane.getContext('2d'),light=glass.createRadialGradient(92,78,0,92,78,164);
    light.addColorStop(0,'#fff3bf');light.addColorStop(.48,'#ffbf61');light.addColorStop(1,'#c26026');
    glass.fillStyle=light;glass.fillRect(0,0,256,128);
    glass.fillStyle='#52251857';
    for(const [x,y,w,h] of [[0,0,256,10],[0,110,256,18],[12,61,12,50],[26,54,17,61],[45,68,8,47],[195,94,38,26],[207,62,14,34]])glass.fillRect(x,y,w,h);
    const glassMap=new T.CanvasTexture(pane);glassMap.colorSpace=T.SRGBColorSpace;
    mesh(new T.BoxGeometry(1.52,.81,.07),new T.MeshBasicMaterial({map:glassMap}),-10.5,hutY+1.64,68.77);
    mesh(new T.BoxGeometry(.04,.87,.1),trim,-10.5,hutY+1.64,68.83);
    mesh(new T.BoxGeometry(1.59,.04,.1),trim,-10.5,hutY+1.64,68.83);
    const bark=mat('#73503b');
    const rings=document.createElement('canvas');rings.width=rings.height=128;
    const ringCtx=rings.getContext('2d');
    ringCtx.fillStyle='#66442c';ringCtx.fillRect(0,0,128,128);
    for(let i=56;i>0;i-=2){
      ringCtx.fillStyle=i%8===0?'#a26d41':'#c88d57';
      ringCtx.beginPath();ringCtx.ellipse(64+i*.044,62,i*.98,i,0,0,6.29);ringCtx.fill();
    }
    ringCtx.strokeStyle='#6c442f';ringCtx.lineWidth=2;
    ringCtx.beginPath();ringCtx.moveTo(106,16);ringCtx.lineTo(86,44);ringCtx.lineTo(86,38);ringCtx.lineTo(70,60);ringCtx.stroke();
    const ends=new T.CanvasTexture(rings);ends.colorSpace=T.SRGBColorSpace;
    const endWood=mat('#fff4df',{map:ends});
    for(const [a,len] of [[.6,1.6],[2.5,1.4],[4.3,1.5]]){
      const x=-2+Math.cos(a)*2,z=71.5+Math.sin(a)*2,y=terrain.groundH(x,z)+.17;
      const log=new T.Group();log.position.set(x,y,z);log.rotation.set(0,-a+Math.PI/2,0);group.add(log);
      for(const side of [-1,1]){
        const disc=mesh(new T.CircleGeometry(side===1?.214:.194,8),endWood,side*(len*.5+.003),0,0,log);
        disc.rotation.y=side*Math.PI/2;
      }
      for(let j=0;j<6;j++){
        const angle=j*.51+.31;
        const ridge=mesh(new T.CylinderGeometry(.014,.018,len*.93,5),bark,0,.2*Math.sin(angle),.2*Math.cos(angle),log);
        ridge.rotation.z=Math.PI/2;
      }
    }
    // Warm panes, an inset sill, enamel trim and a flue catch the low sun.
    const lamp=new T.MeshBasicMaterial({color:'#ffcc76'});
    mesh(new T.BoxGeometry(1.82,.086,.29),trim,-10.5,hutY+1.17,68.81);
    mesh(new T.BoxGeometry(1.82,.084,.22),trim,-10.5,hutY+2.11,68.76);
    for(const x of [-11.28,-9.72])mesh(new T.BoxGeometry(.089,.93,.15),trim,x,hutY+1.64,68.8);
    for(const x of [-12.67,-8.33])mesh(new T.BoxGeometry(.125,2.33,.14),trim,x,hutY+1.5,68.68);
    for(let i=0;i<5;i++)mesh(new T.BoxGeometry(.76,.059,.12),roof,-10.5,hutY+2.83+i*.088,68.68);
    for(const side of [-1,1]){
      const eave=mesh(new T.BoxGeometry(3.16,.14,.135),trim,-10.5+side*1.29,hutY+3.35,69);
      eave.rotation.z=-side*.532;
    }
    mesh(new T.CylinderGeometry(.115,.115,1.7,12),dark,-11.86,hutY+3.83,65.35);
    mesh(new T.CylinderGeometry(.22,.22,.07,12),dark,-11.86,hutY+4.69,65.35);
    mesh(new T.CylinderGeometry(.105,.105,.34,12),bronze,-11.86,hutY+4.74,65.35);
    mesh(new T.ConeGeometry(.245,.17,12),dark,-11.86,hutY+4.99,65.35);
    mesh(new T.BoxGeometry(4.39,.12,.13),roof,-10.5,hutY+2.65,68.7);
    const door=mesh(new T.BoxGeometry(.12,.16,.05),bronze,-8.245,hutY+1.3,66.93);
    mesh(new T.SphereGeometry(.056,12,8),bronze,.08,0,0,door);
    // A lantern and a tool rack make the crafting station visible from camp.
    const rack=new T.Group();group.add(rack);rack.rotation.y=-.5;
    rack.position.set(7,terrain.groundH(7,68.5),68.5);
    for(const x of [-.8,.8]){
      mesh(new T.BoxGeometry(.07,.72,.07),bronze,x,1.23,-.33,rack);
      mesh(new T.BoxGeometry(.174,.075,.118),bronze,x,.81,.39,rack);
    }
    mesh(new T.BoxGeometry(1.77,.19,.07),cladding,0,1.47,-.34,rack);
    for(let j=0;j<4;j++){
      const x=-.32+j*.19,h=.18+.085*(j%3);
      mesh(new T.CylinderGeometry(.024,.024,h,8),trim,x,1.46-h*.5,-.267,rack);
      mesh(new T.CylinderGeometry(.045,.038,.11,8),bronze,x,1.41-h,-.267,rack);
    }
    mesh(new T.CylinderGeometry(.105,.109,.23,10),lamp,-.69,1.115,.08,rack);
    for(const y of [1.0,1.24])mesh(new T.CylinderGeometry(.124,.124,.049,10),dark,-.69,y,.08,rack);
    mesh(new T.TorusGeometry(.081,.012,5,12),dark,-.69,1.293,.08,rack);
    // Sample the whole width, not just the centre, so every board follows
    // the walkable mesh. Dark recessed risers separate the sunlit edges.
    const timberCanvas=document.createElement('canvas');timberCanvas.width=1024;timberCanvas.height=512;
    const ctx=timberCanvas.getContext('2d');
    for(let j=0;j<8;j++){
      const top=j*64;
      const c=133+Math.floor(random()*51);
      ctx.fillStyle='rgb('+[c,c-23,c-54]+')';ctx.fillRect(0,top,1024,64);
      for(let k=0;k<50;k++){
        const y=top+random()*64;
        ctx.strokeStyle=random()<.5?'rgba(45,25,18,.12)':'rgba(255,247,199,.13)';
        ctx.lineWidth=.3+random()*2;
        ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(200,y+random()*6-3,800,y+random()*12-6,1024,y);ctx.stroke();
      }
      ctx.fillStyle='#fff1cd60';ctx.fillRect(0,top+2,1024,2);
      ctx.fillStyle='#311c13bd';ctx.fillRect(0,top+60,1024,4);
      for(const x of [48,976])for(const y of [15,47]){
        ctx.beginPath();ctx.arc(x,top+y,4,0,6.29);ctx.fillStyle='#42332a';ctx.fill();
        ctx.beginPath();ctx.arc(x,top+y-1,2.5,0,6.29);ctx.fillStyle='#988b73';ctx.fill();
      }
    }
    ctx.fillStyle="#36251f";for(let j=0;j<8;j++)ctx.fillRect(0,64*j+57,1024,6);
    const timberTexture=new T.CanvasTexture(timberCanvas);timberTexture.colorSpace=T.SRGBColorSpace;timberTexture.anisotropy=4;
    const timber=mat('#eddbc5',{roughness:.94,map:timberTexture});
    function paving(x,z,w,d,material,row){
      const geo=new T.BoxGeometry(w,.105,d,Math.ceil(w*4),1,Math.ceil(d*4));
      const {position,uv}=geo.attributes;
      for(let i=0;i<position.count;i++){
        const dx=position.getX(i),dz=position.getZ(i);
        position.setY(i,position.getY(i)+terrain.groundH(x+dx,z+dz)+.007);
        if(row!==undefined)uv.setY(i,(row+.04+.92*uv.getY(i))/8);
      }
      geo.computeVertexNormals();mesh(geo,material,x,0,z);
    }
    for(let j=0;j<62;j++)paving(1.5,62+j*.365,3.05+random()*.045,.343,timber,Math.floor(random()*8));
    for(let j=0;j<5;j++)paving(3.4+j*.58,68.89-.06*j,.53,1.02+random()*.17,cutStone);
    // Pinnate fronds shade the trail edge. The ribs and leaflets are baked
    // once so each arch only needs eight triangles.
    const frondCanvas=document.createElement('canvas');frondCanvas.width=256;frondCanvas.height=512;
    const frond=frondCanvas.getContext('2d');frond.strokeStyle='#bcb875';frond.lineWidth=5;
    frond.beginPath();frond.moveTo(128,512);frond.lineTo(128,6);frond.stroke();
    for(let i=0;i<32;i++)for(const side of [-1,1]){
      const t=i/32,y=461-t*425;
      const w=side*(.9+random()*.1)*115*Math.pow(Math.sin(.75+t*2.38),.72);
      frond.fillStyle=random()<.4?'#d4e890':'#aac672';frond.beginPath();
      frond.moveTo(128,y);frond.quadraticCurveTo(128+w*.66,y-4,128+w,y-34);
      frond.quadraticCurveTo(128+w*.59,y-17,128,y-11);frond.fill();
    }
    const fern=environment.meshes[6];
    if(fern?.isInstancedMesh){
      const base=new T.Matrix4();
      for(let i=0;i<fern.count;i++){
        fern.getMatrixAt(i,base);base.elements[13]-=.08;fern.setMatrixAt(i,base);
      }
      const position=[],uv=[],color=[];
      for(let i=0;i<10;i++){
        const a=i*2.4,l=.56+random()*.62,h=.38+random()*.42;
        function leaf(t,side){
          const d=l*t,w=side*l*(.033+.21*Math.sin(t*2.9));
          position.push(Math.cos(a)*d+Math.sin(a)*w,h*Math.sin(t*2.74)+t*.16,Math.sin(a)*d-Math.cos(a)*w);
          uv.push(side*.5+.5,t);
          color.push(.22+.66*t,.27+.73*t,.16+.62*t);
        }
        for(let j=0;j<4;j++){
          const t=j/4,u=t+.25;
          leaf(t,-1);leaf(t,1);leaf(u,1);leaf(t,-1);leaf(u,1);leaf(u,-1);
        }
      }
      const geo=new T.BufferGeometry();
      for(const [key,data] of Object.entries({position,uv,color}))geo.setAttribute(key,new T.BufferAttribute(new Float32Array(data),key==='uv'?2:3));
      geo.computeVertexNormals();fern.geometry.dispose();fern.geometry=geo;fern.computeBoundingSphere();
      const map=new T.CanvasTexture(frondCanvas);map.colorSpace=T.SRGBColorSpace;
      Object.assign(fern.material,{map,alphaTest:.32,alphaToCoverage:!low,needsUpdate:true});
    }
    // Tussock and flax. Each blade is a curved, tapered ribbon. Place in
    // colonies with shorter plants around the edges and at the camp.
    function rosette(blades) {
      const p=[],c=[];
      for(let i=0;i<blades;i++){
        const a=i*2.4+random()*.6,x=Math.cos(a),z=Math.sin(a);
        const radius=.15+random()*.83,height=.45+random()*.55-radius*.34;
        const width=.021+random()*.035;
        const root=new T.Color('#466337'),tip=new T.Color(random()<.2?'#ddbc66':'#a5c05e');
        const light=.64+random()*.44;
        function blade(t,side){
          const d=radius*(.036+.72*t+.31*t*t),w=width*side*(1-t*t);
          p.push(d*x+z*w,height*t+radius*.31*Math.sin(t*3.14),d*z-x*w);
          const b=root.clone().lerp(tip,t*.92).multiplyScalar(light);
          c.push(b.r,b.g,b.b);
        }
        for(let k=0;k<3;k++){
          const t=k/3,u=(k+1)/3;
          blade(t,-1);blade(u,-1);blade(t,1);
          if(k<2){blade(t,1);blade(u,-1);blade(u,1)}
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
      geo.setAttribute('color',new T.BufferAttribute(new Float32Array(c),3));geo.computeVertexNormals();
      return geo;
    }
    const dune=environment.meshes[7];
    if(dune?.isInstancedMesh){
      dune.geometry.dispose();
      dune.geometry=rosette(9).scale(.58,.69,.58);
      dune.computeBoundingSphere();
    }
    const plantMat=mat('#ffffff',{side:T.DoubleSide,vertexColors:true});
    plantMat.onBeforeCompile=shader=>{
      shader.uniforms.breeze=time;
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight+=diffuseColor.rgb*.34;\n#include <opaque_fragment>');
      shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec2 root=instanceMatrix[3].xz;
        transformed.x+=.054*position.y*position.y*sin(breeze*1.7+dot(root,vec2(.68,.31)));
      `);
    };
    const grass=new T.InstancedMesh(rosette(12),plantMat,2450);
    const tussocks=new T.InstancedMesh(rosette(7),plantMat,2650);
    const populations=[grass,tussocks];
    for(const item of populations){item.count=0;item.receiveShadow=true;group.add(item)}
    const groundShade=document.createElement('canvas');groundShade.width=groundShade.height=1024;
    const fullShade=groundShade.getContext('2d');
    fullShade.fillStyle='white';fullShade.fillRect(0,0,1024,1024);
    fullShade.translate(512,512);fullShade.scale(4,-4);
    // Hold a separate, compact occlusion map for low detail. Only the
    // plants and trees drawn at that setting should darken the ground.
    const lowGround=document.createElement('canvas');
    lowGround.width=lowGround.height=512;
    const lowShade=lowGround.getContext('2d');
    lowShade.fillStyle='white';lowShade.fillRect(0,0,512,512);
    lowShade.translate(256,256);lowShade.scale(2,-2);
    function shadeSpot(x,z,w,h,strength,detail='both'){
      for(const shade of detail==='high'?[fullShade]:detail==='low'?[lowShade]:[fullShade,lowShade]){
      shade.save();shade.translate(x,z);shade.scale(w,h);
      const g=shade.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(1,'rgba(0,0,0,0)');
      shade.fillStyle=g;shade.fillRect(-1,-1,2,2);shade.restore();
      }
    }
    function plant(item,x,z,size,tint){
      if(item.count>=item.instanceMatrix.count)return;
      const y=terrain.groundH(x,z);
      transform.position.set(x,y-.045,z);transform.rotation.set(0,random()*6.28,0);
      transform.scale.set(size,size*(.64+random()*.54),size);
      transform.updateMatrix();item.setMatrixAt(item.count,transform.matrix);
      item.setColorAt(item.count++,new T.Color(tint));
      shadeSpot(x,z,size*1.06,size*1.06,.33,'high');
    }
    function colony(x,z,size,n){
      for(let k=0;k<n;k++){
        const a=random()*6.28,r=k?random()*2.25*size:0;
        const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
        if(terrain.groundH(u,v)<.65||terrain.slopeAt(u,v)>.68)continue;
        if(v>61&&v<86&&Math.abs(u-1.5)<1.89)continue;
        if(v>65&&v<73&&u>-13&&u<10)continue;
        if(Math.hypot(u+2,v-71)<3.6)continue;
        if(v>24&&v<63&&Math.abs(u-(v>40?2.5-(v-40)*.4:.15*(v-24)))<2.14)continue;
        const small=k%2===1;
        plant(small?tussocks:grass,u,v,size*(small?.24:.58)*(1.05+random()*.81),small?'#ffdda0':random()<.45?'#bbdfc4':'#fff0b4');
      }
    }
    if(fern?.isInstancedMesh){
      const fernMatrix=new T.Matrix4();
      for(let i=0;i<fern.count;i++){
        fern.getMatrixAt(i,fernMatrix);
        const {elements:e}=fernMatrix;
        shadeSpot(e[12],e[14],.9,.9,.75,i<Math.floor(fern.count*.6)?'both':'high');
      }
    }
    for(const t of environment.colliders){
      if(!t.mesh)continue;
      const detail=t.i<Math.floor(t.mesh.instanceMatrix.count*.6)?'both':'high';
      shadeSpot(t.x,t.z,3.1,3.1,.42,detail);
      shadeSpot(t.x,t.z,.84,.84,.76,detail);
      colony(t.x,t.z,.84+random()*.64,6);
    }
    for(const [x,z,s] of [[-6,64,1.2],[-7,62,1.25],[-5,65,.83],[-3,62,.84],[5,60,.95],[9,64,1.4],[11,69,1.4],
        [-6.7,74,1],[-9,69.8,1.25],[-12,69.6,1],[-4,78,1.35],[6,78,1.25],[4,75,.67],[-.88,75,.58],[3.7,73,.46],
        [-2.5,39,.9],[5.5,42,.86],[3.8,29,1.05],[-4,26,1.05]])colony(x,z,s,22);
    for(let j=0;j<260;j++){
      const a=random()*6.28,r=13+random()*95;
      const x=Math.cos(a)*r,z=70+Math.sin(a)*r;
      if(Math.abs(x)>10||z>86)colony(x,z,.48+random()*.86,7);
    }
    shadeSpot(-2,71.5,1.5,1.5,.85);
    shadeSpot(8.54,69.28,.92,.91,.83);
    for(const a of [.6,2.5,4.3]){
      for(const k of [-.5,0,.5])shadeSpot(-2+Math.cos(a)*2+Math.sin(a)*k,71.5+Math.sin(a)*2-Math.cos(a)*k,.6,.58,.71);
    }
    for(const a of [.6,2.5,4.3])shadeSpot(-2+Math.cos(a)*2,71.5+Math.sin(a)*2,1.1,.65,.81);
    shadeSpot(-7.3,70.6,1.18,.82,.86);shadeSpot(7,68.5,1.6,1.1,.83);
    // Group wave-worn shingle along the actual zero contour. Keep the
    // larger stones seaward of the walkable strip.
    const shingleGeo=new T.IcosahedronGeometry(1,0),shingleMat=mat('#ffffff',{flatShading:true});
    const shingle=new T.InstancedMesh(shingleGeo,shingleMat,1650);
    shingle.count=0;shingle.receiveShadow=true;
    function cobble(x,z,size,base,stretch){
      if(shingle.count>=shingle.instanceMatrix.count)return;
      transform.position.set(x,base-size*.055,z);
      transform.rotation.set(random()*.3,random()*6.28,random()*.32);
      transform.scale.set(size*stretch,size*(.3+random()*.33),size*(.6+random()*.4));
      transform.updateMatrix();shingle.setMatrixAt(shingle.count,transform.matrix);
      const c=new T.Color('#37454a').lerp(new T.Color('#ac9476'),random()*.72);
      shingle.setColorAt(shingle.count++,c);
      if(base>=-.2)shadeSpot(x,z,size*1.3,size*1.18,.78);
    }
    for(let i=0;i<112;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a);
      let r=129;
      while(r>56&&terrain.groundH(r*c,r*s)<0)r-=.33;
      if(r<=56)continue;
      const wide=i%4===0;
      for(let j=0;j<12;j++){
        const d=r-1.9+random()*(wide?5.3:2.55),side=(random()-.5)*6;
        const x=c*d-s*side,z=s*d+c*side,y=terrain.groundH(x,z);
        if(y>1.55||y< -1.68)continue;
        const size=y<0&&wide?.49+random()*1.37:.046+random()**2*.33;
        cobble(x,z,size,y,1.24);
      }
      if(i%3===1)colony(c*(r-4),s*(r-4),1.08,12);
    }
    for(let i=0;i<rocks.count;i++){
      const matrix=new T.Matrix4();rocks.getMatrixAt(i,matrix);
      for(let j=0;j<6;j++){
        const a=random()*6.28;
        const p=new T.Vector3(Math.cos(a)*.94,-.32,Math.sin(a)*.94).applyMatrix4(matrix);
        cobble(p.x,p.z,1.3+random()*4,-.15,1.42);
      }
    }
    const shingleTotal=shingle.count;group.add(shingle);
    // Cull the forest floor in cells. A single island-wide instanced mesh
    // would submit thousands of invisible blades on every frame.
    const lowRatio=.55;
    const patches=[];
    for(const population of populations){
      group.remove(population);
      const cells=new Map(),matrix=new T.Matrix4(),colour=new T.Color();
      for(let i=0;i<population.count;i++){
        population.getMatrixAt(i,matrix);
        const key=Math.floor(matrix.elements[12]/38)+','+Math.floor(matrix.elements[14]/38);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(i);
      }
      for(const indices of cells.values()){
        const patch=new T.InstancedMesh(population.geometry,population.material,indices.length);
        indices.forEach((i,j)=>{
          population.getMatrixAt(i,matrix);population.getColorAt(i,colour);
          patch.setMatrixAt(j,matrix);patch.setColorAt(j,colour);
          if(j<Math.ceil(indices.length*lowRatio)){
            const w=matrix.getMaxScaleOnAxis();
            shadeSpot(matrix.elements[12],matrix.elements[14],w,w,.38,'low');
          }
        });
        patch.receiveShadow=true;patch.computeBoundingSphere();
        group.add(patch);patches.push(patch);
      }
      population.dispose();
    }
    const shadeMap=new T.CanvasTexture(groundShade),lowMap=new T.CanvasTexture(lowGround);
    const occlusion={value:low?lowMap:shadeMap};
    // Low, legible wayfinding lights: the path remains the original collision mesh.
    const route=[[4.8,63],[-6.4,52],[6.8,41],[-4.3,31],[4.6,17],[10,6],[1,-8],[-5,-22],[-7,-40]];
    for(const [x,z] of route) {
      const y=terrain.groundH(x,z);
      mesh(new T.CylinderGeometry(.094,.115,.74,8),bark,x,y+.36,z);
      mesh(new T.CylinderGeometry(.147,.155,.09,8),bronze,x,y+.71,z);
      mesh(new T.CylinderGeometry(.112,.112,.19,8),lamp,x,y+.84,z);
      mesh(new T.ConeGeometry(.184,.16,8),roof,x,y+1.01,z);
      for(const side of [-1,1])mesh(new T.BoxGeometry(.025,.22,.031),bronze,x+.108*side,y+.842,z);
    }
    // World-fixed, filtered noise is shared by cloud banks and the sea.
    const noiseSize=256;
    const pixels=new Uint8Array(noiseSize*noiseSize*4);
    for(let i=0;i<pixels.length;i++)pixels[i]=random()*256;
    const noise=new T.DataTexture(pixels,noiseSize,noiseSize);
    noise.wrapS=noise.wrapT=repeat;noise.magFilter=linear;noise.minFilter=trilinear;
    noise.generateMipmaps=true;noise.needsUpdate=true;
    const dome=lighting.dome.material;
    dome.uniforms.grain={value:noise};dome.uniforms.skyTime=time;
    dome.fragmentShader='uniform sampler2D grain;uniform float skyTime;\n'+dome.fragmentShader.replace(
      'gl_FragColor = vec4(c, 1.);',`
      vec2 q=d.xz/max(.06,h+.065)*.009;
      q.y*=1.3;q.x+=skyTime*.000065;
      float field=dot(vec4(texture2D(grain,q).r,texture2D(grain,q*2.17).r,
          texture2D(grain,q*4.5).r,texture2D(grain,q*11.).r),vec4(.54,.26,.14,.06));
      float wisps=smoothstep(.46,.71,field)*smoothstep(.012,.14,h);
      c=mix(c,mix(vec3(1.08,.82,.61),vec3(.53,.6,.71),smoothstep(.54,.84,field)),.66*wisps);
      c+=vec3(1.03,.415,.087)*pow(s,8.)*.91+vec3(1.,.61,.24)*pow(s,45.);
      gl_FragColor=vec4(c,1.);`);
    dome.needsUpdate=true;
    // Bake proximity to the sea stacks into a second depth field. This
    // gives the surf a continuous boundary even outside the island map.
    const coastSize=512, coast=new Uint8Array(coastSize*coastSize*4).fill(255);
    for(let i=0;i<rocks.count;i++){
      rocks.getMatrixAt(i,transform.matrix);
      transform.matrix.decompose(transform.position,transform.quaternion,transform.scale);
      const {x,z}=transform.position,rx=transform.scale.x,rz=transform.scale.z;
      const cos=transform.matrix.elements[0]/rx,sin=-transform.matrix.elements[2]/rx;
      const range=Math.ceil(Math.max(rx,rz))+13;
      for(let j=-range;j<=range;j++)for(let k=-range;k<=range;k++){
        const u=Math.round(x)+j+256,v=Math.round(z)+k+256;
        if(u<0||u>=512||v<0||v>=512)continue;
        const distance=(Math.hypot((j*cos-k*sin)/rx,(j*sin+k*cos)/rz)-.91)*Math.min(rx,rz);
        const index=(v*512+u)*4;
        coast[index]=Math.min(coast[index],Math.max(0,distance*22));
      }
    }
    const stacks=new T.DataTexture(coast,512,512);
    stacks.magFilter=stacks.minFilter=linear;stacks.needsUpdate=true;
    scene.traverse(o=>{
      const m=o.material,u=m?.uniforms;
      if(!u?.uShallow)return;
      u.uSun.value.copy(sky.uSun.value);
      u.uShallow.value.set('#6cd0b8');u.uMidC.value.set('#138f9f');u.uDeep.value.set('#114868');
      u.grain={value:noise};u.stacks={value:stacks};
      // Use a continuous opaque surface with a sandy bottom colour. The
      // island mesh ends below sea level, so blending through it exposes
      // a sharp triangular seam where the seabed stops.
      m.transparent=false;m.depthWrite=true;
      m.fragmentShader=`
        uniform sampler2D grain, uDepth, stacks;
        uniform float uTime, uL;
        uniform vec3 uSun, uSunCol, uShallow, uMidC, uDeep;
        varying vec3 vW;
        void main(){
          vec2 p=vW.xz;
          vec3 v=normalize(cameraPosition-vW);
          float dist=length(cameraPosition-vW);
          float t=uTime;
          vec2 drift=vec2(.0024,-.0017)*t;
          vec2 broad=texture2D(grain,p*.003+drift).rg-.5;
          vec2 chop=texture2D(grain,p*vec2(.007,.014)-drift+broad*.002).ba-.5;
          vec2 fine=texture2D(grain,p*vec2(.018,.039)+drift*2.6+chop*.002).rg-.5;
          vec2 slope=broad*.095+chop*.096+fine*.072;
          slope+=vec2(.017,.023)*cos(p*.57+vec2(t,-t*.85)+broad*2.)*(1.-smoothstep(33.,95.,dist));
          vec3 n=normalize(vec3(slope.x,1.,slope.y));
          float depth=texture2D(uDepth,p/(2.*uL)+.5).r*8.;
          depth=mix(depth,8.,smoothstep(uL-3.,uL,max(abs(p.x),abs(p.y))));
          float reef=texture2D(stacks,(p+.5)/512.+.5).r;
          float water=min(depth,reef*8.+.3);
          vec3 c=mix(uShallow,uMidC,smoothstep(.04,2.8,water));
          c=mix(c,uDeep,smoothstep(2.,7.,water));
          c=mix(vec3(.42,.37,.235),c,smoothstep(.0,1.08,depth)*.74+.26);
          c*=.71+.29*smoothstep(.0,.87,reef);
          float view=clamp(dot(n,v),0.,1.);
          float skyLight=pow(1.-view,4.);
          vec3 reflection=mix(vec3(.105,.34,.49),vec3(.89,.65,.43),pow(max(0.,dot(reflect(-v,n),uSun)),4.));
          c=mix(c,reflection,skyLight*.57+.043);
          float sun=max(dot(n,normalize(uSun+v)),0.);
          c+=uSunCol*(pow(sun,570.)*3.6+pow(sun,51.)*.095);
          float boundary=min(depth*1.37,reef*4.4);
          float grainy=texture2D(grain,p*.028+drift*1.6).g;
          float swash=boundary+chop.x*.31+broad.y*.47+fine.y*.16;
          float crest=.5+.5*cos(swash*6.1+t*1.55);
          float wash=(1.-smoothstep(.04,.52,swash+.11*sin(t*1.54)))*.87;
          wash+=smoothstep(.68,.99,crest)*(1.-smoothstep(.27,1.94,boundary))*.84;
          float foam=clamp(wash*(.23+grainy)*(.88+.62*broad.y),0.,1.);
          float glitter=smoothstep(.36,.61,chop.g*.6+fine.x*.52+broad.x*.5);
          c+=vec3(.68,.83,.85)*glitter*(1.-smoothstep(28.,95.,dist))*.55;
          c=mix(c,vec3(.93,1.,.94),foam);
          c=mix(c,vec3(.34,.51,.6),smoothstep(64.,430.,dist)*.92);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`;
      m.needsUpdate=true;
    });
    // Keep bands level in world space across every outcrop.
    stone.onBeforeCompile=shader=>{
      shader.uniforms.grain={value:noise};
      shader.vertexShader='varying vec3 crag;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec4 localRock=vec4(position,1.);
        #ifdef USE_INSTANCING
        localRock=instanceMatrix*localRock;
        #endif
        crag=(modelMatrix*localRock).xyz;`);
      shader.fragmentShader='uniform sampler2D grain;varying vec3 crag;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 p=vec2(crag.x*.76+crag.z*.86,crag.y);
        float mottling=texture2D(grain,p*.003).r*.64+texture2D(grain,p*.016).r*.36;
        float strata=texture2D(grain,vec2(p.x*.0007,(p.y+sin(p.x*.065)*.7+mottling*.42)*.006)).g;
        diffuseColor.rgb=mix(vec3(.081,.086,.09),vec3(.36,.278,.185),strata*.46+mottling*.45);
        diffuseColor.rgb*=.54+.46*smoothstep(.08,1.8,p.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.18,.065),smoothstep(.55,.73,mottling)*smoothstep(3.,10.,p.y));
      `);
    };
    // Attach to the animated spine and head so the pack and cap follow
    // leaning, looking around, jumping and the walk cycle.
    avatar.root.scale.set(1.16,1.12,1.16);
    const hip=avatar.root.children[0]?.children[0];
    const torso=hip?.children.find(o=>o.isGroup&&o.position.y===0)?.children[0];
    const head=torso?.children.find(o=>o.isGroup&&o.position.y>.5);
    const pack=new T.Group();
    if(torso){torso.add(pack);pack.position.set(0,.205,-.184)}
    else{avatar.root.add(pack);pack.position.set(0,1.06,-.184)}
    const canvas=mat('#bb6635'),webbing=mat('#543f34'),canvasTop=mat('#e19141');
    function padded(w,h,d,material,x,y,z,parent){
      const g=new T.BoxGeometry(w,h,d,5,5,5),p=g.attributes.position;
      const radius=Math.min(.046,w*.4,h*.4,d*.4);
      for(let i=0;i<p.count;i++){
        const v=new T.Vector3().fromBufferAttribute(p,i);
        const inner=v.clone().clamp(new T.Vector3(-w/2+radius,-h/2+radius,-d/2+radius),new T.Vector3(w/2-radius,h/2-radius,d/2-radius));
        v.sub(inner).setLength(radius).add(inner);p.setXYZ(i,v.x,v.y,v.z);
      }
      g.computeVertexNormals();return mesh(g,material,x,y,z,parent);
    }
    padded(.313,.368,.172,canvas,0,0,0,pack);
    padded(.33,.118,.20,canvasTop,0,.124,-.015,pack);
    padded(.246,.135,.075,webbing,0,-.079,-.083,pack);
    const bedroll=mesh(new T.CylinderGeometry(.065,.065,.405,14),mat('#6f9a9a'),0,.225,0,pack);bedroll.rotation.z=Math.PI/2;
    for(const sign of [-1,1]){
      mesh(new T.CylinderGeometry(.068,.068,.032,14),webbing,0,sign*.105,0,bedroll);
      mesh(new T.BoxGeometry(.03,.238,.02),webbing,sign*.102,.04,-.111,pack);
      mesh(new T.BoxGeometry(.042,.038,.022),bronze,sign*.102,.022,-.124,pack);
    }
    const badge=mesh(new T.BoxGeometry(.057,.057,.008),mat('#ffdc88'),0,-.065,-.123,pack);badge.rotation.z=.785;
    mesh(new T.CylinderGeometry(.041,.043,.177,10),mat('#9ed0cb',{metalness:.34}),.178,-.05,0,pack);
    const boot=mat('#75432b'),sole=mat('#25313a');
    for(const thigh of hip?.children.filter(o=>o.isGroup&&o.position.y<0)||[]){
      const knee=thigh.children.find(o=>o.isGroup);
      const ankle=knee?.children.find(o=>o.isGroup);
      if(!ankle)continue;
      // Keep the original sole height on the animated ankle.
      for(const shoe of ankle.children)if(shoe.isMesh)shoe.visible=false;
      const side=Math.sign(thigh.position.x);
      thigh.position.x=side*.092;
      mesh(new T.SphereGeometry(.067,10,7),mat('#263448'),0,0,0,knee);
      padded(.14,.135,.256,boot,0,-.007,.031,ankle);
      padded(.149,.045,.267,sole,0,-.073,.031,ankle);
      mesh(new T.CylinderGeometry(.084,.081,.106,12),boot,0,.062,-.003,ankle);
      mesh(new T.CylinderGeometry(.087,.086,.027,12),canvasTop,0,.112,-.003,ankle);
      padded(.091,.142,.11,mat('#33435c'),side*.048,-.195,-.016,thigh);
    }
    if(head){
      const cap=mat('#d45424');
      mesh(new T.SphereGeometry(.129,20,12,0,Math.PI*2,0,1.66),cap,0,.041,-.009,head);
      mesh(new T.CylinderGeometry(.135,.135,.048,24),mat('#aa3518'),0,.05,-.009,head);
      mesh(new T.BoxGeometry(.042,.033,.009),mat('#ecc47d'),0,.049,-.144,head);
    }
    // One small contact gradient tracks the feet and stays on the ground
    // while the player jumps.
    const contact=document.createElement('canvas');contact.width=contact.height=64;
    const cc=contact.getContext('2d'),fade=cc.createRadialGradient(32,32,0,32,32,32);
    fade.addColorStop(0,'rgba(14,16,18,.78)');fade.addColorStop(1,'rgba(14,16,18,0)');
    cc.fillStyle=fade;cc.fillRect(0,0,64,64);
    const shadow=mesh(new T.PlaneGeometry(1.23,.88,4,4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(contact),transparent:true,depthWrite:false}),0,0,0);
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
    scene.userData.rqSetQuality=value=>{
      currentQuality=value;
      const ratio=value==='low'?lowRatio:1;
      occlusion.value=value==='low'?lowMap:shadeMap;
      for(const patch of patches)patch.count=Math.ceil(patch.instanceMatrix.count*ratio);

      const bump=value==='low'?null:groundTexture.value;
      shingle.count=Math.ceil(shingleTotal*(value==='low'?.6:1));
      if(groundMaterial.bumpMap!==bump){groundMaterial.bumpMap=bump;groundMaterial.needsUpdate=true;}
    };
    scene.userData.rqSetQuality(quality);
    // The island creates its pickups after mounting the scenery. Reorient
    // the visible instances after simulation. The source transform, letter
    // atlas, pickup radius, rewards and removal are owned by the game.
    let pickups;
    const coin=new T.Object3D(),coinMatrix=new T.Matrix4();
    const ahead=new T.Vector3();
    function faceLetters(){
      if(pickups===undefined)pickups=scene.children.find(m=>m.isInstancedMesh&&m.geometry.attributes.aCell)||null;
      if(!pickups)return;
      for(let i=0;i<pickups.count;i++){
        pickups.getMatrixAt(i,coinMatrix);
        if(coinMatrix.elements[0]===0&&coinMatrix.elements[1]===0&&coinMatrix.elements[2]===0)continue;
        coin.position.setFromMatrixPosition(coinMatrix);
        coin.position.y=terrain.groundH(coin.position.x,coin.position.z)+1.16+.067*Math.sin(time.value*1.8+i*1.7);
        coin.quaternion.copy(camera.quaternion);
        coin.rotateY(Math.sin(time.value*1.52+i)*.23);
        coin.scale.setScalar(1.13);
        coin.updateMatrix();pickups.setMatrixAt(i,coin.matrix);
      }
      pickups.instanceMatrix.needsUpdate=true;
    }
    let bearing;
    let hudReady=false,lastMission=-1,mission=null,lastTick=0;
    const missions=[['01','Craft a lantern','Find the workbench beside camp.'],['02','Open the stone gate','Follow the trail. Read the carving.'],['03','Reach the river gate','Keep exploring beyond the first gate.'],['04','Explore the cave','Collect the word parts in order.'],['05','Take on Sky Run','Build, jump and read your way through.'],['06','Race the island','Find the kart track and complete three laps.'],['✓','Expedition complete','Explore again or beat your best time.']];
    const previous=scene.onBeforeRender;
    scene.onBeforeRender=function(...args) {
      if(previous)previous.apply(this,args);
      lighting.sun.position.copy(lighting.sun.target.position).addScaledVector(sky.uSun.value,80);
      lighting.sun.updateMatrixWorld();
      faceLetters();
      const {x,y,z}=avatar.root.position;
      const ground=terrain.groundH(x,z);
      const onDeck=z>61.85&&z<84.6&&Math.abs(x-1.5)<1.55;
      shadow.position.set(x,ground+(onDeck?.078:.025),z);
      shadow.rotation.z=Math.atan(terrain.groundH(x+.5,z)-terrain.groundH(x-.5,z));
      shadow.rotation.x=-Math.atan(terrain.groundH(x,z+.5)-terrain.groundH(x,z-.5));
      shadow.material.opacity=Math.max(.12,.94-(y-ground)*.81);
      const now=performance.now();
      if(now-lastTick<80)return;lastTick=now;
      const shell=window.__shell;
      if(!shell)return;
      if(!hudReady) {
        const hud=document.querySelector('.sh-hud');if(!hud)return;
        mission=document.createElement('div');mission.className='rq-mission';mission.setAttribute('aria-live','polite');
        mission.innerHTML='<span class="rq-mission-index"></span><div><span class="rq-mission-label">NEXT OBJECTIVE</span><strong></strong><span class="rq-mission-hint"></span></div>';
        bearing=document.createElement('span');bearing.className='rq-bearing';bearing.hidden=true;
        hud.append(mission,bearing);
        const toggle=document.querySelector('.sh-q-head');if(toggle&&toggle.getAttribute('aria-expanded')==='true')toggle.click();
        hudReady=true;
      }
      const s=shell.state;
      const index=!s.lanternCrafted?0:!s.gates.gate1?1:!s.gates.gate2?2:!s.caveCleared?3:!s.skyCleared?4:!s.kartDone?5:6;
      const target=['workbench','gate1','gate2','cave','skyrun','kart'][index];
      const spot=target&&shell.island.questPointer(target);
      const clipped=spot&&spot.dist>2.7&&(!spot.visible||spot.x<58||spot.x>innerWidth-58);
      bearing.hidden=!clipped||((index===1||index===2)&&spot.dist<12);
      const marker=document.querySelector('.sh-marker');
      if(marker)marker.style.visibility=clipped?'hidden':'';
      if(!bearing.hidden){
        ahead.set(0,0,-1).applyQuaternion(camera.quaternion);
        const location=[[7,68.5],[0,24],[-12,-35],[-8,-57.6]][index];
        const right=location?ahead.x*(location[1]-z)-ahead.z*(location[0]-x)>0:spot.x>innerWidth/2;
        bearing.dataset.side=right?'right':'left';
        const label=['Workbench','Stone gate','River gate','Cave','Sky Run','Kart race'][index];
        if(bearing.textContent!==label)bearing.textContent=label;
      }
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
