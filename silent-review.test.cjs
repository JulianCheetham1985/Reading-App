const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/levels/silent-review.js','utf8');
class Audio {
 constructor(){Object.defineProperty(this,'destination',{configurable:true,value:{type:'speaker'}})}
 createGain(){return {gain:{value:1},connect(target){this.target=target}}}
}
const writes=new Map(),window={AudioContext:Audio};
const context={window,location:{search:'?silent=1&player=demo-player'},URLSearchParams,localStorage:{setItem:(k,v)=>writes.set(k,v)}};
vm.runInNewContext(source,context);
const output=new window.AudioContext().destination;
assert.equal(output.gain.value,0);assert.equal(output.target.type,'speaker');
assert.equal(writes.get('p:demo-player:ll.music'),'0');assert.equal(writes.get('p:demo-player:ll.mute'),'1');
const normal={window:{AudioContext:Audio},location:{search:''},URLSearchParams,localStorage:{setItem(){throw Error('normal mode must not write')}}};
vm.runInNewContext(source,normal);assert.equal(normal.window.AudioContext,Audio);
console.log('Silent review routes effects to zero gain; player music/voice are muted; normal play is unchanged.');
