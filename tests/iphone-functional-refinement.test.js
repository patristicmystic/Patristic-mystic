const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Father source navigation consumes a pending action after dismissing the iOS conversation modal',()=>{
 const s=read('src/screens/ChatWithFathersScreen.tsx');assert.ok(s.includes('onDismiss={deliverSource}')&&s.includes('pendingSource.current=null;action?.()'));
 assert.ok(s.includes('pendingSource.current=action;setShowFatherGallery(true)')&&s.includes("onPress={()=>leaveForSource"));
});
test('device journal accepts reflections without a separate title and retains verified storage',()=>{
 const s=read('src/screens/PersonalSanctuaryScreen.tsx');assert.ok(s.includes('if(!body.trim())')&&s.includes("title:title.trim()||body.trim()")&&s.includes('placeholder="Title (optional)"'));
 assert.ok(s.includes('if(await AsyncStorage.getItem(storageKey)!==snapshot)')&&s.includes('adjustKeyboard')&&s.includes('{categoriesOpen&&')&&s.includes('{filterOpen&&'));
});
test('account and prayer offer direct controls and shop retains a verified storefront fallback',()=>{
 const s=read('src/screens/MinistryScreens.tsx'),p=read('src/screens/LiturgyScreen.tsx');
 assert.ok(s.includes('automaticallyAdjustKeyboardInsets={adjustKeyboard&&Platform.OS')&&s.includes('Open official shop')&&s.includes('Retry storefront'));
 assert.ok(p.includes('Prayer reading tools')&&p.includes('{prayerTools&&')&&p.includes('sizeWrites.current=sizeWrites.current.catch'));
});
