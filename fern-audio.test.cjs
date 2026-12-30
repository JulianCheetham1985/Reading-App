const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const source=read('levels/studio.js'),game=read('levels/level1.html');
const bank=JSON.parse(read('assets/audio/fern-reader.json'));
// Check the complete first-world word list, including the playable build stages.
const data=vm.runInNewContext('var '+game.slice(game.indexOf('ho=(()=>'),game.indexOf(',L0=(()=>'))+'; var '+game.slice(game.indexOf('xc=(e,t)=>({t:e'),game.indexOf(',n0=(ho.words'))+';({words:il.concat(ho.words),lines:ho.sentences})');
for(const w of data.words){
  assert(bank[w.word],w.word);
  if(w.set!=='kart')for(const c of [...w.chunks,...w.decoys])assert(bank[c.say],c.say);
}
for(const s of data.lines)assert(bank[s.text.toLowerCase().slice(0,-1)],s.text);
for(const [k,[f,start,length]] of Object.entries(bank)){
  assert(fs.existsSync(__dirname+'/assets/audio/'+f+'.mp3'),k);
  assert(start>=0&&length>.15,k);
}
const bus=()=>({connect:n=>n,gain:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),knee:param(),attack:param(),release:param()});
function param(){return {value:0,cancelScheduledValues(){},setTargetAtTime(){}}}
class FakeAudio{createGain=bus;createBiquadFilter=bus;createDynamicsCompressor=bus;currentTime=0;state='running'}
for(const [search,embedded,expected] of [['?review=cave',false,'low'],['?review=kart&player=demo',false,'off'],['?review=sky',true,'off'],['',false,'off']]){
  const listeners=[],window={AudioContext:FakeAudio,addEventListener(){}};
  window.parent=embedded?{}:window;
  const document={currentScript:{dataset:{world:'level1'}},addEventListener:(name,fn)=>{if(name==='click')listeners.push(fn)},querySelector:()=>({checked:false})};
  const sandbox={window,location:{protocol:'https:',search},document,URLSearchParams,localStorage:{getItem:k=>k.endsWith('ll.mute')?'1':null},fetch:async()=>({ok:false}),setTimeout(){}};
  vm.runInNewContext(source,sandbox);
  const m={level:()=> 'off',setLevel(){throw Error('review wrote to a player preference')}};
  const s={speak(){},stop(){},voiceLabel(){},voices(){},setVoice(){}};
  window.RQStudio.connect(m,s);
  assert.equal(m.level(),expected);
  if(expected==='low'){
    m.setLevel('medium');m.toggle();assert.equal(m.level(),'off');m.toggle();assert.equal(m.level(),'medium');
    for(const fn of listeners)fn({target:{closest:()=>true}});
    assert.equal(m.level(),'off');
  }
}
console.log('Passed voice coverage for '+data.words.length+' words, built syllables, story prompts and isolated review settings.');