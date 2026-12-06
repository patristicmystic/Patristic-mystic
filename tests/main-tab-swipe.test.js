const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const filename=path.resolve(__dirname,'../src/navigation/mainTabSwipe.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m._compile(ts.transpileModule(read('src/navigation/mainTabSwipe.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
const {MAIN_TABS,neighboringTab}=m.exports;
test('main tab swipes follow the six visible tabs in both directions without wrapping or hidden destinations',()=>{
 assert.deepEqual(MAIN_TABS,['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab']);
 for(let i=0;i<MAIN_TABS.length;i++){assert.equal(neighboringTab(MAIN_TABS[i],-90,3,-350),MAIN_TABS[i+1]??null);assert.equal(neighboringTab(MAIN_TABS[i],90,3,350),MAIN_TABS[i-1]??null);}
 assert.equal(neighboringTab('Calendar',-90,0,-500),null);assert.equal(neighboringTab('Lexicon',90,0,500),null);
});
test('tab swipe rejects vertical, short, slow-start, stale, reserved-edge, canceled and multi-touch gestures',()=>{
 for(const opt of [{canceled:true},{multiTouch:true},{stale:true},{slowStart:true},{leftEdge:true}])assert.equal(neighboringTab('BibleTab',-95,0,-700,opt),null);
 for(const [dx,dy,v] of [[0,0,0],[-32,0,-900],[-44,0,-100],[-90,60,-500],[-40,0,900],[NaN,0,0]])assert.equal(neighboringTab('BibleTab',dx,dy,v),null);
 assert.equal(neighboringTab('BibleTab',-40,3,-700),'BookTab');
});
test('main page swipe shares bar order, respects reduced motion, navigation events, chapter priority and native scroll collections',()=>{
 const root=read('src/navigation/RootNavigator.tsx'),surface=read('src/navigation/TabSwipeSurface.tsx'),chapter=read('src/components/ChapterSwipeRow.tsx'),bar=read('src/navigation/GlassTabBar.tsx');
 assert.equal((root.match(/<TabSwipeSurface tab=/g)||[]).length,6);
 assert.ok(root.includes("animation:reduceMotion?'none':'shift'")&&root.includes('backBehavior="fullHistory"'));
 assert.ok(root.includes('name="HomeTab" component={SanctuaryHome} layout='));
 assert.ok(bar.includes('const names=MAIN_TABS'));
 assert.ok(surface.includes('hitSlop:{left:-48}')&&surface.includes('Keyboard.isVisible()')&&surface.includes('current?.key!==g.key')&&surface.includes("if(event?.defaultPrevented)return;")&&surface.includes('TabActions.jumpTo(target)'));
 assert.ok(chapter.includes('block:parent??undefined')&&surface.includes('useNativeGesture({block:parent??undefined'));
 for(const p of ['src/components/SanctuaryCarousel.tsx','src/components/FathersGallery.tsx','src/screens/LiturgyScreen.tsx','src/screens/TodayDashboard.tsx'])assert.ok(read(p).includes('<LocalHorizontalScroll'));
});
