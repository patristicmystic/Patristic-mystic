const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('daily bread retains full Scripture at accessibility sizes and provides accessible text',()=>{
 const s=read('src/screens/TodayDashboard.tsx'),a=s.indexOf("accessibilityLabel={'Daily Bread: "),b=s.indexOf("accessibilityLabel=\"Share today's Scripture\"",a),hero=s.slice(a,b);
 assert.ok(a>=0&&b>a&&hero.includes('verse.text||verse.label'));
 assert.ok(!hero.includes('numberOfLines')&&hero.includes("verse.text?'. '+verse.text:''"));
 assert.ok(hero.includes('Open the full Scripture passage'));
});
test('dashboard uses adaptive controls for narrow and large-text layouts',()=>{
 const s=read('src/screens/TodayDashboard.tsx'),theme=read('src/theme/Appearance.tsx');
 assert.ok(s.includes('stackedControls=fontScale>=1.4||width<360')&&s.includes('maxWidth:d.surface.contentWidth')&&s.includes("flexWrap:'wrap',columnGap:d.space.base"));
 assert.ok(s.includes("flexDirection:stackedControls?'column':'row'"));
 assert.ok(theme.includes("fontScale>=1.4||availableWidth<320?'100%'"));
});
test('carousel bounds stale measured dimensions and ignores fractional layout jitter',()=>{
 const s=read('src/components/SanctuaryCarousel.tsx');
 assert.ok(s.includes('Math.min(measured||Math.max(1,width-40),width)'));
 assert.ok(s.includes('Math.abs(old-next)<.5?old:next')&&s.includes('Math.abs(geometry.current.stride-stride)>=.5'));
 assert.ok(s.includes('snapToInterval={stride}')&&s.includes('onMomentumScrollEnd='));
});
test('theme adaptation preserves unmodified flattened style objects',()=>{
 const s=read('src/theme/Appearance.tsx');
 assert.ok(s.includes('entries.every(([key,value])=>result[key]===value)?flat:result'));
 assert.ok(s.includes('if(registered)cache?.set(style,adapted)'));
 assert.ok(s.includes('if(paletteColors(c).has(v))return [key,value]'));
});
