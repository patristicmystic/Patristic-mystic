
import React,{useState} from 'react';
import {useEdgeBack} from '../components/EdgeBack';
import {useIsFocused} from '@react-navigation/native';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Page,S} from './MinistryScreens';

type Book={code:string;label:string;chapters:string[]};
type Revision={at:string;text:string};

export default function TVTStudio({books,onClose,ownerId}:{
 books:Book[];onClose:()=>void;ownerId:string
}){
 const [book,setBook]=useState(books[0].code);
 const [chapter,setChapter]=useState('1');
 const [loaded,setLoaded]=useState('');
 const [text,setText]=useState('');
 const [history,setHistory]=useState<Revision[]>([]);
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [preview,setPreview]=useState(false);
 const [picker,setPicker]=useState(false);
 const [revisions,setRevisions]=useState(false);

 const key='pm.tvt.draft.v2.'+ownerId+'.'+book+'.'+chapter;
 const dirty=text!==(history[0]?.text||'');
 const current=books.find(b=>b.code===book);

 async function load(){
  if(dirty||busy)return;
  if(!current?.chapters.includes(chapter)){
   setNotice('Choose a valid chapter.');return;
  }
  setBusy(true);
  try{
   const raw=await AsyncStorage.getItem(key);
   const h:Revision[]=raw?JSON.parse(raw):[];
   setHistory(h);setText(h[0]?.text||'');
   setLoaded(key);setNotice('Chapter workspace opened.');
  }catch{setNotice('Unable to load chapter.');}
  finally{setBusy(false);}
 }

 async function save(){
  if(loaded!==key||busy)return;

  const lines=text.split(/\r?\n/)
   .filter(line=>line.trim());

  const numbers=new Set<string>();

  for(const line of lines){
   const match=line.match(
    /^\s*(\d+[a-z]?(?:-\d+[a-z]?)?)\s+(.+)$/
   );
   if(!match||numbers.has(match[1])){
    setNotice('Use one numbered verse per line, without duplicate verse numbers.');
    return;
   }
   numbers.add(match[1]);
  }

  if(!lines.length){
   setNotice('Enter translation text first.');return;
  }

  setBusy(true);
  try{
   const next=[{at:new Date().toISOString(),text},
    ...history].slice(0,10);

   await AsyncStorage.setItem(key,JSON.stringify(next));

   setHistory(next);
   setNotice('Draft saved locally.');
  }catch{setNotice('Unable to save draft.');}
  finally{setBusy(false);}
 }

 const focused=useIsFocused();
 const edge=useEdgeBack(focused,()=>{if(picker){setPicker(false);return;}if(revisions){setRevisions(false);return;}if(preview){setPreview(false);return;}if(dirty||busy){setNotice('Save or discard changes before leaving this chapter.');return;}onClose();});
 return <Page edgeHandlers={edge}>
  <Pressable disabled={dirty||busy}
   onPress={onClose} style={S.card}>
   <Text style={S.body}>‹ Scripture Library</Text>
  </Pressable>

  <Text style={S.eyebrow}>TORN VEIL MINISTRIES</Text>
  <Text style={S.title}>TVT Author Studio</Text>
  <Text style={S.muted}>
   New Testament · Local draft edition
  </Text>

  <View style={S.card}>
   <Text style={S.heading}>Choose a chapter</Text>

   <Pressable disabled={dirty||busy}
    style={S.card} onPress={()=>setPicker(!picker)}>
    <Text style={S.body}>{current?.label} ▾</Text>
   </Pressable>

   {picker&&!dirty&&books.map(b=>
    <Pressable key={b.code} disabled={busy}
     style={S.card}
     onPress={()=>{
      setBook(b.code);
      setChapter(b.chapters[0]);
      setLoaded('');setText('');setHistory([]);
      setPicker(false);
     }}>
     <Text style={S.body}>{b.label}</Text>
    </Pressable>)}

   <TextInput style={S.input}
    editable={!dirty&&!busy}
    value={chapter}
    keyboardType="number-pad"
    onChangeText={v=>{
     setChapter(v);setLoaded('');
     setText('');setHistory([]);
    }}/>

   <Pressable disabled={dirty||busy}
    style={S.button} onPress={()=>void load()}>
    <Text style={S.buttonText}>Open Chapter</Text>
   </Pressable>
  </View>

  {loaded===key&&<>
   <View style={S.card}>
    <Text style={S.heading}>
     {current?.label} {chapter}
    </Text>

    <Text style={S.muted}>
     Paste your authorized TVT text with one
     numbered verse per line.
    </Text>

    <TextInput style={[S.input,{
      minHeight:280,textAlignVertical:'top',
      fontSize:18,lineHeight:28
     }]}
     multiline editable={!busy}
     value={text} onChangeText={setText}
     placeholder="Verse number followed by your translation"
     placeholderTextColor="#b8a88f"/>

    <Pressable disabled={!dirty||busy}
     style={S.button} onPress={()=>void save()}>
     <Text style={S.buttonText}>Save Draft Revision</Text>
    </Pressable>

    <Pressable style={S.card}
     onPress={()=>setPreview(!preview)}>
     <Text style={S.body}>
      {preview?'Hide':'Show'} reading preview
     </Text>
    </Pressable>

    <Pressable disabled={busy}
     style={S.card}
     onPress={()=>setRevisions(!revisions)}>
     <Text style={S.body}>
      Revision history ({history.length})
     </Text>
    </Pressable>

    {dirty&&<Pressable disabled={busy}
     style={S.card}
     onPress={()=>setText(history[0]?.text||'')}>
     <Text style={S.body}>Discard unsaved changes</Text>
    </Pressable>}
   </View>

   {preview&&<View style={S.card}>
    <Text style={S.eyebrow}>TVT · UNPUBLISHED DRAFT</Text>
    <Text style={S.title}>{current?.label} {chapter}</Text>
    <Text selectable style={{
     fontFamily:'serif',fontSize:21,
     lineHeight:34,color:'#f0e4d1'}}>
     {text}
    </Text>
   </View>}

   {revisions&&history.map((r,i)=>
    <Pressable key={r.at+i}
     disabled={busy} style={S.card}
     onPress={()=>setText(r.text)}>
     <Text style={S.heading}>Revision {history.length-i}</Text>
     <Text style={S.muted}>{r.at}</Text>
     <Text style={S.body}>Restore to editor</Text>
    </Pressable>)}

   {dirty&&<Text style={S.muted}>
    Save or discard changes before leaving this chapter.
   </Text>}
  </>}

  <Text style={S.body}>{notice}</Text>

  <Text style={S.muted}>
   Local workspace only. Keeps up to ten saved
   revisions per chapter. Copy your text to a
   separate backup regularly. No cloud synchronization
   or author-only authentication is enabled.
  </Text>
 </Page>;
}
