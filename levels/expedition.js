/* Presentation helpers for the last three worlds. Profile links always use the normal route. */
window.Expedition=(()=>{
  const query=new URLSearchParams(location.search);
  const review=window.parent===window&&!query.has('player')&&query.has('review');
  const page=document.currentScript.dataset.world;
  const tracks={
    level3:[['harbour','Harbour map',''],['boat','Canyon Jet','l3-boat'],['rocket','Rocket Run','l3-rocket'],['crack','Star Code','l3-crack']],
    level4:[['city','Cinema',''],['flight','Kingfisher Flight','l4-flight'],['dash','City Dash','l4-dash'],['board','Wild Board','l4-board'],['climb',"Gecko’s Climb",'l4-climb'],['crew','Sparkbot Workshop','l4-crew']],
    arcade:[['arcade','Game room',''],['maze','Glow Maze','a-maze'],['quiz','Quiz Raid','a-quiz'],['sky','Sky Forts','a-sky']]
  }[page];
  function route(){
    return review && tracks.find(t=>t[0]===document.querySelector('#rr-route')?.value)?.[2];
  }
  function decorate(){
    const play=document.querySelector('[data-a="play"]');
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
      if(records.some(r=>[...r.addedNodes].some(el=>el.querySelector?.('[data-a=play]')||el.matches?.('[data-a=play]'))))decorate();
    });
    observer.observe(document.body,{childList:true,subtree:true});
  });
  return {route};
})();
