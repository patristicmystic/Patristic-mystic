
import React,{useState} from 'react';
import {View,Text,TextInput,Pressable} from 'react-native';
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
mat:'Matthew',matt:'Matthew',mar:'Mark',mark:'Mark',
luk:'Luke',luke:'Luke',joh:'John',john:'John',
act:'Acts',acts:'Acts',rom:'Romans',gal:'Galatians',
eph:'Ephesians',heb:'Hebrews',rev:'Revelation'
};

const title=(b:string)=>names[b.toLowerCase()]||b;

export default function BibleLibraryScreen(){
 const [edition,setEdition]=useState('Brenton');
 const [book,setBook]=useState(Object.keys(library.Brenton)[0]);
 const [chapter,setChapter]=useState('1');
 const [query,setQuery]=useState('');
 const [selecting,setSelecting]=useState(true);
 const [size,setSize]=useState(20);

 const books=library[edition];
 const chapters=Object.keys(books[book]||{});
 const verses=books[book]?.[chapter]||[];
 const index=chapters.indexOf(chapter);

 function changeEdition(e:string){
   setEdition(e);
   const b=Object.keys(library[e])[0];
   setBook(b);
   setChapter(Object.keys(library[e][b])[0]);
   setSelecting(true);
   setQuery('');
 }

 return <Page key={edition+book+chapter}>
  <Text style={S.eyebrow}>PATRISTIC MYSTIC · SCRIPTURE</Text>
  <Text style={S.title}>The Sacred Scriptures</Text>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {Object.keys(library).map(e=>
    <Pressable key={e} accessibilityRole="button"
      onPress={()=>changeEdition(e)}
      style={[S.card,edition===e&&{borderColor:'#dbb578'}]}>
     <Text style={S.body}>{e}</Text>
    </Pressable>)}
  </View>

  <Pressable onPress={()=>setSelecting(!selecting)} style={S.card}>
   <Text style={S.heading}>{title(book)} {chapter} ▾</Text>
   <Text style={S.muted}>Choose book and chapter</Text>
  </Pressable>

  {selecting&&<>
   <TextInput style={S.input} value={query}
    onChangeText={setQuery}
    placeholder="Find a biblical book"
    placeholderTextColor="#b8a88f"/>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {Object.keys(books).filter(b=>
      (title(b)+' '+b).toLowerCase().includes(query.toLowerCase())
    ).map(b=>
     <Pressable key={b} style={[S.card,b===book&&{borderColor:'#dbb578'}]}
      onPress={()=>{setBook(b);setChapter(Object.keys(books[b])[0]);}}>
      <Text style={S.body}>{title(b)}</Text>
     </Pressable>)}
   </View>
   <Text style={S.eyebrow}>CHAPTER</Text>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {chapters.map(c=>
     <Pressable key={c} style={[S.card,c===chapter&&{borderColor:'#dbb578'}]}
      onPress={()=>{setChapter(c);setSelecting(false);}}>
      <Text style={S.body}>{c}</Text>
     </Pressable>)}
   </View>
  </>}

  <View style={{flexDirection:'row',gap:12}}>
   <Pressable style={S.card} onPress={()=>setSize(Math.max(16,size-2))}>
    <Text style={S.body}>A−</Text>
   </Pressable>
   <Pressable style={S.card} onPress={()=>setSize(Math.min(32,size+2))}>
    <Text style={S.body}>A+</Text>
   </Pressable>
  </View>

  <View style={S.card}>
   <Text style={S.title}>{title(book)} {chapter}</Text>
   {verses.map(([number,text],i)=>
    <Text key={number+i} selectable
     style={{fontFamily:'serif',color:'#f0e4d1',
      fontSize:size,lineHeight:size*1.65,marginVertical:5}}>
     <Text style={{color:'#dbb578',fontSize:13}}>{number}  </Text>
     {text}
    </Text>)}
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
