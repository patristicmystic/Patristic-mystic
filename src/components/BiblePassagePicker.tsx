import {useEdgeBack} from './EdgeBack';
import React,{useEffect,useState} from 'react';
import {Modal,View,Text,TextInput,Pressable,ScrollView,Platform,useWindowDimensions,AccessibilityInfo} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppearance} from '../theme/Appearance';
import {bibleBookName,isNewTestament as nt} from '../data/scriptureBooks';
import {scriptureCorpus as library,preferredNT} from '../data/scriptureCorpus';
const entries=(ed:string)=>Object.entries(library[ed]||{});
export default function BiblePassagePicker({edition,book,chapter,onSelect,onClose}:any){
 const {colors:c}=useAppearance();const {fontScale,width}=useWindowDimensions();
 const [ed,setEd]=useState<string>(edition);
 const [selected,setSelected]=useState(String(book));
 const initialBooks=entries(edition);
 const initialTestament=initialBooks.some(([id])=>nt(id)===nt(book))?(nt(book)?'NT':'OT'):(initialBooks.some(([id])=>nt(id))?'NT':'OT');
 const [testament,setTestament]=useState<'OT'|'NT'>(initialTestament);
 const [stage,setStage]=useState<'Books'|'Chapters'|'Verses'>('Books');
 const [selectedChapter,setSelectedChapter]=useState(String(chapter));
 const [query,setQuery]=useState('');
 const [reduced,setReduced]=useState(true);
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{live=false;sub.remove();}},[]);
 const all=entries(ed);
 const available=all.filter(([id])=>testament==='NT'?nt(id):!nt(id));
 const filtered=available.filter(([id])=>(bibleBookName(id)+' '+id).toLowerCase().includes(query.trim().toLowerCase()));
 const chapters=Object.keys(all.find(([id])=>id===selected)?.[1]||{}).filter(v=>/^\d+$/.test(v)).sort((a,b)=>Number(a)-Number(b));
 const verses=all.find(([id])=>id===selected)?.[1]?.[selectedChapter]||[];
 function changeTestament(next:'OT'|'NT'){
  if(next===testament)return;
  setTestament(next);setStage('Books');setQuery('');
  setEd(next==='NT'?preferredNT:'Brenton');
 }
 function changeEdition(next:string){setEd(next);setStage('Books');setQuery('');const rows=entries(next);if(!rows.some(([id])=>testament==='NT'?nt(id):!nt(id)))setTestament(rows.some(([id])=>nt(id))?'NT':'OT');}
 const back=()=>stage==='Verses'?setStage('Chapters'):stage==='Chapters'?setStage('Books'):onClose();
 const backSwipe=useEdgeBack(true,back);
 const chip=(label:string,active:boolean,fn:()=>void)=><Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={fn} style={{flex:1,minHeight:44,paddingHorizontal:9,paddingVertical:10,borderRadius:12,justifyContent:'center',alignItems:'center',backgroundColor:active?c.gold:c.panel,borderWidth:1,borderColor:active?c.gold:c.border}}><Text style={{color:active?c.inverse:c.text,fontSize:14,fontWeight:'600',textAlign:'center'}}>{label}</Text></Pressable>;
 return <Modal visible animationType={reduced?'none':'slide'} presentationStyle="fullScreen" onRequestClose={back}>
  <SafeAreaView edges={['top','bottom','left','right']} style={{flex:1,backgroundColor:c.background}} {...backSwipe}>
   <View style={{flex:1,width:'100%',maxWidth:900,alignSelf:'center'}}>
    <View style={{padding:16,gap:12,borderBottomWidth:1,borderColor:c.border}}>
     <View style={{flexDirection:'row',alignItems:'center',gap:10}}><Pressable accessibilityRole="button" onPress={back} style={{minHeight:44,justifyContent:'center',paddingHorizontal:8}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ Back</Text></Pressable><Text style={{flex:1,color:c.text,fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:24}}>Choose passage</Text></View>
     <View style={{flexDirection:'row',gap:8}}>{chip('Old Testament',testament==='OT',()=>changeTestament('OT'))}{chip('New Testament',testament==='NT',()=>changeTestament('NT'))}</View>
     <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:8}}>{Object.keys(library).filter(e=>entries(e).some(([id])=>testament==='NT'?nt(id):!nt(id))).map(e=><Pressable key={e} accessibilityRole="button" accessibilityState={{selected:ed===e}} onPress={()=>changeEdition(e)} style={{paddingHorizontal:12,minHeight:44,justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:ed===e?c.gold:c.border,backgroundColor:ed===e?c.raised:c.panel}}><Text style={{color:ed===e?c.gold:c.text,fontSize:14}}>{e}</Text></Pressable>)}</ScrollView>
     {stage==='Books'?<TextInput accessibilityLabel="Find biblical book" value={query} onChangeText={setQuery} placeholder="Find a biblical book" placeholderTextColor={c.muted} style={{backgroundColor:c.panel,color:c.text,padding:12,fontSize:16,borderRadius:12,borderWidth:1,borderColor:c.border}}/>:<Pressable accessibilityRole="button" onPress={()=>setStage('Books')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ All books · {bibleBookName(selected)}</Text></Pressable>}
    </View>
    <ScrollView style={{flex:1}} key={stage+ed+testament} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:16,paddingBottom:40,gap:10}}>
     {stage==='Verses'?<><Text accessibilityRole="header" style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:26,color:c.text}}>{bibleBookName(selected)} {selectedChapter}</Text><Pressable accessibilityRole="button" onPress={()=>onSelect(selected,selectedChapter,ed)} style={{minHeight:48,borderRadius:14,backgroundColor:c.gold,justifyContent:'center',alignItems:'center'}}><Text style={{color:c.inverse,fontWeight:'700'}}>Read full chapter</Text></Pressable><Text style={{color:c.muted}}>Or jump to a verse</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{verses.map(([n],i)=><Pressable key={String(n)+':'+i} accessibilityRole="button" accessibilityLabel={'Verse '+n} onPress={()=>onSelect(selected,selectedChapter,ed,String(n))} style={{minWidth:46,minHeight:46,padding:12,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:c.text,fontSize:16}}>{n}</Text></Pressable>)}</View></>:stage==='Books'?<><Text style={{color:c.muted,fontSize:13}}>{available.length} books · {ed}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{filtered.map(([id,bookChapters])=><Pressable key={id} accessibilityRole="button" onPress={()=>{setSelected(id);setStage('Chapters')}} style={{width:fontScale>1.25||width<760?'100%':'48%',minHeight:52,paddingHorizontal:15,paddingVertical:12,justifyContent:'space-between',flexDirection:'row',alignItems:'center',borderRadius:12,backgroundColor:id===selected&&ed===edition?c.raised:c.panel,borderWidth:1,borderColor:id===selected&&ed===edition?c.gold:c.border}}><Text style={{fontSize:16,lineHeight:22,color:c.text,flex:1}}>{bibleBookName(id)}</Text><Text style={{fontSize:13,color:c.muted}}>{Object.keys(bookChapters).length}  ›</Text></Pressable>)}</View>{!filtered.length&&<Text style={{color:c.muted}}>No matching books. Try another name or testament.</Text>}</>:<><Text style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:26,color:c.text}}>{bibleBookName(selected)}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{chapters.map(n=><Pressable key={n} accessibilityRole="button" accessibilityLabel={'Chapter '+n} onPress={()=>{setSelectedChapter(n);setStage('Verses')}} style={{minWidth:46,minHeight:46,padding:12,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:selected===book&&ed===edition&&n===String(chapter)?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:selected===book&&ed===edition&&n===String(chapter)?c.inverse:c.text,fontSize:16}}>{n}</Text></Pressable>)}</View></>}
    </ScrollView>
   </View>
  </SafeAreaView>
 </Modal>;
}
