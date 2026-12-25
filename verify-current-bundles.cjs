const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const baseline=process.argv[2]||'25dabceba3d0c2b8b9f9eb9f105f4c90fa496bcc';
const hooks=[
 'try{window.RQ_EXPEDITION&&window.RQ_EXPEDITION.mount({THREE:df,scene:a,terrain:h,terrainMesh:d,environment:c,avatar:g,renderer:i,camera:n,lighting:s,time:o,quality:r})}catch(error){console.warn("Expedition scenery unavailable",error)}',
 'try{window.RQ_RALLY&&window.RQ_RALLY.mount({THREE:T,scene:ve,renderer:te,track:Le,groundAt:kr,rider:H,root:Nn,quality:he?"low":"high"})}catch(error){console.warn("Rally scenery unavailable",error)}'
];
const scripts=html=>Array.from(html.replace(/\r\n/g,'\n').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g),m=>m[1]).filter(s=>s.trim());
for(const name of fs.readdirSync(__dirname+'/levels').filter(n=>n.endsWith('.html'))){
 const current=fs.readFileSync(__dirname+'/levels/'+name,'utf8');
 const original=execFileSync('git',['show',`${baseline}:levels/${name}`],{cwd:__dirname,encoding:'utf8',maxBuffer:5e6});
 let cleaned=current.replace('(()=>{if(window.RQ_ENTRY_LOCKED)return;','(()=>{');
 if(name==='level4.html')cleaned=cleaned.replace("BIG SCREEN CITY  ·  GECKO'S CLIMB",'REDROCK RIDGE  ·  QUARRY WORD HUNT').replace('BIG SCREEN CITY  ·  LEVEL 4','REDROCK RIDGE  ·  LEVEL 2');
 for(const hook of hooks)cleaned=cleaned.replace(hook,'');
 cleaned=cleaned.replace(/window\.RQ_WORLD_PRESENTATION&&window\.RQ_WORLD_PRESENTATION\.install\([A-Za-z_$][A-Za-z0-9_$]*\.NS,"(?:level2|level3|level4|arcade)"\),/,'');
 cleaned=cleaned.replace('c.setQuality(I),a.userData.rqSetQuality&&a.userData.rqSetQuality(I),se()','c.setQuality(I),se()');
 assert.equal(JSON.stringify(scripts(cleaned))===JSON.stringify(scripts(original)),true,`${name}: unexpected changes to gameplay bundle`);
 for(const script of scripts(current))new vm.Script(script,{filename:name});
}
for(const file of ['app.html','visual-preview.html','review/index.html','review/progression.html'])for(const script of scripts(fs.readFileSync(__dirname+'/'+file,'utf8')))new vm.Script(script,{filename:file});
for(const directory of ['', 'levels/'])for(const name of fs.readdirSync(__dirname+'/'+directory).filter(n=>n.endsWith('.js')))new vm.Script(fs.readFileSync(__dirname+'/'+directory+name,'utf8'),{filename:name});
console.log('All scripts parse; all five gameplay bundles match '+baseline.slice(0,7)+' except the presentation hooks, locked-entry guard and two corrected level labels.');
