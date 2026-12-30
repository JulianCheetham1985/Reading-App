/* Fern Valley's two platform stages and coastal circuit.
   All coordinates here are decorative. Collision and letter placement belong to the game. */
window.FernTrails=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const images={};
  const tau=Math.PI*2;
  function random(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function prepare(){
    for(const key of ['sky','cave']){
      const image=images[key]=new Image();
      image.decoding='async';image.fetchPriority='low';image.src='../assets/fern-'+key+'.webp';
    }
  }
  if(document.readyState==='complete')prepare();else window.addEventListener('load',prepare,{once:true});
  const rand=random(912);
  const dust=Array.from({length:83},()=>[rand(),rand(),rand(),rand()*tau]);
  function view(c,key,scroll,lift){
    const img=images[key];
    if(!img?.naturalWidth)return false;
    const sky=key==='sky',w=c.canvas.width,h=c.canvas.height;
    const ratio=Math.max(1.045*h/img.naturalHeight,w*1.09/img.naturalWidth);
    const W=img.naturalWidth*ratio,H=img.naturalHeight*ratio;
    const x=(w-W)*(sky?.31:.61)+(w-W)*.29*Math.sin(scroll*.00045);
    const y=(h-H)*(.50+.34*Math.sin(lift*.002));
    c.save();c.setTransform(1,0,0,1,0,0);
    c.drawImage(img,x,y,W,H);
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,sky?'#19456755':'#03101a55');
    grad.addColorStop(.32,sky?'#ffe0a909':'#0613210a');
    grad.addColorStop(.7,sky?'#bbedea40':'#03182351');
    grad.addColorStop(1,sky?'#30556948':'#030f18bd');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    const time=reduced?0:performance.now()*.001;
    c.globalCompositeOperation='lighter';
    c.fillStyle=sky?'#fff3b0':'#49f5ed';
    for(const [u,v,z,phase] of dust){
      const dx=((u-scroll*(.00013+.00012*z)+Math.sin(time*.23+phase)*.008)%1+1)%1;
      const dy=v*.93+.034*Math.cos(time*.3+phase);
      const a=.45+.44*Math.sin(time*.91+phase);
      c.globalAlpha=a*.68;
      c.beginPath();c.arc(dx*w,dy*h,(.45+z*1.23)*h/800,0,tau);c.fill();
      if(!sky){c.globalAlpha=a*.07;c.beginPath();c.arc(dx*w,dy*h,(1.6+z*4)*h/800,0,tau);c.fill()}
    }
    c.restore();return true;
  }
  // Warm highlights on broken vertical rock faces, clipped by each island's footprint.
  const surfaces=new WeakMap();
  function stone(c,block){
    let tile=surfaces.get(block);
    if(!tile){
      const w=block.w+16,h=block.cache.depth+12,r=random(block.seed|0);
      tile=document.createElement('canvas');tile.width=Math.ceil(w);tile.height=Math.ceil(h);
      const g=tile.getContext('2d');
      const base=g.createLinearGradient(0,0,0,h);
      base.addColorStop(0,'#29352c');base.addColorStop(.26,'#624e3f');base.addColorStop(1,'#26384a');
      g.fillStyle=base;g.fillRect(0,0,w,h);
      for(let x=-25;x<w;){
        const b=12+r()*37,y=h*(.3+r()*.6),d=x+b*.4;
        g.fillStyle=r()<.5?'#b497712f':'#201e283f';g.beginPath();
        g.moveTo(x,0);g.lineTo(x+b,0);g.lineTo(d+9,y*.6);g.lineTo(d-19,h);g.lineTo(x-24,h);g.closePath();g.fill();
        g.fillStyle='#ffce931f';g.beginPath();g.moveTo(x,3);g.lineTo(d-18,y);g.lineTo(x-19,h);g.fill();
        x+=b;
      }
      for(let i=0;i<w*h*.022;i++){
        g.fillStyle=r()<.45?'#221c322f':'#fdd39824';
        g.fillRect(r()*w,r()*h,.6+r()*2,.5+r());
      }
      for(let i=0;i<w*.36;i++){
        const x=r()*w,y=r()*18+6;
        g.fillStyle=['#20352c','#345139','#57753b','#708640'][i%4];
        g.beginPath();g.ellipse(x,y,r()*8,r()*7,0,0,tau);g.fill();
      }
      for(let j=0;j<w/6;j++){
        const x=r()*w,y=r()*h,a=r()*32+9;
        g.fillStyle=r()>.5?'#16243831':'#baa38c22';
        g.beginPath();g.moveTo(x,y);g.lineTo(x+a,y-a*.08);g.lineTo(x+a*.43,y+a*.29);g.lineTo(x-10,y+a*.2);g.fill();
      }
      surfaces.set(block,tile);
    }
    c.drawImage(tile,block.x-8,block.y);
  }
  function vines(c,block){
    const r=random(block.seed+56);
    c.save();
    for(let x=block.x+5;x<block.x+block.w;x+=14+r()*58){
      const h=13+65*r()**2;
      c.strokeStyle='#344734';c.lineWidth=1.4;
      c.beginPath();c.moveTo(x,block.y+10);
      c.quadraticCurveTo(x+3,block.y+h*.47,x-3,block.y+h);c.stroke();
      for(let j=12;j<h;j+=4){
        const side=j%8===0?-1:1;
        c.fillStyle=r()>.5?'#7c963f':'#497639';
        c.beginPath();c.ellipse(x+side*3-3*j/h,block.y+j,2,4,-side*.63,0,tau);c.fill();
      }
    }
    c.restore();
  }
  function gear(c,y,head){
    c.save();c.translate(0,y);
    if(head){
      c.fillStyle='#932e21';c.beginPath();c.ellipse(2,0,16.8,15.2,0,Math.PI,2*Math.PI);c.fill();
      c.fillStyle='#d04b2b';c.beginPath();c.ellipse(6,-3,11,12,0,Math.PI,2*Math.PI);c.fill();
      c.fillStyle='#74291c';c.beginPath();c.ellipse(12,-1,14,2.8,.07,0,Math.PI*2);c.fill();
      c.fillStyle='#f7b852';c.fillRect(10,-9,4,4);
      c.fillStyle='#ec8961';c.beginPath();c.ellipse(2,-15,2.8,1.7,0,0,tau);c.fill();
    }else{
      const box=(x,y,w,h,r,k)=>{c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
      box(-24,-4,15,33,5,'#492f2a');box(-23,-4,12,30,4,'#975033');
      box(-24,-3,14,10,3,'#bf7139');box(-22,10,10,10,2,'#733723');
      box(-20,5,4,4,1,'#fbd085');box(-11,-5,3,24,1,'#9b5c37');
      box(-23,0,1,15,1,'#ffd583');
    }
    c.restore();
  }
  function pools(c,level,left,right){
    c.save();c.globalCompositeOperation='screen';
    const glow=(x,y,r,col)=>{
      const g=c.createRadialGradient(x,y,1,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    };
    for(const f of level.torches)if(f.x>left-200&&f.x<right+200)glow(f.x,f.y+44,214,'#ff963354');
    for(const f of level.crystals)if(f.x>left-150&&f.x<right+150)glow(f.x,f.y-5,110*f.size,'#12bcad67');
    c.restore();
  }
  // Only the stand-alone review page can start directly in a side activity.
  // Never send review turns to the player shell or change gate / quest state.
  const params=new URLSearchParams(location.search);
  const review=window.parent===window&&!params.has('player')&&(params.has('review')||location.protocol==='file:');
  function reviewMenu(boot){
    if(!review)return;
    const select=document.createElement('select');
    select.setAttribute('aria-label','Start at');
    for(const [value,label] of Object.entries({island:'Fern Valley',bench:'Workbench',stone:'Stone gate',river:'River gate',cave:'Cave run',sky:'Sky Run',kart:'Kart Race'})){
      select.add(new Option(label,value,false,value===params.get('review')));
    }
    const label=document.createElement('label');
    label.className='review-route';label.append('Start at',select);
    const audio=document.createElement('label');
    audio.className='review-audio';
    const check=document.createElement('input');check.type='checkbox';check.checked=true;
    audio.append(check,'Play music and voice');
    boot.querySelector('.sh-play')?.before(label,audio);
  }
  function openReview(boot,routes){
    if(!review)return;
    const route=boot.querySelector('.review-route select')?.value;
    if(Object.hasOwn(routes,route))setTimeout(routes[route],120);
  }
  return {view,stone,vines,gear,pools,reviewMenu,openReview};
})();
