/* Shared music and recorded speech. The game still owns its preferences,
   quest timing, speech promises and microphone. No spoken input leaves this module. */
window.RQStudio = (() => {
  const page = document.currentScript.dataset.world;
  const first = page === 'level1';
  const ridge = page === 'level2';
  const query = new URLSearchParams(location.search);
  const silent = query.get('silent') === '1';
  const bank = '../assets/audio/';
  const tracks = {
    island:'fern', cave:'puzzle', sky:'flight', kart:'chase',
    ridge:'redrock', rally:'ridge', quarry:'quarry', drop:'arcade',
    harbour:'harbour', canyon:'chase', orbit:'flight', code:'puzzle',
    city:'city', hero:'flight', dash:'chase', jungle:'fern', gecko:'puzzle', workshop:'ridge',
    arcade:'arcade', glow:'ridge', raid:'city', forts:'flight'
  };
  const welcome = {level1:0,level2:1,level3:2,level4:3,arcade:4};
  const player = query.get('player') || '';
  const review=window.parent===window&&!query.has('player')&&(query.has('review')||location.protocol==='file:');
  let reviewSpeech=true;
  const prefix = /^[A-Za-z0-9-]{1,40}$/.test(player) ? 'p:'+player+':' : '';
  const stored = key => { try { return localStorage.getItem(prefix+key) ?? localStorage.getItem(key); } catch { return null; } };
  const normalize = s => String(s).trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' ');
  const guide=first?'fv-guide':ridge?'rr-guide':'guide';
  const sample = 'kia ora! this is your reading voice';
  const files = new Map();
  let ctx, mix, musicBus, filter, playing, theme, desired, ducking=0, ready=false;
  let speech, music, selected, lastVoice=0, voiceNode, unlockDone=false;
  let generation=0, script, open=true, welcomeDone=false;
  const Context = window.AudioContext || window.webkitAudioContext;
  function fetchOK(url){
    return fetch(bank+url).then(r=>{ if(!r.ok)throw Error(url);return r; });
  }
  function buffer(name) {
    if(!files.has(name)) {
      const job=fetchOK(name+'.mp3').then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data))
        .catch(()=>{ files.delete(name);return null; });
      files.set(name,job);
      // Only retain a few decoded stems, especially on tablets.
      for(const key of files.keys()){
        if(files.size<=5)break;
        if(key!==name&&key!==desired&&key!==guide)files.delete(key);
      }
    }
    return files.get(name);
  }
  function unlock() {
    if(!ctx||silent)return;
    unlockDone=true;
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    if(desired&&!playing&&!(!first&&document.querySelector('[data-a=play]')))change(desired);
  }
  const muted=()=>silent || (review ? !reviewSpeech : first ? stored('ll.mute')==='1' : speech.isMuted());
  function volume(){
    const n=first ? ({off:0,low:.29,medium:.56}[music.level()]??.29) : music.volume();
    return first ? n : .68*Math.pow(n,1.18);
  }
  function ramp(param,value,tau){
    const t=ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setTargetAtTime(value,t,tau);
  }
  function balance(){
    ramp(musicBus.gain,volume()*(ducking ? .24:1),ducking ? .026:.19);
    ramp(filter.frequency,ducking?2900:19000,ducking ? .032:.24);
  }
  function dip(on){ducking=Math.max(0,ducking+(on?1:-1));balance();}
  function fade(track,seconds){
    if(!track)return;
    const t=ctx.currentTime;
    const a=track.fader.gain;
    if(a.cancelAndHoldAtTime)a.cancelAndHoldAtTime(t);
    else {const v=a.value;a.cancelScheduledValues(t);a.setValueAtTime(v,t);}
    a.linearRampToValueAtTime(0,t+seconds);
    track.src.stop(t+seconds+.02);
  }
  async function change(name) {
    desired=name;
    const id=++generation;
    if(!name||!volume()||!open){
      fade(playing,.12);playing=null;return;
    }
    if(playing?.name===name){balance();return;}
    const data=await buffer(name);
    if(id!==generation||!data||!open||!unlockDone)return;
    const src=ctx.createBufferSource(),fader=ctx.createGain();
    src.buffer=data;src.loop=true;
    src.connect(fader).connect(musicBus);
    const now=ctx.currentTime;
    // Fade across the outgoing tail. Each cue loops on an integral bar count.
    const start=now+(playing ? .22:.015);
    fader.gain.setValueAtTime(0,now);
    fader.gain.setValueAtTime(0,start);
    fader.gain.linearRampToValueAtTime(1,start+(playing ? .46:.13));
    fade(playing,.55);
    src.start(start);
    playing={name,src,fader};
    balance();
  }
  function cancelVoice(){
    ++lastVoice;
    if(voiceNode){
      const v=voiceNode;voiceNode=null;
      ramp(v.gain.gain,0,.004);
      v.source.stop(ctx.currentTime+.024);
      v.done();
    }
  }
  const timeout=(p,ms)=>new Promise(resolve=>{
    const id=setTimeout(()=>resolve(null),ms);
    p.then(value=>{clearTimeout(id);resolve(value);},()=>{clearTimeout(id);resolve(null);});
  });
  async function say(text,options,original,isGuide=false) {
    if(muted())return 'muted';
    if(!open || document.hidden)return 'none';
    const key=normalize(text);
    if(!key)return 'empty';
    const spelling=theme==='workshop'&&options?.spelling;
    const lookup=spelling?'#'+key:page==='level3'&&/^final (leg|lap)/.test(key)?'@leg':ridge&&/^final lap\. beat .+ to win the gold chest$/.test(key)?'@lap':first&&/^final lap\. beat \d+ \d+ to win the gold chest$/.test(key)?'@lap':key==='kia ora. this is your reading voice' ? sample : key;
    if(isGuide&&(voiceNode||ducking))return;
    cancelVoice();
    const id=lastVoice;
    const use=selected && !key.includes('___');
    const row=use&&(await timeout(script,900))?.[lookup];
    const lessonAudio=row&&/^(lesson|syllables|prompt-|answers)|-letters$/.test(row[0]);
    const data=row&&await timeout(buffer(row[0]),isGuide?1900:lessonAudio?1600:700);
    if(id!==lastVoice||muted()||document.hidden||!open)return 'muted';
    if(!data||ctx.state!=='running'){
      if(isGuide)return;
      dip(true);
      try{return await original(spelling?key.toUpperCase().split('').join(', '):text,options);}finally{dip(false);}
    }
    if(!isGuide)originalStop();
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=data;
    gain.gain.value=.84;
    source.connect(gain).connect(mix);
    dip(true);
    try{
      await new Promise(resolve=>{
        const done=()=>{if(voiceNode?.source===source)voiceNode=null;resolve();};
        voiceNode={source,gain,done};
        source.onended=done;
        source.start(ctx.currentTime+.038,row[1],row[2]);
      });
      return 'phone';
    }finally{dip(false);}
  }
  let originalStop;
  let strike=0, lastHit=-1;
  function pickup(size){
    if(!ready||ctx.state!=='running')return false;
    const now=ctx.currentTime;
    if(now-lastHit<.063)return true;
    if(now-lastHit>1.3)strike=0;
    lastHit=now;
    const notes=theme==='quarry'?[64,67,69,71,74]:theme==='drop'?[69,72,74,76,79]:theme==='cave'?[72,75,77,79,80]:[69,74,76,78,81];
    const note=notes[strike++%notes.length];
    const pitches=size>1?[notes[1],notes[2],notes[4]]:[note];
    pitches.forEach((m,index)=>{
      const at=now+.009+index*.091;
      for(const [partial,level,ring] of [[1,.072,.42],[2.003,.021,.19],[3.94,.01,.088]]){
        const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=440*2**((m-69)/12)*partial;
        g.gain.setValueAtTime(.0001,at);
        g.gain.linearRampToValueAtTime(level*(ducking ? .32:1),at+.006);
        g.gain.exponentialRampToValueAtTime(.0001,at+ring);
        o.connect(g).connect(mix);o.start(at);o.stop(at+ring+.015);
      }
    });
    return true;
  }
  function connect(m,s,effects){
    if(!Context||!/^https?:$/.test(location.protocol)||ready)return;
    music=m;speech=s;
    if(silent){s.speak=async()=> 'muted';s.prime=()=>{};m.play=()=>{};return;}
    try{
      ctx=new Context();
      mix=ctx.createDynamicsCompressor();
      mix.threshold.value=-4;mix.ratio.value=6;mix.knee.value=3;mix.attack.value=.004;mix.release.value=.19;
      mix.connect(ctx.destination);
      filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=-4;
      musicBus=ctx.createGain();musicBus.connect(filter).connect(mix);
    }catch{return;}
    ready=true;
    const manifest=first?'fern-reader':ridge?'ridge-reader':'reader';
    script=fetchOK(manifest+'.json?v=voice2').then(r=>r.json()).catch(()=>null);
    const classic=s.speak.bind(s);
    originalStop=s.stop.bind(s);
    selected=review||!first||!stored('rd.voice')||stored('rd.voice')==='studio';
    s.stop=()=>{cancelVoice();originalStop();};
    // The reveal animation can ask again while the same word is still sounding.
    let current;
    s.speak=(text,options)=>{
      if(current&&current.id===lastVoice&&current.key===normalize(text))return current.promise;
      const promise=say(text,options,classic);
      current={key:normalize(text),id:lastVoice,promise};
      const release=()=>{if(current?.promise===promise)current=null;};
      promise.then(release,release);return promise;
    };
    // The flights issue the final piece and the reveal in the same frame.
    // Wait only for that piece. Navigation, stop or a new prompt supersedes it.
    const speakWord=s.speakWord?.bind(s);
    let piece;
    s.speakChunk=chunk=>{
      const text=typeof chunk==='string'?chunk:chunk?.say||chunk?.t;
      const promise=s.speak(text,{rate:.8,spelling:theme==='workshop'});
      const active=piece={chunk,id:lastVoice,promise};
      const clear=()=>{if(piece===active)piece=null;};
      promise.then(clear,clear);
      return promise;
    };
    if(speakWord)s.speakWord=word=>{
      const tail=word?.chunks?.[word.chunks.length-1];
      const prev=piece;
      if(!tail||tail!==prev?.chunk||prev.id!==lastVoice||theme==='workshop'||theme==='drop')return speakWord(word);
      return prev.promise.then(()=>{
        if(prev.id!==lastVoice||!open||muted())return 'muted';
        return speakWord(word);
      });
    };
    if(!first){
      // Keep the current find intact. At most one following word is relevant,
      // even when several short drags finish in less than a second.
      let pending,draining,epoch=0;
      const direct=s.speak,stop=s.stop;
      const reset=()=>{pending=draining=null;epoch++;};
      s.stop=()=>{reset();stop();};
      s.foundWord=w=>{
        pending=typeof w==='string'?w:w.say||w.word;
        if(!draining){
          const token=epoch;
          draining=(async()=>{
            while(pending&&token===epoch){
              const word=pending;pending=null;
              await direct(word,{rate:.85});
            }
            if(token===epoch)draining=null;
          })();
        }
        return draining;
      };
      s.speak=async(text,options)=>{
        const token=epoch;
        if((theme==='quarry'||theme==='gecko')&&draining&&/puzzles? cleared/i.test(text)){
          await draining;
          if(epoch!==token)return 'muted';
        }
        reset();
        return direct(text,options);
      };
      if(effects){
        const play=effects.play.bind(effects);
        effects.play=name=>{
          if(muted())return;
          if(['coin','good','clear','finish','start'].includes(name)){
            if(pickup(name==='clear'||name==='finish'?2:1))return;
          }
          return play(name);
        };
      }
    }
    if(first){
      const oldLabel=s.voiceLabel.bind(s),oldList=s.voices.bind(s),oldChoose=s.setVoice.bind(s);
      s.voiceLabel=()=>selected?'Adventure guide':oldLabel();
      s.voices=()=>[{name:'studio',label:'Adventure guide',lang:'en-NZ'},...oldList()];
      s.setVoice=name=>{s.stop();selected=name==='studio';return oldChoose(selected?'':name);};
      if(review){
        let vol='low',previous='low';
        m.level=()=>vol;
        m.on=()=>vol!=='off';
        m.setLevel=value=>{
          if(!['off','medium','low'].includes(value))return vol;
          if(vol!=='off')previous=vol;
          vol=value;balance();change(desired);return vol;
        };
        m.toggle=()=>m.setLevel(m.on()?'off':previous);
        document.addEventListener('click',event=>{
          if(!event.target.closest('.sh-play'))return;
          const audio=document.querySelector('.review-audio input');
          if(audio&&!audio.checked){reviewSpeech=false;m.setLevel('off');}
        },true);
      }else{
        const set=m.setLevel.bind(m);
        m.setLevel=value=>{const r=set(value);balance();change(desired);return r;};
      }
      m.playing=()=>!!playing;
      m.mood=()=>theme;
    }else{
      if(review){
        let vol=.53;
        m.volume=()=>vol;
        m.setVolume=value=>{vol=Math.max(0,Math.min(1,+value||0));};
        s.isMuted=()=>!reviewSpeech;
        s.setMuted=value=>{reviewSpeech=!value;if(value)s.stop();};
      }
      const set=m.setVolume.bind(m);
      m.setVolume=value=>{set(value);balance();change(desired);};
      Object.defineProperty(m,'theme',{get:()=>theme});
    }
    m.play=value=>{
      if(first&&theme!==value&&theme)cancelVoice();
      if(!first&&theme!==value&&theme)s.stop();
      theme=value;
      change(tracks[value]||null);
      if(selected&&!muted()){
        if(value==='drop')buffer('ridge-letters');
        if(value==='workshop')buffer('workshop-letters');
        if(value==='orbit'||value==='hero')buffer('syllables2');
        if(first&&(value==='island'||value==='cave'||value==='sky'))buffer('syllables1');
      }
      if(first&&value==='island'&&!welcomeDone){
        welcomeDone=true;
        const start=document.querySelector('.review-route select')?.value;
        if(start&&start!=='island')return;
        // Issue the greeting after the actual island starts, even when the
        // initial Web Audio resume takes longer than the first painted frame.
        const speakWelcome=()=>{
          if(!open||muted()||theme!=='island'||!selected||document.hidden)return;
          if(document.querySelector('.sh-modal,.rc-scrim,.sr-root,.kr-root,.cv-root'))return;
          cue(0);
        };
        Promise.all([ctx.resume(),script,buffer(guide)]).then(()=>setTimeout(speakWelcome,480)).catch(()=>{});
      }
    };
    m.stop=()=>m.play(null);
    m.duck=value=>dip(first?value>0:value);
    balance();
    if(!muted())buffer(guide);
    if(first&&volume())buffer('fern');
    const lesson={level1:'lesson1',level2:'lesson2',level3:'lesson3',level4:'lesson4'};
    if(selected&&!muted()&&lesson[page])buffer(lesson[page]);
    if(ridge&&volume())buffer('redrock');
    for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true});
    document.addEventListener('click',event=>{
      if(!first&&event.target.closest('[data-a="play"]')){
        const choice=document.querySelector('.rr-sound input');
        if(review&&choice){
          reviewSpeech=choice.checked;
          if(!reviewSpeech)m.setVolume(0);
          else if(!m.volume())m.setVolume(.53);
        }
        if(!welcomeDone&&!window.Redrock?.route()&&!window.Expedition?.route()){
          welcomeDone=true;
          const version=lastVoice;
          Promise.all([ctx.resume(),script,buffer(guide)]).then(()=>setTimeout(()=>{
            if(lastVoice===version&&document.querySelector('.wh2-root,.ll-games'))cue(welcome[page]);
          },490)).catch(()=>{});
        }
      }else if(event.target.closest('.ll-game,.sh-iconbtn,.sh-act,[data-a="back"],.ll-ghost'))cancelVoice();
    },true);
    const hide=()=>{open=false;s.stop();ctx.suspend().catch(()=>{});};
    const show=()=>{open=true;if(unlockDone)unlock();};
    document.addEventListener('visibilitychange',()=>document.hidden?hide():show());
    window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);
  }
  function cue(index){
    if(ready&&selected&&!muted())say('@'+index,null,null,true);
  }
  return {connect,cue,pickup,effectsMuted:()=>silent||(!first&&ready&&muted())};
})();
