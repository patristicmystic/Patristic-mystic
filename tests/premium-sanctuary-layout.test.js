const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Scripture uses a bounded reading measure and manuscript heading while preserving tap and chapter controls',()=>{
 const s=read('src/screens/BibleLibraryScreen.tsx'),heading=read('src/components/ManuscriptHeading.tsx');
 assert.ok(s.includes('maxWidth:parallel?1100:Math.max(540,Math.min(700,size*29))')&&s.includes("<ManuscriptHeading title={title(book)+' '+chapter}")&&s.includes('letterSpacing:.12'));
 assert.ok(heading.includes('accessibilityRole="header"')&&heading.includes('textAlign:\'center\'')&&heading.includes('<Pattern id="folioGrain"')&&heading.includes('pointerEvents="none"'));
 assert.ok(s.includes('onChapter={moveChapter}')&&s.includes("selectVerse(r,'translation')")&&s.includes('minWidth:44,minHeight:44'));
});
test('ebook presentation adapts to tablet and large text without replacing the original cover or pagination',()=>{
 const s=read('src/components/EpubLibrary.tsx'),h=read('src/data/ebookHtml.ts');
 assert.ok(s.includes('wide=actualWidth>=470&&fontScale<=1.2')&&s.includes('maxWidth:readingWidth')&&s.includes('source={{uri:installed.coverUri}}'));
 assert.ok(h.includes('window.pmTurn=function(d)')&&s.includes('if(!positionRestored.current)return;'));
});
test('sanctuary menu uses a single readable column and preserves optional collection access',()=>{
 const s=read('src/components/SanctuaryDrawer.tsx'),h=read('src/screens/TodayDashboard.tsx');
 assert.ok(s.includes('primary.map(item=>menuRow(item))')&&s.includes('{more&&additionalGroups.map')&&read('src/components/SanctuaryRow.tsx').includes('minHeight:d.surface.rowHeight')&&read('src/theme/Appearance.tsx').includes('rowHeight:54')&&!s.includes('flexBasis:'));
 assert.ok(h.includes('maxWidth:d.surface.readingMeasure')&&read('src/theme/Appearance.tsx').includes('readingMeasure:680')&&h.includes('DAILY BREAD')&&h.includes('<DailyBreadBackdrop/>'));
});
