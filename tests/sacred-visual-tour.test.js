const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('guided tour prioritizes credited images, with optional schematic geometry',()=>{
 const s=read('src/screens/SacredSpacesScreen.tsx'),tour=s.slice(s.indexOf('<Modal visible={immersive}'));
 assert.ok(s.includes('Enter guided visual tour')&&s.includes('setTourDiagram(false);setInsideHolyPlace(false);setImmersive(true)'));
 assert.ok(tour.includes('selectedView?.kind')&&tour.includes('Photo license · CC BY-SA 3.0'));
 assert.ok(tour.includes('{tourDiagram&&<SacredSpaceModel')&&tour.includes('Retry image'));
 assert.ok(tour.indexOf('source={{uri:sceneArt.uri}}')<tour.indexOf('{tourDiagram&&<SacredSpaceModel'));
});
test('replica photographs are restricted to the Tabernacle and never assigned to Herodian inner sanctuary',()=>{
 const filename=path.join(__dirname,'../src/data/sacredStationViews.ts'),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;m._compile(ts.transpileModule(read('src/data/sacredStationViews.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);
 for(const station of ['Entrance','Menorah','Bread of the Presence','Altar of incense','Veil','Ark of the Covenant']){const v=m.exports.stationView(1,station);assert.ok(v.uri.startsWith('https://upload.wikimedia.org/')&&v.credit.includes('Ori229')&&v.license.includes('by-sa/3.0'));assert.equal(m.exports.stationView(3,station),undefined);}
 assert.equal(m.exports.stationView(1,'toString'),undefined);
});
test('panorama can display a flat photo without mounting failed 360 rendering',()=>{
 const s=read('src/components/SacredPanorama.tsx');
 assert.ok(s.includes('!!html&&!error&&!flat&&<WebView')&&s.includes('data||scene.original'));
 assert.ok(s.includes('Open flat photograph')&&s.includes('Retry 360° viewer')&&s.includes('Photo source & license'));
});
