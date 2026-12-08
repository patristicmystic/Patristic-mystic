import {annotateHistoricalWork,historicalCitation,type HistoricalWork} from '../data/historicalCitation';
import {BrandSignature} from '../components/BrandIdentity';
import LibraryBookCover from '../components/LibraryBookCover';
import catalog from '../data/libraryCatalog.json';
const selectedPassages=new Set(catalog.filter(w=>w.selection).map(w=>w.id));
import NarrationControl from '../components/NarrationControl';
import ChapterSwipeRow from '../components/ChapterSwipeRow';
import ReadingPageTransition from '../components/ReadingPageTransition';
import {Alert as SourceAlert} from 'react-native';
import {useWindowDimensions} from 'react-native';

import {useEdgeBack} from '../components/EdgeBack';
import React,{useState,useMemo,useEffect,useRef} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAuth} from '../auth/Auth';
import {useIsFocused} from '@react-navigation/native';
import {
 View,Text,TextInput,Pressable,
 ScrollView,Platform,Linking,BackHandler,Share,StyleSheet
} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

type Work=HistoricalWork;
const library:Work[]=
 ([...require('../data/ancient-library.json'), ...require('../data/ancient-selections.json')] as Work[]).map(annotateHistoricalWork);

const authors=Array.from(new Set(
 library.map(w=>w.author)
));

export default function AncientLibraryScreen(
 {route,navigation}:any
){
 const {session}=useAuth();
 const owner=session?.user.id||'guest';
 return <AncientLibrary key={owner} owner={owner} route={route} navigation={navigation}/>;
}
function AncientLibrary({owner,route,navigation}:{owner:string;route:any;navigation:any}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const {width,fontScale}=useWindowDimensions();

 const scrollReader=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const [pageDirection,setPageDirection]=useState<-1|0|1>(0);
 const [shelfWidth,setShelfWidth]=useState(0);
 const usableWidth=shelfWidth||Math.max(1,Math.min(width,1050)-48);

 const columns=fontScale>1.2?1:usableWidth>=650?3:usableWidth>=360?2:1;

 const cardWidth=(
  usableWidth-(columns-1)*12
 )/columns;
 

 const [input,setInput]=useState(
  String(route?.params?.query||'')
 );

 const [query,setQuery]=useState(input);
 const [author,setAuthor]=useState('All');
 const [authorMenu,setAuthorMenu]=useState(false);
 const [collectionType,setCollectionType]=
  useState('All');
 
 const [selected,setSelected]=useState<Work|null>(null);
 React.useLayoutEffect(()=>{navigation.setOptions({gestureEnabled:!selected});return()=>navigation.setOptions({gestureEnabled:true});},[navigation,!!selected]);
 const edgeBack=useEdgeBack(focused&&!!selected,()=>setSelected(null));
 const [page,setPage]=useState(0);
 const [continuous,setContinuous]=useState(false),[autoPage,setAutoPage]=useState<string|null>(null);
 useEffect(()=>{if(!focused)setAutoPage(null);},[focused]);
 const [font,setFont]=useState(19);
 const [limit,setLimit]=useState(25);
 const [positions,setPositions]=useState<Record<string,number>>({});
 const [recent,setRecent]=useState<string[]>([]);
 const [saved,setSaved]=useState<{id:string;page:number}[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [notice,setNotice]=useState('');
 const writes=useRef(Promise.resolve());
 const [savedOnly,setSavedOnly]=useState(false);
 const key='pm.ancient.reading.v1.'+owner;
 const positionsRef=useRef<Record<string,number>>({});
 useEffect(()=>{let active=true;AsyncStorage.getItem(key).then(raw=>{if(!active)return;const state=raw?JSON.parse(raw):{};const valid:Record<string,number>={};for(const w of library){const p=state.positions?.[w.id];if(Number.isInteger(p)&&p>=0&&p<w.pages.length)valid[w.id]=p;}positionsRef.current=valid;setPositions(valid);const order=Array.isArray(state.recent)?state.recent:Object.keys(valid).reverse();setRecent(Array.from(new Set<string>(order.filter((id:unknown):id is string=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(valid,id)))).slice(0,26));setSaved(Array.isArray(state.saved)?state.saved.filter((x:any)=>x&&library.some(w=>w.id===x.id&&Number.isInteger(x.page)&&x.page>=0&&x.page<w.pages.length)):[]);const n=state.font;if(Number.isFinite(n)&&n>=15&&n<=30)setFont(n);setLoaded(true);}).catch(()=>{if(active)setNotice('Unable to restore reading history. Saved information is protected.');});return()=>{active=false}},[key]);
 useEffect(()=>{if(!loaded)return;const snapshot=JSON.stringify({positions,saved,font,recent});writes.current=writes.current.then(()=>AsyncStorage.setItem(key,snapshot)).catch(()=>{setNotice('Unable to save reading preferences.')});},[loaded,key,positions,saved,font,recent]);
 useEffect(()=>{if(!loaded||!selected||!focused)return;const next={...positionsRef.current,[selected.id]:page};positionsRef.current=next;setPositions(next);setRecent(old=>old[0]===selected.id?old:[selected.id,...old.filter(id=>id!==selected.id)].slice(0,26));},[selected,page,loaded,focused]);
 useEffect(()=>{if(!focused||!selected)return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{setSelected(null);return true});return()=>sub.remove()},[focused,selected]);
 function changeFont(delta:number){setFont(n=>Math.max(15,Math.min(30,n+delta)));}
 function toggleSaved(){if(!selected||!loaded)return;const id=selected.id;setSaved(old=>old.some(x=>x.id===id&&x.page===page)?old.filter(x=>x.id!==id||x.page!==page):[...old,{id,page}]);setNotice('');}

 useEffect(()=>{
  if(route?.params?.query!==undefined){
   const value=String(route.params.query);
   setInput(value);
   setQuery(value);
   setSelected(null);
   setAuthor('All');
   setLimit(25);
  }
 },[route?.params?.query]);


 useEffect(()=>{
  const params=route?.params;
  if(!params)return;

  if(params.collection){
   setCollectionType(params.collection);
   setAuthor('All');
  }

  if(!params.workId){
   setSelected(null);
   return;
  }

  const work=library.find(
   w=>w.id===params.workId
  );

  if(!work)return;

  if(params.resume&&params.readingPage===undefined&&!loaded)return;
  const requested=params.readingPage===undefined&&params.resume?(positionsRef.current[work.id]??0):Number(params.readingPage)||0;

  setSelected(work);
  setAutoPage(null);

  setPage(Math.max(
   0,Math.min(
    Math.floor(requested),
    work.pages.length-1
   )
  ));
 },[
  route?.params?.workId,
  route?.params?.readingPage,
  route?.params?.collection,
  route?.params?.query,
  route?.params?.resume,
  route?.params?.openRequest,
  loaded
 ]);

 const q=query.trim().toLowerCase();

 
 const collection=library.filter(w=>
  (author==='All'||w.author===author)&&
  (collectionType==='All'||
   (w.collection||'Christian')===collectionType)
 );
 

 const matches=useMemo(()=>{
  if(!q)return [];

  const found:{
   work:Work;page:number;excerpt:string
  }[]=[];

  for(const work of collection){
   const titleMatch=(
    work.author+' '+work.title
   ).toLowerCase().includes(q);

   if(titleMatch){
    found.push({
     work,page:0,
     excerpt:work.pages[0].slice(0,220)
    });
   }

   work.pages.forEach((text,i)=>{
    const at=text.toLowerCase().indexOf(q);
    if(at>=0&&!(titleMatch&&i===0)){
     found.push({
      work,page:i,
      excerpt:text.slice(
       Math.max(0,at-90),at+160
      ).replace(/\n+/g,' ')
     });
    }
   });
  }

  return found;
 },[q,author,collectionType]);

 const serif=Platform.OS==='ios'?'Georgia':'serif';

 const surface={
  backgroundColor:c.panel,
  borderRadius:22,padding:19,gap:10
 };

 function button(
  title:string,action:()=>void
 ){
  return <Pressable
   accessibilityRole="button"
   onPress={action}
   style={{
    backgroundColor:c.panel,
    padding:14,borderRadius:18
   }}>
   <Text style={{
    color:c.gold,fontWeight:'600',
    textAlign:'center'
   }}>{title}</Text>
  </Pressable>;
 }

 function open(work:Work,index?:number){
  setAutoPage(null);
  if(index===undefined&&!loaded){setNotice('Reading history is not available yet. Please try again.');return;}
  setSelected(work);setPageDirection(0);
  setPage(index??positions[work.id]??0);setNotice('');
 }

 React.useLayoutEffect(()=>{scrollReader.current?.scrollTo({y:0,animated:false});},[selected?.id,page]);
 function turnReadingPage(direction:-1|1){
  if(!selected)return;
  const next=page+direction;
  if(next<0||next>=selected.pages.length)return;
  setAutoPage(null);setPageDirection(direction);setPage(next);
 }
 if(selected){
  return <ScrollView {...edgeBack} ref={scrollReader}
   key={selected.id}
   style={{
    flex:1,backgroundColor:c.background
   }}
   contentContainerStyle={{
    padding:24,paddingBottom:40,gap:20,
    width:'100%',maxWidth:790,
    alignSelf:'center'
   }}>

   {button('‹ Return to library',()=>
    setSelected(null)
   )}

   <Text style={{
    color:c.gold,fontSize:12,letterSpacing:1
   }}>{selected.author.toUpperCase()}</Text>

   <Text style={{
    color:c.text,fontSize:28,fontFamily:serif
   }}>{selected.title}</Text>

   <Text style={{
    color:c.muted,lineHeight:22
   }}>{selected.edition}</Text>

   <Text style={{
    color:c.muted,fontSize:12,lineHeight:18
   }}>{selected.note}</Text>
   {!!selected.pageReferences?.[page]&&<Text selectable style={{color:c.gold,fontSize:14,lineHeight:20}}>{selected.pageReferences[page]}</Text>}

   <View style={{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between'
   }}>
    {button('A −',()=>changeFont(-1))}
    <Text style={{color:c.muted}}>
     Reading page {page+1} of
     {' '+selected.pages.length}
    </Text>
    {button('A +',()=>changeFont(1))}
   </View>

   <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:selected.pages.length,now:page+1}} style={{height:3,borderRadius:2,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:3,backgroundColor:c.gold,width:((page+1)/selected.pages.length*100)+'%'}}/></View>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{button(saved.some(x=>x.id===selected.id&&x.page===page)?'Remove bookmark':'Bookmark page',()=>void toggleSaved())}{button('Share citation',()=>void Share.share({message:historicalCitation(selected,page)}).catch(()=>{}))}</View>
   {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
   <Pressable accessibilityRole="switch" accessibilityState={{checked:continuous}} onPress={()=>{setContinuous(v=>!v);setAutoPage(null)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{continuous?'Continuous listening · On':'Continuous listening · Off'}</Text><Text style={{color:c.muted}}>Continue through this work while the reader is open.</Text></Pressable>
   <NarrationControl key={selected.id+':'+page} text={selected.pages[page]} label="Listen to this reading" voiceProfile="study" active={focused} autoPlay={continuous&&autoPage===selected.id+':'+page} onComplete={()=>{if(continuous&&focused&&page+1<selected.pages.length){setAutoPage(selected.id+':'+(page+1));setPageDirection(1);setPage(page+1);}else setAutoPage(null);}}/>
   <ChapterSwipeRow enabled={focused} chapterKey={selected.id+':'+page} onChapter={turnReadingPage} style={{minHeight:160}}><ReadingPageTransition pageKey={selected.id+':'+page} direction={pageDirection}><Text selectable style={{
    color:c.text,fontSize:font,
    lineHeight:font*1.65,fontFamily:serif
   }}>{selected.pages[page]}</Text></ReadingPageTransition></ChapterSwipeRow>

   <View style={{
    flexDirection:'row',
    justifyContent:'space-between'
   }}>
    {page>0&&button('‹ Previous',()=>
     turnReadingPage(-1)
    )}
    {page<selected.pages.length-1&&
     button('Next ›',()=>turnReadingPage(1))
    }
   </View>

   <Text style={{
    color:c.muted,fontSize:12,lineHeight:19
   }}>
    Swipe the text left or right to turn pages. Reading pages are generated for this app;
    they are not original chapter numbers.
   </Text>

   {button('Share passage and citation',()=>void Share.share({message:selected.pages[page].trim()+'\n\n— '+historicalCitation(selected,page)}).catch(()=>{}))}
   {button('Edition information',()=>
    SourceAlert.alert('Edition source',selected.source)
   )}
  </ScrollView>;
 }

 return <ScrollView
  style={{flex:1,backgroundColor:c.background}}
  keyboardShouldPersistTaps="handled"
  contentContainerStyle={{
   padding:d.space.edge,paddingBottom:d.space.xxl,gap:d.space.base,
   width:'100%',maxWidth:1050,
   alignSelf:'center'
  }}>

  <BrandSignature/>

  <Text accessibilityRole="header" style={{
   ...d.type.title,color:c.text
  }}>Ancient Library</Text>

  <Text style={{color:c.muted,lineHeight:23}}>
   Explore ancient Christian and Jewish literature.
   Historical texts available offline, with edition and source information.
  </Text>

  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
  <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{button(savedOnly?'Browse all works':'Saved pages · '+saved.length,()=>{setSavedOnly(v=>!v);setInput('');setQuery('')})}</View>
  {savedOnly?<View style={{gap:10}}>{saved.length?saved.map(m=>{const w=library.find(x=>x.id===m.id);return w?<Pressable key={m.id+':'+m.page} accessibilityRole="button" onPress={()=>open(w,m.page)} style={[surface,{flexDirection:'row',alignItems:'center'}]}><LibraryBookCover author={w.author} title={w.title} collection={w.collection} selection={selectedPassages.has(w.id)} width={54} compact/><View style={{flex:1,gap:5}}><Text style={{...d.type.section,color:c.text}}>{w.title}</Text><Text style={{color:c.muted}}>{w.author} · page {m.page+1}</Text></View></Pressable>:null}):<Text style={{color:c.muted}}>Bookmark a reading page to find it here.</Text>}</View>:<>
  <View style={surface}>
   <TextInput
    value={input}
    onChangeText={setInput}
    accessibilityLabel="Search ancient writings"
    placeholder="Search authors, works or passages"
    placeholderTextColor={c.muted}
    returnKeyType="search"
    onSubmitEditing={()=>{
     setQuery(input);setLimit(25);
    }}
    style={{
     color:c.text,fontSize:16,padding:14,
     backgroundColor:c.background,
     borderRadius:16
    }}/>

   {button('Search ancient writings',()=>{
    setQuery(input);setLimit(25);
   })}

   {q&&button('Clear search',()=>{
    setInput('');setQuery('');
   })}
  </View>

  
  <View style={{
   flexDirection:'row',
   flexWrap:'wrap',gap:8
  }}>
   {['All','Christian','Jewish'].map(x=>
    <Pressable key={x}
     accessibilityRole="button"
     onPress={()=>{
      setCollectionType(x);
      setAuthor('All');
      setLimit(25);
     }}
     style={{
      padding:12,borderRadius:d.radius.pill,borderWidth:1,borderColor:c.border,
      backgroundColor:
       collectionType===x?c.gold:c.panel
     }}>
     <Text style={{
      color:collectionType===x?c.inverse:c.text,
      fontSize:14
     }}>{x}</Text>
    </Pressable>
   )}
  </View>

  <Pressable accessibilityRole="button" accessibilityState={{expanded:authorMenu}} onPress={()=>setAuthorMenu(v=>!v)} style={{minHeight:44,paddingVertical:10,borderBottomWidth:1,borderColor:c.border,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.text,fontWeight:'600',flex:1}}>{author==='All'?'All authors':author}</Text><Text style={{color:c.gold}}>{authorMenu?'−':'⌄'}</Text></Pressable>
  {authorMenu&&<View style={{gap:4}}>{['All',...authors.filter(a=>library.some(w=>w.author===a&&(collectionType==='All'||(w.collection||'Christian')===collectionType)))].map(a=><Pressable key={a} accessibilityRole="button" accessibilityState={{selected:author===a}} onPress={()=>{setAuthor(a);setLimit(25);setAuthorMenu(false)}} style={{minHeight:44,padding:12,borderRadius:10,backgroundColor:a===author?c.raised:c.panel}}><Text style={{color:c.text}}>{a==='All'?'All authors':a}</Text></Pressable>)}</View>}

  <Text style={{color:c.gold,fontSize:12}}>
   {q
    ?matches.length+' matching reading pages'
    :collection.length+' collected works'}
  </Text>

  {q?<>
   {matches.slice(0,limit).map((m,i)=>
    <Pressable
     key={m.work.id+'-'+m.page+'-'+i}
     style={surface}
     onPress={()=>open(m.work,m.page)}>
     <Text style={{
      color:c.gold,fontSize:12
     }}>{m.work.author}</Text>
     <Text style={{
      ...d.type.section,color:c.text
     }}>{m.work.title}</Text>
     <Text style={{
      color:c.muted,lineHeight:23
     }}>{m.excerpt}</Text>
     <Text style={{color:c.gold}}>
      Read passage ›
     </Text>
    </Pressable>
   )}

   {!matches.length&&
    <Text style={{color:c.muted}}>
     No exact matches in the installed works.
     Try another word or author.
    </Text>
   }

   {matches.length>limit&&button(
    'More results',()=>setLimit(limit+25)
   )}
  </>:<View onLayout={e=>setShelfWidth(e.nativeEvent.layout.width)} style={{
   flexDirection:'row',
   flexWrap:'wrap',gap:12
  }}>
   {collection.map(work=>
    <Pressable key={work.id}
     accessibilityRole="button"
     onPress={()=>open(work)}
     style={[
      surface,{
       width:columns===1?'100%':cardWidth,minWidth:0,
       minHeight:100,borderBottomWidth:columns===1?StyleSheet.hairlineWidth:0,borderColor:c.border,padding:columns===1?d.space.sm:d.space.md,backgroundColor:'transparent',flexDirection:columns===1?'row':'column',alignItems:columns===1?'center':'stretch'
      }
     ]}>
     <View style={{alignItems:'center'}}><LibraryBookCover author={work.author} title={work.title} collection={work.collection} selection={selectedPassages.has(work.id)} width={columns===1?62:Math.min(190,Math.max(90,cardWidth-26))} compact={columns===1}/></View><View style={{flex:columns===1?1:undefined,gap:5}}><Text style={{
      color:c.gold,fontSize:12
     }}>{work.author}</Text>
     <Text style={{
      color:c.text,fontSize:21,
      lineHeight:29,fontFamily:serif
     }}>{work.title}</Text>
     <Text style={{color:c.muted,fontSize:12}}>
      {selectedPassages.has(work.id)?'Selected passage':'Collected text'} · {positions[work.id]!==undefined?'Continue · page '+(positions[work.id]+1):'Read ›'}
     </Text></View>
    </Pressable>
   )}
  </View>}

  </>}
  <View style={surface}>
   <Text style={{color:c.gold}}>
    COLLECTION SOURCES
   </Text>
   <Text style={{
    color:c.muted,lineHeight:20,fontSize:13
   }}>
    Christian and Jewish historical literature in digital editions. Attribution, edition information and original source links are retained for each work.
   </Text>

   {button('Edition archive',()=>
    void Linking.openURL(
     'https://www.tertullian.org/fathers2/'
    ).catch(()=>{})
   )}
  </View>

 </ScrollView>;
}
