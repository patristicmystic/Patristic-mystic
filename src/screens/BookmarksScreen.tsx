import React,{useState,useCallback,useMemo,useRef} from 'react';
import {Text,View,Pressable,TextInput,Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import {Page} from './MinistryScreens';
import {api,useAuth} from '../auth/Auth';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import records from '../data/research.json';
import profiles from '../data/fatherProfiles.json';
import {scriptureCorpus} from '../data/scriptureCorpus';
import {bibleBookName} from '../data/scriptureBooks';
import {libraryVerses,type LibraryVerse} from '../data/personalLibrary';
import {wisdomFavoritesKey,parseWisdomFavorites} from '../data/wisdomFavorites';
import {teachingSavedKey,parseSavedTeachings} from '../data/teachingCatalog';
type Filter='All'|'Scripture'|'Highlights'|'Notes'|'Wisdom'|'Witnesses'|'Teachings'|'Research';
export default function BookmarksScreen(props:any){const {session}=useAuth();return <Library key={session?.user.id||'guest'} {...props} owner={session?.user.id||'guest'}/>;}
function Library({navigation,owner}:any){
 const {session}=useAuth(),{colors:c}=useAppearance();
 const [verses,setVerses]=useState<LibraryVerse[]>([]),[unavailable,setUnavailable]=useState(0),[wisdom,setWisdom]=useState<string[]>([]),[witnesses,setWitnesses]=useState<string[]>([]),[ids,setIds]=useState<string[]>([]),[teachings,setTeachings]=useState<string[]>([]);
 const [filter,setFilter]=useState<Filter>('All'),[query,setQuery]=useState(''),[ready,setReady]=useState(false),[localError,setLocalError]=useState(false),[remoteStatus,setRemoteStatus]=useState(''),[refresh,setRefresh]=useState(0);
 useFocusEffect(useCallback(()=>{let live=true;setReady(false);setLocalError(false);setRemoteStatus('');setIds([]);
  void (async()=>{const keys=['pm.scripture.bookmarks.v2.'+owner,'pm.scripture.annotations.v2.'+owner,wisdomFavoritesKey(owner),'pm.fathers.favorites.v2.'+owner,teachingSavedKey(owner)];const result=await AsyncStorage.multiGet(keys);const data=Object.fromEntries(result);const json=(k:string)=>data[k]?JSON.parse(data[k]!):null;const v=libraryVerses(json(keys[0]),json(keys[1]),scriptureCorpus);const w=parseWisdomFavorites(data[keys[2]]??null),p=json(keys[3]),t=parseSavedTeachings(data[keys[4]]??null);if(live){setVerses(v.rows);setUnavailable(v.unavailable);setWisdom(w);setTeachings(t);setWitnesses(Array.isArray(p)?[...new Set<string>(p.filter((x:unknown):x is string=>typeof x==='string'))]:[]);setReady(true);}})().catch(()=>{if(live){setLocalError(true);setReady(true);}});
  if(session){setRemoteStatus('Loading account research…');void api('/rest/v1/research_bookmarks?select=record_id&user_id=eq.'+encodeURIComponent(owner),'GET',undefined,session.access_token).then(rows=>{if(!Array.isArray(rows))throw Error('Invalid research response');if(live){setIds([...new Set<string>(rows.map(r=>r.record_id).filter((x:unknown):x is string=>typeof x==='string'))]);setRemoteStatus('');}}).catch(()=>{if(live)setRemoteStatus('Account research unavailable. Device saves are unaffected.');});}
  return()=>{live=false};
 },[owner,session?.access_token,refresh]));
 const removalLock=useRef(false),[removing,setRemoving]=useState(false);
 function removeResearch(id:string){if(!session||removalLock.current)return;Alert.alert('Remove saved research?','This removes the bookmark from your account, not the study itself.',[{text:'Cancel',style:'cancel'},{text:'Remove',style:'destructive',onPress:()=>{if(removalLock.current)return;removalLock.current=true;setRemoving(true);void api('/rest/v1/research_bookmarks?record_id=eq.'+encodeURIComponent(id)+'&user_id=eq.'+encodeURIComponent(owner),'DELETE',undefined,session.access_token).then(()=>setIds(old=>old.filter(x=>x!==id))).catch(()=>setRemoteStatus('Unable to remove this bookmark. Please try again.')).finally(()=>{removalLock.current=false;setRemoving(false);});}}]);}
 const matches=(text:string)=>text.toLowerCase().includes(query.trim().toLowerCase());
 const visible=useMemo(()=>verses.filter(v=>(filter==='All'||filter==='Scripture'||filter==='Highlights'&&v.highlight||filter==='Notes'&&!!v.note.trim())&&matches([bibleBookName(v.book),v.chapter+':'+v.verse,v.edition,v.text,v.note].join(' '))),[verses,filter,query]);
 const panel={padding:15,borderWidth:1,borderColor:c.border,borderRadius:20,backgroundColor:c.panel,gap:8};
 const button=(label:string,fn:()=>void)=><Pressable accessibilityRole="button" onPress={fn} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{label} ›</Text></Pressable>;
 const group=(label:string,detail:string,fn:()=>void)=><Pressable accessibilityRole="button" onPress={fn} style={{...panel,flexDirection:'row',alignItems:'center'}}><View style={{flex:1,gap:4}}><Text style={{...d.type.section,color:c.text}}>{label}</Text><Text style={{...d.type.supporting,color:c.muted}}>{detail}</Text></View><Text style={{color:c.gold,fontSize:23}}>›</Text></Pressable>;
 return <Page><View style={{gap:8}}><Text style={{...d.type.eyebrow,color:c.gold}}>YOUR PERSONAL LIBRARY</Text><Text accessibilityRole="header" style={{...d.type.title,color:c.text}}>Your saved treasures</Text><Text style={{...d.type.body,color:c.muted}}>Return to the words and moments that have stayed with you.</Text></View>

 <View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{(['All','Scripture','Highlights','Notes','Wisdom','Witnesses','Teachings','Research'] as Filter[]).map(x=><Pressable key={x} accessibilityRole="button" accessibilityState={{selected:filter===x}} onPress={()=>setFilter(x)} style={{minHeight:44,paddingHorizontal:12,borderRadius:22,justifyContent:'center',backgroundColor:filter===x?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:filter===x?c.inverse:c.text,fontWeight:'600'}}>{x}</Text></Pressable>)}</View>
 {ready&&!localError&&(verses.length>0||ids.length>0)&&<TextInput accessibilityLabel="Search personal library" placeholder="Search saved Scripture or notes" placeholderTextColor={c.muted} value={query} onChangeText={setQuery} style={{minHeight:48,padding:13,borderRadius:16,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,color:c.text,fontSize:16}}/>}
 {!ready&&<Text style={{color:c.muted}}>Loading your saved library…</Text>}{localError&&<View style={panel}><Text style={{color:c.text}}>Unable to load your device library. No saved data was changed.</Text>{button('Try again',()=>setRefresh(n=>n+1))}</View>}
 {ready&&!localError&&<>
 {(filter==='All'||filter==='Wisdom')&&group('Saved Patristic Wisdom',wisdom.length+' saved source references',()=>navigation.navigate('PatristicWisdom',{savedOnly:true}))}
 {(filter==='All'||filter==='Witnesses')&&group('Favorite witnesses',profiles.filter(p=>witnesses.includes(p.id)).map(p=>p.name).join(' · ')||'Save teachers in the Fathers directory',()=>navigation.getParent()?.navigate('ChatWithFathers',{favoritesOnly:true}))}
 {(filter==='All'||filter==='Teachings')&&group('Saved ministry teachings',teachings.length?teachings.length+' saved videos':'Save a ministry teaching to watch later',()=>navigation.navigate('Teachings',{savedOnly:true}))}
 {filter==='All'&&group('Encounter journal','Private reflections, prayers and discernment',()=>navigation.navigate('PersonalSanctuary'))}
 {visible.map(v=><View key={[v.edition,v.book,v.chapter,v.verse].join(':')} style={panel}><Text style={{...d.type.eyebrow,color:c.gold}}>{[v.bookmark?'BOOKMARK':'',v.highlight?'HIGHLIGHT':'',v.note.trim()?'NOTE':''].filter(Boolean).join(' · ')}</Text><Text style={{...d.type.section,color:c.text}}>{bibleBookName(v.book)} {v.chapter}:{v.verse}</Text><Text style={{...d.type.supporting,color:c.muted}}>{v.edition}</Text><Text selectable style={{...d.type.body,color:c.text}}>{v.text}</Text>{!!v.note.trim()&&<View style={{backgroundColor:c.amberWash,borderRadius:12,padding:12,gap:4}}><Text style={{...d.type.eyebrow,color:c.gold}}>PRIVATE NOTE</Text><Text selectable style={{...d.type.body,color:c.text}}>{v.note}</Text></View>}{button('Read in context',()=>navigation.navigate('BibleLibrary',{studyReference:{edition:v.edition,book:v.book,chapter:v.chapter,verse:v.verse}}))}</View>)}
 {['All','Scripture','Highlights','Notes'].includes(filter)&&!visible.length&&<Text style={{...d.type.supporting,color:c.muted}}>No matching saved Scripture. Tap a verse in the Bible to bookmark, highlight or add a note.</Text>}
 {unavailable>0&&<Text style={{...d.type.supporting,color:c.muted}}>Some saved references require an unavailable edition. They remain stored on your device.</Text>}
 </>}
 {(filter==='All'||filter==='Research')&&<View style={{gap:8}}><Text style={{...d.type.section,color:c.text}}>Account research</Text>{!session?button('Sign in',()=>navigation.getParent()?.navigate('AccountTab')):<>{!!remoteStatus&&<Text style={{color:c.muted}}>{remoteStatus}</Text>}{records.filter(r=>ids.includes(r.id)&&matches(r.title+' '+r.scripture)).map(r=><View key={r.id} style={panel}><Text style={{...d.type.section,color:c.text}}>{r.title}</Text><Text style={{...d.type.body,color:c.muted}}>{r.scripture}</Text>{button('Study lesson',()=>navigation.navigate('Journey',{id:r.id}))}<Pressable accessibilityRole="button" disabled={removing} onPress={()=>removeResearch(r.id)} style={{minHeight:44,justifyContent:'center',opacity:removing?.5:1}}><Text style={{color:c.muted}}>Remove bookmark</Text></Pressable></View>)}{!remoteStatus&&!ids.length&&<Text style={{color:c.muted}}>No account research bookmarks yet.</Text>}</>}</View>}
 <Text style={{...d.type.supporting,color:c.muted}}>Device saves are separate from account research. Notes are not automatically shared or uploaded. Matching editions must be installed to open saved passages.</Text>
 </Page>;
}
