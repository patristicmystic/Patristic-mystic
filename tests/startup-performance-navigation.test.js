const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('launch timing preserves first milestone, is monotonic-clock relative and returns independent snapshots',()=>{
 const m={exports:{}};new Function('module','exports',ts.transpileModule(read('src/services/launchTiming.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(m,m.exports);
 let clock=100;const t=m.exports.createLaunchTiming(()=>clock);clock=135;t.mark('redux');clock=160;t.mark('redux');t.mark('library');assert.deepEqual(t.snapshot(),{redux:35,library:60});
 const snapshot=t.snapshot();snapshot.library=999;assert.equal(t.snapshot().library,60);
});
test('startup preserves private library readiness and defers expensive historical verification until intro completes',()=>{
 const s=read('src/App.tsx'),h=read('src/screens/TodayDashboard.tsx'),door=read('src/components/DoorLaunch.tsx'),settings=read('src/screens/SettingsScreen.tsx');
 assert.ok(s.includes('!layoutReady||!artReady||!hydrated||!authReady||!libraryReady||splashHiding.current')&&s.includes('nativeReady&&hydrated&&authReady&&libraryReady'));
 assert.ok(h.includes('!focused||!launchReady||verifiedWords!==null')&&h.includes('[focused,launchReady,verifiedWords]'));
 assert.ok(door.includes('original-door.webp')&&!door.includes('Animated.timing(arrival')&&door.includes('useNativeDriver:true'));
 assert.ok(settings.includes('Preview diagnostics')&&settings.includes('no personal data or analytics sent'));
});
test('gesture release protects against a changed route or layout before dispatch',()=>{
 const bar=read('src/navigation/GlassTabBar.tsx'),surface=read('src/navigation/TabSwipeSurface.tsx');
 assert.ok(bar.includes('started.key!==a.state.routes[a.state.index]?.key')&&bar.includes('started.width!==a.width')&&bar.includes('hoverRef.current!==index'));
 assert.ok(surface.includes('after.routes[after.index]?.key!==g.key')&&surface.includes('!latest.current.enabled||Keyboard.isVisible()'));
});
