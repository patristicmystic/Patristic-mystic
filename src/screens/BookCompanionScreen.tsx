import React,{useEffect,useRef,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from '../auth/Auth';
import BookAudiobook from '../components/BookAudiobook';
import type {Audiobook} from '../data/audiobook';
import {Text,View,TextInput,Pressable} from '@theme/Appearance';
import {Page,S,Button,Card} from './MinistryScreens';
import chapters from '../data/bookChapters.json';
import wisdom from '../data/dailyWisdom.json';
import {palette as p} from '../config/ministry';
const preview:Audiobook={format:'pm-audiobook-v1',title:'A House Not Made With Hands',edition:'Narrated companion preview · selected author excerpts and editorial study aids, not the full manuscript',tracks:chapters.map(c=>({id:String(c.id),title:c.title,text:[c.title,...wisdom.filter(w=>w.chapter===c.title).map(w=>'Author excerpt. '+w.quote),'Scripture connection. '+c.scripture,'Reflection. '+c.reflection].join('\n\n')}))};
export default function BookCompanionScreen(props:any){const {session}=useAuth();return <BookScreen key={session?.user.id||'guest'} owner={session?.user.id||'guest'} request={props.route?.params?.bookRequest}/>;}
function BookScreen({owner,request}:{owner:string;request?:{id:number;mode:'Read'|'Listen'|'Study';play?:boolean}}){
 const [selected,setSelected]=useState<number|null>(null),[query,setQuery]=useState(''),[done,setDone]=useState<number[]>([]);
 const [loaded,setLoaded]=useState(false);const saving=useRef(false);const [notice,setNotice]=useState('');
 const key='pm.book.study.v1.'+owner;
 useEffect(()=>{let active=true;AsyncStorage.getItem(key).then(raw=>{if(!active)return;const v=raw?JSON.parse(raw):[];setDone(Array.isArray(v)?v.filter((n:unknown)=>chapters.some(c=>c.id===n)):[]);setLoaded(true);}).catch(()=>{if(active)setNotice('Unable to load study progress.');});return()=>{active=false}},[key]);
 async function toggle(id:number){if(!loaded||saving.current)return;saving.current=true;const next=done.includes(id)?done.filter(x=>x!==id):[...done,id];try{await AsyncStorage.setItem(key,JSON.stringify(next));setDone(next);setNotice('');}catch{setNotice('Unable to save chapter progress.');}finally{saving.current=false;}}
 const item=chapters.find(c=>c.id===selected);
 const select=(id:number|null)=>setSelected(id);
 return <Page><BookAudiobook preview={preview} request={request} study={<View style={{gap:12}}><Text style={S.eyebrow}>CHAPTER STUDY GUIDE</Text><Text style={S.muted}>Page references follow the 294-page paperback. Scripture connections and reflection prompts are separate editorial study aids.</Text>
 {item?<><Button label="Back to chapters" onPress={()=>select(null)}/><View style={S.card}><Text style={S.eyebrow}>{item.part} · Chapter {item.id} · Page {item.page}</Text><Text style={S.heading}>{item.title}</Text>{wisdom.filter(w=>w.chapter===item.title).map(w=><View key={w.quote}><Text style={S.body}>“{w.quote}”</Text><Text style={S.muted}>Author’s words · p. {w.page}</Text></View>)}<Text style={S.heading}>Scripture connection</Text><Text style={S.body}>{item.scripture}</Text><Text style={S.heading}>Reflect</Text><Text style={S.body}>{item.reflection}</Text><Button label={done.includes(item.id)?'Completed · undo':'Mark chapter complete'} disabled={!loaded} onPress={()=>void toggle(item.id)}/></View><View style={{flexDirection:'row',gap:12,flexWrap:'wrap'}}><Button label="Previous" disabled={item.id===1} onPress={()=>select(item.id-1)}/><Button label="Next" disabled={item.id===chapters.length} onPress={()=>select(item.id+1)}/></View></>:<><Text style={S.heading}>{done.length} / {chapters.length} chapters completed</Text><TextInput style={S.input} value={query} onChangeText={setQuery} placeholder="Find a chapter or theme" placeholderTextColor={p.muted} accessibilityLabel="Search book chapters"/>{chapters.filter(c=>JSON.stringify(c).toLowerCase().includes(query.toLowerCase())).map(c=><Card key={c.id} title={(done.includes(c.id)?'✓ ':'')+c.id+'. '+c.title} body={c.part+' · p. '+c.page} onPress={()=>select(c.id)}/>)}</>}
 {!!notice&&<Text style={S.muted}>{notice}</Text>}<Text style={S.muted}>Study progress and listening position are saved separately on this device.</Text></View>}/></Page>
}
