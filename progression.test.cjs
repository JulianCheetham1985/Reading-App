const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/app.html','utf8').replace(/\r\n/g,'\n');
const start=html.indexOf('  const PASS_MIN ='),end=html.indexOf('  function bindWorlds()',start);
assert(start>0&&end>start);
const values=new Map(),storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v))};
function create(){
 const context={localStorage:storage,session:{user:{user_metadata:{}}},pending:[],flush:async()=>{},sb:{rpc:async()=>({data:[],error:null})},Set,JSON,Number,
 LEVELS:['level1','level2','level3','level4','arcade'].map((id,i)=>({id,name:'Level '+(i+1),sub:id})),WORLD:{},ART:{},esc:s=>String(s)};
 vm.createContext(context);vm.runInContext(html.slice(start,end)+'\nglobalThis.api={openLevels,rememberTurn,levelProgress,worldCards,locksOn};',context);return context;
}
const context=create(),{api}=context,child={id:'child-one',is_parent:false},other={id:'child-two',is_parent:false};
const open=(p,by={})=>[...api.openLevels(p,by)];
assert.deepEqual(open(child),['level1','arcade']);
assert.deepEqual(open(child,{level1:{tried:14,points:14}}),['level1','arcade']);
assert.deepEqual(open(child,{level1:{tried:15,points:7}}),['level1','arcade']);
assert(open(child,{level1:{tried:15,points:8}}).includes('level2'));
assert(open(child,{level1:{tried:30,points:8}}).includes('level2'),'earned access must not be revoked by later practice');
assert(!open(other).includes('level2'),'progress is per player');
assert([...create().api.openLevels(child,{})].includes('level2'),'earned access survives reload');
assert(open(child,{level2:{tried:15,points:8}}).includes('level3'));
assert(!open(child,{level2:{tried:15,points:8}}).includes('level4'));
assert.equal(open({id:'parent',is_parent:true}).length,5);
context.session.user.user_metadata.ll_lock={[other.id]:false};assert.equal(open(other).length,5);
context.session.user.user_metadata.ll_lock={[other.id]:true};
for(let n=0;n<15;n++)api.rememberTurn(other,'level1',n<8?'read':'assisted');
assert(open(other).includes('level2'),'new attempts unlock immediately before upload');
const cards=api.worldCards({id:'fresh-child',is_parent:false},{});
assert.equal((cards.match(/aria-disabled="true"/g)||[]).length,3);assert(cards.includes('Read 15 words in Level 1'));
function entry(level,search){
 const test={window:{},location:{search},URLSearchParams,localStorage:storage,document:{currentScript:{dataset:{level}},addEventListener(){}}};
 vm.runInNewContext(fs.readFileSync(__dirname+'/levels/entry-guard.js','utf8'),test);return !!test.window.RQ_ENTRY_LOCKED;
}
assert.equal(entry('level2','?player=fresh-child'),true);
assert.equal(entry('level2','?player='+other.id),false);
assert.equal(entry('level3','?player='+other.id),true);
assert.equal(entry('arcade','?player=fresh-child'),false);
assert.equal(entry('level1','?player=fresh-child'),false);
assert.equal(entry('level4','?silent=1'),false,'anonymous review links remain usable');
assert.equal(entry('level4','?silent=1&player=fresh-child'),true,'silent mode does not bypass a player lock');
(async()=>{
 let uploaded=false;
 context.flush=async()=>{uploaded=true};context.sb.rpc=async()=>{assert(uploaded,'totals must wait for upload');return {data:[{level:'level1',points:8,tried:15}],error:null}};
 const by=await api.levelProgress({id:'server-child'});assert.equal(by.level1.tried,15);assert.equal(by.level1.points,8);
 context.pending=[{player_id:other.id}];context.sb.rpc=async()=>{throw Error('must retain local cache while offline')};
 const offline=await api.levelProgress(other);assert.equal(offline.level1.tried,15);
 console.log('Passed: fresh-player locks, threshold/rate, sequential unlocks, per-player isolation, reload persistence, parent overrides, immediate/offline progress and upload ordering.');
})().catch(error=>{console.error(error.message);process.exitCode=1});
