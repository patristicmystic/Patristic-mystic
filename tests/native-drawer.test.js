const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
test('Today opens the same sanctuary menu from both the door and a native edge gesture without claiming carousel or modal interactions',()=>{
 const s=read('src/screens/TodayDashboard.tsx');
 assert.ok(s.includes("drawerEnabled=focused&&page==='Today'&&!drawerOpen&&!wordOpen&&!audio"));
 assert.ok(s.includes('hitSlop:{left:0,width:insets.left+40}')&&s.includes('activeOffsetX:14,failOffsetX:-12,failOffsetY:[-12,12]'));
 assert.ok(s.includes('state?.routes[state.index]?.key!==g.routeKey')&&s.includes('if(!popTab(a.tabNavigation))setDrawerOpen(true)')&&s.includes('e.canceled||g.multiTouch||!a.enabled')&&s.includes('canStartEdgeBack(movement,a.left+8)&&shouldFinishEdgeBack(movement)'));
 assert.ok(s.includes('accessibilityLabel="Open sanctuary menu"')&&s.includes('onPress={()=>setDrawerOpen(true)}'));
 assert.ok(s.includes("page==='Today'?{}:dashboardBack"));
 assert.ok(s.includes('if(!focused)return;if(item.tab)'));
});
test('drawer has native dismissal, concise primary destinations, expandable secondary collections, reduced-motion behavior and single destination delivery',()=>{
 const s=read('src/components/SanctuaryDrawer.tsx');
 assert.ok(s.includes('primary.map(item=>menuRow(item))')&&s.includes('{more&&additionalGroups.map')&&s.includes('accessibilityState={{expanded:more}}')&&s.includes('if(!visible)setMore(false)'));assert.ok(s.includes('directRoutes.has(item.route)')&&s.includes('<SanctuaryRow key={item.route} title={item.title}')&&read('src/components/SanctuaryRow.tsx').includes('minHeight:d.surface.rowHeight')&&read('src/components/SanctuaryRow.tsx').includes('<View style={{flex:1,minWidth:0'));
 assert.ok(s.includes('activeOffsetX:-14,failOffsetX:12,failOffsetY:[-12,12]'));
 assert.ok(s.includes('!e.canceled&&!multiTouch.current')&&s.includes('else snapOpen()'));
 assert.ok(s.includes('if(!active.current.visible||closing.current)return;pending.current=item;close();'));
 assert.ok(s.includes('pending.current=null;if(item)navigationRef.current(item)'));
 assert.ok(s.includes('if(reduced||shown.current)offset.setValue(0)')&&s.includes('onShow={()=>{shown.current=true;snapOpen();}}')&&s.includes('{mounted&&<GestureHandlerRootView')&&s.includes('onRequestClose={close}'));
 assert.ok(s.includes("<GestureHandlerRootView style={{flex:1}}>"));
});
