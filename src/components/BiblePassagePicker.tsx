import React,{useState} from 'react';
import {Modal,View,Text,TextInput,Pressable,ScrollView,Platform,useWindowDimensions,PanResponder} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppearance} from '../theme/Appearance';
import {bibleBookName,isNewTestament as nt} from '../data/scriptureBooks';
const library=require('../data/scriptureLibrary.json');
const NASB='NASB 2020 (online)';
const entries=(ed:string)=>(Object.entries(library[ed===NASB?'KJV Reference':ed]||{}) as [string,Record<string,unknown>][]).filter(([id])=>ed!==NASB||nt(id));
export default function BiblePassagePicker({edition,book,chapter,onSelect,onClose}:any){
 const {colors:c}=useAppearance();const {fontScale,width}=useWindowDimensions();
 const [ed,setEd]=useState<string>(edition);
 const [selected,setSelected]=useState(String(book));
 const initialBooks=entries(edition);
 const initialTestament=initialBooks.some(([id])=>nt(id)===nt(book))?(nt(book)?'NT':'OT'):(initialBooks.some(([id])=>nt(id))?'NT':'OT');
 const [testament,setTestament]=useState<'OT'|'NT'>(initialTestament);
 const [stage,setStage]=useState<'Books'|'Chapters'>('Books');
 const [query,setQuery]=useState('');
 const all=entries(ed);
 const available=all.filter(([id])=>testament==='NT'?nt(id):!nt(id));
 const chapters=Object.keys(all.find(([id])=>id===selected)?.[1]||{}).filter(v=>/^\d+$/.test(v)).sort((a,b)=>Number(a)-Number(b));
 function changeTestament(next:'OT'|'NT'){
  if(next===testament)return;
  setTestament(next);setStage('Books');setQuery('');
  setEd(next==='NT'?NASB:'Brenton');
 }
 function changeEdition(next:string){setEd(next);setStage('Books');setQuery('');const rows=entries(next);if(!rows.some(([id])=>testament==='NT'?nt(id):!nt(id)))setTestament(rows.some(([id])=>nt(id))?'NT':'OT');}
 const back=()=>stage==='Chapters'?setStage('Books'):onClose();
 const backSwipe=React.useMemo(()=>PanResponder.create({onMoveShouldSetPanResponder:(_,g)=>g.x0<32&&g.dx>16&&Math.abs(g.dy)<g.dx*.65,onPanResponderRelease:(_,g)=>{if(g.dx>70)back()}}),[stage,onClose]);
 const chip=(label:string,active:boolean,fn:()=>void)=><Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={fn} style={{flex:1,minHeight:44,paddingHorizontal:9,paddingVertical:10,borderRadius:12,justifyContent:'center',alignItems:'center',backgroundColor:active?c.gold:c.panel,borderWidth:1,borderColor:active?c.gold:c.border}}><Text style={{color:active?c.inverse:c.text,fontSize:14,fontWeight:'600',textAlign:'center'}}>{label}</Text></Pressable>;
 return <Modal visible animationType="slide" presentationStyle={Platform.OS==='ios'?'pageSheet':'fullScreen'} onRequestClose={onClose}>
  <SafeAreaView edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:c.background}} {...backSwipe.panHandlers}>
   <View style={{flex:1,width:'100%',maxWidth:900,alignSelf:'center'}}>
    <View style={{padding:16,gap:12,borderBottomWidth:1,borderColor:c.border}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:10}}><Text style={{flex:1,color:c.text,fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:24}}>Choose passage</Text><Pressable accessibilityRole="button" onPress={onClose} style={{minHeight:44,justifyContent:'center',paddingHorizontal:10}}><Text style={{color:c.gold,fontWeight:'600'}}>Done</Text></Pressable></View>
     <View style={{flexDirection:'row',gap:8}}>{chip('Old Testament',testament==='OT',()=>changeTestament('OT'))}{chip('New Testament',testament==='NT',()=>changeTestament('NT'))}</View>
     <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:8}}>{[NASB,...Object.keys(library).filter(e=>e!=='KJV Reference')].filter(e=>entries(e).some(([id])=>testament==='NT'?nt(id):!nt(id))).map(e=><Pressable key={e} accessibilityRole="button" accessibilityState={{selected:ed===e}} onPress={()=>changeEdition(e)} style={{paddingHorizontal:12,minHeight:44,justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:ed===e?c.gold:c.border,backgroundColor:ed===e?c.raised:c.panel}}><Text style={{color:ed===e?c.gold:c.text,fontSize:14}}>{e}</Text></Pressable>)}</ScrollView>
     {stage==='Books'?<TextInput accessibilityLabel="Find biblical book" value={query} onChangeText={setQuery} placeholder="Find a biblical book" placeholderTextColor={c.muted} style={{backgroundColor:c.panel,color:c.text,padding:12,fontSize:16,borderRadius:12,borderWidth:1,borderColor:c.border}}/>:<Pressable accessibilityRole="button" onPress={()=>setStage('Books')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ All books · {bibleBookName(selected)}</Text></Pressable>}
    </View>
    <ScrollView style={{flex:1}} key={stage+ed+testament} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,paddingBottom:40,gap:10}}>
     {stage==='Books'?<><Text style={{color:c.muted,fontSize:13}}>{available.length} books · {ed}</Text>{ed===NASB&&<Text style={{color:c.muted,fontSize:13,lineHeight:19}}>Read NASB chapters through Bible Gateway. Integrated text requires a license.</Text>}<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{available.filter(([id])=>(bibleBookName(id)+' '+id).toLowerCase().includes(query.trim().toLowerCase())).map(([id])=><Pressable key={id} accessibilityRole="button" onPress={()=>{setSelected(id);setStage('Chapters')}} style={{width:fontScale>1.25?'100%':width>=760?'31.5%':'48%',minHeight:48,padding:12,justifyContent:'center',borderRadius:12,backgroundColor:id===selected&&ed===edition?c.raised:c.panel,borderWidth:1,borderColor:id===selected&&ed===edition?c.gold:c.border}}><Text style={{fontSize:15,lineHeight:21,color:c.text}}>{bibleBookName(id)}</Text></Pressable>)}</View>{!available.length&&<Text style={{color:c.muted}}>No books for this selection.</Text>}</>:<><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:26,color:c.text}}>{bibleBookName(selected)}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{chapters.map(n=><Pressable key={n} accessibilityRole="button" accessibilityLabel={'Chapter '+n} onPress={()=>onSelect(selected,n,ed)} style={{minWidth:46,minHeight:46,padding:12,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:selected===book&&ed===edition&&n===String(chapter)?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:selected===book&&ed===edition&&n===String(chapter)?c.inverse:c.text,fontSize:16}}>{n}</Text></Pressable>)}</View></>}
    </ScrollView>
   </View>
  </SafeAreaView>
 </Modal>;
}
