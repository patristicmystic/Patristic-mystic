import React,{useMemo,useState,useDeferredValue,useCallback,useEffect,useRef} from 'react';
import {View,Text,Pressable,TextInput,Platform,useWindowDimensions} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from '../auth/Auth';
import {useNavigation,useFocusEffect} from '@react-navigation/native';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import catalog from '../data/libraryCatalog.json';
type Filter='All'|'Christian'|'Jewish'|'Selections';
const covers=[['#303D32','#D9BF80'],['#303D50','#DFC58A'],['#4C3039','#E7CAA0'],['#3F354B','#D9C0DF'],['#52452C','#F1D69A']];
function binding(author:string,collection:string){let n=0;for(let i=0;i<author.length;i++)n=(n+author.charCodeAt(i))%4;return covers[collection==='Jewish'?4:n];}
const serif=Platform.OS==='ios'?'Georgia':'serif';
export default function UnifiedLibrary(){
 const {colors:c}=useAppearance();const navigation=useNavigation<any>();
 const {fontScale}=useWindowDimensions();const {session}=useAuth();const owner=session?.user.id||'guest';const preferencesKey='pm.library.view.v1.'+owner;const historyKey='pm.ancient.reading.v1.'+owner;
 const [history,setHistory]=useState<{id:string;page:number}[]>([]);const [preferencesReady,setPreferencesReady]=useState(false);const writes=useRef(Promise.resolve());
 const [filter,setFilter]=useState<Filter>('All'),[query,setQuery]=useState(''),[expanded,setExpanded]=useState(false);
 const [layout,setLayout]=useState<'shelf'|'list'>('shelf'),[available,setAvailable]=useState(0);
 useEffect(()=>{let active=true;setPreferencesReady(false);void AsyncStorage.getItem(preferencesKey).then(raw=>{if(active)setLayout(raw==='list'?'list':'shelf');}).catch(()=>{}).finally(()=>{if(active)setPreferencesReady(true);});return()=>{active=false;};},[preferencesKey]);
 useFocusEffect(useCallback(()=>{let active=true;void AsyncStorage.getItem(historyKey).then(raw=>{if(!active)return;const saved=raw?JSON.parse(raw):{};const ids=Array.isArray(saved.recent)?saved.recent:Object.keys(saved.positions||{}).reverse();setHistory(Array.from(new Set<string>(ids.filter((id:unknown):id is string=>typeof id==='string'))).flatMap(id=>{const w=catalog.find(x=>x.id===id),page=saved.positions?.[id];return w&&Number.isInteger(page)&&page>=0&&page<w.pageCount?[{id,page}]:[];}).slice(0,3));}).catch(()=>{if(active)setHistory([]);});return()=>{active=false;};},[historyKey]));
 function changeLayout(next:'shelf'|'list'){if(!preferencesReady)return;setLayout(next);writes.current=writes.current.catch(()=>{}).then(()=>AsyncStorage.setItem(preferencesKey,next)).catch(()=>{});}
 const deferred=useDeferredValue(query),pending=query!==deferred;
 const rows=useMemo(()=>catalog.filter(w=>(filter==='All'||(filter==='Selections'?w.selection:w.collection===filter&&!w.selection))&&(!deferred.trim()||(w.title+' '+w.author).toLocaleLowerCase().includes(deferred.trim().toLocaleLowerCase()))),[filter,deferred]);
 const open=(work:typeof catalog[number])=>{const params={workId:work.id,collection:work.collection,resume:true,openRequest:Date.now()};if(navigation.getState()?.routeNames.includes('AncientLibrary'))navigation.navigate('AncientLibrary',params);else navigation.navigate('Home',{screen:'AncientLibrary',params});};
 const visible=expanded||!!query.trim()||filter!=='All'?rows:rows.slice(0,6);
 const grid=layout==='shelf'&&available>=290&&fontScale<=1.25,columns=available>=610?3:2;
 const cellWidth=Math.max(0,Math.floor((available-(columns-1)*12)/columns));
 const counts=useMemo(()=>({All:catalog.length,Christian:catalog.filter(w=>w.collection==='Christian'&&!w.selection).length,Jewish:catalog.filter(w=>w.collection==='Jewish'&&!w.selection).length,Selections:catalog.filter(w=>w.selection).length}),[]);
 return <View style={{gap:16,width:'100%',paddingTop:22,borderTopWidth:1,borderColor:c.border}} onLayout={e=>setAvailable(e.nativeEvent.layout.width)}>
  <View style={{gap:6}}><Text style={[d.type.eyebrow,{color:c.gold}]}>THE PATRISTIC LIBRARY</Text><Text accessibilityRole="header" style={[d.type.title,{color:c.text}]}>Ancient voices</Text><Text style={[d.type.supporting,{color:c.muted}]}>{catalog.length} collected works and selections · Available offline</Text></View>
  {!!history.length&&!query.trim()&&filter==='All'&&<View style={{gap:9}}><Text style={[d.type.eyebrow,{color:c.gold}]}>CONTINUE ANCIENT READING</Text>{history.map(({id,page})=>{const w=catalog.find(x=>x.id===id)!;return <Pressable key={id} accessibilityRole="button" onPress={()=>open(w)} style={({pressed})=>({padding:13,minHeight:64,borderRadius:14,borderWidth:1,borderColor:c.border,backgroundColor:c.quiet,flexDirection:'row',alignItems:'center',gap:12,opacity:pressed?.75:1})}><View style={{flex:1,gap:4}}><Text style={{color:c.gold,fontSize:12}}>{w.author}</Text><Text style={{fontFamily:serif,fontSize:17,color:c.text}}>{w.title}</Text><Text style={{fontSize:12,color:c.muted}}>Reading page {page+1} of {w.pageCount}</Text></View><Text style={{color:c.gold,fontSize:22}}>›</Text></Pressable>})}</View>}
  <View style={{flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:c.border,backgroundColor:c.panel,borderRadius:15,paddingHorizontal:13,gap:9}}>
   <Svg width={19} height={19} viewBox="0 0 24 24"><Path d="M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L21 21" fill="none" stroke={c.gold} strokeWidth={1.5} strokeLinecap="round"/></Svg>
   <TextInput accessibilityLabel="Find a book or author" value={query} onChangeText={setQuery} placeholder="Find a book or author" placeholderTextColor={c.muted} autoCorrect={false} style={{flex:1,minHeight:48,color:c.text,fontSize:16}}/>
   {!!query&&<Pressable accessibilityRole="button" accessibilityLabel="Clear library search" onPress={()=>setQuery('')} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center'}}><Text style={{color:c.gold,fontSize:20}}>×</Text></Pressable>}
  </View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(['All','Christian','Jewish','Selections'] as const).map(f=><Pressable key={f} accessibilityRole="button" accessibilityState={{selected:filter===f}} onPress={()=>{setFilter(f);setExpanded(false);}} style={{minHeight:44,paddingHorizontal:12,justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:filter===f?c.gold:c.border,backgroundColor:filter===f?c.gold:c.panel}}><Text style={{color:filter===f?c.inverse:c.text,fontSize:13,fontWeight:'600'}}>{f==='Christian'?'Church Fathers':f==='Jewish'?'Jewish history':f} · {counts[f]}</Text></Pressable>)}</View>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
   <Text style={[d.type.eyebrow,{color:c.gold}]}>{pending?'SEARCHING':filter==='All'&&!expanded&&!query.trim()?'FEATURED COLLECTION':rows.length+' RESULTS'}</Text>
   <View style={{flexDirection:'row',borderWidth:1,borderColor:c.border,borderRadius:11,overflow:'hidden'}}>{(['shelf','list'] as const).map(v=><Pressable key={v} accessibilityRole="button" accessibilityState={{selected:layout===v}} accessibilityLabel={v==='shelf'?'Bookshelf layout':'List layout'} disabled={!preferencesReady} onPress={()=>changeLayout(v)} style={{minHeight:44,minWidth:52,justifyContent:'center',alignItems:'center',backgroundColor:layout===v?c.raised:c.panel}}><Svg width={19} height={19} viewBox="0 0 24 24"><Path d={v==='shelf'?'M3 4H10V11H3Z M14 4H21V11H14Z M3 15H10V22H3Z M14 15H21V22H14Z':'M4 5H20 M4 12H20 M4 19H20'} fill="none" stroke={layout===v?c.gold:c.muted} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round"/></Svg></Pressable>)}</View>
  </View>
  {!pending&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>{visible.map(w=>{const [bg,ink]=binding(w.author,w.collection);return <Pressable key={w.id} accessibilityRole="button" accessibilityLabel={'Read '+w.title+' by '+w.author} onPress={()=>open(w)} style={({pressed})=>({width:grid?cellWidth:'100%',flexDirection:grid?'column':'row',alignItems:grid?'stretch':'center',gap:grid?10:14,padding:grid?0:13,borderRadius:15,borderWidth:grid?0:1,borderColor:c.border,backgroundColor:grid?'transparent':c.panel,opacity:pressed?.72:1})}>
   <View accessible={false} style={{width:grid?'100%':58,aspectRatio:.73,borderRadius:5,backgroundColor:bg,borderWidth:1,borderColor:ink,borderLeftWidth:8,padding:grid?10:5,justifyContent:'center',alignItems:'center',shadowColor:'#000',shadowOpacity:.24,shadowRadius:6,shadowOffset:{width:0,height:4},elevation:2}}>
    <View pointerEvents="none" style={{position:'absolute',left:0,top:0,bottom:0,width:5,backgroundColor:'rgba(0,0,0,0.24)'}}/>
    <View style={{borderWidth:1,borderColor:ink,borderRadius:2,width:'100%',flex:1,justifyContent:'center',alignItems:'center',padding:grid?8:2,gap:9}}>
     <Svg width={grid?24:16} height={grid?24:16} viewBox="0 0 24 24"><Path d={w.collection==='Jewish'?'M5 4H19V20H5Z M8 8H16 M8 12H16 M8 16H14':'M12 3V21 M6 9H18'} fill="none" stroke={ink} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round"/></Svg>
     {grid&&<><Text numberOfLines={4} style={{fontFamily:serif,fontSize:cellWidth>=185?17:14,lineHeight:cellWidth>=185?22:18,color:ink,textAlign:'center'}}>{w.title}</Text><View style={{height:1,width:24,backgroundColor:ink}}/><Text numberOfLines={2} style={{color:ink,fontSize:10,lineHeight:13,textAlign:'center'}}>{w.author}</Text></>}
    </View>
    {grid&&<View pointerEvents="none" style={{position:'absolute',bottom:3,left:10,right:3,height:3,backgroundColor:'#DDCDA8',borderRadius:1}}/>}
   </View>
   <View style={{flex:grid?undefined:1,gap:4}}><Text style={{color:c.gold,fontSize:12,fontWeight:'600'}}>{w.author}</Text><Text style={{fontFamily:serif,fontSize:grid?16:19,lineHeight:grid?21:25,color:c.text}}>{w.title}</Text><Text style={{fontSize:12,lineHeight:17,color:c.muted}}>{w.selection?'Selected passage':'Collected text'} · {w.pageCount} reading {w.pageCount===1?'page':'pages'}</Text></View>{!grid&&<Text style={{color:c.gold,fontSize:21}}>›</Text>}
  </Pressable>})}</View>}
  {!pending&&!rows.length&&<Text style={{color:c.muted}}>No matching works. Try another author or title.</Text>}
  {filter==='All'&&!query.trim()&&rows.length>6&&<Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{minHeight:48,borderWidth:1,borderColor:c.border,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:c.panel}}><Text style={{color:c.gold,fontWeight:'600'}}>{expanded?'Show featured works':'Explore all '+rows.length+' works'}</Text></Pressable>}
  <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>Historical editions and source notes are retained in each reader. Decorative book spines and bindings are not original covers.</Text>
 </View>;
}
