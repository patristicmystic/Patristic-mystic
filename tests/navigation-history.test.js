const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const source=fs.readFileSync(path.resolve(__dirname,'../src/navigation/RootNavigator.tsx'),'utf8');
const root=source.slice(source.indexOf('export const RootNavigator'));
const visible=['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab'];
test('six visible destinations stay in the requested order',()=>{
 const names=Array.from(root.matchAll(/<Tab\.Screen\s+name="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(names.slice(0,6),visible);
 assert.match(root,/backBehavior="history"/);
});
const filename=path.resolve(__dirname,'../src/navigation/chronologicalRouter.ts'),mod=new Module(filename,module);mod.filename=filename;mod.paths=module.paths;
// The native package reexports TabRouter; use the same router package in Node tests.
mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8').replace("'@react-navigation/native'","'@react-navigation/routers'"),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,filename);
const {chronologicalRouter}=mod.exports;
const {TabActions,CommonActions}=require('@react-navigation/routers');
const config={routeNames:[...visible,'Calendar','Lexicon'],routeParamList:{},routeGetIdList:{}};
function roundTrip(visits){
 const router=chronologicalRouter({backBehavior:'history'});
 let state=router.getInitialState(config);
 for(const name of visits.slice(1)){state=router.getStateForAction(state,TabActions.jumpTo(name),config);assert.ok(state);}
 const actual=[state.routes[state.index].name];
 for(let i=1;i<visits.length;i++){state=router.getStateForAction(state,CommonActions.goBack(),config);assert.ok(state);actual.push(state.routes[state.index].name);}
 assert.deepEqual(actual,[...visits].reverse());
 assert.equal(router.getStateForAction(state,CommonActions.goBack(),config),null);
}
test('direct jumps go to the actual last tab, not fixed order',()=>roundTrip(['Home','BookTab','ChatWithFathers','AccountTab']));
test('repeated visits remain chronological',()=>roundTrip(['Home','BibleTab','Liturgy','BibleTab','ChatWithFathers','BibleTab']));
test('walking across visible tabs reverses in visual order',()=>roundTrip(visible));

test('ordinary navigate actions, route focus and repeated current tab preserve exact history',()=>{
 const router=chronologicalRouter({backBehavior:'history'});
 let state=router.getInitialState(config);
 state=router.getStateForAction(state,CommonActions.navigate('BibleTab'),config);
 state=router.getStateForAction(state,CommonActions.navigate('ChatWithFathers'),config);
 state=router.getStateForRouteFocus(state,state.routes.find(r=>r.name==='BibleTab').key);
 state=router.getStateForAction(state,CommonActions.navigate('BibleTab'),config);
 const actual=[state.routes[state.index].name];
 for(let i=0;i<3;i++){state=router.getStateForAction(state,CommonActions.goBack(),config);assert.ok(state);actual.push(state.routes[state.index].name);}
 assert.deepEqual(actual,['BibleTab','ChatWithFathers','BibleTab','Home']);
 assert.equal(router.getStateForAction(state,CommonActions.goBack(),config),null);
});

test('targeted tab back action pops exactly one prior visit and never invents Today',()=>{
 const router=chronologicalRouter({backBehavior:'history'});
 let state=router.getInitialState(config);
 for(const name of ['BookTab','ChatWithFathers','AccountTab'])state=router.getStateForAction(state,{...TabActions.jumpTo(name),target:state.key},config);
 for(const name of ['ChatWithFathers','BookTab','Home']){
  state=router.getStateForAction(state,{...CommonActions.goBack(),target:state.key},config);
  assert.ok(state);assert.equal(state.routes[state.index].name,name);
 }
 assert.equal(router.getStateForAction(state,{...CommonActions.goBack(),target:state.key},config),null);
});
