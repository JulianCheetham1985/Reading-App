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
    if(window.speechSynthesis){window.speechSynthesis.cancel();window.speechSynthesis.speak=()=>{};}
  } catch (_) {}
}
