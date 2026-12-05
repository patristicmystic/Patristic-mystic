import {BrandSignature} from '../components/BrandIdentity';
import BiblePassagePicker from '../components/BiblePassagePicker';
import GreekStudyVerse from '../components/GreekStudyVerse';
import {Platform as ReadingPlatform} from 'react-native';
import TVTStudio from './TVTStudio';
import AsyncStorage from '@react-native-async-storage/async-storage';

import React,{useState} from 'react';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import {useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {useAppearance} from '../theme/Appearance';
import {Page,S} from './MinistryScreens';
import corpus from '../data/scriptureLibrary.json';

type Books = Record<string,Record<string,string[][]>>;
const library = corpus as unknown as Record<string,Books>;

const names:Record<string,string> = {
gen:'Genesis',exo:'Exodus',exod:'Exodus',lev:'Leviticus',
num:'Numbers',deu:'Deuteronomy',deut:'Deuteronomy',
jos:'Joshua',josh:'Joshua',jdt:'Judith',
psa:'Psalms',ps:'Psalms',pro:'Proverbs',prov:'Proverbs',
wis:'Wisdom',sir:'Sirach',tob:'Tobit',isa:'Isaiah',
mat:'Matthew',matt:'Matthew',mar:'Mark',mark:'Mark',mrk:'Mark',
luk:'Luke',luke:'Luke',joh:'John',john:'John',jhn:'John',
act:'Acts',acts:'Acts',rom:'Romans',gal:'Galatians',
eph:'Ephesians',heb:'Hebrews',rev:'Revelation'
};


Object.assign(names,{
  rut:'Ruth','1sa':'1 Samuel','2sa':'2 Samuel',
  '1ki':'1 Kings','2ki':'2 Kings',
  '1ch':'1 Chronicles','2ch':'2 Chronicles',
  ezr:'Ezra',neh:'Nehemiah',est:'Esther',
  job:'Job',ecc:'Ecclesiastes',sng:'Song of Songs',
  lam:'Lamentations',bar:'Baruch',ezk:'Ezekiel',
  dan:'Daniel',hos:'Hosea',jol:'Joel',amo:'Amos',
  oba:'Obadiah',jon:'Jonah',mic:'Micah',
  nam:'Nahum',hab:'Habakkuk',zep:'Zephaniah',
  hag:'Haggai',zec:'Zechariah',mal:'Malachi',
  '1ma':'1 Maccabees','2ma':'2 Maccabees',
  '3ma':'3 Maccabees','4ma':'4 Maccabees',
  '1es':'1 Esdras','2es':'2 Esdras',
  man:'Prayer of Manasseh',oda:'Odes',
  ps2:'Psalm 151',sus:'Susanna',
  bel:'Bel and the Dragon',dag:'Greek Daniel',
  esg:'Greek Esther',s3y:'Song of the Three',
  '1co':'1 Corinthians','2co':'2 Corinthians',
  php:'Philippians',col:'Colossians',
  '1th':'1 Thessalonians','2th':'2 Thessalonians',
  '1ti':'1 Timothy','2ti':'2 Timothy',
  tit:'Titus',phm:'Philemon',jas:'James',
  '1pe':'1 Peter','2pe':'2 Peter',
  '1jn':'1 John','2jn':'2 John','3jn':'3 John',
  jud:'Jude',jer:'Jeremiah',jdg:'Judges'
});
const bookmarkKey='pm.scripture.bookmarks.v1';
type VerseRef={edition:string;book:string;chapter:string;number:string;text:string};
const normalize=(t:string)=>t.normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/ς/g,'σ');
const title=(b:string)=>names[b.toLowerCase()]||b;

export default function BibleLibraryScreen({route}:any){
 const [edition,setEdition]=useState('Brenton');
 const [book,setBook]=useState(Object.keys(library.Brenton)[0]);
 const [chapter,setChapter]=useState('1');
 const [query,setQuery]=useState('');
 const [selecting,setSelecting]=useState(false);
 const [size,setSize]=useState(20);
 const [authorStudio,setAuthorStudio]=useState(false);
 const [toolsOpen,setToolsOpen]=useState(false);
 const [focusReading,setFocusReading]=useState(false);

 const {width}=useWindowDimensions();
 const {colors:c}=useAppearance();
 const [parallel,setParallel]=useState(false);
 const [word,setWord]=useState('');
 const [results,setResults]=useState<VerseRef[]>([]);
 const [searched,setSearched]=useState(false);
 const [saved,setSaved]=useState<VerseRef[]>([]);
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 const [showSaved,setShowSaved]=useState(false);
 const [notice,setNotice]=useState('');

 React.useEffect(()=>{
  AsyncStorage.getItem(bookmarkKey).then(value=>{
   setSaved(value?JSON.parse(value):[]);
   setReady(true);
  }).catch(()=>setNotice('Unable to load bookmarks.'));
 },[]);

 function searchText(){
  const term=normalize(word.trim());
  if(!term)return;
  const found:VerseRef[]=[];
  outer: for(const [b,chs] of Object.entries(library[edition])){
   for(const [c,rows] of Object.entries(chs)){
    for(const [number,text] of rows){
     if(normalize(text).includes(term)){
      found.push({edition,book:b,chapter:c,number,text});
      if(found.length>=60)break outer;
     }
    }
   }
  }
  setResults(found);setSearched(true);
 }

 function openVerse(r:VerseRef){
  setEdition(r.edition);setBook(r.book);
  setChapter(r.chapter);setSelecting(false);
  setResults([]);setSearched(false);setShowSaved(false);
 }

 const refKey=(r:VerseRef)=>[r.edition,r.book,r.chapter,r.number].join(':');

 async function toggleBookmark(r:VerseRef){
  if(!ready||busy)return;
  setBusy(true);
  const next=saved.some(x=>refKey(x)===refKey(r))
   ?saved.filter(x=>refKey(x)!==refKey(r)):[...saved,r];
  try{
   await AsyncStorage.setItem(bookmarkKey,JSON.stringify(next));
   setSaved(next);setNotice('Bookmarks updated.');
  }catch{setNotice('Unable to save bookmark.');}
  finally{setBusy(false);}
 }


 
 const requested=route?.params?.studyReference;

 React.useEffect(()=>{
  if(!requested)return;

  
const ed=typeof requested.edition==='string'&&
 Object.prototype.hasOwnProperty.call(library,requested.edition)
 ?requested.edition:'KJV Reference';

  const aliases:Record<string,string[]> = {
   JHN:['JHN','JOH','JOHN'],
   LUK:['LUK','LUKE'],
   ROM:['ROM','ROMANS'],
   GAL:['GAL','GALATIANS'],
   '2CO':['2CO','2COR'],
   '1JN':['1JN','1JO'],
   '1PE':['1PE','1PET'],
   '2PE':['2PE','2PET']
  };

  const codes=aliases[requested.book]||[requested.book];

  const match=Object.keys(library[ed]).find(
   k=>codes.includes(k.toUpperCase())
  );

  if(!match||!library[ed][match][requested.chapter]){
   setNotice('Requested chapter unavailable.');
   return;
  }

  setEdition(ed);
  setBook(match);
  setChapter(requested.chapter);
  setSelecting(false);
  setAuthorStudio(false);
  setResults([]);
  setSearched(false);
  setShowSaved(false);
  setQuery('');
  setNotice('');
 },[requested]);

 
 React.useEffect(()=>{
  if(selecting||authorStudio)return;

  AsyncStorage.setItem(
   'pm.reading.progress.v1',
   JSON.stringify({
    edition,book,chapter,
    label:title(book)+' '+chapter
   })
  ).catch(()=>{});
 },[edition,book,chapter,selecting,authorStudio]);

 const books=library[edition];
 const chapters=Object.keys(books[book]||{});
 const verses=books[book]?.[chapter]||[];
 const index=chapters.indexOf(chapter);
 const other=edition==='Brenton'?'Greek LXX':
  edition==='Greek LXX'?'Brenton':
  edition==='Greek NT'?'KJV Reference':
  library['Greek LXX'][book]?'Greek LXX':'Greek NT';

 const otherBook=Object.keys(library[other]).find(
  b=>b.toLowerCase()===book.toLowerCase()
 );
 const comparison=otherBook
  ?library[other][otherBook]?.[chapter]||[]:[];


 function changeEdition(e:string){
   setEdition(e);setResults([]);setSearched(false);
   const b=Object.keys(library[e])[0];
   setBook(b);
   setChapter(Object.keys(library[e][b])[0]);
   setSelecting(true);
   setQuery('');
 }

 
 if(authorStudio)return <TVTStudio
  books={Object.keys(library['Greek NT']).map(code=>({
   code,label:title(code),
   chapters:Object.keys(library['Greek NT'][code])
  }))}
  onClose={()=>setAuthorStudio(false)}/>;

 return <Page key={edition+book+chapter}>
  {!focusReading&&<BrandSignature subtitle="Scripture library"/>}
  <View style={{flexDirection:"row",alignItems:"center",gap:8,justifyContent:"space-between"}}>
   <Text style={[focusReading?S.heading:S.title,{flex:1}]}>{focusReading?title(book)+" "+chapter:"The Sacred Scriptures"}</Text>
   <Pressable accessibilityRole="button" accessibilityState={{selected:focusReading}} onPress={()=>{setFocusReading(v=>!v);setToolsOpen(false);setSelecting(false);setParallel(false);}} style={S.chip}><Text style={S.muted}>{focusReading?"Exit focus":"Focus"}</Text></Pressable>
  </View>
  {!focusReading&&<>
 <Pressable accessibilityRole="button" accessibilityState={{expanded:toolsOpen}} style={S.chip} onPress={()=>setToolsOpen(v=>!v)}>
  <Text style={S.body}>{toolsOpen?'Hide study tools':'Study tools · Search, Greek, bookmarks'}  {toolsOpen?'▴':'▾'}</Text>
 </Pressable>
 {toolsOpen&&<>
 <Pressable style={[S.card,{borderColor:'#dbb578'}]}
  onPress={()=>setAuthorStudio(true)}>
  <Text style={S.eyebrow}>TORN VEIL TRANSLATION</Text>
  <Text style={S.heading}>TVT Author Studio ›</Text>
  <Text style={S.muted}>
   New Testament translation and revision workspace
  </Text>
 </Pressable>

  <View style={S.card}>
   <Text style={S.eyebrow}>SCRIPTURE RESEARCH</Text>
   <TextInput style={S.input} value={word}
    onChangeText={setWord}
    onSubmitEditing={searchText}
    placeholder="Search the selected edition"
    placeholderTextColor="#b8a88f"/>
   <Pressable style={S.button} onPress={searchText}>
    <Text style={S.buttonText}>Search Scripture</Text>
   </Pressable>
   <Pressable style={S.card}
    onPress={()=>setParallel(!parallel)}>
    <Text style={S.body}>
     {parallel?'Hide comparison':'Compare Greek and English'}
    </Text>
   </Pressable>
   <Pressable style={S.card}
    onPress={()=>setShowSaved(!showSaved)}>
    <Text style={S.body}>Saved verses ({saved.length})</Text>
   </Pressable>
   {showSaved&&saved.map(r=>
    <Pressable key={refKey(r)} style={S.card}
     onPress={()=>openVerse(r)}>
     <Text style={S.heading}>
      {title(r.book)} {r.chapter}:{r.number}
     </Text>
     <Text style={S.muted}>{r.edition}</Text>
     <Text style={S.body}>{r.text}</Text>
    </Pressable>)}
   {searched&&<Text style={S.muted}>
    {results.length} results{results.length===60?' (first 60)':''}
   </Text>}
   {searched&&results.map((r,i)=>
    <Pressable key={refKey(r)+i} style={S.card}
     onPress={()=>openVerse(r)}>
     <Text style={S.heading}>
      {title(r.book)} {r.chapter}:{r.number}
     </Text>
     <Text style={S.body}>{r.text}</Text>
    </Pressable>)}
  </View>
  <View style={{flexDirection:'row',gap:8,alignItems:'center',flexWrap:'wrap'}}>
   <Text style={S.muted}>Reading size</Text>
   <Pressable accessibilityRole="button" accessibilityLabel="Decrease reading font size" style={S.chip} onPress={()=>setSize(Math.max(16,size-2))}>
    <Text style={S.body}>A−</Text>
   </Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel="Increase reading font size" style={S.chip} onPress={()=>setSize(Math.min(32,size+2))}>
    <Text style={S.body}>A+</Text>
   </Pressable>
  </View>
  </>}
  {notice!==''&&<Text style={S.muted}>{notice}</Text>}

  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {Object.keys(library).map(e=>
    <Pressable key={e} accessibilityRole="button"
      onPress={()=>changeEdition(e)}
      accessibilityState={{selected:edition===e}} style={[S.chip,edition===e&&{backgroundColor:c.gold,borderColor:c.gold}]}>
     <Text style={edition===e?S.buttonText:S.body}>{e}</Text>
    </Pressable>)}
  </View>

  <Pressable onPress={()=>setSelecting(!selecting)} accessibilityRole="button" accessibilityState={{expanded:selecting}} style={[S.card,{padding:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}]}>
   <Text style={S.heading}>{title(book)} {chapter} ▾</Text>
   <Text style={S.muted}>Choose passage</Text>
  </Pressable>

  {selecting&&<BiblePassagePicker edition={edition} book={book} chapter={chapter} onClose={()=>setSelecting(false)} onSelect={(nextBook:string,nextChapter:string,nextEdition:string)=>{setEdition(nextEdition||edition);setBook(nextBook);setChapter(nextChapter);setSelecting(false);setResults([]);setSearched(false);}} />}

  </>}
  {parallel&&!focusReading&&<Text style={S.muted}>
   Chapter comparison. Verse numbering and textual
   divisions may differ between editions.
  </Text>}
  <View style={{flexDirection:parallel&&width>=760?'row':'column',gap:16,width:'100%',maxWidth:parallel?1100:760,alignSelf:'center'}}>
   <View style={[S.card,{flex:1,paddingHorizontal:focusReading?4:width>=760?32:18,gap:14},focusReading&&{backgroundColor:c.background,borderWidth:0,paddingVertical:6}]}>
    <Text style={S.eyebrow}>{edition}</Text>
    {!focusReading&&<Text style={S.heading}>{title(book)} {chapter}</Text>}
    {verses.map(([number,text],i)=>{
     const r={edition,book,chapter,number,text};
     const marked=saved.some(x=>refKey(x)===refKey(r));
     return <View key={number+i}
      style={{flexDirection:'row',gap:10,alignItems:'flex-start'}}>
      <GreekStudyVerse TextComponent={Text} text={text} edition={edition} book={book} chapter={chapter} verseNumber={number} selectable style={{flex:1,fontFamily:ReadingPlatform.OS==='ios'?'Georgia':'serif',
       color:'#f0e4d1',fontSize:size,lineHeight:size*1.72}}>
       <Text style={{color:'#dbb578',fontSize:13}}>{number}  </Text>
       {text}
      </GreekStudyVerse>
      <Pressable accessibilityRole="button"
       accessibilityLabel={marked?'Remove bookmark':'Bookmark verse '+number}
       disabled={!ready||busy} onPress={()=>void toggleBookmark(r)}
       style={{minWidth:44,minHeight:44,justifyContent:'center',alignItems:'center',padding:8,opacity:focusReading&&!marked?.45:1}}>
       <Svg width={20} height={23} viewBox="0 0 24 24"><Path d="M6 3H18V21L12 17L6 21Z" stroke={c.gold} strokeWidth={1.5} strokeLinejoin="round" fill={marked?c.gold:'none'}/></Svg>
      </Pressable>
     </View>
    })}
   </View>
   {parallel&&<View style={[S.card,{flex:1,paddingHorizontal:width>=760?32:18,gap:14}]}>
    <Text style={S.eyebrow}>{other}</Text>
    <Text style={S.title}>{title(book)} {chapter}</Text>
    {comparison.length===0&&<Text style={S.muted}>
     No matching chapter identifier in this edition.
    </Text>}
    {comparison.map(([number,text],i)=>
     <Text key={number+i} selectable style={{fontFamily:ReadingPlatform.OS==='ios'?'Georgia':'serif',
      color:'#f0e4d1',fontSize:size,lineHeight:size*1.72}}>
      <Text style={{color:'#dbb578',fontSize:13}}>{number}  </Text>
      {text}
     </Text>)}
   </View>}
  </View>

  <View style={{flexDirection:'row',justifyContent:'space-between'}}>
   <Pressable disabled={index<=0} style={[S.card,{opacity:index<=0?.4:1}]}
    onPress={()=>setChapter(chapters[index-1])}>
    <Text style={S.body}>‹ Previous</Text>
   </Pressable>
   <Pressable disabled={index>=chapters.length-1}
    style={[S.card,{opacity:index>=chapters.length-1?.4:1}]}
    onPress={()=>setChapter(chapters[index+1])}>
    <Text style={S.body}>Next ›</Text>
   </Pressable>
  </View>

  <Text style={S.muted}>Source: eBible.org. Verse-text imports omit some original formatting and apparatus. Edition numbering requires verification.</Text>
  <Text style={S.muted}>SBLGNT © 2010 Society of Biblical Literature and Logos Bible Software. CC BY 4.0. https://creativecommons.org/licenses/by/4.0/</Text>
  <Text style={S.muted}>Torn Veil Translation — awaiting authorized manuscript import.</Text>
 </Page>
}
