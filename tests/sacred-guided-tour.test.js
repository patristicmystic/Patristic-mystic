const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('immersive and regular station views share linked readings and theological context',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),modal=s.slice(s.indexOf('<Modal visible={immersive}'));
 assert.equal((s.match(/\{stationReferences\(\)\}/g)||[]).length,2);
 assert.ok(modal.includes('CHRISTIAN THEOLOGICAL CONNECTION')&&modal.includes('{stop.theology}'));
 assert.ok(s.includes("openReading(()=>navigation.getParent()?.navigate('BibleTab'")&&s.includes("openReading(()=>navigation.navigate('AncientLibrary'")&&s.includes('onDismiss={deliverReading}')&&s.includes('pendingReading.current=action;setImmersive(false)'));
 assert.ok(s.includes("animationType={reduceMotion?'none':'fade'}"));
});
test('study progress protects malformed or unconfirmed saved data and offers retry',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx');
 assert.ok(s.includes("throw Error('Invalid study progress')")&&s.includes('if(await AsyncStorage.getItem(progressKey)!==snapshot)'));
 assert.ok(s.includes("setLoaded(false);setNotice('Study progress could not be confirmed")&&s.includes('Reload study progress'));
 assert.ok(s.includes('[owner,progressRetry]')&&s.includes('{progressFeedback()}'));
});
test('illustrative tabernacle includes distinguishable entrance and twelve bread elements',()=>{
 const s=read('src/components/SacredSpaceModel.tsx');
 assert.ok(s.includes("const gateColors=['#42658E',purple,'#943B44',linen]")&&s.includes('gateColors[i%gateColors.length]'));
 assert.ok(s.includes('for(let i=0;i<12;i++)add(box(1.25+(i%6)*.09')&&s.includes('Math.floor(i/6)'));
 assert.ok(s.includes('illustrative, not surveyed or photorealistic'));
});

test('viewpoint narration uses existing study text and advances the saved station only on explicit study',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),v=read('src/components/HolyPlaceViewer.tsx');
 assert.ok(s.includes("[stop.name,stop.history,'Christian theological reflection',stop.theology]"));
 assert.ok(v.includes('text={stationNarration[selectedTourStop.station]}')&&v.includes('label="Listen to viewpoint"')&&!v.includes('autoPlay'));
 assert.ok(v.includes('onStudy(selectedTourStop.station)')&&s.includes('if(next>=0)setStation(next)'));
 assert.ok(v.includes('if(retry&&selectedTourStop)control(selectedTourStop.action)'));
});
