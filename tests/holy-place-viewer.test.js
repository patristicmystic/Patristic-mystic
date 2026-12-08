const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function exercise(era,initial='reset',reduced=false){
 const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/components/holyPlaceHtml.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
 const html=m.exports.holyPlaceHtml(era,initial,reduced);assert.ok(html.includes("default-src 'none'")&&!html.includes('https://'));
 const scripts=html.match(/<script>([\s\S]*?)<\/script>/);assert.ok(scripts);
 let pending=null,points=[],fills=0,time=0;const finite=(...p)=>{assert.ok(p.every(Number.isFinite));points.push(p);};const gradient={addColorStop(){}};
 const ctx={setTransform:finite,createLinearGradient:(...p)=>{finite(...p);return gradient;},createRadialGradient:(...p)=>{finite(...p);return gradient;},fillRect:finite,beginPath(){},moveTo:finite,lineTo:finite,closePath(){},fill(){fills++},stroke(){}};
 const listeners={};const canvas={clientWidth:320,clientHeight:340,width:0,height:0,getContext:()=>ctx,addEventListener:(n,fn)=>listeners[n]=fn,setPointerCapture(){}};
 const messages=[],window={ReactNativeWebView:{postMessage:s=>messages.push(s)},addEventListener(){}};
 vm.runInNewContext(scripts[1],{window,document:{getElementById:()=>canvas},devicePixelRatio:2,requestAnimationFrame:fn=>{pending=fn;return 1;}});
 assert.deepEqual(messages,[]);
 function render(){assert.ok(pending);const fn=pending;pending=null;points=[];fills=0;time+=96;fn(time);assert.ok(fills>10);assert.ok(canvas.width*canvas.height<=1610000);return JSON.stringify(points);}
 const baseline=render();assert.deepEqual(messages,['ready']);window.pmHolyPlace('forward');assert.notEqual(render(),baseline);
 if(reduced)assert.equal(pending,null);
 else{
  assert.ok(pending,'camera should ease between poses');
  let frames=0;
  while(pending&&frames<5){render();frames++;}
  assert.equal(pending,null,'camera should stop requesting frames after reaching the pose');
 }
 window.pmHolyPlace('left');const left=render();window.pmHolyPlace('right');assert.notEqual(render(),left);
 for(const action of [...(era==='eden'?['garden','river','tree']:era==='church'?['nave','doors','candles']:['lamp','bread','incense','veil']),'in','out','back','left','right','reset']){window.pmHolyPlace(action);render();}
 listeners.pointerdown({pointerId:1,clientX:90,clientY:100});listeners.pointermove({pointerId:1,clientX:140,clientY:110});assert.notEqual(render(),baseline);canvas.clientWidth=1200;canvas.clientHeight=900;window.pmHolyPlace('reset');render();return baseline;
}
test('all five offline sanctuary scenes render finite and distinct perspective geometry with working camera actions',()=>{const scenes=['eden','tabernacle','solomon','herodian','church'].map(scene=>exercise(scene));assert.equal(new Set(scenes).size,5);});
test('views are optional, era-specific and available for all five tours',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),v=read('src/components/HolyPlaceViewer.tsx');
 assert.ok(s.includes('insideHolyPlace&&<HolyPlaceViewer key={space}')&&s.includes("space===0?'eden':space===2?'solomon':space===3?'herodian':space===4?'church':'tabernacle'")&&s.includes('Step inside the Holy Place')&&s.includes('{tourDiagram&&<SacredSpaceModel'));
 assert.ok(v.includes('not photorealistic')&&v.includes('The veil remains closed')&&v.includes('Inner doors remain closed')&&v.includes('No Ark is depicted')&&v.includes('not an identified geographical location')&&v.includes('stylized icon panels')&&v.includes('Retry viewer'));
});
test('journey readings defer native modal navigation and retain explicit Scripture editions',()=>{const s=read('src/screens/SacredSpacesScreen.tsx');for(const ref of ['Genesis 2:15','Exodus 25:8','1 Kings 8:27','John 2:21','Ephesians 2:22'])assert.ok(s.includes(ref));assert.ok(s.includes('onDismiss={deliverReading}')&&s.includes('pendingReading.current=null;action?.()')&&s.includes("isNewTestament(step.book)?preferredNT:'Brenton'"));});

test('first-person mode fills the existing tour viewport and keeps study controls available without nested modals',()=>{const s=read('src/screens/SacredSpacesScreen.tsx'),v=read('src/components/HolyPlaceViewer.tsx'),h=read('src/components/holyPlaceHtml.ts');assert.ok(s.includes("insideHolyPlace?<NativeView style={{flex:1,minHeight:0}}")&&s.includes('station={stop.name} immersive reduced={reduceMotion} stationNarration={tourNarration} onStudy={studyViewpoint}/>')&&s.includes('Study ›'));assert.ok(v.includes("height:immersive?undefined:340")&&v.includes('Viewpoints & zoom')&&v.includes('allowFileAccess={false}')&&v.includes('sharedCookiesEnabled={false}'));assert.ok(h.includes('face.lit=')&&h.includes('for(const p of lights)')&&h.includes('pts.every(p=>p[0]<-2)'));});

test('station-specific initial camera actions differ from the overview and invalid actions fall back to reset',()=>{assert.notEqual(exercise('tabernacle','lamp'),exercise('tabernacle'));assert.notEqual(exercise('herodian','veil'),exercise('herodian'));assert.equal(exercise('church','unknown'),exercise('church'));});
test('viewpoint mapping is era-scoped and never promises unmodeled inner sanctuary access',()=>{const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/data/sacredViewpoints.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);const v=m.exports.sacredViewpoint;assert.equal(v('tabernacle','Menorah').action,'lamp');assert.equal(v('herodian','Holy of Holies').action,'veil');assert.match(v('herodian','Holy of Holies').note,/no Ark or inner chamber/);assert.equal(v('tabernacle','Ark of the Covenant'),undefined);assert.equal(v('herodian','Court of Women'),undefined);assert.equal(v('church','toString'),undefined);const ui=read('src/components/HolyPlaceViewer.tsx');assert.ok(ui.includes('flexDirection:wide?')&&ui.includes('onContentProcessDidTerminate')&&ui.includes('The selected station is not modeled'));});


test('each guided tour follows its mapped stations without inventing restricted views',()=>{
 const m={exports:{}};
 new Function('module','exports',ts.transpileModule(read('src/data/sacredViewpoints.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(m,m.exports);
 const {sacredTour,sacredViewpoint}=m.exports;
 for(const era of ['eden','tabernacle','solomon','herodian','church']){
  const tour=sacredTour(era);
  assert.ok(tour.length>=2);
  assert.equal(new Set(tour.map(stop=>stop.action)).size,tour.length);
  for(const {station,...view} of tour)assert.deepEqual(view,sacredViewpoint(era,station));
 }
 assert.deepEqual(sacredTour('herodian').map(stop=>stop.action),['reset','veil']);
});

test('Reduce Motion moves directly to the target and never starts a continuous camera loop',()=>{exercise('church','nave',true);});
