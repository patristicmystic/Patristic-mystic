const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function exercise(era){
 const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/components/holyPlaceHtml.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
 const html=m.exports.holyPlaceHtml(era);assert.ok(html.includes("default-src 'none'")&&!html.includes('https://'));
 const scripts=html.match(/<script>([\s\S]*?)<\/script>/);assert.ok(scripts);
 let pending=null,points=[],fills=0;const finite=(...p)=>{assert.ok(p.every(Number.isFinite));points.push(p);};const gradient={addColorStop(){}};
 const ctx={setTransform:finite,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,fillRect:finite,beginPath(){},moveTo:finite,lineTo:finite,closePath(){},fill(){fills++},stroke(){}};
 const listeners={};const canvas={clientWidth:320,clientHeight:340,width:0,height:0,getContext:()=>ctx,addEventListener:(n,fn)=>listeners[n]=fn,setPointerCapture(){}};
 const messages=[],window={ReactNativeWebView:{postMessage:s=>messages.push(s)},addEventListener(){}};
 vm.runInNewContext(scripts[1],{window,document:{getElementById:()=>canvas},devicePixelRatio:2,requestAnimationFrame:fn=>{pending=fn;return 1;}});
 assert.deepEqual(messages,[]);
 function render(){assert.ok(pending);const fn=pending;pending=null;points=[];fills=0;fn();assert.ok(fills>100);return JSON.stringify(points);}
 const baseline=render();assert.deepEqual(messages,['ready']);window.pmHolyPlace('forward');assert.notEqual(render(),baseline);
 for(const action of ['lamp','bread','incense','in','out','back','reset']){window.pmHolyPlace(action);render();}
 listeners.pointerdown({pointerId:1,clientX:90,clientY:100});listeners.pointermove({pointerId:1,clientX:140,clientY:110});assert.notEqual(render(),baseline);return baseline;
}
test('all three offline sanctuary scenes render finite and distinct perspective geometry with working camera actions',()=>{const scenes=['tabernacle','solomon','herodian'].map(exercise);assert.equal(new Set(scenes).size,3);});
test('views are optional and restricted to the three biblical sanctuary tours',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),v=read('src/components/HolyPlaceViewer.tsx');
 assert.ok(s.includes('space>=1&&space<=3&&insideHolyPlace&&<HolyPlaceViewer key={space}')&&s.includes('Step inside the Holy Place')&&s.includes('{tourDiagram&&<SacredSpaceModel'));
 assert.ok(v.includes('not photorealistic')&&v.includes('The veil remains closed')&&v.includes('Inner doors remain closed')&&v.includes('No Ark is depicted')&&v.includes('Retry viewer'));
});
