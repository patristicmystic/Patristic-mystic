const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(p,mocks){const filename=path.join(root,p),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;const original=m.require.bind(m);m.require=id=>Object.hasOwn(mocks,id)?mocks[id]:original(id);m._compile(ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);return m.exports;}
test('widget timeline includes only public editions, expires and advances by local calendar days',()=>{
 let edition='Brenton';
 const {scriptureWidgetTimeline}=load('src/data/widgetTimeline.ts',{'./dailyScripture':{dailyScripture:(date,publicOnly)=>{assert.equal(publicOnly,true);return {label:'Example',text:'Example text',edition};}},'./encounterPosition':{encounterDayKey:d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}});
 const now=new Date(2026,11,31,21,30),rows=scriptureWidgetTimeline(now,3);
 assert.equal(rows.length,4);assert.equal(rows[0].date,now);assert.equal(rows[1].date.getDate(),1);assert.equal(rows[1].date.getHours(),0);assert.equal(rows[3].props.verse,'');assert.equal(rows[3].props.edition,'');
 assert.equal(rows[0].props.verse,'Example text');edition='TVT';assert.equal(scriptureWidgetTimeline(now,1)[0].props.verse,'');edition='NASB';assert.equal(scriptureWidgetTimeline(now,1)[0].props.edition,'');edition='KJV Reference';assert.equal(scriptureWidgetTimeline(now,1)[0].props.verse,'Example text');
});
test('widget refresh waits for launch, cleans timers and guards unsupported platforms',()=>{
 const app=read('src/App.tsx'),settings=read('src/screens/SettingsScreen.tsx'),native=read('src/services/scriptureWidget.ios.ts');
 assert.ok(app.includes('if(!launchReady)return;')&&app.includes('setTimeout(refresh,500)')&&app.includes('setInterval(refresh,60000)')&&app.includes('clearInterval(interval)')&&app.includes("AppState.currentState==='active'"));
 assert.ok(native.includes('ExecutionEnvironment.StoreClient')&&native.includes('queue.then(async()=>')&&native.includes('if(!force&&key===last)return true')&&native.includes('getTimezoneOffset()'));
 assert.ok(settings.includes('nativeWidget&&<Pressable')&&settings.includes('refreshScriptureWidget(true)')&&settings.includes('iOS controls when widgets redraw.'));
});
