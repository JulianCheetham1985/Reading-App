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
 ["const _=a*.39,E=an(\"#FFAD37\",a*.8)","const _=a*.34,E=an(yi,a*.8)"],
 ["const k=_*(1.15+.15*Math.sin(v*30))","const k=_*(1.5+.25*Math.sin(v*38))"],
 ["h.closePath(),h.fillStyle=\"#FFAE35\",h.fill(),h.strokeStyle=\"#151C32\",h.lineWidth=Math.max(1.6,a*.06)","h.closePath(),h.fill(),h.strokeStyle=yi,h.lineWidth=Math.max(1.4,a*.055)"],
 ["h.shadowColor=\"#FFB947\",h.shadowBlur=ei?0:a*.22,h.stroke(),h.fillStyle=\"#FFF7CD\",h.shadowColor=\"#FFE6A2\"","h.shadowColor=yi,h.shadowBlur=ei?0:a*.3,h.stroke(),h.fillStyle=\"#E8FFFB\",h.shadowColor=\"#9FFFF0\""],
 ["h.clearRect(0,0,h.canvas.width,h.canvas.height),h.setTransform(pi","h.drawImage(Wi,0,0),h.setTransform(pi"],
 ["c.clearRect(0,0,c.canvas.width,c.canvas.height)","c.drawImage(zn(),0,0)"],
 ["kicker:\"Reading Quest\",title:\"Arcade\"","kicker:\"Arcade demos\",title:\"Arcade\""],
 ["Choose a word level, then play a maze, a treasure hunt or a sky adventure.","Three new game types to try. Each one works on Level 1, 2 or 3."],
 ["exp(-pow(abs(d.y * 0.95 - d.x * 0.42 + 0.12) / 0.42, 2.0))","exp(-pow((d.y * 0.95 - d.x * 0.42 + 0.12) / 0.42, 2.0))"],
 ["Ln.x+=(be.x+10-Ln.x)*$,Ln.y+=(be.y+1.6-Ln.y)*$,Ln.z+=(be.z-7.2-Ln.z)*$","Ln.x+=(be.x+7.5-Ln.x)*$,Ln.y+=(be.y+1.2-Ln.y)*$,Ln.z+=(be.z-6.5-Ln.z)*$"],
 ["exp(-pow(abs(d.y * 0.95 - d.x * 0.42 + 0.12) / 0.42, 2.0))","exp(-pow((d.y * 0.95 - d.x * 0.42 + 0.12) / 0.42, 2.0))"],
 ["ka.x+=(pe.x+10-ka.x)*Ut,ka.y+=(pe.y+1.6-ka.y)*Ut,ka.z+=(pe.z-7.2-ka.z)*Ut","ka.x+=(pe.x+7.5-ka.x)*Ut,ka.y+=(pe.y+1.2-ka.y)*Ut,ka.z+=(pe.z-6.5-ka.z)*Ut"],
 ["Qe=Y*.235;u.save(),u.translate(Xt(0,0).x-Y*.52,Math.min(Xt(J.n-1,0).y,qt.y))","Qe=Y*.42;u.save(),u.translate(qt.x+Y*.38,qt.y+Y*.3)"],
 ["const f=Q*.44,b=ce(Yr,Q*.8)","const f=Q*.34,b=ce(Yr,Q*.8)"],
 ["xi(Yr,.32-Math.abs(L)*.12)","xi(Yr,.55-Math.abs(L)*.2)"],
 ["h.ellipse(f*.05,0,f*.42,f*.62,0,0,ii),h.fill(),h.strokeStyle=\"#FFF0BC\",h.lineWidth=Q*.047,h.stroke(),h.fillStyle=\"#1F2937\"","h.ellipse(f*.05,0,f*.42,f*.62,0,0,ii),h.fill(),h.fillStyle=\"#1F2937\""],
 ["Ir(a,p.x,p.y,p.w,p.h,16,\"rgba(9,29,39,.96)\"),a.font=He","Ir(a,p.x,p.y,p.w,p.h,16),a.font=He"],
 ["function jr(g,T,B,te){x.keys.textContent=y.touch?\"Swipe to move · Tap Drop\":\"← → move · ↓ faster · Space drop · B bin · H hint\";const ce=39+Ln","function jr(g,T,B,te){const ce=39+Ln"],
 ["h.clearRect(0,0,h.canvas.width,h.canvas.height),h.setTransform(Ni","h.drawImage(T,0,0),h.setTransform(Ni"],
 ["l.clearRect(0,0,l.canvas.width,l.canvas.height)","l.drawImage(V(),0,0)"],
 ["k.clearRect(0,0,k.canvas.width,k.canvas.height)","k.drawImage(Jn(),0,0)"],
 ["T.clearRect(0,0,Lr,Hi),T.save(),T.beginPath(),T.rect(ae,ce,ve,pt)","T.save(),T.beginPath(),T.rect(ae,ce,ve,pt)"],
 ["g.clearRect(0,0,J.width,J.height),g.drawImage(J,0,0),g.setTransform(nn","g.drawImage(J,0,0),g.setTransform(nn"],
 ["g.globalCompositeOperation=\"multiply\",g.globalAlpha=.22,g.drawImage(Y,0,0),g.globalAlpha=1","g.globalCompositeOperation=\"multiply\",g.drawImage(Y,0,0)"],
 ["Find five words in the wall. They go across or down.","Find five words in the rock. They go across or down."],
 ["yt(bt.speech?.foundWord?\"foundWord\":\"speakWord\",u.w);const le=u.cells","yt(\"speakWord\",u.w);const le=u.cells"],
 ["`Wild Board · Level 4`:`Level 4`","`Wild Board · Level ${wr}`:`Level ${wr}`"],
 ["`Wild Board, level 4.","`Wild Board, level ${wr}."],
 ["new z.PerspectiveCamera(67,16/9,.3,14e3)","new z.PerspectiveCamera(62,16/9,.3,14e3)"],
 ["et=Math.max(1,Math.floor(Math.min(62,a/(11+.72),l/(7+.72*2.2))))","et=Math.floor(Math.min(62,a/(11+.72),l/(7+.72*2.2)))"],
 ["[[\"#FFF1C1\",\"#E8BC83\",\"#B48561\"],[\"#FFF0C7\",\"#FACB92\",\"#C18C64\"],[\"#F9EDC6\",\"#EDC18C\",\"#B4835F\"],[\"#FFF6D6\",\"#EEC794\",\"#C99564\"]]","[[\"#9FB3A6\",\"#6F8778\",\"#4C6155\"],[\"#A8BBA9\",\"#768E7C\",\"#526757\"],[\"#98AEA4\",\"#6A8376\",\"#475C52\"],[\"#A3B5A0\",\"#738A72\",\"#4F6450\"]]"],
 ["N[2+me]=Math.max(.14,Ze)}const O=Math.max(l.wallU","N[2+me]=Ze}const O=Math.max(l.wallU"],
 ["O.scale.set(3.9,1,8.3)","O.scale.set(2.8,1,7.2)"],
 ["d.blob.position.set($,.134,me)","d.blob.position.set($,.12,me)"],
 ["ka/11+Cs*.025,Dr[Fr*2+1]=Cs/13+.16*Ii(ka*.048+pi)","ka/16,Dr[Fr*2+1]=Cs/7"],
 ["J.nightT=Be(.69+J.time/175,0,1)","J.nightT=Be(.15+J.time/60,0,1)"],
 ["Ue.fog.near=dr.dist+10,Ue.fog.far=dr.dist+168","Ue.fog.near=dr.dist+25,Ue.fog.far=dr.dist+380"],
 ["dr={dTheta:0,dPhi:-.067,zoom:1.045","dr={dTheta:0,dPhi:0,zoom:1"],
 ["[[-24,.5,.2],[-29,2.5,-.3],[-19,-3.8,.1],[-34,6,.5],[18,-3,-.2],[23,0,.3]]","[[-24,4,.2],[-28.5,8.5,-.3],[-19,0,.1],[-33,13,.5],[17,8,-.2],[21.5,11,.3]]"],
 ["if(sr<.8||[Yt(Qt-2,Ne),Yt(Qt+2,Ne),Yt(Qt,Ne-2),Yt(Qt,Ne+2)].some(h=>Math.abs(h-sr)>1.3))return;vt(Ue,pe(\"#535669\"),3.36,2,2.8,Qt,sr-1.1,Ne,fr);yi(Ue,Qt,sr-.2,Ne","if(sr<.8)return;yi(Ue,Qt,sr-.2,Ne"],
 ["Ta(380,320,Re?146:240,Re?126:205,0,-55,Yt","Ta(380,320,Re?100:170,Re?84:144,0,-55,Yt"],
 ["new k.PerspectiveCamera(67,16/9,.3,14e3)","new k.PerspectiveCamera(62,16/9,.3,14e3)"],
 ["M.clearRect(0,0,te.width,te.height),M.setTransform(je","M.drawImage(Na(),0,0),M.setTransform(je"],
 ["cn.play(\"click\"),window.Expedition?.route()?hn(window.Expedition.route()):at.page===\"arcade\"?vi():_r()","cn.play(\"click\"),at.page===\"arcade\"?vi():_r()"],
 ["RQStudio.connect(Ye,_r,K);","RQStudio.connect(Ye,_r);"],
 ["ot.play(\"click\"),window.Expedition?.route()?Je(window.Expedition.route()):vt.page===\"arcade\"||vt.posters?Yr():ei()","ot.play(\"click\"),vt.page===\"arcade\"||vt.posters?Yr():ei()"],
 ["RQStudio.connect(St,yt,Ze);","RQStudio.connect(St,yt);"],
 ["Pr.play(\"click\"),window.Expedition?.route()?Ja(window.Expedition.route()):ft.page===\"arcade\"?In():ki()","Pr.play(\"click\"),ft.page===\"arcade\"?In():ki()"],
 ["RQStudio.connect(_t,ki,qt);","RQStudio.connect(_t,ki);"],
 ["Mt=Math.max(1,Math.floor(Math.min(62,Je/(11+.72),ft/(7+.72*2.2))))","Mt=Math.floor(Math.min(62,Je/(11+.72),ft/(7+.72*2.2)))"],
 ["rt.frequency.value=320,rt.Q.value=-1,mt.type=\"triangle\",Ve.type=\"sine\"","rt.frequency.value=520,rt.Q.value=2.2,mt.type=\"sawtooth\",Ve.type=\"square\""],
 ["ze.gain.value=.38,window.Redrock?.motor(y,mt,rt),mt.connect(rt)","ze.gain.value=.55,mt.connect(rt)"],
 ["const Le=41+xr*2.65+(te?7:0)+(ve?13:0)","const Le=62+xr*5.4+(te?14:0)+(ve?26:0)"],
 ["220+xr*14+(te?110:0),it,.1);let le=lt&&!window.RQStudio?.effectsMuted?.() ? .009+Math.min(1,xr/zn)*.009+(te?.003:0):0;it<Ce&&(le*=.18)","380+xr*30+(te?240:0),it,.1);let le=lt?.026+Math.min(1,xr/zn)*.026+(te?.01:0):0;it<Ce&&(le*=.3)"],
 ["\"#BD714B\",.22]);for(const ge of","\"#A9482E\",.22]);for(const ge of"],
 ["ce()<.5?\"#A56044\":\"#B87952\"","ce()<.5?\"#9C4029\":\"#B65435\""],
 ["yr%2?\"#B26B4B\":\"#D18D61\"","yr%2?\"#A4452C\":\"#BC5C3B\""],
 ["Bn,gt,nn);function Nn(te)","Bn,gt);function Nn(te)"],
 ["gt(vt.speech?.foundWord?\"foundWord\":\"speakWord\",c.w);const W=c.cells","gt(\"speakWord\",c.w);const W=c.cells"],
 ["let L=\"rgba(14,37,50,.95)\"","let L=\"rgba(14,24,19,.82)\""],
 ["D.w,D.h,18,\"rgba(14,37,50,.98)\");const N=D.pad","D.w,D.h,18,\"rgba(14,24,19,.92)\");const N=D.pad"],
 ["D.w,D.h,18,\"rgba(14,37,50,.98)\"),c.textAlign","D.w,D.h,18,\"rgba(14,24,19,.92)\"),c.textAlign"],
 ["Ge,Ke,L,ie,20,\"rgba(14,37,50,.98)\"","Ge,Ke,L,ie,20,\"rgba(14,24,19,.92)\""],
 ["It.addColorStop(0,\"#ffdb95\"),It.addColorStop(1,\"#ffba5d\"),Ge=Ke=\"#102b37\",L=It","It.addColorStop(0,\"#169A8E\"),It.addColorStop(1,\"#0B5E57\"),L=It"],
 ["ws-keys\">← → move · ↓ faster<br>Space drop · B bin · H hint</div>","ws-keys\">← → move · ↓ faster · Space drop · B bin · H hint</div>"],
 ["if(!window.RQLandscape&&Rn<2.7&&Math.hypot((We-q.x)/20,(de-q.z)/13)<1.3)","if(Rn<2.7&&Math.hypot((We-q.x)/20,(de-q.z)/13)<1.3)"],
 ["if(!window.RQLandscape&&qt(We,de)<1.25&&Xe<.3)","if(qt(We,de)<1.25&&Xe<.3)"],
 ["On=ee.x-ee.hx-3.7,jn=ee.z+3.2","On=ee.x-ee.hx-1.5,jn=ee.z-1"],
 ["N(ye,ta,.46,10,On,At,jn);D(ye,Pa,2,1.4,2,On,At+.35,jn);W(ye,ta,L(On,At+5,jn),L(On-3,At+9.5,jn),.18);const Hi","N(ye,ta,.28,9,On,At,jn);const Hi"],
 ["Hi.rotation.y=-3.08+Math.sin(b*.21)*.12","Hi.rotation.y=-2.8+Math.sin(b*.21)*.25"],
 ["(Jt?9:15);We++){const de=-75","(Jt?12:22);We++){const de=-75"],
 ["zr(de,Xe,.64+_n()*.79)","zr(de,Xe,.85+_n()*.5)"],
 ["Un<(Jt?3:6+Nt%3);Un++","Un<(Jt?5:14);Un++"],
 ["He(\"#42673D\"),He(\"#637439\"),He(\"#325542\")","He(\"#2F4A2B\"),He(\"#36542F\"),He(\"#28402A\")"],
 ["He(\"#AC714D\"),He(\"#9B6549\"),He(\"#CB956F\")","He(\"#A44A33\"),He(\"#8C3C2B\"),He(\"#B8603F\")"],
 ["Cr(ur,Ie(\"#996D56\"),wi)","Cr(ur,Ie(\"#8E3D2C\"),wi)"],
 ["b(0,1.46,-.253,.48),fe.number,.01","b(0,1.43,-.205,.48),fe.number,.04"],
 ["b(0,1.47,-.277,.48),\"#112332\"","b(0,1.43,-.21,.48),\"#1E2321\""],
 ["ve.userData.bikes=[{k:Na,state:H},...Gt.map(v=>({k:v.k,state:v}))];try{window.RQ_RALLY&&window.RQ_RALLY.mount","try{window.RQ_RALLY&&window.RQ_RALLY.mount"],
 ["On=ee.x-ee.hx-1.5,jn=ee.z-1","On=ee.x-ee.hx+2,jn=ee.z-1"],
 ["Hi.rotation.y=-2.8+Math.sin(b*.21)*.25","Hi.rotation.y=-.6+Math.sin(b*.21)*.5"],
 ["window.Redrock?.inset(b,Li,ar,vr,G,fe,Zn);const ge=Ue(new j.CanvasTexture(Nt.cv))","const ge=Ue(new j.CanvasTexture(Nt.cv))"],
 ["emissiveMap:En,emissiveIntensity:.015","emissiveMap:En,emissiveIntensity:En?.6:0"],
 ["En&&(Un.emissiveIntensity=.015)","En&&(Un.emissiveIntensity=.45+.35*(.5+.5*Math.sin(b*1.6)))"],
 ["ot.fog.near=kr.dist+3,ot.fog.far=kr.dist+128","ot.fog.near=kr.dist+25,ot.fog.far=kr.dist+380"],
 ["kr={dTheta:0,dPhi:0,zoom:.87","kr={dTheta:0,dPhi:0,zoom:1"],
 ["const Yi=Ie(\"#BF7959\"),Ta=Ie(\"#D9AD78\")","const Yi=Ie(\"#A8472F\"),Ta=Ie(\"#7C8A42\")"],
 ["[-15,40,7,3],[-19,43,4,2],[33,52,8,3.7]","[-12,40,13,3],[-17,44,7,2],[30,52,15,3.4]"],
 ["window.Redrock?g.clearRect(0,0,g.canvas.width,g.canvas.height):g.drawImage(ls(),0,0),g.setTransform($r","g.drawImage(ls(),0,0),g.setTransform($r"],
 ["window.Redrock&&_.clearRect(0,0,Jn,ii),_.save(),_.beginPath(),_.rect(K,Q,ne,ht)","_.save(),_.beginPath(),_.rect(K,Q,ne,ht)"],
 ["p.clearRect(0,0,L.width,L.height),p.drawImage(L,0,0),p.setTransform(Ui","p.drawImage(L,0,0),p.setTransform(Ui"],
 ["p.globalCompositeOperation=\"multiply\",p.globalAlpha=.24,p.drawImage(ie,0,0),p.globalAlpha=1","p.globalCompositeOperation=\"multiply\",p.drawImage(ie,0,0)"],
 ["[[\"#fff4dc\",\"#ffe0b1\",\"#eab780\"],[\"#fff0cc\",\"#ffdbad\",\"#e0a875\"],[\"#fff1d4\",\"#ffe4b7\",\"#efc38b\"],[\"#fff1d2\",\"#ffdfb7\",\"#e8b787\"]]","[[\"#EDB487\",\"#C97A4B\",\"#9A4C29\"],[\"#E6A878\",\"#C06F42\",\"#8E4424\"],[\"#F0BC92\",\"#CF8556\",\"#A1532E\"],[\"#E2A273\",\"#BA683D\",\"#8A4021\"]]"],
 ["ink:\"#132d39\",panel:\"rgba(12,35,49,.96)\"","ink:\"#15211A\",panel:\"rgba(14,24,19,.80)\""],
 ["?\"#092735\":\"#1f3442\"","?\"#2A0E05\":\"#4A1C0C\""],
 ["Pt.play(\"click\"),window.Redrock?.route()?bn(window.Redrock.route()):St.page===\"arcade\"?Hn():gt()","Pt.play(\"click\"),St.page===\"arcade\"?Hn():gt()"],
 ["player:{x:0,y:0,z:0,dist:-11,lat:Zn*.30","player:{x:0,y:0,z:0,dist:-11,lat:Zn/2"],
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
