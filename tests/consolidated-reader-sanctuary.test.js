const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('page transitions retain native driver, reduced motion and a brief directional movement',()=>{
 const s=read('src/components/ReadingPageTransition.tsx');assert.ok(s.includes('turn*22')&&s.includes('duration:190')&&s.includes('useNativeDriver:true')&&s.includes('isReduceMotionEnabled'));
});
test('narration waits for voice discovery and previews actual manuscript text',()=>{
 const s=read('src/components/NarrationControl.tsx');assert.ok(s.includes('!prefsReady||!positionReady||!voicesReady||started.current')&&s.includes('positionReady&&prefsReady&&voicesReady'));
 assert.ok(s.includes("voiceProfile==='book'?(chunks[positionRef.current]")&&s.includes('positionWrites.current'));
 assert.ok(s.includes('shouldPlayInBackground:false')&&s.includes('Saved by passage, not exact audio time'));
});
test('local journal preserves account scope, verifies saved entries and retains draft on failure',()=>{
 const s=read('src/screens/PersonalSanctuaryScreen.tsx'),a=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes("'pm.personal.journal.draft.v1.'+owner")&&s.includes('draftQueues')&&s.includes('AppState.addEventListener'));
 assert.ok(s.includes('if(await AsyncStorage.getItem(storageKey)!==snapshot)throw')&&s.includes('if(await persist(next))'));
 assert.ok(s.includes('if(!ready||!draftReady||busy)return')&&a.includes("'pm.personal.journal.draft.v1.'"));
});
test('cloud journal does not blindly retry uncertain saves and local entry remains available',()=>{
 const s=read('src/screens/MinistryScreens.tsx');assert.ok(s.includes('journalLock.current||uncertainSave||refreshing')&&s.includes('setUncertainSave(true)')&&s.includes('Refresh account journal'));
 assert.ok(s.includes('A matching reflection exists in your account')&&s.includes('A delayed write could still appear'));
 assert.ok(s.includes("navigation.navigate('Home',{screen:'PersonalSanctuary'})")&&s.includes('Open private journal'));
});
