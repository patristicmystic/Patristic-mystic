const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('architectural study view focuses the selected station with bounded zoom and reset',()=>{
 const s=read('src/components/SacredSpaceModel.tsx');
 assert.ok(s.includes('const target=focusStation?markers[station]:undefined')&&s.includes('Math.max(viewWidth/2,Math.min(360-viewWidth/2,target[0]))'));
 assert.ok(s.includes('Focus on selected station')&&s.includes('setZoom(1);setFocusStation(false)'));
 assert.ok(s.includes('illustrative, not surveyed or photorealistic'));
});
test('saved sacred location is not overwritten after failed restoration',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx');
 const restore=s.slice(s.indexOf('useEffect(()=>{let live=true;setLocationReady(false)'),s.indexOf('const current=spaces[space]'));
 assert.ok(restore.includes("throw Error('Unknown saved sanctuary')")&&restore.includes("throw Error('Unknown saved station')"));
 assert.ok(restore.includes('setLocationReady(true);setLocationNotice')&&!restore.includes('.finally('));
 assert.ok(restore.includes('if(!locationReady)return')&&s.includes('Retry saved location'));
});
test('Sacred Spaces avoids mounting hidden photo preview and duplicate architectural view',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx');
 assert.ok(s.includes('{photoOpen&&<Modal visible={photoOpen}')&&s.includes('{showModel&&!immersive&&<SacredSpaceModel'));
 assert.ok(s.includes('{immersive&&<SafeAreaView')&&s.includes('active={!immersive&&!photoOpen&&!panorama}'));
});
