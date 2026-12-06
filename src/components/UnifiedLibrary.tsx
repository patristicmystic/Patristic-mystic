import React,{useMemo,useState,useDeferredValue} from 'react';
import {View,Text,Pressable,TextInput,Platform,useWindowDimensions} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import catalog from '../data/libraryCatalog.json';
type Filter='All'|'Christian'|'Jewish'|'Selections';
export default function UnifiedLibrary(){
 const {colors:c}=useAppearance();const navigation=useNavigation<any>();
 const {width,fontScale}=useWindowDimensions();
 const [filter,setFilter]=useState<Filter>('All'),[query,setQuery]=useState(''),[expanded,setExpanded]=useState(false);
 const deferred=useDeferredValue(query);
 const rows=useMemo(()=>catalog.filter(w=>(filter==='All'||(filter==='Selections'?w.selection:w.collection===filter&&!w.selection))&&(!deferred.trim()||(w.title+' '+w.author).toLocaleLowerCase().includes(deferred.trim().toLocaleLowerCase()))),[filter,deferred]);
 const open=(work:typeof catalog[number])=>{const params={workId:work.id,collection:work.collection,resume:true,openRequest:Date.now()};if(navigation.getState()?.routeNames.includes('AncientLibrary'))navigation.navigate('AncientLibrary',params);else navigation.navigate('Home',{screen:'AncientLibrary',params});};
 const visible=expanded||!!query.trim()||filter!=='All'?rows:rows.slice(0,6);
 return <View style={{gap:14,width:'100%',paddingTop:18,borderTopWidth:1,borderColor:c.border}}>
  <Text style={[d.type.eyebrow,{color:c.gold}]}>THE PATRISTIC LIBRARY</Text>
  <Text accessibilityRole="header" style={[d.type.title,{color:c.text}]}>Ancient voices</Text>
  <Text style={[d.type.supporting,{color:c.muted}]}>{catalog.length} collected works and selections · Available offline</Text>
  <TextInput accessibilityLabel="Find a book or author" value={query} onChangeText={setQuery} placeholder="Find a book or author" placeholderTextColor={c.muted} autoCorrect={false} style={{minHeight:48,color:c.text,fontSize:16,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,borderRadius:16,paddingHorizontal:15}}/>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(['All','Christian','Jewish','Selections'] as const).map(f=><Pressable key={f} accessibilityRole="button" accessibilityState={{selected:filter===f}} onPress={()=>setFilter(f)} style={{minHeight:44,paddingHorizontal:14,justifyContent:'center',borderRadius:22,borderWidth:1,borderColor:c.border,backgroundColor:filter===f?c.gold:c.panel}}><Text style={{color:filter===f?c.inverse:c.text,fontSize:13,fontWeight:'600'}}>{f==='Christian'?'Church Fathers':f==='Jewish'?'Jewish history':f}</Text></Pressable>)}</View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{visible.map(w=><Pressable key={w.id} accessibilityRole="button" accessibilityLabel={'Read '+w.title+' by '+w.author} onPress={()=>open(w)} style={({pressed})=>({width:width>=650&&fontScale<=1.2?'48%':'100%',flexDirection:'row',alignItems:'center',gap:13,padding:14,minHeight:110,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,opacity:pressed?.75:1})}>
   <View accessible={false} style={{width:48,height:66,borderRadius:5,backgroundColor:w.collection==='Jewish'?'#52452C':'#334039',borderWidth:1,borderColor:'#A1844D',borderLeftWidth:5,alignItems:'center',justifyContent:'center'}}><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',color:'#E6CA8D',fontSize:22}}>{w.author.charAt(0)}</Text></View>
   <View style={{flex:1,gap:4}}><Text style={{color:c.gold,fontSize:12,fontWeight:'600'}}>{w.author}</Text><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:19,lineHeight:25,color:c.text}}>{w.title}</Text><Text style={{fontSize:12,color:c.muted}}>{w.selection?'Selected passage':'Collected text'} · {w.pageCount} reading {w.pageCount===1?'page':'pages'}</Text></View><Text style={{color:c.gold,fontSize:21}}>›</Text>
  </Pressable>)}</View>
  {!rows.length&&<Text style={{color:c.muted}}>No matching works. Try another author or title.</Text>}
  {filter==='All'&&!query.trim()&&rows.length>6&&<Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{minHeight:48,borderWidth:1,borderColor:c.border,borderRadius:24,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{expanded?'Show featured works':'Explore all '+rows.length+' works'}</Text></Pressable>}
  <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>Historical editions and source notes are retained in each reader. Decorative book spines are not original covers.</Text>
 </View>;
}
