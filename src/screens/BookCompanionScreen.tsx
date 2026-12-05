import React,{useState} from 'react';
import BookAudiobook from '../components/BookAudiobook';
import type {Audiobook} from '../data/audiobook';
import {Text,View,TextInput,Pressable} from '@theme/Appearance';
import {Page,S,Button,Card} from './MinistryScreens';
import chapters from '../data/bookChapters.json';
import wisdom from '../data/dailyWisdom.json';
import {palette as p} from '../config/ministry';
const preview:Audiobook={format:'pm-audiobook-v1',title:'A House Not Made With Hands',edition:'Narrated companion preview · selected author excerpts and editorial study aids, not the full manuscript',tracks:chapters.map(c=>({id:String(c.id),title:c.title,text:[c.title,...wisdom.filter(w=>w.chapter===c.title).map(w=>'Author excerpt. '+w.quote),'Scripture connection. '+c.scripture,'Reflection. '+c.reflection].join('\n\n')}))};
export default function BookCompanionScreen(){
 const [selected,setSelected]=useState<number|null>(null),[query,setQuery]=useState(''),[done,setDone]=useState<number[]>([]);
 const item=chapters.find(c=>c.id===selected);
 const select=(id:number|null)=>setSelected(id);
 return <Page><Text style={S.eyebrow}>FROM ADAM TO CHRIST</Text><Text style={S.title}>A House Not Made With Hands</Text><Text style={S.muted}>Alberto Carlesimo · 19-chapter reading companion. Page references follow the supplied 294-page edition. Scripture connections and reflection prompts are editorial study aids.</Text>
 <BookAudiobook preview={preview}/>
 {item?<><Button label="Back to chapters" onPress={()=>select(null)}/><View style={S.card}><Text style={S.eyebrow}>{item.part} · Chapter {item.id} · Page {item.page}</Text><Text style={S.heading}>{item.title}</Text>{wisdom.filter(w=>w.chapter===item.title).map(w=><View key={w.quote}><Text style={S.body}>“{w.quote}”</Text><Text style={S.muted}>Author’s words · p. {w.page}</Text></View>)}<Text style={S.heading}>Scripture connection</Text><Text style={S.body}>{item.scripture}</Text><Text style={S.heading}>Reflect</Text><Text style={S.body}>{item.reflection}</Text><Button label={done.includes(item.id)?'Completed · undo':'Mark chapter complete'} onPress={()=>setDone(d=>d.includes(item.id)?d.filter(x=>x!==item.id):[...d,item.id])}/></View><View style={{flexDirection:'row',gap:12,flexWrap:'wrap'}}><Button label="Previous" disabled={item.id===1} onPress={()=>select(item.id-1)}/><Button label="Next" disabled={item.id===chapters.length} onPress={()=>select(item.id+1)}/></View></>:<><Text style={S.heading}>{done.length} / {chapters.length} chapters completed</Text><TextInput style={S.input} value={query} onChangeText={setQuery} placeholder="Find a chapter or theme" placeholderTextColor={p.muted} accessibilityLabel="Search book chapters"/>{chapters.filter(c=>JSON.stringify(c).toLowerCase().includes(query.toLowerCase())).map(c=><Card key={c.id} title={(done.includes(c.id)?'✓ ':'')+c.id+'. '+c.title} body={c.part+' · p. '+c.page} onPress={()=>select(c.id)}/>)}</>}
 <Text style={S.muted}>Progress in this version lasts for the current screen session only. This is a companion, not the full book.</Text></Page>
}
