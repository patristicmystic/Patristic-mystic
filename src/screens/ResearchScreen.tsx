import React,{useState,useLayoutEffect} from 'react';
import {useEdgeBack} from '../components/EdgeBack';
import {useIsFocused} from '@react-navigation/native';
import {Text,TextInput,View,Pressable} from '@theme/Appearance';
import {Page,Card,Button,S} from './MinistryScreens';
import {api,useAuth} from '../auth/Auth';
import {palette} from '../config/ministry';
import records from '../data/research.json';
export default function ResearchScreen({navigation}:any){
 const [q,setQ]=useState(''),[pillar,setPillar]=useState('All'),[selected,setSelected]=useState(''),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const {session}=useAuth(); const record=records.find(r=>r.id===selected);
 const focused=useIsFocused();
 const closeRecord=()=>{setSelected('');setStatus('');};
 useLayoutEffect(()=>{navigation.setOptions({gestureEnabled:!record});return()=>navigation.setOptions({gestureEnabled:true});},[navigation,!!record]);
 const edge=useEdgeBack(focused&&!!record,closeRecord);
 const matches=records.filter(r=>(pillar==='All'||r.pillar===pillar)&&JSON.stringify(r).normalize('NFC').toLowerCase().includes(q.trim().normalize('NFC').toLowerCase()));
 async function save(){if(!record||busy)return;if(!session){navigation.navigate('AccountTab');return;}setBusy(true);try{await api('/rest/v1/research_bookmarks','POST',{record_id:record.id},session.access_token);setStatus('Saved to your research bookmarks.');}catch(e){setStatus(String(e));}finally{setBusy(false);}}
 return <Page edgeHandlers={edge}><Text style={S.eyebrow}>SCRIPTURE · ORIGINAL LANGUAGE · PATRISTIC SOURCES</Text>{record?<><Button label="Back to research" onPress={()=>{setSelected('');setStatus('')}}/><Text style={S.title}>{record.title}</Text><Text style={S.muted}>{record.pillar}</Text>{[['Scripture',record.scripture],['Greek vocabulary',record.greek],['Patristic reading',record.father],['Study synthesis',record.summary],['Reflect',record.question]].map(([t,b])=><Card key={t} title={t} body={b}/>)}<Button label={session?'Save research bookmark':'Sign in to save'} disabled={busy} onPress={()=>void save()}/><Button label="Open guided lesson" onPress={()=>navigation.navigate('Journey',{id:record.id})}/><Text style={S.muted}>{status}</Text></>:<><Text style={S.title}>Research Library</Text><Text style={S.body}>Explore connections between Scripture, Greek vocabulary and the ancient Christian witnesses.</Text><TextInput style={S.input} placeholder="Search Scripture, Greek, Fathers or topics" placeholderTextColor={palette.muted} value={q} onChangeText={setQ}/><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['All',...new Set(records.map(r=>r.pillar))].map(x=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:pillar===x}} style={[S.card,pillar===x&&{borderColor:palette.gold}]} onPress={()=>setPillar(x)}><Text style={S.muted}>{x}</Text></Pressable>)}</View><Text style={S.muted}>{matches.length} research topics</Text>{matches.map(r=><Card key={r.id} title={r.title} body={r.pillar+' · '+r.scripture} onPress={()=>{setSelected(r.id);setStatus('')}}/>)}</>}<Text style={S.muted}>Starter editorial research guides, not a full corpus or verified quotation database. Greek glosses and source references require editorial review.</Text></Page>
}
