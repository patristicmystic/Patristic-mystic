const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('invite is discoverable without starting payments or exposing preview credentials',()=>{
 const s=read('src/screens/MembershipScreen.tsx'),root=read('src/navigation/RootNavigator.tsx'),drawer=read('src/components/SanctuaryDrawer.tsx'),settings=read('src/screens/SettingsScreen.tsx'),account=read('src/screens/MinistryScreens.tsx');
 assert.ok(s.includes('Share.share({message')&&s.includes('const url=ministry.youtube')&&s.includes('Price: not announced')&&s.includes('No subscription charge'));
 assert.ok(root.includes('name="Membership"')&&drawer.includes("route:'Membership'")&&settings.includes("navigate('Membership')")&&account.includes("screen:'Membership'"));
 assert.ok(!/EXPO_PUBLIC_.*(?:TOKEN|KEY)|purchaseAsync|requestSubscription|checkoutUrl/.test(s));
});
test('startup defers secondary screen evaluation and preserves the original door',()=>{
 const root=read('src/navigation/RootNavigator.tsx'),door=read('src/components/DoorLaunch.tsx');
 for(const name of ['SacredSpacesScreen','AncientLibraryScreen','ResearchLibraryScreen','AdminScreen'])assert.ok(root.includes("getComponent={()=>require('../screens/"+name+"').default}"));
 assert.ok(door.includes('React.memo(function ArtworkLayer')&&door.includes('original-door.webp')&&door.includes('Skip opening animation'));
});
test('drawer source delivery and in-verse Greek study avoid overlapping modal presentations',()=>{
 const drawer=read('src/components/SanctuaryDrawer.tsx'),greek=read('src/components/GreekStudyVerse.tsx'),bible=read('src/screens/BibleLibraryScreen.tsx');
 assert.ok(drawer.includes('onDismiss={deliver}')&&drawer.includes("if(Platform.OS!=='ios')requestAnimationFrame(deliver)"));
 assert.ok(greek.includes('active&&inlineStudy&&')&&greek.includes('active&&!inlineStudy&&<Modal')&&bible.includes('inlineStudy text={originalRow[1]}'));
 assert.ok(bible.includes('Swipe text for chapters · swipe header for main pages')&&bible.includes('onChapter={moveChapter} onLayout='));
});
