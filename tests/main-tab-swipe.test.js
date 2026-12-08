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
 assert.equal(neighboringTab('BibleTab',-40,3,-700),null);
 assert.equal(neighboringTab('BibleTab',-60,3,-800),'BookTab');
 assert.equal(neighboringTab('BibleTab',-85,50,-900),null);
});
test('main page swipe shares bar order, respects reduced motion, navigation events, chapter priority and native scroll collections',()=>{
 const root=read('src/navigation/RootNavigator.tsx'),surface=read('src/navigation/TabSwipeSurface.tsx'),chapter=read('src/components/ChapterSwipeRow.tsx'),bar=read('src/navigation/GlassTabBar.tsx');
 assert.equal((root.match(/<TabSwipeSurface tab=/g)||[]).length,6);
 assert.ok(root.includes("animation:'none'")&&root.includes('backBehavior="fullHistory"'));
 assert.ok(root.includes('name="HomeTab" component={SanctuaryHome} layout='));
 assert.ok(bar.includes('routes=MAIN_TABS.map'));
 assert.ok(surface.includes('x<=latest.current.left+40')&&surface.includes('GestureStateManager.fail(e.handlerTag)')&&surface.includes('failOffsetY:[-12,12]')&&surface.includes('Keyboard.isVisible()')&&surface.includes('current?.key!==g.key')&&surface.includes("if(event?.defaultPrevented)return;")&&surface.includes('TabActions.jumpTo(target)'));
 assert.ok(chapter.includes('block:parent??undefined')&&surface.includes('useNativeGesture({block:parent??undefined'));
 for(const p of ['src/components/SanctuaryCarousel.tsx','src/components/FathersGallery.tsx','src/screens/LiturgyScreen.tsx','src/screens/TodayDashboard.tsx'])assert.ok(read(p).includes('<LocalHorizontalScroll'));
});

test('page gestures listen for keyboard only while focused and consume activation before dispatch',()=>{
 const s=read('src/navigation/TabSwipeSurface.tsx');
 const effect=s.slice(s.indexOf('useEffect(()=>{'),s.indexOf('const enabled='));
 assert.ok(effect.includes('if(!focused)return;')&&effect.includes('setKeyboard(Keyboard.isVisible())')&&effect.includes("'keyboardWillShow'")&&effect.includes('willShow?.remove()')&&effect.includes('},[focused])'));
 assert.ok(s.includes('if(!enabled)start.current.active=false'));
 const release=s.slice(s.indexOf('onDeactivate:'),s.indexOf('return <Context.Provider'));
 const active=release.indexOf('if(!g.active)return;'),consume=release.indexOf('g.active=false'),event=release.indexOf('n.emit?.'),dispatch=release.indexOf('n.dispatch(');
 assert.ok(active>=0&&consume>active&&event>consume&&dispatch>event);
});
test('prayer reader preserves passage and narration data across unrelated renders',()=>{
 const s=read('src/screens/LiturgyScreen.tsx');
 assert.ok(s.includes('const psalms=useMemo(()=>current.psalms.map')&&s.includes('[current]);'));
 assert.ok(s.includes("const paragraphs=useMemo(()=>open==='hour'")&&s.includes('[open,current,psalms,entry]'));
 assert.ok(s.includes('const spoken=useMemo(()=>paragraphs.filter')&&s.includes('[paragraphs]);'));
});
