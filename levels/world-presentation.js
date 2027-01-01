/* Shared art direction for the current Level 2–4 and Arcade renderers.
   The wrapper preserves the renderer API, scene lifetime and game callbacks. */
window.RQ_WORLD_PRESENTATION = (() => {
  const looks={
    level2:{top:'#263b56',mid:'#c38e83',horizon:'#eac2a0',fog:'#b5aaa1',sky:'#b7cbe2',ground:'#795a49',key:'#ffcf9d'},
    level3:{top:'#111b3c',mid:'#39486e',horizon:'#a18aa3',fog:'#677d96',sky:'#9bbddf',ground:'#33445b',key:'#f4c7a8'},
    level4:{top:'#151c35',mid:'#485477',horizon:'#b47d88',fog:'#6a7088',sky:'#a5bfe5',ground:'#453e58',key:'#ffd6ad'},
    arcade:{top:'#101b37',mid:'#304d76',horizon:'#7c9cbb',fog:'#7b99ab',sky:'#b5d2df',ground:'#394d63',key:'#ffe2b5'}
  };
  function skyFortMaterials(T,scene){
    if(scene.userData.sky)scene.userData.sky.visible=false;
    if(scene.userData.clouds)scene.userData.clouds.visible=false;
    const fill=new T.HemisphereLight('#ffeaca','#9ec6ff',1.65);
    scene.add(fill);
    const maps=new Set();
    scene.traverse(object=>{
      const list=object.material?(Array.isArray(object.material)?object.material:[object.material]):[];
      for(const material of list){
        const map=material.map;
        if(map&&map.image&&map.image.width===256&&map.image.height===256&&material.isMeshLambertMaterial)maps.add(map);
      }
    });
    for(const map of maps){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;const ctx=canvas.getContext('2d');
      if(!ctx)continue;
      let seed=771;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      const colours=['#80a965','#667a53','#806349','#758ca5','#385265','#9b9d91','#b4bcb3','#625646','#82725b','#438563','#929d9c','#526166','#68716b','#243844','#263c46','#c2c4b3'];
      for(let tile=0;tile<16;tile++){
        const x=tile%4*256,y=Math.floor(tile/4)*256;ctx.save();ctx.beginPath();ctx.rect(x,y,256,256);ctx.clip();ctx.translate(x,y);
        ctx.fillStyle=colours[tile];ctx.fillRect(0,0,256,256);
        for(let j=0;j<1600;j++){
          ctx.fillStyle=random()<.5?'rgba(12,25,28,.16)':'rgba(221,224,201,.12)';
          ctx.fillRect(random()*256,random()*256,1+random()*5,1+random()*3);
        }
        if([0,1,2,3,4].includes(tile)){
          ctx.lineWidth=1;ctx.strokeStyle='#0f243536';
          for(let row=0;row<5;row++){ctx.beginPath();ctx.moveTo(0,row*54+random()*8);ctx.lineTo(256,row*54+random()*8);ctx.stroke();}
          if(tile===0||tile===1){for(let j=0;j<90;j++){ctx.fillStyle='#91a77c44';ctx.beginPath();ctx.ellipse(random()*256,random()*256,2+random()*8,1+random()*4,random()*3,0,Math.PI*2);ctx.fill();}}
        }
        if(tile===5||tile===10){
          ctx.strokeStyle='#263b4266';ctx.lineWidth=3;
          for(let row=0;row<5;row++){const yy=row*52;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(256,yy);ctx.stroke();for(let xx=(row%2)*64;xx<300;xx+=128){ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx,yy+52);ctx.stroke();}}
        }
        if(tile===7||tile===8){ctx.strokeStyle='#263a3388';ctx.lineWidth=2;for(let j=0;j<35;j++){ctx.beginPath();ctx.moveTo(j*8,0);ctx.bezierCurveTo(j*8+random()*10,75,j*8-random()*9,175,j*8,256);ctx.stroke();}}
        if(tile===9){for(let j=0;j<150;j++){ctx.fillStyle=random()<.5?'#254e3f88':'#83a17a55';ctx.beginPath();ctx.ellipse(random()*256,random()*256,4+random()*9,2+random()*5,random()*6,0,Math.PI*2);ctx.fill();}}
        if([6,11,12,13,14,15].includes(tile)){
          ctx.lineWidth=6;ctx.strokeStyle=tile>=13?'#bba575':'#1c364a66';ctx.strokeRect(8,8,240,240);
          ctx.fillStyle='#c7cdbe';for(const xx of [18,238])for(const yy of [18,238]){ctx.beginPath();ctx.arc(xx,yy,3,0,Math.PI*2);ctx.fill();}
          if(tile===11||tile===12){ctx.lineWidth=4;ctx.strokeStyle='#223c4d88';ctx.beginPath();ctx.moveTo(20,20);ctx.lineTo(236,236);ctx.moveTo(236,20);ctx.lineTo(20,236);ctx.stroke();}
          if(tile===13){ctx.fillStyle='#e5dbc1';ctx.fillRect(119,78,18,100);}
          if(tile===14){ctx.strokeStyle='#deca94';ctx.lineWidth=7;ctx.beginPath();ctx.arc(128,128,88,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#edf4de';ctx.beginPath();ctx.arc(128,128,10,0,Math.PI*2);ctx.fill();}
        }
        ctx.restore();
      }
      map.image=canvas;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
    }
    const dome=new T.Mesh(new T.SphereGeometry(220,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
      vertexShader:'varying vec3 rqSkyDirection;void main(){rqSkyDirection=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;gl_Position.z=p.w*.9999;}',
      fragmentShader:`
varying vec3 rqSkyDirection;
float skyHash(vec2 a){vec3 b=fract(vec3(a.xyx)*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
float clouds(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(skyHash(i),skyHash(i+vec2(1.,0.)),f.x),mix(skyHash(i+vec2(0.,1.)),skyHash(i+1.),f.x),f.y);
}
void main(){
 vec3 d=normalize(rqSkyDirection);float h=max(0.,d.y);
 vec3 c=mix(vec3(.24,.49,.78),vec3(.025,.11,.32),smoothstep(-.05,.67,h));
 vec2 q=d.xz*2.8/max(.055,h+.06);
 float n=clouds(q)*.54+clouds(q*2.07)*.27+clouds(q*4.5)*.13+clouds(q*9.3)*.06;
 float cloud=smoothstep(.48,.72,n)*smoothstep(.02,.24,h);
 c=mix(c,mix(vec3(.55,.49,.57),vec3(1.,.92,.78),smoothstep(.45,.75,n)),cloud*.84);
 float sun=max(0.,dot(d,normalize(vec3(-.5,.25,-.6))));
 c+=vec3(1.,.64,.3)*(pow(sun,24.)*.45+pow(sun,256.)*.9+smoothstep(.9991,.9993,sun)*2.);
 // Two cloud layers under the islands, with a warm sun-facing edge.
 float below=smoothstep(.01,.23,-d.y);
 vec2 floorUV=2.85*d.xz/max(.17,-d.y+.12);
 float mist=clouds(floorUV)*.56+clouds(floorUV*2.1)*.29+clouds(floorUV*4.3)*.15;
 vec3 bank=mix(vec3(.106,.218,.42),vec3(.55,.69,.83),smoothstep(.26,.65,mist));
 bank=mix(bank,vec3(1.,.85,.66),smoothstep(.56,.76,mist));
 c=mix(c,bank,below);
 c+=vec3(.24,.12,.06)*exp(-abs(d.y)*9.);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
    }));
    dome.frustumCulled=false;dome.renderOrder=-30;dome.onBeforeRender=(r,s,camera)=>dome.matrixWorld.copyPosition(camera.matrixWorld);scene.add(dome);
    if(scene.fog&&scene.fog.color)scene.fog.color.set('#9bbada');
    document.documentElement.dataset.rqSkyFort='weathered';
  }
  function styleScene(T,scene,renderer,page){
    if(scene.userData.rqRally||scene.userData.rqExpedition||scene.userData.rqWorldPresentation)return;
    scene.userData.rqWorldPresentation=true;
    const look=looks[page],materials=new Set();let dome=null;
    scene.traverse(object=>{
      if(object.isHemisphereLight){object.color.set(look.sky);object.groundColor.set(look.ground);object.intensity=Math.max(object.intensity,1.25);}
      if(object.isDirectionalLight){object.color.set(look.key);}
      const list=object.material?(Array.isArray(object.material)?object.material:[object.material]):[];
      for(const material of list){
        if(materials.has(material))continue;materials.add(material);
        const u=material.uniforms;
        if(u?.uShal&&u?.uHW){
          // Refract the glacial water and break up the canyon reflection with the flow.
          material.fragmentShader=material.fragmentShader.replace('float bump = 0.55 + vRapid * 1.6;', 'float bump = .33 + vRapid*.92;')
            .replace('vec3 col = mix(base, uSky, 0.08 + fres * 0.6);',`
              float shoal=smoothstep(.15,1.,sh+.24*n1);
              base=mix(vec3(.006,.135,.207),vec3(.024,.41,.365),shoal);
              float bend=sin(vS*.024)*.22;
              float bank=smoothstep(.1,.94,abs(vLat/uHW+bend)+.34*(n1-.5));
              vec3 reflected=mix(vec3(.26,.52,.75),vec3(.052,.067,.084),smoothstep(.19,.7,bank+.47*hx+.2*hz));
              vec3 col=mix(base*(.67+.56*n2),reflected,.12+.68*fres);
              col*=1.-.42*bank;
              col+=vec3(.10,.19,.18)*smoothstep(.64,.86,n2+.11*hx2);
            `).replace('edge * (0.45 + 0.55 * n2)','edge * smoothstep(.2,.69,n2) * (.32 + .65*n1)').replace('140.0) * 2.2','96.0) * 1.2');
        }
        if(u){
          const top=u.top||u.uTop,mid=u.mid||u.uMid,horizon=u.hor||u.uHor;
          if(top&&mid&&horizon&&top.value&&top.value.isColor){top.value.set(look.top);mid.value.set(look.mid);horizon.value.set(look.horizon);dome=object;}
          if(u.uShallow&&u.uDeep){u.uShallow.value.set('#46b9b4');u.uDeep.value.set('#123958');}
        }
        // Surface detail is confined to broad untextured terrain. Picture/word
        // textures, emissive game cues, small models and UI canvases are excluded.
        if((!material.isMeshStandardMaterial&&!material.isMeshLambertMaterial)||material.map||!material.vertexColors||material.roughness<.8||!object.geometry||object.geometry.attributes.position.count<1200)continue;
        const previous=material.onBeforeCompile;
        material.onBeforeCompile=function(shader,...args){
          if(previous)previous.call(this,shader,...args);
          shader.vertexShader='varying vec3 rqSurfaceWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrqSurfaceWorld=(modelMatrix*vec4(position,1.)).xyz;');
          shader.fragmentShader='varying vec3 rqSurfaceWorld;\nfloat rqSurfaceHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float rqGrit=mix(rqSurfaceHash(floor(rqSurfaceWorld.xz*10.)),.5,smoothstep(.04,.24,length(fwidth(rqSurfaceWorld))));
float rqStrata=sin(rqSurfaceWorld.y*2.8+sin(rqSurfaceWorld.x*.17)*1.4)*.5+.5;
diffuseColor.rgb*=.87+.15*rqGrit;
diffuseColor.rgb*=mix(vec3(.87,.92,1.0),vec3(1.05,1.0,.94),smoothstep(.1,.85,rqStrata));`);
        };
        material.customProgramCacheKey=()=> 'rq-world-surface-v1';material.needsUpdate=true;
      }
    });
    // Retain authored space environments (planets, nebulae and stars). A simple
    // map sky receives a twilight palette; richer bespoke sky shaders stay intact.
    if(dome&&scene.fog&&scene.fog.color){scene.fog.color.set(look.fog);}
    if(dome&&page==='level3'){
      const geometry=new T.BufferGeometry(),positions=[];
      let seed=127;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      for(let j=0;j<220;j++){
        const angle=random()*Math.PI*2,y=.18+random()*.8,r=480;
        const horizontal=Math.sqrt(1-y*y)*r;
        positions.push(Math.cos(angle)*horizontal,y*r,Math.sin(angle)*horizontal);
      }
      geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
      const stars=new T.Points(geometry,new T.PointsMaterial({color:'#e0edff',size:1.05,sizeAttenuation:true,transparent:true,opacity:.7,depthWrite:false,fog:false}));
      stars.frustumCulled=false;
      stars.onBeforeRender=(r,s,camera)=>stars.matrixWorld.copyPosition(camera.matrixWorld);
      scene.add(stars);
    }
    if(renderer.domElement.closest?.('.rr-root')){
      const glint=new T.DirectionalLight('#6fe1ff',2.1);
      glint.position.set(-2,3,-4);
      scene.add(glint);
    }
    if(scene.userData.rqGround)window.RQLandscape?.map(T,scene,renderer,page);
    if(page==='arcade'&&renderer.domElement.closest('.si-root'))skyFortMaterials(T,scene);
    document.documentElement.dataset.rqWorldPresentation=page;
  }
  function install(T,page){
    document.documentElement.dataset.rqWorld=page;
    if(!T||!T.WebGLRenderer||!looks[page]||new URLSearchParams(location.search).get('look')==='original')return;
    const Original=T.WebGLRenderer;if(Original.rqWrapped)return;
    class ArtDirectedRenderer extends Original{
      constructor(...args){
        super(...args);const originalRender=this.render;
        this.render=(scene,camera)=>{
          if(scene&&scene.isScene&&!scene.userData.rqWorldPresentation){
            try{styleScene(T,scene,this,page);}catch(error){scene.userData.rqWorldPresentation=true;console.warn('World presentation unavailable',error);}
          }
          return originalRender.call(this,scene,camera);
        };
      }
    }
    ArtDirectedRenderer.rqWrapped=true;T.WebGLRenderer=ArtDirectedRenderer;
  }
  return {install};
})();
