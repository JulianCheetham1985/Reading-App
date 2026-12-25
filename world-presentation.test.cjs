const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/levels/world-presentation.js','utf8');
function context(search=''){
 const c={window:{},document:{documentElement:{dataset:{}}},location:{search},URLSearchParams,console};
 vm.createContext(c);vm.runInContext(source,c);return c;
}
let renderCount=0,disposed=false;
class Renderer{
 constructor(){this.domElement={closest:()=>null};this.render=(scene,camera)=>{renderCount++;return camera.name};}
 dispose(){disposed=true;}
}
const c=context(),T={WebGLRenderer:Renderer};c.window.RQ_WORLD_PRESENTATION.install(T,'level3');
assert.notEqual(T.WebGLRenderer,Renderer);
const renderer=new T.WebGLRenderer(),scene={isScene:true,userData:{},traverse(){}};
assert.equal(renderer.render(scene,{name:'camera-ok'}),'camera-ok');
assert.equal(scene.userData.rqWorldPresentation,true);assert.equal(c.document.documentElement.dataset.rqWorldPresentation,'level3');
renderer.render(scene,{name:'second'});assert.equal(renderCount,2);renderer.dispose();assert(disposed);
const Wrapped=T.WebGLRenderer;c.window.RQ_WORLD_PRESENTATION.install(T,'level3');assert.equal(T.WebGLRenderer,Wrapped);
const original=context('?look=original'),O={WebGLRenderer:Renderer};original.window.RQ_WORLD_PRESENTATION.install(O,'arcade');assert.equal(O.WebGLRenderer,Renderer);
const readable={isMeshStandardMaterial:true,map:{wordTexture:true},vertexColors:true,roughness:1};
const sceneWithWords={isScene:true,userData:{},traverse(fn){fn({material:readable,geometry:{attributes:{position:{count:9999}}}})}};
renderer.render(sceneWithWords,{name:'word-camera'});assert.equal(readable.onBeforeCompile,undefined,'word/picture textures must be preserved');
console.log('Passed: renderer API/lifetime, one-time scene decoration, original-look mode, and exclusion of word/picture textures.');
