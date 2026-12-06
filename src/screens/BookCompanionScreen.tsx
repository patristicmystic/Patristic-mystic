import React,{useEffect,useRef,useState} from 'react';
import {ScrollView as NativeScrollView} from 'react-native';
import {useBookScrollPosition} from '../components/useBookScrollPosition';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from '../auth/Auth';
import BookAudiobook from '../components/BookAudiobook';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import {useIsFocused} from '@react-navigation/native';
import {Text,View,TextInput} from '@theme/Appearance';
import {S,Button,Card} from './MinistryScreens';
import chapters from '../data/bookChapters.json';
import {verifiedBookWords} from '../data/dailyScripture';
import {bundledBook,privateDeviceBook,isCompleteBook} from '../data/bundledBook';
import {parseAudiobook,type Audiobook} from '../data/audiobook';
import {File,Paths} from 'expo-file-system';
import {palette as p} from '../config/ministry';
export default function BookCompanionScreen(props:any){const {session}=useAuth();return <BookScreen key={session?.user.id||'guest'} owner={session?.user.id||'guest'} navigation={props.navigation} request={props.route?.params?.bookRequest} needsTopInset={props.route?.name==='BookTab'}/>;}
function BookScreen({owner,request,needsTopInset,navigation}:{navigation:any;owner:string;request?:{id:number;mode:'Library'|'Read'|'Listen'|'Study';play?:boolean;trackId?:string};needsTopInset:boolean}){
 const {colors:c}=useAppearance();const scroll=useRef<React.ComponentRef<typeof NativeScrollView>>(null);
 const focused=useIsFocused();const backRef=useRef<(()=>void)|null>(null);const [localBack,setLocalBack]=useState(false);
 const registerBack=React.useCallback((fn:(()=>void)|null)=>{backRef.current=fn;setLocalBack(!!fn);},[]);
 React.useLayoutEffect(()=>{if(needsTopInset)return;navigation.setOptions({gestureEnabled:!localBack});return()=>navigation.setOptions({gestureEnabled:true});},[needsTopInset,navigation,localBack]);

 const [selected,setSelected]=useState<number|null>(null),[query,setQuery]=useState(''),[done,setDone]=useState<number[]>([]);
 const edge=useEdgeBack(()=>focused&&(!!backRef.current||(needsTopInset&&canPopTab(navigation))),()=>{if(backRef.current)backRef.current();else if(needsTopInset)popTab(navigation);});
 const [loaded,setLoaded]=useState(false);const saving=useRef(false);const [notice,setNotice]=useState('');
 const key='pm.book.study.v1.'+owner;
 useEffect(()=>{let active=true;AsyncStorage.getItem(key).then(raw=>{if(!active)return;const v=raw?JSON.parse(raw):[];setDone(Array.isArray(v)?v.filter((n:unknown)=>chapters.some(c=>c.id===n)):[]);setLoaded(true);}).catch(()=>{if(active)setNotice('Unable to load study progress.');});return()=>{active=false}},[key]);
 async function toggle(id:number){if(!loaded||saving.current)return;saving.current=true;const next=done.includes(id)?done.filter(x=>x!==id):[...done,id];try{await AsyncStorage.setItem(key,JSON.stringify(next));setDone(next);setNotice('');}catch{setNotice('Unable to save chapter progress.');}finally{saving.current=false;}}
 const [sourceBook,setSourceBook]=useState<Audiobook|null>(()=>{const book=privateDeviceBook||bundledBook;return isCompleteBook(book)?book:null;});
 useEffect(()=>{if(!focused)return;let live=true;const current=privateDeviceBook||bundledBook;if(isCompleteBook(current)){setSourceBook(current);return;}if(selected===null)return;void (async()=>{try{const file=new File(Paths.document,'pm-complete-book-v2.json');const book=file.exists?parseAudiobook(await file.text()):null;if(live)setSourceBook(isCompleteBook(book)?book:null);}catch{if(live)setSourceBook(null);}})();return()=>{live=false;};},[focused,selected]);
 const item=chapters.find(c=>c.id===selected);
 const verified=React.useMemo(()=>item?verifiedBookWords(sourceBook).filter(w=>w.label===item.title+' · A House Not Made With Hands'):[],[sourceBook,item]);
 const readerPosition=useBookScrollPosition(scroll,owner);
 const jumpToReader=readerPosition.jumpToTop;
 const select=(id:number|null)=>{setSelected(id);jumpToReader();};
 return <SafeAreaView {...edge} edges={[]} style={{flex:1,backgroundColor:c.background}}><NativeScrollView ref={scroll} style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{padding:d.space.edge,paddingBottom:32,maxWidth:760,width:'100%',alignSelf:'center'}} keyboardShouldPersistTaps="handled" onScroll={readerPosition.onScroll} scrollEventThrottle={120} onContentSizeChange={readerPosition.onContentSizeChange}><BookAudiobook registerBack={registerBack} request={request} onReaderJump={jumpToReader} onReadPosition={readerPosition.register} study={<View style={{gap:12}}><Text style={S.eyebrow}>CHAPTER STUDY GUIDE</Text><Text style={S.muted}>Study notes and reflection prompts are separate from the author's complete book.</Text>
 {item?<><Button label="Back to chapters" onPress={()=>select(null)}/><View style={S.card}><Text style={S.eyebrow}>{item.part} · Chapter {item.id} · Print guide p. {item.page}</Text><Text style={S.heading}>{item.title}</Text>{verified.map(w=><View key={w.text}><Text style={S.body}>“{w.text}”</Text><Text style={S.muted}>Author’s words · matched in installed text</Text></View>)}{!sourceBook&&<Text style={S.muted}>Book quotations are withheld until the complete manuscript is installed and checked.</Text>}<Text style={S.heading}>Scripture connection</Text><Text style={S.body}>{item.scripture}</Text><Text style={S.heading}>Reflect</Text><Text style={S.body}>{item.reflection}</Text><Button label={done.includes(item.id)?'Completed · undo':'Mark chapter complete'} disabled={!loaded} onPress={()=>void toggle(item.id)}/></View><View style={{flexDirection:'row',gap:12,flexWrap:'wrap'}}><Button label="Previous" disabled={item.id===1} onPress={()=>select(item.id-1)}/><Button label="Next" disabled={item.id===chapters.length} onPress={()=>select(item.id+1)}/></View></>:<><Text style={S.heading}>{done.length} / {chapters.length} chapters completed</Text><TextInput style={S.input} value={query} onChangeText={setQuery} placeholder="Find a chapter or theme" placeholderTextColor={p.muted} accessibilityLabel="Search book chapters"/>{chapters.filter(c=>JSON.stringify(c).toLowerCase().includes(query.toLowerCase())).map(c=><Card key={c.id} title={(done.includes(c.id)?'✓ ':'')+c.id+'. '+c.title} body={c.part+' · p. '+c.page} onPress={()=>select(c.id)}/>)}</>}
 {!!notice&&<Text style={S.muted}>{notice}</Text>}<Text style={S.muted}>Study progress and listening position are saved separately on this device.</Text></View>}/></NativeScrollView></SafeAreaView>
}
