// Build a disposable, account-free demonstration from the actual shipped logic.
const fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/app.html','utf8').replace(/\r\n/g,'\n');
const block=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end,html.indexOf(start)));
const levelBlock=block('  const LEVELS =','  const PERIODS');
const worldBlock=block('  const WORLD =','  async function homeBoard');
const progressBlock=block('  const PASS_MIN =','  function bindWorlds');
if(!levelBlock||!worldBlock||!progressBlock)throw Error('App structure changed; update the review builder');
const style=html.match(/<style>([\s\S]*?)<\/style>/)[1];
const script=`(()=>{
const memory=new Map(),localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};
const session={user:{user_metadata:{}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
${levelBlock}
${worldBlock}
const ART=Object.fromEntries(LEVELS.map(l=>[l.id,'<span class="world-poster world-'+l.id+'" aria-hidden="true"></span>']));
${progressBlock}
const players=[{id:'sample-one',name:'Sample player one',is_parent:false},{id:'sample-two',name:'Sample player two',is_parent:false}];let index=0;
function render(){const p=players[index],by=JSON.parse(localStorage.getItem(progKey(p))||'{}');document.getElementById('player').textContent=p.name;document.getElementById('worlds').innerHTML=worldCards(p,by);document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{document.getElementById('status').textContent=b.getAttribute('aria-disabled')==='true'?'This world is locked. Complete the previous milestone first.':'This world is available. Use the gameplay review page to play.';});}
document.getElementById('earn').onclick=()=>{const p=players[index];for(let n=0;n<15;n++)rememberTurn(p,'level1',n<8?'read':'assisted');render();document.getElementById('status').textContent='15 attempts, 8 first-time correct: Level 2 opens. Levels 3 and 4 remain locked.';};
document.getElementById('switch').onclick=()=>{index=1-index;render();document.getElementById('status').textContent='Switched sample player. Each has separate progress.';};
document.getElementById('reset').onclick=()=>{memory.clear();render();document.getElementById('status').textContent='Sample progress reset.';};render();})();`;
const output=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reading Quest · Sequential unlock review</title><style>${style}</style><link rel="stylesheet" href="../visuals.css?v=6"></head><body><main><a href="index.html">← Gameplay design review</a><p class="mut">SAMPLE PROGRESS · NO ACCOUNT OR FAMILY DATA</p><h1 id="player"></h1><p>This uses the same world-card and unlock functions as the family app. Level 1 and the Arcade start open.</p><div class="row"><button id="earn">Try the first unlock milestone</button><button class="ghost" id="switch">Switch sample player</button><button class="ghost" id="reset">Reset sample</button></div><p id="status" role="status"></p><div id="worlds" class="worlds"></div></main><script>${script}</script></body></html>`;
fs.writeFileSync(__dirname+'/review/progression.html',output);
console.log('Built account-free progression review from the actual app functions.');
