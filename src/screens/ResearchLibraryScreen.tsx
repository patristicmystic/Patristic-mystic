
import React,{useState,useMemo} from 'react';
import {
 View,Text,TextInput,Pressable,
 ScrollView,Platform,Linking
} from 'react-native';
import {useAppearance} from '../theme/Appearance';

type Entry={
 lemma?:string;
 translit?:string;
 xlit?:string;
 pron?:string;
 strongs_def?:string;
 kjv_def?:string;
 derivation?:string;
};

const greek:Record<string,Entry>=
 require('../data/strongs-greek.json');

const hebrew:Record<string,Entry>=
 require('../data/strongs-hebrew.json');

const topics=[
 ['Theosis',
 'Participation by grace in divine life without becoming God by essence.',
 '2 Peter 1:4; Athanasius, On the Incarnation 54.3',
 '2PE','1'],
 ['Sonship',
 'Adoption through Christ and the Holy Spirit, with the inheritance of God’s children.',
 'Romans 8:14–23; Galatians 4:4–7',
 'ROM','8'],
 ['Union with God',
 'Communion with God through Christ in the Holy Spirit.',
 'John 17:20–26; 1 Corinthians 6:17',
 'JHN','17'],
 ['Recapitulation',
 'The summing up of humanity and creation in Christ, developed especially by Irenaeus.',
 'Ephesians 1:10; Against Heresies III.18',
 'EPH','1'],
 ['Logos',
 'In John’s prologue, the eternal Word is with God, is God and becomes flesh.',
 'John 1:1–18','JHN','1'],
 ['Incarnation',
 'The eternal Son assumes human nature without ceasing to be divine.',
 'John 1:14; Philippians 2:6–11',
 'JHN','1'],
 ['Trinity',
 'The Christian confession of one God in three distinct persons: Father, Son and Holy Spirit.',
 'Matthew 28:19; Nicene-Constantinopolitan Creed',
 'MAT','28'],
 ['Grace',
 'God’s gracious favor and gift. Christian traditions differ in their accounts of grace and human participation.',
 'Ephesians 2:8–10; Romans 5',
 'EPH','2'],
 ['Temple',
 'A sanctuary associated with divine presence, priesthood and worship. The New Testament applies temple imagery to Christ and his people.',
 'John 2:19–21; 1 Corinthians 3:16',
 'JHN','2'],
 ['Hypostasis',
 'An underlying reality or subsistence. In mature Trinitarian terminology, a distinct person.',
 'Hebrews 1:3; fourth-century Trinitarian debates',
 'HEB','1'],
 ['Eucharist',
 'Christian thanksgiving and communion in the bread and cup instituted by Christ.',
 '1 Corinthians 10:16–17; 11:23–26',
 '1CO','10'],
 ['Hesychasm',
 'An Eastern Christian tradition of stillness, watchfulness and prayer, especially associated with the Jesus Prayer.',
 'Luke 18:13; Gregory Palamas, Triads',
 'LUK','18']
];


const subjectLinks:Record<string,{
 aliases:string[];
 ids:string[];
}>={
 'Theosis':{
 aliases:['deification','divine participation','divine nature'],
 ids:['G2304','G2844','H430','H6754']
 },
 'Sonship':{
 aliases:['adoption','huiothesia','sons of god','inheritance'],
 ids:['G5206','G5207','G2818','H1121']
 },
 'Union with God':{
 aliases:['communion','participation','koinonia','abiding'],
 ids:['G2842','G3306','H1692']
 },
 'Recapitulation':{
 aliases:['restoration','anakephalaioo'],
 ids:['G346','G605']
 },
 'Logos':{
 aliases:['word','dabar','rhema'],
 ids:['G3056','G4487','H1697']
 },
 'Incarnation':{
 aliases:['became flesh','embodiment'],
 ids:['G4561','G1096','H1320']
 },
 'Trinity':{
 aliases:['triune','father son holy spirit'],
 ids:['G2316','G3962','G5207','G4151','H430','H7307']
 },
 'Grace':{
 aliases:['favor','favour','charis','chen','chesed'],
 ids:['G5485','H2580','H2617']
 },
 'Temple':{
 aliases:['sanctuary','naos','hieron','dwelling'],
 ids:['G3485','G2411','G2732','H1964','H4720']
 },
 'Hypostasis':{
 aliases:['person','subsistence','substance'],
 ids:['G5287']
 },
 'Eucharist':{
 aliases:['thanksgiving','communion','lords supper'],
 ids:['G2169','G2842','H8426']
 },
 'Hesychasm':{
 aliases:['stillness','contemplation','watchfulness'],
 ids:['G2271','G4335','H8605']
 },
 'Peace':{
 aliases:['shalom','eirene','wholeness'],
 ids:['G1515','H7965']
 },
 'Faith':{
 aliases:['pistis','emunah','belief','faithfulness'],
 ids:['G4102','G4100','H530','H539']
 },
 'Love':{
 aliases:['agape','ahavah','charity'],
 ids:['G26','G25','H157','H160']
 },
 'Glory':{
 aliases:['doxa','kavod','kabod'],
 ids:['G1391','H3519']
 },
 'Salvation':{
 aliases:['soteria','deliverance','yeshuah'],
 ids:['G4991','G4982','H3444','H3467']
 },
 'Holy Spirit':{
 aliases:['pneuma','ruach','breath','spirit'],
 ids:['G4151','G40','H7307','H6944']
 },
 'Covenant':{
 aliases:['berit','diatheke','testament'],
 ids:['G1242','H1285']
 },
 'Eternal Life':{
 aliases:['zoe','immortality','life'],
 ids:['G2222','G166','G110','H2416']
 }
};


topics.push(
 ['Peace',
 'Biblical peace encompasses well-being, reconciliation and harmony. Its precise sense depends on context.',
 'Numbers 6:24–26; John 14:27; Ephesians 2:14–18',
 'EPH','2'],
 ['Faith',
 'Trust, belief and faithfulness are related biblical concepts. Paul connects faith with righteousness and life in Christ.',
 'Genesis 15:6; Romans 4; Galatians 2:16',
 'ROM','4'],
 ['Love',
 'Christian love is grounded in God’s character and expressed toward God and neighbor.',
 'Deuteronomy 6:5; John 15; 1 John 4',
 '1JN','4'],
 ['Glory',
 'Biblical glory encompasses honor and divine self-manifestation. Paul connects glory with transformation in Christ.',
 'Exodus 33–34; John 17; 2 Corinthians 3:18',
 '2CO','3'],
 ['Salvation',
 'Deliverance from sin and death through Christ. Christian traditions articulate its dimensions in differing ways.',
 'Romans 5–8; Ephesians 2:8–10',
 'ROM','8'],
 ['Holy Spirit',
 'The Holy Spirit gives life, sanctifies believers and bears witness to their adoption in Christ.',
 'John 14–16; Romans 8; Basil, On the Holy Spirit',
 'ROM','8'],
 ['Covenant',
 'A binding relationship established through promises and obligations. Scripture presents distinct covenants within salvation history.',
 'Genesis 15; Jeremiah 31; Hebrews 8',
 'HEB','8'],
 ['Eternal Life',
 'Life of the coming age, received through Christ and associated with resurrection and knowing God.',
 'John 17:3; Romans 6:23; 1 Corinthians 15',
 'JHN','17']
);

const aliases:Record<string,string>={
 logos:'G3056',
 charis:'G5485',
 shalom:'H7965',
 agape:'G26',
 ruach:'H7307',
 pneuma:'G4151',
 huiothesia:'G5206',
 koinonia:'G2842'
};

function norm(s:string){
 return s.normalize('NFD')
 .replace(/[\u0300-\u036f\u0591-\u05c7]/g,'')
 .toLowerCase()
 .replace(/[ʼ’']/g,'').trim();
}

export default function ResearchLibraryScreen(
 {navigation}:any
){
 const {colors:c}=useAppearance();

 const [input,setInput]=useState('');
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('All');
 const [limit,setLimit]=useState(20);
 const [expanded,setExpanded]=useState('');

 const index=useMemo(()=>[
  ...Object.entries(greek),
  ...Object.entries(hebrew)
 ].map(([id,e])=>({
  id,e,
  key:norm([
   id,e.lemma,e.translit,e.xlit,
   e.strongs_def,e.kjv_def
  ].filter(Boolean).join(' '))
 })),[]);

 const q=norm(query);
 const exact=(aliases[q]||
  q.replace(/^([gh])0+/,'$1')).toUpperCase();


 const matchedSubjects=Object.entries(subjectLinks)
  .filter(([title,subject])=>{
   if(!q)return false;

   if([title,...subject.aliases]
    .some(x=>norm(x)===q))return true;

   if(subject.ids.includes(exact))return true;

   return subject.ids.some(id=>{
    const entry=greek[id]||hebrew[id];
    return entry&&[
     entry.lemma,entry.translit,entry.xlit
    ].filter(Boolean).some(v=>norm(v||'')===q);
   });
  });

 const related=new Set(
  matchedSubjects.flatMap(([,v])=>v.ids)
 );

 const subjectNames=new Set(
  matchedSubjects.map(([name])=>name)
 );

 const allResults=useMemo(()=>{
  if(!q)return [];

  return index.filter(x=>
   x.id===exact||
   related.has(x.id)||
   x.key.includes(q)
  ).sort((a,b)=>{
   const rank=(x:typeof a)=>
    x.id===exact?0:
    norm(x.e.lemma||'')===q?1:
    norm(x.e.translit||x.e.xlit||'')===q?2:
    related.has(x.id)?3:4;

   return rank(a)-rank(b);
  });
 },[index,q,exact]);

 const greekResults=allResults.filter(
  x=>x.id.startsWith('G')
 );

 const hebrewResults=allResults.filter(
  x=>x.id.startsWith('H')
 );

 const allArticles=topics.filter(t=>
  !q||subjectNames.has(t[0])||
  norm(t.join(' ')).includes(q)
 );

 const articles=
  category==='All'||category==='Theology'
   ?allArticles:[];

 const results=
  category==='Greek'?greekResults:
  category==='Hebrew'?hebrewResults:
  category==='Theology'?[]:
  Array.from({
   length:Math.max(
    greekResults.length,hebrewResults.length
   )
  },(_,i)=>[
   greekResults[i],hebrewResults[i]
  ]).flat().filter(Boolean);

 const counts:Record<string,number>={
  All:allResults.length+allArticles.length,
  Greek:greekResults.length,
  Hebrew:hebrewResults.length,
  Theology:allArticles.length
 };

 const serif=Platform.OS==='ios'?'Georgia':'serif';

 const surface={
  backgroundColor:c.panel,
  borderRadius:24,padding:20,gap:12
 };

 function button(label:string,action:()=>void){
  return <Pressable
   accessibilityRole="button"
   onPress={action}
   style={{
    backgroundColor:c.panel,
    borderRadius:20,padding:15,
    alignItems:'center'
   }}>
   <Text style={{
    color:c.gold,fontWeight:'600'
   }}>{label}</Text>
  </Pressable>;
 }

 function search(){
  setQuery(input.trim());
  setLimit(20);
  setExpanded('');
 }

 return <ScrollView
  style={{flex:1,backgroundColor:c.background}}
  contentContainerStyle={{
   padding:20,paddingBottom:40,gap:16,
   width:'100%',maxWidth:1050,alignSelf:'center'
  }}
  keyboardShouldPersistTaps="handled">

  <Text style={{
   color:c.gold,fontSize:11,letterSpacing:2
  }}>PATRISTIC MYSTIC</Text>

  <Text style={{
   color:c.text,fontSize:38,fontFamily:serif
  }}>Research Library</Text>

  <Text style={{color:c.muted,lineHeight:22}}>
   Biblical languages, theology and ancient Christian wisdom.
  </Text>

  <View style={surface}>
   <TextInput
    value={input}
    onChangeText={setInput}
    onSubmitEditing={search}
    placeholder="Search a word or definition"
    placeholderTextColor={c.muted}
    returnKeyType="search"
    style={{
     color:c.text,fontSize:17,padding:14,
     backgroundColor:c.background,
     borderRadius:16
    }}/>
   {button('Search library',search)}
  </View>

  <View style={{
   flexDirection:'row',flexWrap:'wrap',gap:8
  }}>
   {['All','Greek','Hebrew','Theology'].map(x=>
    <Pressable key={x}
     accessibilityRole="button"
     accessibilityState={{selected:x===category}}
     onPress={()=>{
      setCategory(x);setLimit(20);
     }}
     style={{
      padding:13,borderRadius:20,
      backgroundColor:x===category?c.gold:c.panel
     }}>
     <Text style={{
      color:x===category?c.inverse:c.text
     }}>{x}{q?' ('+counts[x]+')':''}</Text>
    </Pressable>
   )}
  </View>

  {!q&&<>
   <Text style={{color:c.gold,fontSize:12}}>
    {index.length.toLocaleString()} dictionary records
   </Text>

   <View style={{
    flexDirection:'row',flexWrap:'wrap',gap:8
   }}>
    {['Logos','Charis','Shalom','Theosis',
      'Temple','Sonship'].map(x=>
     <Pressable key={x}
      onPress={()=>{
       setInput(x);setQuery(x);
       setCategory('All');setLimit(20);
      }}
      style={{
       backgroundColor:c.panel,
       padding:14,borderRadius:20
      }}>
      <Text style={{color:c.text}}>{x}</Text>
     </Pressable>
    )}
   </View>
  </>}

  
  {button('Browse Ancient Library',()=>
   navigation.navigate('AncientLibrary',{query:''})
  )}

  {(q||category==='Theology'?articles:articles.slice(0,4)).map(t=>
   <View key={t[0]} style={surface}>
    <Text style={{
     color:c.gold,fontSize:11,letterSpacing:1
    }}>THEOLOGY · EDITORIAL SUMMARY</Text>

    <Text style={{
     color:c.text,fontSize:26,fontFamily:serif
    }}>{t[0]}</Text>

    <Text selectable style={{
     color:c.text,fontSize:16,lineHeight:25
    }}>{t[1]}</Text>

    <Text style={{
     color:c.muted,lineHeight:22
    }}>{t[2]}</Text>

    {button('Read related Scripture',()=>
     navigation.navigate('BibleLibrary',{
      studyReference:{book:t[3],chapter:t[4]}
     })
    )}
   </View>
  )}

  
  {q&&matchedSubjects.length>0&&
   <View style={surface}>
    <Text style={{color:c.gold,fontSize:12}}>
     CONNECTED RESEARCH
    </Text>
    <Text style={{color:c.text,lineHeight:23}}>
     {matchedSubjects.map(([name])=>name).join(' · ')}
    </Text>
    <Text style={{color:c.muted,lineHeight:21}}>
     Related Greek and Hebrew concepts are
     included for comparison. They are not
     necessarily exact translation equivalents.
    </Text>
   </View>}

{q&&<Text style={{color:c.muted}}>
   {results.length} dictionary matches
  </Text>}

  {results.slice(0,limit).map(({id,e})=>
   <Pressable key={id} style={surface}
    onPress={()=>setExpanded(expanded===id?'':id)}>

    <Text style={{color:c.gold,fontSize:12}}>
     {id.startsWith('G')?'GREEK':'HEBREW / ARAMAIC'} · {id}
    </Text>

    <Text selectable style={{
     color:c.text,fontSize:32,fontFamily:serif
    }}>{e.lemma||id}</Text>

    <Text style={{color:c.gold,fontSize:17}}>
     {e.translit||e.xlit||''}
    </Text>

    <Text selectable style={{
     color:c.text,fontSize:16,lineHeight:25
    }}>{e.strongs_def||'Definition unavailable'}</Text>

    {expanded===id&&<>
     <Text style={{color:c.gold}}>DERIVATION</Text>
     <Text selectable style={{
      color:c.text,lineHeight:24
     }}>{e.derivation||'Not supplied'}</Text>

     <Text style={{color:c.gold}}>KJV RENDERINGS</Text>
     <Text selectable style={{
      color:c.text,lineHeight:24
     }}>{e.kjv_def||'Not supplied'}</Text>

     {e.pron&&<Text style={{color:c.muted}}>
      Pronunciation: {e.pron}
     </Text>}
    </>}

    <Text style={{color:c.gold,fontSize:12}}>
     
     {related.has(id)&&id!==exact
      ?'Related subject · ':''}
     {expanded===id?'Show less':'Explore word ›'}
    </Text>
   </Pressable>
  )}

  {results.length>limit&&button(
   'Load more results',()=>setLimit(limit+20)
  )}

  {q&&!articles.length&&!results.length&&
   <Text style={{color:c.muted}}>
    No matching entries in this category. Try another category, spelling or Strong's number. This subject may need further scholarly indexing.
   </Text>}

  <Text style={{color:c.gold,fontSize:12}}>
   MORE RESEARCH TOOLS
  </Text>

  
  {button('Search ancient Christian writings',()=>
   navigation.navigate('AncientLibrary',{
    query:query
   })
  )}

  {button('Search Scripture',()=>
   navigation.navigate('BibleLibrary')
  )}

  {button('Book and ministry research',()=>
   navigation.navigate('Search')
  )}

  <View style={surface}>
   <Text style={{
    color:c.muted,fontSize:12,lineHeight:19
   }}>
    Strong's historical dictionaries.
    Digital editions copyright Open Scriptures
    (2009–2010), CC BY-SA.
    Converted from JavaScript to JSON.
    The theological articles are separate
    editorial summaries.
   </Text>

   {button('Source and credits',()=>
    void Linking.openURL(
     'https://github.com/openscriptures/strongs'
    ).catch(()=>{})
   )}
  </View>
 </ScrollView>;
}
