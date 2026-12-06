const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../src/navigation/RootNavigator.tsx'),'utf8');
const root=source.slice(source.indexOf('export const RootNavigator'));
const visible=['Home','BibleTab','BookTab','Liturgy','ChatWithFathers','AccountTab'];
test('main tabs follow the requested left-to-right order and native ordered back behavior',()=>{
 const names=Array.from(root.matchAll(/<Tab\.Screen\s+name="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(names.slice(0,6),visible);
 assert.ok(names.slice(6).every(n=>['Calendar','Lexicon'].includes(n)));
 assert.match(root,/backBehavior="order"/);
 assert.match(source,/const Tab = createBottomTabNavigator\(\)/);
});
test('native tab router returns to the previous visible tab even when that tab was skipped',()=>{
 const {TabRouter,TabActions,CommonActions}=require('@react-navigation/routers');
 const router=TabRouter({backBehavior:'order'});
 const routeNames=[...visible,'Calendar','Lexicon'];
 const config={routeNames,routeParamList:{},routeGetIdList:{}};
 let state=router.getInitialState(config);
 state=router.getStateForAction(state,TabActions.jumpTo('AccountTab'),config);
 const reversed=[state.routes[state.index].name];
 for(let i=0;i<5;i++){state=router.getStateForAction(state,CommonActions.goBack(),config);assert.ok(state);reversed.push(state.routes[state.index].name);}
 assert.deepEqual(reversed,[...visible].reverse());
 assert.equal(router.getStateForAction(state,CommonActions.goBack(),config),null);
});
