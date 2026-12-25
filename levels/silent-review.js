/* Explicit silent local review mode. Normal play is unchanged. */
if (new URLSearchParams(location.search).get('silent') === '1') {
  // Also silence effects whose engines have their own independent sound toggle.
  // Route this explicit review mode through a zero-gain output, never system volume.
  for (const name of ['AudioContext','webkitAudioContext']) {
    const Original=window[name];
    if(!Original)continue;
    window[name]=class extends Original {
      constructor(...args){
        super(...args);
        const destination=this.destination,output=this.createGain();output.gain.value=0;output.connect(destination);
        Object.defineProperty(this,'destination',{value:output});
      }
    };
  }
  try {
    const player = new URLSearchParams(location.search).get('player');
    const prefix = player && /^[A-Za-z0-9-]{1,40}$/.test(player) ? `p:${player}:` : '';
    localStorage.setItem(prefix+'ll.music','0');
    localStorage.setItem(prefix+'ll.mute','1');
    localStorage.setItem('fv.music','off');
    if(window.speechSynthesis){window.speechSynthesis.cancel();window.speechSynthesis.speak=()=>{};}
  } catch (_) {}
}
