// Bundle a local, anonymous review copy. The same stage selector is available on anonymous web review links.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'levels',f),'utf8');
const asset=(f,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(__dirname,'assets',f)).toString('base64');
const out=path.resolve(__dirname,'..','Fern Valley.html');
const voices=JSON.parse(read('../assets/audio/fern-reader.json'));
const sounds={'fern-reader.json':asset('audio/fern-reader.json','application/json')};
for(const k of new Set(['fern','flight','puzzle','chase',...Object.values(voices).map(row=>row[0])]))
  sounds[k+'.mp3']=asset('audio/'+k+'.mp3','audio/mpeg');
const page=read('level1.html')
  .replace(/<title>.*?<\/title>/,'<title>Reading Quest · Fern Valley</title>')
  .replace(/<link rel="stylesheet" href="([^"?]+)(?:\?[^"]*)?">/g,
    (_,file)=>'<style>'+read(file).replace("url('assets/level1.svg')",'none').replace("url('assets/world-keyart.png')",'none')+'</style>')
  .replace(/<script src="([^"?]+)(?:\?[^"]*)?"([^>]*)><\/script>/g,(_,file,attrs)=>{
    let code=read(file);
    if(file==='studio.js')code=code.replace("const bank = '../assets/audio/';",()=> 'const bank='+JSON.stringify(sounds)+';').replace('fetch(bank+url)','fetch(bank[url])').replace('||!/^https?:$/.test(location.protocol)','');
    if(file==='expedition-look.js')code=code.replace('../assets/expedition-ground.png',()=>asset('expedition-ground.png','image/png'));
    if(file==='fern-trails.js')code=code.replace("'../assets/fern-'+key+'.webp'",()=>JSON.stringify({cave:asset('fern-cave.webp','image/webp'),sky:asset('fern-sky.webp','image/webp')})+'[key]');
    return '<script'+attrs+'>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';
  });
for(const check of ['data:image/png','data:audio/mpeg','data:image/webp','fetch(bank[url])','review-route','FernTrails?.openReview'])if(!page.includes(check))throw Error('Missing '+check);
if(page.includes('<script src=')||page.includes('!/^https?:$/.test(location.protocol)'))throw Error('Incomplete level assets');
for(const script of page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
fs.writeFileSync(out,page);
console.log('Portable level saved to '+out);