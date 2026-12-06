
import React,{useState,useEffect,useRef,useLayoutEffect,useMemo} from 'react';
import {useIsFocused} from '@react-navigation/native';
import {useEdgeBack} from '../components/EdgeBack';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import {useAuth,api,accessToken} from '../auth/Auth';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {Alert,Share,AppState} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Page,S} from './MinistryScreens';

const legacyKey='pm.personal.journal.v1';
// Serialize draft writes across screen remounts for the same device account.
const draftQueues=new Map<string,Promise<void>>();
function writeDraft(key:string,value:string|null){const task=(draftQueues.get(key)||Promise.resolve()).catch(()=>{}).then(()=>value===null?AsyncStorage.removeItem(key):AsyncStorage.setItem(key,value));draftQueues.set(key,task);void task.then(()=>{if(draftQueues.get(key)===task)draftQueues.delete(key);},()=>{if(draftQueues.get(key)===task)draftQueues.delete(key);});return task;}

const categories=[
 'Prayer',
 'Spiritual Encounter',
 'Scripture Study',
 'Theological Reflection',
 'Thanksgiving',
 'Dream or spiritual impression',
 'Answered prayer',
 'Testimony'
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
 const {session}=useAuth();const {colors:c}=useAppearance();
 const [section,setSection]=useState<'journal'|'write'>('journal');
 const writeLock=useRef(false);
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
 const [editing,setEditing]=useState<string|null>(null);const newEntryId=useRef('');
 const [query,setQuery]=useState('');
 const [filter,setFilter]=useState('All');const [filterOpen,setFilterOpen]=useState(false);const [categoriesOpen,setCategoriesOpen]=useState(false);
 const [notice,setNotice]=useState('');
 const [ready,setReady]=useState(false);
 const [restoreAttempt,setRestoreAttempt]=useState(0);
 const [busy,setBusy]=useState(false);
 const [deleting,setDeleting]=useState<string|null>(null);
 const [backup,setBackup]=useState(false);
 const draftKey='pm.personal.journal.draft.v1.'+owner;const [draftReady,setDraftReady]=useState(false),[draftNotice,setDraftNotice]=useState(''),[draftRetry,setDraftRetry]=useState(0);
 const pendingDraft=useRef<string|null>(null),lastDraft=useRef<string|null|undefined>(null),draftLoaded=useRef(false),mounted=useRef(true);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useEffect(()=>{let live=true;void (async()=>{try{await draftQueues.get(draftKey)?.catch(()=>{});const raw=await AsyncStorage.getItem(draftKey);if(!live)return;const v=raw?JSON.parse(raw):null;if(raw&&(!v||typeof v.title!=='string'||typeof v.body!=='string'||!categories.includes(v.category)))throw Error('Invalid draft');if(v){newEntryId.current=typeof v.newId==='string'?v.newId:'';setTitle(v.title.slice(0,200));setBody(v.body.slice(0,20000));setCategory(v.category);setEditing(typeof v.editing==='string'?v.editing:null);setSection('write');setDraftNotice('Recovered your unsaved draft.');lastDraft.current=raw;}draftLoaded.current=true;setDraftReady(true);}catch{if(live){setDraftNotice('Unable to restore your draft. Retry before writing so existing draft storage is protected.');setDraftReady(false);}}})();return()=>{live=false;};},[draftKey,draftRetry]);
 function flushDraft(){if(!draftLoaded.current||pendingDraft.current===lastDraft.current)return;const value=pendingDraft.current;lastDraft.current=value;void writeDraft(draftKey,value).catch(()=>{if(lastDraft.current===value)lastDraft.current=undefined;if(mounted.current)setDraftNotice('Draft could not be saved automatically. Use Save Reflection before leaving.');});}
 useEffect(()=>{if(!draftReady||!draftLoaded.current)return;if(!editing&&(title.trim()||body.trim())&&!newEntryId.current)newEntryId.current=Date.now().toString()+Math.random().toString(36).slice(2);pendingDraft.current=title.trim()||body.trim()||editing?JSON.stringify({category,title,body,editing,newId:newEntryId.current}):null;const timer=setTimeout(flushDraft,300);return()=>clearTimeout(timer);},[draftReady,category,title,body,editing]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{if(state!=='active')flushDraft();});return()=>{sub.remove();flushDraft();};},[draftKey]);
 async function copyToAccount(e:Entry){
  if(copyLock.current||writeLock.current||busy||!session||session.user.id!==owner||activeOwner.current!==owner)return;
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
   const kind=e.category==='Prayer'||e.category==='Thanksgiving'?'prayer':['Spiritual Encounter','Dream or spiritual impression','Testimony'].includes(e.category)?'encounter':e.category==='Answered prayer'?'prayer':'study';
   const rows=await api('/rest/v1/sanctuary_entries','POST',{user_id:owner,kind,title:e.title,body:e.body,device_source_id:e.id,created_at:e.created},token);
   if(!Array.isArray(rows)||!rows[0])throw Error('Copy not confirmed');
   Alert.alert('Copied to account','The original device reflection is retained. Open your account journal to view the cloud copy.');
  }catch{Alert.alert('Copy not confirmed','Your device reflection is unchanged. Check the account journal before retrying.');}
  finally{copyLock.current=false;setBusy(false);}
 }

 useEffect(()=>{
  let live=true;setReady(false);
  AsyncStorage.getItem(storageKey).then(raw=>{
   const data=raw?JSON.parse(raw):[];
   if(!Array.isArray(data)||new Set(data.map(e=>e?.id)).size!==data.length||!data.every(e=>e&&typeof e.id==='string'&&typeof e.title==='string'&&typeof e.body==='string'&&typeof e.category==='string'&&typeof e.created==='string'&&typeof e.updated==='string'))throw new Error('Invalid journal');
   if(live){setEntries(data);setReady(true);setNotice('');}
  }).catch(()=>{if(live)setNotice('Unable to load journals. Saving is disabled to protect existing entries. Retry loading below.');});
  return()=>{live=false};
 },[storageKey,restoreAttempt]);

 async function persist(next:Entry[]){
  if(!ready||busy||writeLock.current||copyLock.current)return false;
  writeLock.current=true;setBusy(true);
  try{
   const snapshot=JSON.stringify(next);
   await AsyncStorage.setItem(storageKey,snapshot);
   if(await AsyncStorage.getItem(storageKey)!==snapshot)throw Error('Journal save could not be verified.');
   setEntries(next);
   return true;
  }catch{
   setReady(false);setNotice('Journal save could not be confirmed. Your draft is retained. Retry loading journal before saving again.');
   return false;
  }finally{
   writeLock.current=false;setBusy(false);
  }
 }

 function reset(){
  pendingDraft.current=null;flushDraft();newEntryId.current='';setDraftNotice('');
  setTitle('');
  setBody('');
  setEditing(null);
 }

 async function save(){
  if(!ready||!draftReady||busy)return;
  if(writeLock.current||copyLock.current)return;
  if(!body.trim()){
   setNotice('Write your reflection before saving.');
   return;
  }
  const now=new Date().toISOString();
  const existing=entries.find(x=>x.id===(editing||newEntryId.current));
  if(editing&&!existing){setNotice('The original entry is no longer available. Discard this recovered edit before creating another entry.');return;}
  const item:Entry={
   id:existing?.id||(newEntryId.current||(newEntryId.current=Date.now().toString()+Math.random().toString(36).slice(2))),
   category,title:title.trim()||body.trim().split(/\s+/).slice(0,8).join(' ').slice(0,120),body:body.trim(),
   created:existing?.created||now,updated:now
  };
  const next=[item,...entries.filter(x=>x.id!==item.id)];
  pendingDraft.current=JSON.stringify({category,title,body,editing,newId:newEntryId.current});flushDraft();
  if(await persist(next)){
   reset();setSection('journal');
   setFilter('All');setQuery('');setNotice('Journal entry saved on this device.');
  }
 }

 async function remove(id:string){
  if(await persist(entries.filter(x=>x.id!==id))){
   if(editing===id)reset();
   setDeleting(null);
   setNotice('Journal entry deleted.');
  }
 }

 const filtered=useMemo(()=>entries.filter(e=>
  (filter==='All'||filter===e.category)&&
  (e.title+' '+e.body).toLowerCase()
    .includes(query.toLowerCase())
 ),[entries,filter,query]);
 const [expandedEntries,setExpandedEntries]=useState<Record<string,boolean>>({});const [limit,setLimit]=useState(12);
 useEffect(()=>setLimit(12),[filter,query]);

 const focused=useIsFocused();
 const localBack=section==='write'||!!deleting||backup;
 useLayoutEffect(()=>{navigation.setOptions({gestureEnabled:!localBack});return()=>navigation.setOptions({gestureEnabled:true});},[navigation,localBack]);
 const edge=useEdgeBack(focused&&localBack,()=>{if(busy)return;if(deleting){setDeleting(null);return;}if(section==='write'){setSection('journal');return;}if(backup)setBackup(false);});
 return <Page edgeHandlers={edge} adjustKeyboard>
  <View style={{gap:8}}>
   <Text style={S.eyebrow}>PRAYER · REFLECTION · STUDY</Text>
   <Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>My Sanctuary</Text>
   <Text style={S.muted}>A personal space for communion with God and reflection on Scripture.</Text>
  </View>
  <View style={{flexDirection:'row',alignItems:'center',gap:12,padding:16,borderRadius:d.radius.panel,backgroundColor:c.panel,borderWidth:1,borderColor:c.border}}>
   <View style={{flex:1,gap:4}}><Text style={S.heading}>{entries.length} {entries.length===1?'reflection':'reflections'}</Text><Text style={S.muted}>Saved on this device · drafts recovered locally</Text></View>
   <Pressable accessibilityRole="button" onPress={()=>{setSection('write');setNotice('')}} style={S.button}><Text style={S.buttonText}>{editing?'Continue editing':title||body?'Continue draft':'Write'}</Text></Pressable>
  </View>
  <View style={{flexDirection:'row',gap:8}}>{(['journal','write'] as const).map(item=><Pressable key={item} accessibilityRole="button" accessibilityState={{selected:section===item}} onPress={()=>setSection(item)} style={[S.chip,{flex:1,borderColor:section===item?c.gold:c.border,backgroundColor:section===item?c.raised:c.panel}]}><Text style={{color:section===item?c.gold:c.text,fontWeight:'600'}}>{item==='journal'?'Reflections':'Write'}</Text></Pressable>)}</View>
  {!!notice&&<Text accessibilityLiveRegion="polite" style={S.body}>{notice}</Text>}
  {!!draftNotice&&<Text accessibilityLiveRegion="polite" style={S.muted}>{draftNotice}</Text>}{!draftReady&&!!draftNotice&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>{setDraftNotice('');setDraftRetry(v=>v+1);}}><Text style={S.body}>Retry draft recovery</Text></Pressable>}
  {!ready&&!!notice&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>{setNotice('');setRestoreAttempt(v=>v+1)}}><Text style={S.body}>Retry loading journal</Text></Pressable>}
  {section==='write'?<View style={S.card}>
   <Text style={S.heading}>
    {editing?'Edit Reflection':'New Reflection'}
   </Text>

   <Pressable accessibilityRole="button" accessibilityState={{expanded:categoriesOpen}} onPress={()=>setCategoriesOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={S.body}>Category: {category} {categoriesOpen?'−':'⌄'}</Text></Pressable>
   {categoriesOpen&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {categories.map(c=>
     <Pressable key={c}
      accessibilityRole="button" accessibilityState={{selected:c===category}}
      style={[S.chip,c===category&&{borderColor:'#dbb578'}]}
      onPress={()=>{setCategory(c);setCategoriesOpen(false);}}>
      <Text style={S.body}>{c}</Text>
     </Pressable>)}
   </View>}

   {['Spiritual Encounter','Dream or spiritual impression','Testimony'].includes(category)&&<View style={{gap:8,padding:12,borderRadius:16,backgroundColor:c.porphyryWash}}><Text style={S.eyebrow}>DISCERNMENT · EDITORIAL PROMPTS</Text><Text style={S.body}>Record what you experienced separately from your interpretation. Test impressions in light of Scripture, Christ’s character and wise counsel. Do not treat an impression as automatically authoritative.</Text><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('BibleLibrary',{studyReference:{book:'1JN',chapter:'4',verse:'1'}})} style={S.chip}><Text style={S.body}>Read 1 John 4:1 ›</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('BibleLibrary',{studyReference:{book:'1TH',chapter:'5',verse:'21'}})} style={S.chip}><Text style={S.body}>Read 1 Thessalonians 5:21 ›</Text></Pressable></View>}
   <TextInput style={S.input}
    editable={!busy&&draftReady} value={title}
    onChangeText={setTitle}
    maxLength={200} placeholder="Title (optional)"
    placeholderTextColor="#b8a88f"/>

   <TextInput style={[S.input,{
    minHeight:200,textAlignVertical:'top'
   }]} multiline editable={!busy&&draftReady}
    value={body} onChangeText={setBody}
    maxLength={20000} placeholder="Write your prayer, study or reflection..."
    placeholderTextColor="#b8a88f"/>

   <Pressable accessibilityRole="button" disabled={!ready||!draftReady||busy}
    style={[S.button,{opacity:ready&&draftReady&&!busy?1:.5}]}
    onPress={()=>void save()}>
    <Text style={S.buttonText}>{busy?'Saving…':!ready?'Journal storage not ready':'Save Reflection'}</Text>
   </Pressable>

   {(editing||title||body)&&<Pressable accessibilityRole="button" disabled={busy} style={S.chip}
    onPress={()=>Alert.alert('Discard this draft?','Your saved reflections will remain unchanged.',[{text:'Keep writing',style:'cancel'},{text:'Discard',style:'destructive',onPress:()=>{reset();setSection('journal')}}])}>
    <Text style={S.body}>Discard draft</Text>
   </Pressable>}
  </View>:<>

  <Text style={S.heading}>Your reflections</Text>

  <TextInput style={S.input}
   value={query} onChangeText={setQuery}
   placeholder="Search your journal"
   placeholderTextColor="#b8a88f"/>

  <Pressable accessibilityRole="button" accessibilityState={{expanded:filterOpen}} onPress={()=>setFilterOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={S.body}>Filter: {filter} {filterOpen?'−':'⌄'}</Text></Pressable>
  {filterOpen&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {['All',...categories].map(c=>
    <Pressable key={c}
     accessibilityRole="button" accessibilityState={{selected:filter===c}}
     style={[S.chip,filter===c&&{borderColor:'#dbb578'}]}
     onPress={()=>{setFilter(c);setFilterOpen(false);}}>
     <Text style={S.body}>{c}</Text>
    </Pressable>)}
  </View>}

  {!ready&&!notice&&<Text style={S.muted}>Loading your reflections…</Text>}
  {ready&&!filtered.length&&<View style={S.card}><Text style={S.heading}>{entries.length?'No matching reflections':'Begin your journal'}</Text><Text style={S.muted}>{entries.length?'Try a different search or category.':'Save a prayer, encounter or Scripture reflection to revisit later.'}</Text>{!entries.length&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>setSection('write')}><Text style={S.body}>Write your first reflection ›</Text></Pressable>}</View>}
  {filtered.slice(0,limit).map(e=>
   <View key={e.id} style={S.card}>
    <Text style={S.eyebrow}>{e.category}</Text>
    <Text style={S.heading}>{e.title}</Text>
    <Text style={S.muted}>
     {new Date(e.created).toLocaleDateString()}
    </Text>
    <Text selectable style={S.body} numberOfLines={expandedEntries[e.id]||e.body.length<=180?undefined:4}>{e.body}</Text>{e.body.length>180&&<Pressable accessibilityRole="button" accessibilityState={{expanded:!!expandedEntries[e.id]}} onPress={()=>setExpandedEntries(old=>({...old,[e.id]:!old[e.id]}))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{expandedEntries[e.id]?'Show less':'Read full reflection'}</Text></Pressable>}
    {session&&<Pressable accessibilityRole="button" disabled={busy} style={S.chip} onPress={()=>Alert.alert('Copy reflection to account?','This uploads a copy to your signed-in account. The original stays on this device. Copies are not automatically synchronized.',[{text:'Cancel',style:'cancel'},{text:'Copy',onPress:()=>void copyToAccount(e)}])}><Text style={S.body}>Copy to account journal ›</Text></Pressable>}

    <Pressable disabled={busy} style={S.card}
     onPress={()=>{
      if(!draftReady||title.trim()||body.trim()){
       setNotice('Save or clear your current draft before editing another entry.');
       return;
      }
      setEditing(e.id);
      setCategory(e.category);
      setTitle(e.title);
      setBody(e.body);
      setSection('write');setNotice('Editing saved reflection.');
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
  {filtered.length>limit&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>setLimit(v=>v+12)}><Text style={S.body}>Show more reflections ({filtered.length-limit})</Text></Pressable>}

  <Pressable accessibilityRole="button" style={S.chip} onPress={()=>navigation.getParent()?.navigate('AccountTab')}><Text style={S.body}>Open account-synced journal ›</Text></Pressable>
  {legacyAvailable&&<Pressable accessibilityRole="button" style={S.chip} onPress={()=>void exportLegacy()}><Text style={S.body}>Export earlier device reflections ›</Text></Pressable>}
  <Pressable accessibilityRole="button" accessibilityState={{expanded:backup}} style={S.card}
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

  </>}
  <Text style={S.muted}>Device reflections and recovered drafts are separated by account on this device. They are not encrypted or automatically uploaded. Avoid confidential information; use the account journal for cross-device access.</Text>
 </Page>;
}
