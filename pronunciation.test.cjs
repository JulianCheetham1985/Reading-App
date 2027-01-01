const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const audio=f=>JSON.parse(read('assets/audio/'+f+'.json'));
const voice=audio('reader');
const pages=['level1','level2','level3','level4','arcade'];
for(const page of pages){
  const bank=page==='level1'?audio('fern-reader'):page==='level2'?audio('ridge-reader'):voice;
  const html=read('levels/'+page+'.html');
  for(const match of html.matchAll(/(?:word:"(\w+)"|gap:\["(\w+)"|\w+\("([a-z]+)","l[1-4]-)/g)){
    const key=(match[1]||match[2]||match[3]).toLowerCase();
    assert.match(bank[key]?.[0]||'',/^lesson/,page+' '+key);
  }
  // Each single-gap question needs both a masked reading and a complete reveal.
  if(page!=='level1')for(const match of html.matchAll(/gap:\["(\w+)"[^\]]+\]\}/g)){
    const end=match.index+match[0].length;
    const full=html.slice(end,end+165).match(/\](?:,text:|,)(["'])(.{3,105}?)[.!?]\1/)?.[2]?.toLowerCase();
    assert(bank[full],page+' missing answer '+full);
    const masked=full.replace(new RegExp('\\b'+match[1].toLowerCase()+'\\b'),'something');
    assert(bank[masked]&&masked!==full,page+' missing prompt '+masked);
    assert.notDeepEqual(bank[masked],bank[full]);
  }
  for(const [key,[file,offset,duration]] of Object.entries(bank)){
    assert(offset>=0&&duration>.14&&fs.existsSync(__dirname+'/assets/audio/'+file+'.mp3'),key);
  }
}
assert.equal(Object.values(voice).filter(([file])=>file.startsWith('lesson')).length,246);
const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(){}});
const node=()=>({connect:n=>n,gain:param(),frequency:param(),Q:param(),threshold:param(),ratio:param(),knee:param(),attack:param(),release:param()});
const plays=[];
class Context{
  currentTime=1;state='running';createGain=node;createDynamicsCompressor=node;createBiquadFilter=node;
  decodeAudioData=async name=>name;
  createBufferSource(){return {...node(),start(t,offset,length){plays.push({source:this,row:[this.buffer,offset,length]})},stop(){this.stopped=true}}}
}
const window={AudioContext:Context,addEventListener(){}};
const document={currentScript:{dataset:{world:'level4'}},addEventListener(){},querySelector(){return null}};
const fetch=async url=>({ok:true,json:async()=>voice,arrayBuffer:async()=>url.split('/').pop().split('.')[0]});
const speech={isMuted:()=>false,stop(){},speak(){throw Error('Unexpected device voice')},speakWord(w){return this.speak(w.word,{rate:.85})}};
const music={volume:()=>0,setVolume(){}};
vm.runInNewContext(read('levels/studio.js'),{window,document,location:{protocol:'https:',search:''},fetch,URLSearchParams,setTimeout,clearTimeout});
window.RQStudio.connect(music,speech);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const last=()=>plays.at(-1);
async function check(){
  music.play('hero');
  const tail={say:'t',t:'ped'},word={word:'hopped',chunks:[{t:'hop'},tail]};
  const syllable=speech.speakChunk(tail),reveal=speech.speakWord(word);
  await tick();
  assert.equal(plays.length,1);
  assert.deepEqual(last().row,voice.t);
  assert.equal(last().source.stopped,undefined);
  last().source.onended();
  await syllable;await tick();
  assert.deepEqual(last().row,voice.hopped);
  const again=speech.speakWord(word);
  await tick();assert.equal(plays.length,2);
  last().source.onended();
  await Promise.all([again,reveal]);
  const partial=speech.speakChunk(tail),cancel=speech.speakWord(word);
  await tick();music.play('workshop');
  await Promise.all([partial,cancel]);await tick();
  assert.equal(plays.length,3);assert(last().source.stopped);
  for(const letters of ['t','ny','nny','ur','ng']){
    const hint=speech.speakChunk({t:letters,say:letters});
    await tick();assert.deepEqual(last().row,voice['#'+letters]);
    last().source.onended();await hint;
  }
  console.log('Passed recorded answers, final syllable, repeat, navigation cancellation and separate spelling cues.');
}
check().catch(e=>{console.error(e);process.exitCode=1});
