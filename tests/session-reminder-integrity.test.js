const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),Module=require('node:module');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
function load(p,mocks={}){const filename=path.join(root,p),m=new Module(filename,module);m.filename=filename;m.paths=module.paths;const original=m.require.bind(m);m.require=id=>Object.hasOwn(mocks,id)?mocks[id]:original(id);m._compile(ts.transpileModule(read(p),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,filename);return m.exports;}
test('session publication follows secure storage success and stale restore is rejected',()=>{
 const s=read('src/auth/Auth.tsx'),accept=s.slice(s.indexOf('async function acceptSession'),s.indexOf('async function refresh()'));
 assert.ok(accept.includes("typeof data?.access_token !== 'string'")&&accept.includes("typeof data?.refresh_token !== 'string'"));
 assert.ok(accept.indexOf('await saveToken(next.refresh_token)')<accept.lastIndexOf('refreshToken.current = next.refresh_token'));
 assert.ok(accept.includes('refreshToken.current = null;')&&accept.includes('active = null;')&&accept.includes('setSession(null);')&&accept.includes('await saveToken(null).catch')&&accept.includes('void revoke(next.access_token)'));
 assert.match(s,/const saved = await SecureStore.getItemAsync\(STORAGE_KEY\);\s*if \(version !== generation.current\) return;\s*refreshToken.current = saved;/);
});
test('account journal client requests are explicitly scoped to the authenticated owner',()=>{
 const s=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes("sanctuary_entries?select=*&user_id=eq.'+encodeURIComponent(session.user.id)"));
 assert.ok(s.includes("'?id=eq.'+encodeURIComponent(editingEntry)+'&user_id=eq.'+encodeURIComponent(session.user.id)"));
 assert.ok(s.includes('...(!editingEntry?{user_id:session.user.id}:{})'));
});
test('reminder operations serialize, preserve unrelated notifications and recover after partial failure',async()=>{
 const data=load('src/data/prayerReminders.ts'),items=new Map([['other',{identifier:'other',content:{data:{kind:'unrelated'}}}]]);let fail=false,granted=true;
 const api={IosAuthorizationStatus:{PROVISIONAL:3},SchedulableTriggerInputTypes:{DAILY:'daily'},AndroidImportance:{DEFAULT:3},getPermissionsAsync:async()=>({granted}),requestPermissionsAsync:async()=>({granted}),getAllScheduledNotificationsAsync:async()=>[...items.values()],cancelScheduledNotificationAsync:async id=>{items.delete(id)},scheduleNotificationAsync:async n=>{await Promise.resolve();if(fail&&n.identifier.endsWith('noon'))throw Error('test failure');items.set(n.identifier,n);return n.identifier;}};
 const service=load('src/services/prayerReminders.native.ts',{'expo-notifications':api,'react-native':{Platform:{OS:'ios'}},'../data/prayerReminders':data});
 const a={morning:'07:00',noon:'12:00',evening:'21:00'},b={morning:'08:00',noon:'13:00',evening:'22:00'};
 await Promise.all([service.enablePrayerReminders(a),service.enablePrayerReminders(b)]);
 assert.equal(items.get('pm-prayer-morning').trigger.hour,8);assert.equal((await service.reminderStatus()).count,3);
 granted=false;await assert.rejects(service.enablePrayerReminders(a));assert.equal((await service.reminderStatus()).count,3);
 granted=true;fail=true;await assert.rejects(service.enablePrayerReminders(a));assert.equal((await service.reminderStatus()).count,0);assert.ok(items.has('other'));
 fail=false;await service.enablePrayerReminders(a);await Promise.all([service.disablePrayerReminders(),service.enablePrayerReminders(b)]);assert.equal((await service.reminderStatus()).count,3);
 await service.disablePrayerReminders();assert.deepEqual([...items.keys()],['other']);
});
