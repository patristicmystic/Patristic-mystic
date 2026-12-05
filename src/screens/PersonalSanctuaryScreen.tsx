
import React,{useState,useEffect,useRef} from 'react';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import {useAuth,api,accessToken} from '../auth/Auth';
import {BrandSignature} from '../components/BrandIdentity';
import {Alert,Share} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Page,S} from './MinistryScreens';

const legacyKey='pm.personal.journal.v1';

const categories=[
 'Prayer',
 'Spiritual Encounter',
 'Scripture Study',
 'Theological Reflection',
 'Thanksgiving'
];

type Entry={
 id:string;
 category:string;
 title:string;
 body:string;
 created:string;
 updated:string;
};

export default function PersonalSanctuaryScreen({navigation}:any){
 const {session}=useAuth();
 const owner=session?.user.id||'device-guest';
 return <ScopedJournal key={owner} owner={owner} navigation={navigation}/>;
}
function ScopedJournal({owner,navigation}:{owner:string;navigation:any}){
 const {session}=useAuth();
 const copyLock=useRef(false);
 const activeOwner=useRef(session?.user.id);
 activeOwner.current=session?.user.id;
 useEffect(()=>()=>{activeOwner.current=undefined},[]);
 const storageKey='pm.personal.journal.v2.'+owner;
 const [legacyAvailable,setLegacyAvailable]=useState(false);
 useEffect(()=>{let live=true;AsyncStorage.getItem(legacyKey).then(v=>{if(live)setLegacyAvailable(!!v)}).catch(()=>{});return()=>{live=false}},[]);
 async function exportLegacy(){
  Alert.alert('Export earlier device reflections?','These older reflections were not linked to an account. Only export them if they belong to you. This does not upload or delete them.',[{text:'Cancel',style:'cancel'},{text:'Export',onPress:()=>{void AsyncStorage.getItem(legacyKey).then(raw=>raw?Share.share({message:raw}):undefined).catch(()=>Alert.alert('Export unavailable'))}}]);
 }
 const [entries,setEntries]=useState<Entry[]>([]);
 const [category,setCategory]=useState(categories[0]);
 const [title,setTitle]=useState('');
 const [body,setBody]=useState('');
 const [editing,setEditing]=useState<string|null>(null);
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('All');
 const [notice,setNotice]=useState('');
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const [deleting,setDeleting]=useState<string|null>(null);
 const [backup,setBackup]=useState(false);
 async function copyToAccount(e:Entry){
  if(copyLock.current||busy||!session||session.user.id!==owner||activeOwner.current!==owner)return;
  if(!e.title.trim()||e.title.length>200||e.body.length>20000){Alert.alert('Reflection too long','Use a title of up to 200 characters and a reflection of up to 20,000 characters.');return;}
  copyLock.current=true;setBusy(true);
  try{
   const token=accessToken();
   if(!token||activeOwner.current!==owner)return;
   const filter='&user_id=eq.'+encodeURIComponent(owner)+'&device_source_id=eq.'+encodeURIComponent(e.id);
   const found=await api('/rest/v1/sanctuary_entries?select=id'+filter,'GET',undefined,token);
   if(!Array.isArray(found))throw Error('Invalid lookup');
   if(found.length){Alert.alert('Already copied','An account copy exists. Edit that copy in your account journal.');return;}
   if(activeOwner.current!==owner)return;
   const kind=e.category==='Prayer'||e.category==='Thanksgiving'?'prayer':e.category==='Spiritual Encounter'?'encounter':'study';
   const rows=await api('/rest/v1/sanctuary_entries','POST',{kind,title:e.title,body:e.body,device_source_id:e.id,created_at:e.created},token);
   if(!Array.isArray(rows)||!rows[0])throw Error('Copy not confirmed');
   Alert.alert('Copied to account','The original device reflection is retained. Open your account journal to view the cloud copy.');
  }catch{Alert.alert('Copy not confirmed','Your device reflection is unchanged. Check the account journal before retrying.');}
  finally{copyLock.current=false;setBusy(false);}
 }

 useEffect(()=>{
  AsyncStorage.getItem(storageKey).then(raw=>{
   const data=raw?JSON.parse(raw):[];
   if(!Array.isArray(data))throw new Error('Invalid journal');
   setEntries(data);
   setReady(true);
  }).catch(()=>setNotice(
   'Unable to load journals. Saving is disabled to protect existing entries.'
  ));
 },[]);

 async function persist(next:Entry[]){
  if(!ready||busy)return false;
  setBusy(true);
  try{
   await AsyncStorage.setItem(storageKey,JSON.stringify(next));
   setEntries(next);
   return true;
  }catch{
   setNotice('Unable to save. Your existing entries were retained.');
   return false;
  }finally{
   setBusy(false);
  }
 }

 function reset(){
  setTitle('');
  setBody('');
  setEditing(null);
 }

 async function save(){
  if(!ready||busy)return;
  if(!title.trim()||!body.trim()){
   setNotice('Enter a title and journal reflection.');
   return;
  }
  const now=new Date().toISOString();
  const existing=entries.find(x=>x.id===editing);
  const item:Entry={
   id:existing?.id||Date.now().toString()+Math.random().toString(36).slice(2),
   category,title:title.trim(),body:body.trim(),
   created:existing?.created||now,updated:now
  };
  const next=[item,...entries.filter(x=>x.id!==item.id)];
  if(await persist(next)){
   reset();
   setNotice('Journal entry saved on this device.');
  }
 }

 async function remove(id:string){
  if(await persist(entries.filter(x=>x.id!==id))){
   if(editing===id)reset();
   setDeleting(null);
   setNotice('Journal entry deleted.');
  }
 }

 const filtered=entries.filter(e=>
  (filter==='All'||filter===e.category)&&
  (e.title+' '+e.body).toLowerCase()
    .includes(query.toLowerCase())
 );

 return <Page>
  <BrandSignature subtitle="Personal journal"/>
  <Text style={S.title}>My Sanctuary</Text>
  <Text style={S.body}>
   A personal space for prayer, reflection,
   Scripture and spiritual formation.
  </Text>
  <Text style={S.muted}>Device journal · New reflections are separated by account on this device. They are not uploaded automatically or encrypted. Use your account journal for cross-device access.</Text>
  <Pressable accessibilityRole="button" style={S.chip} onPress={()=>navigation.getParent()?.navigate('AccountTab')}><Text style={S.body}>Open account-synced journal ›</Text></Pressable>

  {legacyAvailable&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>void exportLegacy()}><Text style={S.body}>Export earlier device reflections ›</Text></Pressable>}
  <View style={S.card}>
   <Text style={S.heading}>Your Journal</Text>
   <Text style={S.title}>{entries.length}</Text>
   <Text style={S.muted}>Saved reflections</Text>
  </View>

  <View style={S.card}>
   <Text style={S.heading}>
    {editing?'Edit Reflection':'New Reflection'}
   </Text>

   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {categories.map(c=>
     <Pressable key={c}
      accessibilityRole="button" accessibilityState={{selected:c===category}}
      style={[S.chip,c===category&&{borderColor:'#dbb578'}]}
      onPress={()=>setCategory(c)}>
      <Text style={S.body}>{c}</Text>
     </Pressable>)}
   </View>

   <TextInput style={S.input}
    editable={!busy} value={title}
    onChangeText={setTitle}
    maxLength={200} placeholder="Give your reflection a title"
    placeholderTextColor="#b8a88f"/>

   <TextInput style={[S.input,{
    minHeight:200,textAlignVertical:'top'
   }]} multiline editable={!busy}
    value={body} onChangeText={setBody}
    maxLength={20000} placeholder="Write your prayer, study or reflection..."
    placeholderTextColor="#b8a88f"/>

   <Pressable disabled={!ready||busy}
    style={[S.button,{opacity:ready&&!busy?1:.5}]}
    onPress={()=>void save()}>
    <Text style={S.buttonText}>Save Reflection</Text>
   </Pressable>

   {editing&&<Pressable style={S.card}
    onPress={reset}>
    <Text style={S.body}>Cancel editing</Text>
   </Pressable>}
  </View>

  <Text style={S.heading}>Previous Reflections</Text>

  <TextInput style={S.input}
   value={query} onChangeText={setQuery}
   placeholder="Search your journal"
   placeholderTextColor="#b8a88f"/>

  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {['All',...categories].map(c=>
    <Pressable key={c}
     accessibilityRole="button" accessibilityState={{selected:filter===c}}
     style={[S.chip,filter===c&&{borderColor:'#dbb578'}]}
     onPress={()=>setFilter(c)}>
     <Text style={S.body}>{c}</Text>
    </Pressable>)}
  </View>

  {filtered.map(e=>
   <View key={e.id} style={S.card}>
    <Text style={S.eyebrow}>{e.category}</Text>
    <Text style={S.heading}>{e.title}</Text>
    <Text style={S.muted}>
     {new Date(e.created).toLocaleDateString()}
    </Text>
    <Text selectable style={S.body}>{e.body}</Text>
    {session&&<Pressable accessibilityRole="button" disabled={busy} style={S.chip} onPress={()=>Alert.alert('Copy reflection to account?','This uploads a copy to your signed-in account. The original stays on this device. Copies are not automatically synchronized.',[{text:'Cancel',style:'cancel'},{text:'Copy',onPress:()=>void copyToAccount(e)}])}><Text style={S.body}>Copy to account journal ›</Text></Pressable>}

    <Pressable disabled={busy} style={S.card}
     onPress={()=>{
      if(title.trim()||body.trim()){
       setNotice('Save or clear your current draft before editing another entry.');
       return;
      }
      setEditing(e.id);
      setCategory(e.category);
      setTitle(e.title);
      setBody(e.body);
      setNotice('Entry opened in editor above.');
     }}>
     <Text style={S.body}>Edit reflection</Text>
    </Pressable>

    <Pressable disabled={busy} style={S.card}
     onPress={()=>setDeleting(e.id)}>
     <Text style={S.muted}>Delete reflection</Text>
    </Pressable>

    {deleting===e.id&&<>
     <Text style={S.body}>Permanently delete this entry?</Text>
     <Pressable disabled={busy} style={S.card}
      onPress={()=>void remove(e.id)}>
      <Text style={{color:'#e7a49b'}}>Confirm deletion</Text>
     </Pressable>
     <Pressable style={S.card}
      onPress={()=>setDeleting(null)}>
      <Text style={S.body}>Keep entry</Text>
     </Pressable>
    </>}
   </View>)}

  <Pressable style={S.card}
   onPress={()=>setBackup(!backup)}>
   <Text style={S.heading}>
    {backup?'Hide':'Export'} journal backup
   </Text>
   <Text style={S.muted}>
    Copy your entries to a location you trust. This export is not encrypted.
   </Text>
  </Pressable>

  {backup&&<Text selectable style={S.body}>
   {JSON.stringify(entries,null,2)}
  </Text>}

  <Text style={S.body}>{notice}</Text>

  <Text style={S.muted}>
   Journals are stored locally and are not encrypted.
   They are not synchronized between devices.
   Do not enter confidential information in this
   development preview.
  </Text>
 </Page>;
}
