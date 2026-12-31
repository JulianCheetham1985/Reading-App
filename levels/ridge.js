/* Presentation helpers for the second expedition. Profile links always use the normal route. */
window.Redrock=(()=>{
  const query=new URLSearchParams(location.search);
  const review=window.parent===window&&!query.has('player')&&query.has('review');
  const tracks=[['ridge','Ridge map',''],['rally','Ridge Rally','l2-moto'],['quarry','Quarry Word Hunt','l2-search'],['drop','Letter Drop','l2-stack']];
  function route(){
    return review && tracks.find(t=>t[0]===document.querySelector('#rr-route')?.value)?.[2];
  }
  function decorate(){
    const play=document.querySelector('.ll-bg2 [data-a="play"]');
    if(!play||play.dataset.rr)return;
    play.dataset.rr='yes';
    if(review){
      const row=document.createElement('label');
      row.className='rr-choose';row.textContent='Start at';
      const select=document.createElement('select');select.id='rr-route';
      for(const [value,title] of tracks)select.add(new Option(title,value,false,query.get('review')===value));
      row.append(select);play.parentElement.before(row);
      if(query.get('silent')!=='1'){
        const music=document.createElement('label');
        music.className='rr-sound';
        music.innerHTML='<input type="checkbox" checked> Music and voice';
        play.after(music);
      }
    }
  }
  document.addEventListener('DOMContentLoaded',()=>{
    if(window.RQ_ENTRY_LOCKED)return;
    decorate();
    const observer=new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(el=>el.classList?.contains('ll-bg2'))))decorate();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  });
  function inset(c,word,row,col,w,h,font){
    c.save();c.fillStyle='#ffdf94';c.strokeStyle='#73401f';c.lineWidth=9;
    c.beginPath();c.roundRect(col*w+3,row*h+5,word.length*w-6,h-10,h*.30);
    c.fill();c.stroke();c.fillStyle='#122d38';c.font='bold 88px '+font;
    [...word].forEach((v,i)=>c.fillText(v,(col+i+.5)*w,(row+.53)*h));
    c.restore();
  }
  // Low exhaust pulses with a soft rolling gravel bed. Both run on the
  // bike's own audio context and share its speed envelope and ducking.
  function motor(ctx,source,filter){
    const wave=ctx.createPeriodicWave(new Float32Array(9),new Float32Array([0,.92,.33,.46,.22,.12,.08,.09,.03]));
    source.setPeriodicWave(wave);
    const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const out=noise.getChannelData(0);
    for(let i=0;i<out.length;i++)out[i]=Math.random()*2-1;
    const dust=ctx.createBufferSource(),level=ctx.createGain();
    dust.buffer=noise;dust.loop=true;level.gain.value=1.2;
    dust.connect(level).connect(filter);dust.start();
    source.onended=()=>dust.stop();
  }
  return {route,inset,motor};
})();
