const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Today opens the same sanctuary menu from both the door and a native edge gesture without claiming carousel or modal interactions',()=>{
 const s=read('src/screens/TodayDashboard.tsx');
 assert.ok(s.includes("drawerEnabled=focused&&page==='Today'&&!drawerOpen&&!wordOpen&&!audio"));
 assert.ok(s.includes('hitSlop:{left:0,width:40}')&&s.includes('activeOffsetX:14,failOffsetX:-12,failOffsetY:[-12,12]'));
 assert.ok(s.includes('e.canceled||g.multiTouch||!a.enabled')&&s.includes('canStartEdgeBack(movement,a.left+8)&&shouldFinishEdgeBack(movement)'));
 assert.ok(s.includes('accessibilityLabel="Open sanctuary menu"')&&s.includes('onPress={()=>setDrawerOpen(true)}'));
 assert.ok(s.includes("page==='Today'?{}:dashboardBack"));
 assert.ok(s.includes('if(!focused)return;if(item.tab)'));
});
test('drawer has native dismissal, all destinations visible without expanding groups, reduced-motion behavior and single destination delivery',()=>{
 const s=read('src/components/SanctuaryDrawer.tsx');
 assert.ok(s.includes('BEGIN HERE')&&s.includes('groups.map(group=>')&&!s.includes('toggleGroup(')&&s.includes("flexBasis:largeText?'100%':'47%'"));
 assert.ok(s.includes('activeOffsetX:-14,failOffsetX:12,failOffsetY:[-12,12]'));
 assert.ok(s.includes('!e.canceled&&!multiTouch.current')&&s.includes('else snapOpen()'));
 assert.ok(s.includes('if(!active.current.visible||closing.current)return;pending.current=item;close();'));
 assert.ok(s.includes('pending.current=null;if(item)navigationRef.current(item)'));
 assert.ok(s.includes('if(reduced)offset.setValue(0)')&&s.includes('onRequestClose={close}'));
 assert.ok(s.includes("<GestureHandlerRootView style={{flex:1}}>"));
});
