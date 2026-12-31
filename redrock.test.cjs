const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
const game=read('levels/level2.html'),studio=read('levels/studio.js'),ridge=read('levels/ridge.js');
const reader=JSON.parse(read('assets/audio/ridge-reader.json'));
const words=vm.runInNewContext('var '+game.slice(game.indexOf('js=(()=>{const Ar=(ti,Ot)'),game.indexOf(',Lu=(()=>'))+';js.words');
const start=game.indexOf('Er=["spl","spr","str"'),end=game.indexOf('const vt={sh:',start);
const split=vm.runInNewContext('const '+game.slice(start,end)+';ue');
assert.equal(words.length,76);
let parts=new Set();
for(const w of words){
  assert(reader[w.word],w.word);
  if(w.set==='l2-stack')for(const p of split(w.word)){parts.add(p);assert(reader[p],p);}
}
for(const match of game.matchAll(/id:"l2-\w+",name:"([^"]+)",blurb:"([^"]+)"/g)){
  assert(reader[match[1].toLowerCase()]);
  assert(reader[(match[1]+'. '+match[2]).toLowerCase().slice(0,-1)]);
}
const ends={};
for(const [name,[file,start,duration]] of Object.entries(reader)){
  assert(fs.existsSync(__dirname+'/assets/audio/'+file+'.mp3'),file);
  assert(start>(ends[file]||0)+.08&&duration>.14,name);ends[file]=start+duration;
}
for(const [theme,track] of Object.entries({ridge:'redrock',rally:'ridge',quarry:'quarry',drop:'arcade'})){
  assert(studio.includes(theme+":'"+track+"'"));
  assert(fs.statSync(__dirname+'/assets/audio/'+track+'.mp3').size>300000);
}
for(const [query,embedded,route] of [['?review=rally',false,'l2-moto'],['?review=rally&player=1',false,false],['?review=rally',true,false],['',false,false]]){
  const window={};window.parent=embedded?{}:window;
  vm.runInNewContext(ridge,{window,document:{addEventListener(){},querySelector:()=>({value:'rally'})},URLSearchParams,location:{search:query}});
  assert.equal(window.Redrock.route(),route);
}
console.log('Redrock passed for',words.length,'word entries,',parts.size,'letter groups, station narration, score files and isolated review routes.');
