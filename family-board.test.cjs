const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=readFileSync(__dirname+'/app.html','utf8');
const players=[
  {id:1,name:'Tama',on_scoreboard:true},
  {id:2,name:'Alex <test>',on_scoreboard:true},
  {id:3,name:'Private',on_scoreboard:false},
  {id:4,name:'Pia',on_scoreboard:true},
  {id:5,name:'Robin',on_scoreboard:true}
];
const requests=[];
const context={players,periodStart:()=>null,flush:async()=>{},friendly:e=>e.message,
  colorFor:()=>'#ffee99',sb:{rpc(name){
    assert.equal(name,'family_points');
    return new Promise(resolve=>requests.push(resolve));
  }}};
vm.runInNewContext(html.match(/const esc = [^\n]+/)[0]+'\n'+html.slice(html.indexOf('let boardRequest'),html.indexOf('function homeBoard()')),context);
const box={id:'hb',isConnected:true,setAttribute(k,v){this[k]=v}};
(async()=>{
 const prior=context.fillBoard(box,'week'),next=context.fillBoard(box,'all');
 requests[1]({data:[{player_id:1,points:8,tried:9},{player_id:2,points:8,tried:10},{player_id:3,points:10,tried:10},{player_id:4,points:3,tried:4}]});
 await next;
 const result=box.innerHTML;
 assert.deepEqual([...result.matchAll(/data-rank="(\d+)"/g)].map(m=>+m[1]),[1,1,3,0]);
 assert.doesNotMatch(result,/Private|<test>|Monday/);
 assert.match(result,/Alex &lt;test&gt;/);
 assert.match(result,/89%/);
 assert.ok(result.indexOf('Alex')<result.indexOf('Tama'));
 requests[0]({data:[]});await prior;assert.equal(box.innerHTML,result);
 box.id='bd';players.forEach(p=>p.on_scoreboard=false);
 const empty=context.fillBoard(box,'week');await new Promise(setImmediate);
 requests[2]({data:[]});await empty;assert.match(box.innerHTML,/No players/);
 assert.equal(box['aria-busy'],'false');
 console.log('Passed score ties, hidden players, escaping, accuracy, stale periods and empty board.');
})().catch(e=>{console.error(e);process.exitCode=1});
