const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Daily Bread gradient retains artwork without invalid fractional strings',()=>{
 const s=read('src/components/DailyBreadBackdrop.tsx');assert.ok(s.includes('offset={0.56}')&&s.includes('offset={0.72}')&&s.includes('stopOpacity={0.72}'));
 assert.ok(!/="\.\d+"/.test(s));assert.ok(s.includes('breadGround')&&s.includes('breadGlow')&&s.includes('breadShade'));
});
test('shared appearance retains glass materials and serializes preference writes',()=>{
 const s=read('src/theme/Appearance.tsx');assert.ok(s.includes('React.memo(function GlassBackdrop')&&s.includes('isLiquidGlassAvailable()')&&s.includes('reduceTransparency'));
 assert.ok(s.includes('appearanceWrites.current.catch')&&s.includes('registeredStyles'));
});
test('text reader jump does not zero departing page storage',()=>{
 const s=read('src/components/useBookScrollPosition.ts');const jump=s.slice(s.indexOf('const jumpToTop='),s.indexOf('useEffect(()=>{const sub=AppState'));
 assert.ok(jump.includes('save(p)')&&jump.includes('scrollTo({y:0,animated:false})'));assert.ok(!jump.includes('p.offset=0'));
});
test('dashboard uses the active private EPUB cover and ordinary reading opens featured library',()=>{
 const h=read('src/components/useEpubCoverUri.ts'),s=read('src/screens/TodayDashboard.tsx'),b=read('src/components/BookAudiobook.tsx');
 assert.ok(h.includes("getItem('pm.epub.slot.v1')")&&h.includes("cover.exists&&cover.size>0&&epub.exists")&&!h.includes('parseAuthorEpub'));
 assert.ok(s.includes('source={{uri:visibleEpubCover}}')&&s.includes("mode==='Read'&&epubCoverUri?'Library':mode"));
 assert.ok(b.includes("if(request.mode==='Library')setShelfTab('featured')"));
});
