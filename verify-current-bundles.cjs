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
 for(const [addition,base] of [
 [
  "function wM(){if(!Dt.gates.gate2)return;fernCave()}function fernCave(){let e=bM();",
  "function wM(){if(!Dt.gates.gate2)return;let e=bM();"
 ],
 [
  "Wa=\"playing\",window.FernTrails?.openReview(c0,{cave:fernCave,sky:()=>r1(\"sky\"),kart:()=>r1(\"kart\"),bench:yM,stone:()=>xM(\"gate1\"),river:()=>xM(\"gate2\")}),c0.remove(),qr.show(),",
  "Wa=\"playing\",c0.remove(),qr.show(),"
 ],
 [
  "window.FernTrails?.reviewMenu(c0);Promise.resolve().then(()=>Pw({canvas:hM",
  "Promise.resolve().then(()=>Pw({canvas:hM"
 ]
])cleaned=cleaned.replace(addition,()=>base);
 for(const [addition,base] of [
 [
  "let x=-88+p;window.FernTrails?.gear(e,x,false);fc(e,",
  "let x=-88+p;fc(e,"
 ],
 [
  "const W=-88+Ze;window.FernTrails?.gear(E,W,false);pe(E,",
  "const W=-88+Ze;pe(E,"
 ],
 [
  "e.stroke(),window.FernTrails?.gear(e,U-6,true),fc(e,3,x,m,18",
  "e.stroke(),fc(e,3,x,m,18"
 ],
 [
  "E.stroke(),window.FernTrails?.gear(E,ae-6,true),pe(E,3,W,Qe,18",
  "E.stroke(),pe(E,3,W,Qe,18"
 ],
 [
  "Ne=.24,Ee=-.13,Pe=.20,gt=.14,Qe=-.23,Je=.29,$e=.54,vt=.45,Ze=1.4+Math.sin(xe*2.2)*1.35",
  "Ne=.06,Ee=-.06,Pe=.04,gt=.04,Qe=.12,Je=-.08,$e=.25,vt=.2,Ze=Math.sin(xe*2.2)*.9"
 ],
 [
  "c=.24,d=-.13,u=.20,f=.14,m=-.23,w=.29,b=.54,g=.45,p=1.4+Math.sin(h*2.2)*1.35",
  "c=.06,d=-.06,u=.04,f=.04,m=.12,w=-.08,b=.25,g=.2,p=Math.sin(h*2.2)*.9"
 ],
 [
  "function jw(e,t,r){let i=t.x-34",
  "function jw(e,t,r){let i=t.x"
 ],
 [
  "function b0(l,T){const J=T.x-7",
  "function b0(l,T){const J=T.x"
 ],
 [
  "function Hw(e,t){let r=t.x,i=t.y+30",
  "function Hw(e,t){let r=t.x,i=t.y"
 ],
 [
  "Mt(He,qt),mt.setTransform(ie,0,0,ie,-He*ie,-qt*ie),window.FernTrails?.pools(mt,g,Tr,vr);",
  "Mt(He,qt),mt.setTransform(ie,0,0,ie,-He*ie,-qt*ie);"
 ],
 [
  "n=t.x,o=t.y+a,s=12;",
  "n=t.x,o=t.y+a,s=10;"
 ],
 [
  "e.font=`700 14px ${Xd}`",
  "e.font=`700 11px ${Xd}`"
 ],
 [
  "const Ve=Math.min(be-10,Math.max(me+10,J.roots[Ue])),re=De+14",
  "const Ve=J.roots[Ue],re=J.roots[Ue+1]"
 ],
 [
  "coin:Ze=>{if(window.RQStudio?.pickup(1))return;Qe(\"triangle\",1975",
  "coin:Ze=>{Qe(\"triangle\",1975"
 ],
 [
  "coin:()=>window.RQStudio?.pickup(1)||zt(\"sine\",1397",
  "coin:()=>zt(\"sine\",1397"
 ],
 [
  "Nr(()=>window.RQStudio?.pickup(1)||LL_ADV.pickup(1))",
  "Nr(()=>{aa.duck(1);setTimeout(()=>aa.duck(-1),320)}),Nr(()=>LL_ADV.pickup(1))"
 ],
 [
  "Nr(()=>window.RQStudio?.pickup(2)||LL_ADV.pickup(2))",
  "Nr(()=>{aa.duck(1);setTimeout(()=>aa.duck(-1),320)}),Nr(()=>LL_ADV.pickup(2))"
 ],
 [
  "h>0&&xn(h",
  "h>0&&Nr(()=>{aa.duck(1);setTimeout(()=>aa.duck(-1),320)}),h>0&&xn(h"
 ]
])cleaned=cleaned.replace(addition,()=>base);
 for(const [addition,base] of [
 [
  "if(!window.FernTrails?.view(Ve,\"sky\",We,Ue)){const re=x-cs()*.7,qe=(Ue-re)*Or,",
  "const re=x-cs()*.7,qe=(Ue-re)*Or,"
 ],
 [
  "void 0}const Pt=dl,qe=(Ue-x+cs()*.7)*Or;Ve.setTransform(Li,0,0,Li,-We*Li,-Ue*Li);const Ur",
  "Ve.setTransform(Li,0,0,Li,-We*Li,-Ue*Li);const Ur"
 ],
 [
  "l.fillRect(me-8,De,T.w+16,J.depth+8),window.FernTrails?.stone(l,T),",
  "l.fillRect(me-8,De,T.w+16,J.depth+8),"
 ],
 [
  "l.fillStyle=\"#86c056\",l.fill(),window.FernTrails?.vines(l,T)}",
  "l.fillStyle=\"#86c056\",l.fill()}"
 ],
 [
  "window.FernTrails?.view(mt,\"cave\",He,qt)||Hr(ue,Ht,.18,.08),",
  "Hr(ue,Ht,.18,.08),"
 ],
 [
  "mt.globalAlpha=.27,Hr(Be,Et,.5,.25),",
  "Hr(Be,Et,.5,.25),"
 ],
 [
  "Hr(Be,Et,.5,.25),mt.globalAlpha=1,",
  "Hr(Be,Et,.5,.25),"
 ],
 [
  "Re.rivals=Xa;try{window.FernCircuit?.({T:y,scene:se,track:Ee,ground:at,low:N,driver:xr,rivals:Xa.map(v=>v.k)})}catch(error){console.warn(\"Coastal detail unavailable\",error)}",
  "Re.rivals=Xa;"
 ],
 [
  "rs(\"lantern\",1),window.RQStudio?.cue(14),",
  "rs(\"lantern\",1),"
 ],
 [
  "window.RQStudio?.cue(e===\"gate1\"?6:7),qr.toast(\"Gate open\"",
  "qr.toast(\"Gate open\""
 ],
 [
  "r.completed&&window.RQStudio?.cue(8),r.completed&&qr.toast(`Cave cleared",
  "r.completed&&qr.toast(`Cave cleared"
 ],
 [
  "window.RQStudio?.cue(6),qr.toast((e===\"kart\"?\"Race finished",
  "qr.toast((e===\"kart\"?\"Race finished"
 ],
 [
  "<p class=\"sh-lede\">Craft a lantern, explore the cave, jump into Sky Run and race the coastal circuit.</p>",
  "<p class=\"sh-lede\">Craft a lantern, open the stone gates and clear the cave.</p>"
 ]
])cleaned=cleaned.replace(addition,()=>base);
 for(const hook of hooks)cleaned=cleaned.replace(hook,'');
 for(const args of ['aa,Kr','Bn,gt','_t,ki','St,yt','Ye,_r'])cleaned=cleaned.replace(';window.RQStudio&&window.RQStudio.connect('+args+');','');
 cleaned=cleaned.replace('ot.userData.rqGround=Sn;','').replace('Ue.userData.rqGround=Yt;','');
 cleaned=cleaned.replace(/window\.RQ_WORLD_PRESENTATION&&window\.RQ_WORLD_PRESENTATION\.install\([A-Za-z_$][A-Za-z0-9_$]*\.NS,"(?:level2|level3|level4|arcade)"\),/,'');
 cleaned=cleaned.replace('c.setQuality(I),a.userData.rqSetQuality&&a.userData.rqSetQuality(I),se()','c.setQuality(I),se()');
 assert.equal(JSON.stringify(scripts(cleaned))===JSON.stringify(scripts(original)),true,`${name}: unexpected changes to gameplay bundle`);
 for(const script of scripts(current))new vm.Script(script,{filename:name});
}
for(const file of ['app.html','visual-preview.html','review/index.html','review/progression.html'])for(const script of scripts(fs.readFileSync(__dirname+'/'+file,'utf8')))new vm.Script(script,{filename:file});
for(const directory of ['', 'levels/'])for(const name of fs.readdirSync(__dirname+'/'+directory).filter(n=>n.endsWith('.js')))new vm.Script(fs.readFileSync(__dirname+'/'+directory+name,'utf8'),{filename:name});
console.log('All scripts parse; all five gameplay bundles match '+baseline.slice(0,7)+' except the presentation hooks, locked-entry guard and two corrected level labels.');
