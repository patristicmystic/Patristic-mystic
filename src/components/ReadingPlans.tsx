import React,{useEffect,useRef,useState} from 'react';
import {View,Text,Pressable} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import plans from '../data/readingPlans.json';
import {bibleBookName,resolveBook,isNewTestament} from '../data/scriptureBooks';
import corpus from '../data/scriptureLibrary.json';
type Ref={edition:string;book:string;chapter:string;number:string;text:string};
const library=corpus as unknown as Record<string,Record<string,Record<string,string[][]>>>;
export default function ReadingPlans({owner,onRead}:{owner:string;onRead:(r:Ref)=>void}){
 const {colors:c}=useAppearance();
 const key='pm.scripture.plans.v1.'+owner;
 const [done,setDone]=useState<string[]>([]),[ready,setReady]=useState(false),[selected,setSelected]=useState('sonship'),[notice,setNotice]=useState('');
 const lock=useRef(false);
 useEffect(()=>{let alive=true;AsyncStorage.getItem(key).then(raw=>{if(!alive)return;const v=raw?JSON.parse(raw):[];setDone(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);setReady(true)}).catch(()=>{if(alive)setNotice('Unable to restore plan progress.')});return()=>{alive=false}},[key]);
 const plan=plans.find(p=>p.id===selected)||plans[0];
 const total=plan.days.filter((_,i)=>done.includes(plan.id+':'+i)).length;
 async function toggle(id:string){if(!ready||lock.current)return;lock.current=true;const next=done.includes(id)?done.filter(x=>x!==id):[...done,id];try{await AsyncStorage.setItem(key,JSON.stringify(next));setDone(next);setNotice('')}catch{setNotice('Unable to save reading progress.')}finally{lock.current=false}}
 function read(code:string,chapter:string,number:string){const edition=isNewTestament(code)?'KJV Reference':'Brenton',book=resolveBook(library[edition],code);const row=book?library[edition][book]?.[chapter]?.find(([n])=>String(n)===number):undefined;if(!book||!row){setNotice('Passage unavailable in this edition.');return;}onRead({edition,book,chapter,number,text:row[1]});}
 return <View style={{gap:14,paddingVertical:8}}>
  <Text style={[d.type.section,{color:c.text}]}>Reading plans</Text>
  <Text style={[d.type.supporting,{color:c.muted}]}>Original Patristic Mystic study selections. Read in your own time; completion is not a spiritual score.</Text>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{plans.map(p=><Pressable key={p.id} accessibilityRole="button" accessibilityState={{selected:p.id===selected}} onPress={()=>setSelected(p.id)} style={{minHeight:44,paddingHorizontal:14,justifyContent:'center',borderRadius:24,borderWidth:1,borderColor:c.border,backgroundColor:p.id===selected?c.gold:c.panel}}><Text style={{color:p.id===selected?c.inverse:c.text,fontWeight:'600'}}>{p.title}</Text></Pressable>)}</View>
  <Text style={[d.type.title,{color:c.text}]}>{plan.title}</Text><Text style={[d.type.body,{color:c.muted}]}>{plan.subtitle}</Text>
  <Text style={[d.type.supporting,{color:c.gold}]}>{total} of {plan.days.length} readings completed</Text>
  <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:plan.days.length,now:total}} style={{height:4,borderRadius:2,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:4,width:(100*total/plan.days.length)+'%',backgroundColor:c.gold}}/></View>
  {plan.days.map(([book,ch,v,label],i)=>{const id=plan.id+':'+i,checked=done.includes(id);return <View key={id} style={{flexDirection:'row',alignItems:'center',gap:8,borderBottomWidth:1,borderColor:c.border,paddingVertical:6}}><Pressable accessibilityRole="button" onPress={()=>read(book,ch,v)} style={{flex:1,minHeight:52,justifyContent:'center',gap:3}}><Text style={[d.type.eyebrow,{color:c.gold}]}>READING {i+1} · {bibleBookName(book)} {ch}:{v}</Text><Text style={[d.type.headline,{color:c.text}]}>{label} ›</Text></Pressable><Pressable accessibilityRole="checkbox" accessibilityLabel={'Mark '+label+' complete'} accessibilityState={{checked,disabled:!ready}} disabled={!ready} onPress={()=>void toggle(id)} style={{width:46,height:46,alignItems:'center',justifyContent:'center'}}><View style={{width:26,height:26,borderRadius:13,borderWidth:1,borderColor:c.gold,backgroundColor:checked?c.gold:'transparent',alignItems:'center',justifyContent:'center'}}>{checked&&<Text style={{color:c.inverse,fontWeight:'700'}}>✓</Text>}</View></Pressable></View>})}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
 </View>;
}
