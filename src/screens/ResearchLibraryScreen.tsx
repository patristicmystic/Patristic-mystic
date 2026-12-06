import {findBookSections} from '../data/bookSearch';
import {bundledBook,privateDeviceBook,isCompleteBook} from '../data/bundledBook';
import {featuredTeachings} from '../data/featuredTeachings';
import {searchScripture,bibleBookName} from '../data/scriptureSearch';

import React,{useState,useMemo,useEffect,useLayoutEffect} from 'react';
import {useEdgeBack} from '../components/EdgeBack';
import {useIsFocused} from '@react-navigation/native';
import {
 View,Text,TextInput,Pressable,
 ScrollView,Platform,Linking
} from 'react-native';
import {useAppearance} from '../theme/Appearance';


type AncientWork={
 id:string;
 author:string;
 title:string;
 edition:string;
 collection?:string;
 pages:string[];
};

const ancientWorks:AncientWork[]=
 require('../data/ancient-library.json');


type BiblicalArticle={
 id:string;
 name:string;
 definitions:{
  source:string;
  text:string;
 }[];
 refs:string[];
};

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


// ENCYCLOPEDIA_EXPANSION_1
topics.push(...[["Justification", "God's declaration or establishment of righteousness. Christian traditions differ in their explanations of justification and its relationship to transformation.", "Romans 3:21–26; Romans 4; Galatians 2:16", "ROM", "3"], ["Sanctification", "Being set apart for God and transformed in holiness through the Holy Spirit.", "John 17:17–19; Romans 6:22; 1 Thessalonians 4:3", "JHN", "17"], ["Redemption", "Deliverance from bondage through God's saving action in Christ.", "Romans 3:24; Ephesians 1:7; Exodus 6:6", "EPH", "1"], ["Reconciliation", "The restoration of relationship between humanity and God through Christ.", "Romans 5:10–11; 2 Corinthians 5:18–21", "2CO", "5"], ["Repentance", "A turning from sin toward God involving a changed mind and direction of life.", "Mark 1:15; Acts 2:38; Ezekiel 18:30–32", "ACT", "2"], ["Forgiveness", "The remission of sins and release from guilt or indebtedness.", "Matthew 6:12–15; Ephesians 1:7; Psalm 102 LXX", "EPH", "1"], ["Resurrection", "God's raising of the dead. Christ's resurrection is foundational to Christian salvation and hope.", "1 Corinthians 15; Romans 6:4–11", "1CO", "15"], ["Immortality", "Freedom from death. Paul describes immortality as something mortal humanity puts on in resurrection.", "1 Corinthians 15:53–54; 1 Timothy 6:16", "1CO", "15"], ["New Creation", "The renewal of humanity and creation through Christ, anticipating the restoration of all things.", "2 Corinthians 5:17; Galatians 6:15; Revelation 21", "2CO", "5"], ["Image of God", "Humanity's creation according to God's image. The New Testament identifies Christ as God's image and speaks of renewal according to that image.", "Genesis 1:26–27; Colossians 1:15; 3:10", "GEN", "1"], ["Priesthood", "The ministry of priestly service before God. Hebrews presents Christ as high priest, while 1 Peter describes believers as a holy priesthood.", "Exodus 19:6; Hebrews 4:14–16; 1 Peter 2:5–9", "1PE", "2"], ["Sacrifice", "An offering presented to God. The New Testament connects sacrifice with Christ's self-offering and the worship of believers.", "Leviticus 1; Romans 12:1; Hebrews 10", "HEB", "10"], ["Tabernacle", "The portable sanctuary of Israel, associated with worship and God's presence among his people.", "Exodus 25–40; Hebrews 8–9", "EXO", "25"], ["Holy of Holies", "The innermost sanctuary associated with God's presence and the high priest's annual entrance.", "Leviticus 16; Hebrews 9:1–12", "HEB", "9"], ["Veil", "The sanctuary curtain separating sacred spaces. Hebrews uses veil imagery in its description of access to God through Christ.", "Exodus 26:31–33; Matthew 27:51; Hebrews 10:19–22", "HEB", "10"], ["Divine Presence", "God's presence among his people, expressed through sanctuary imagery, the incarnation and the indwelling Spirit.", "Exodus 33:14–17; John 1:14; 14:23", "JHN", "14"], ["Kingdom of God", "God's reign, proclaimed by Jesus and associated with salvation, righteousness and the fulfillment of God's purposes.", "Mark 1:14–15; Matthew 6:10; Romans 14:17", "MRK", "1"], ["Messiah", "The anointed one. The New Testament identifies Jesus as the Christ, fulfilling Israel's messianic hope.", "Psalm 2; John 1:41; Luke 4:18–21", "JHN", "1"], ["Wisdom", "Biblical wisdom concerns knowledge, discernment and righteous living. Paul identifies Christ with the wisdom of God.", "Proverbs 8; 1 Corinthians 1:24–30; James 3:13–18", "1CO", "1"], ["Mystery", "In Pauline usage, a divine purpose formerly hidden and now revealed through Christ.", "Ephesians 3:3–9; Colossians 1:26–27", "COL", "1"], ["Revelation", "God's disclosure of truth and purpose. Biblical revelation includes God's saving acts, prophetic speech and the revelation of Jesus Christ.", "Galatians 1:12; Ephesians 1:17; Revelation 1:1", "EPH", "1"], ["Prayer", "Communion with God expressed through petition, thanksgiving, confession, worship and intercession.", "Matthew 6:5–13; Romans 8:26; Philippians 4:6", "MAT", "6"], ["Discernment", "The practice of testing and distinguishing what is true, good and from God.", "Romans 12:2; 1 Corinthians 12:10; 1 John 4:1", "1JN", "4"], ["Spiritual Gifts", "Gifts of grace given by the Spirit for the service and building up of Christ's body.", "Romans 12:3–8; 1 Corinthians 12–14", "1CO", "12"], ["Transformation", "The renewal of the human person through the Spirit, including transformation into Christ's image.", "Romans 12:2; 2 Corinthians 3:18", "2CO", "3"], ["Glorification", "The fulfillment of God's saving work in which believers share in Christ's glory, including resurrection.", "Romans 8:17–30; Philippians 3:20–21", "ROM", "8"]]);
Object.assign(subjectLinks,{"Justification": {"aliases": ["righteousness", "dikaiosyne"], "ids": ["G1344", "G1343", "H6666"]}, "Sanctification": {"aliases": ["holiness", "hagiasmos"], "ids": ["G38", "G37", "H6942"]}, "Redemption": {"aliases": ["ransom", "apolytrosis"], "ids": ["G629", "G3085", "H1350"]}, "Reconciliation": {"aliases": ["reconcile", "katallage"], "ids": ["G2643", "G2644"]}, "Repentance": {"aliases": ["metanoia", "conversion"], "ids": ["G3341", "G3340", "H7725"]}, "Forgiveness": {"aliases": ["remission", "aphesis"], "ids": ["G859", "G863", "H5545"]}, "Resurrection": {"aliases": ["anastasis", "rising from death"], "ids": ["G386", "G1453", "H6965"]}, "Immortality": {"aliases": ["deathlessness", "athanasia"], "ids": ["G110", "G861"]}, "New Creation": {"aliases": ["renewal", "new humanity"], "ids": ["G2937", "G2537", "H1254"]}, "Image of God": {"aliases": ["imago dei", "eikon", "tselem"], "ids": ["G1504", "H6754", "H1823"]}, "Priesthood": {"aliases": ["priest", "hierateuma", "kohen"], "ids": ["G2406", "G2409", "H3548"]}, "Sacrifice": {"aliases": ["offering", "thysia", "zevach"], "ids": ["G2378", "G4376", "H2077"]}, "Tabernacle": {"aliases": ["mishkan", "skene", "tent of meeting"], "ids": ["G4633", "H4908", "H168"]}, "Holy of Holies": {"aliases": ["most holy place", "inner sanctuary"], "ids": ["G39", "H6944"]}, "Veil": {"aliases": ["curtain", "katapetasma", "parokhet"], "ids": ["G2665", "H6532"]}, "Divine Presence": {"aliases": ["presence of god", "indwelling", "shekinah"], "ids": ["G2730", "G4637", "H7931"]}, "Kingdom of God": {"aliases": ["kingdom", "basileia", "reign"], "ids": ["G932", "H4438"]}, "Messiah": {"aliases": ["christ", "anointed one", "mashiach"], "ids": ["G5547", "G3323", "H4899"]}, "Wisdom": {"aliases": ["sophia", "chokmah", "divine wisdom"], "ids": ["G4678", "H2451"]}, "Mystery": {"aliases": ["mysterion", "hidden wisdom"], "ids": ["G3466", "H7328"]}, "Revelation": {"aliases": ["apokalypsis", "unveiling"], "ids": ["G602", "G601", "H1540"]}, "Prayer": {"aliases": ["proseuche", "tefillah", "intercession"], "ids": ["G4335", "G4336", "H8605"]}, "Discernment": {"aliases": ["testing spirits", "diakrisis"], "ids": ["G1253", "G1381", "H995"]}, "Spiritual Gifts": {"aliases": ["charismata", "gifts of the spirit"], "ids": ["G5486", "G4152"]}, "Transformation": {"aliases": ["metamorphosis", "transfiguration"], "ids": ["G3339", "G342"]}, "Glorification": {"aliases": ["glorified", "sharing glory"], "ids": ["G1392", "G1391"]}});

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
 {navigation,route}:any
){
 const {colors:c}=useAppearance();

 const [input,setInput]=useState('');
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('All');
 const [limit,setLimit]=useState(20);
 const [expanded,setExpanded]=useState('');
 const focused=useIsFocused();
 useLayoutEffect(()=>{navigation.setOptions({gestureEnabled:!expanded});return()=>navigation.setOptions({gestureEnabled:true});},[navigation,!!expanded]);
 const edge=useEdgeBack(focused&&!!expanded,()=>setExpanded(''));


 useEffect(()=>{
  const word=route?.params?.wordStudyQuery;

  if(typeof word==='string'&&word){
   setInput(word);
   setQuery(word);
   setCategory('All');
   setLimit(20);
  }
 },[route?.params]);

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


 function rankArticle(t:string[]){
  const title=norm(t[0]);

  if(title===q)return 0;

  const subject=subjectLinks[t[0]];

  if(subject?.aliases.some(a=>norm(a)===q))
   return 1;

  if(title.startsWith(q))return 2;

  if(title.includes(q))return 3;

  if(subjectNames.has(t[0]))return 4;

  return 5;
 }

 const allArticles=topics.filter(t=>
  !q||subjectNames.has(t[0])||
  norm(t.join(' ')).includes(q)
 ).sort((a,b)=>
  q?rankArticle(a)-rankArticle(b):0
 );

 const articles=
  category==='All'||category==='Theology'
   ?allArticles:[];

 const results=
  category==='Greek'?greekResults:
  category==='Hebrew'?hebrewResults:
  (category==='Book'||category==='Teachings'||category==='Theology'||category==='Christian'||category==='Jewish'||category==='Scripture'||category==='Biblical')?[]:
  Array.from({
   length:Math.max(
    greekResults.length,hebrewResults.length
   )
  },(_,i)=>[
   greekResults[i],hebrewResults[i]
  ]).flat().filter(Boolean);


 const ancientMatches=useMemo(()=>{
  if(!q)return [];

  const matches:{
   work:AncientWork;
   page:number;
   excerpt:string;
  }[]=[];

  for(const work of ancientWorks){
   const titleMatch=norm(
    work.author+' '+work.title
   ).includes(q);

   work.pages.forEach((text,i)=>{
    const at=norm(text).indexOf(q);

    if(at>=0||(titleMatch&&i===0)){
     const start=Math.max(0,at-70);

     matches.push({
      work,page:i,
      excerpt:text.slice(
       start,start+240
      ).replace(/\s+/g,' ')
     });
    }
   });
  }

  return matches;
 },[q]);

 const christianMatches=ancientMatches.filter(
  x=>(x.work.collection||'Christian')==='Christian'
 );

 const jewishMatches=ancientMatches.filter(
  x=>x.work.collection==='Jewish'
 );


 const scriptureMatches=useMemo(
  ()=>searchScripture(query),
  [query]
 );


 const biblicalMatches=useMemo(()=>{
  if(!q)return [];

  const records:BiblicalArticle[]=
   require('../data/biblicalEncyclopedia.json');

  const rank=(e:BiblicalArticle)=>{
   const name=norm(e.name);

   if(name===q)return 0;
   if(name.startsWith(q))return 1;
   if(name.includes(q))return 2;
   return 3;
  };

  return records.filter(e=>
   norm(e.name).includes(q)||
   e.definitions.some(d=>
    norm(d.text).includes(q)
   )
  ).sort((a,b)=>
   rank(a)-rank(b)||
   a.name.localeCompare(b.name)
  );
 },[q]);

 const installedBook=privateDeviceBook||bundledBook;
 const bookHits=useMemo(()=>isCompleteBook(installedBook)&&installedBook?findBookSections(installedBook.tracks,query):[],[installedBook,query]);
 const teachingHits=useMemo(()=>q?featuredTeachings.filter(t=>norm(t.title+' '+t.description+' '+t.pillar).includes(q)):[],[q]);
 const counts:Record<string,number>={
  All:biblicalMatches.length+allResults.length+allArticles.length+ancientMatches.length+scriptureMatches.count+bookHits.length+teachingHits.length,
  Book:bookHits.length,Teachings:teachingHits.length,
  Scripture:scriptureMatches.count,
  Biblical:biblicalMatches.length,
  Christian:christianMatches.length,
  Jewish:jewishMatches.length,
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
  const value=input.trim();
  setQuery(value);
  setLimit(20);
  setExpanded('');

  const isReference=/^.+\s+\d+(?::\d+)?$/.test(value);

  setCategory(isReference?'Scripture':'All');
 }

 return <ScrollView {...edge}
  style={{flex:1,backgroundColor:c.background}}
  contentContainerStyle={{
   padding:20,paddingBottom:130,gap:16,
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
   Scripture, biblical languages, ancient writings, the book and ministry teachings.
  </Text>

  <View style={surface}>
   <TextInput
    value={input}
    onChangeText={setInput}
    onSubmitEditing={search}
    placeholder="Search Scripture, books or teachings"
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
   {['All','Scripture','Greek','Hebrew','Theology','Biblical','Christian','Jewish','Book','Teachings'].map(x=>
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

  
  {q&&(category==='All'||category==='Book')&&<View style={surface}><Text style={{color:c.gold,fontSize:12}}>A HOUSE NOT MADE WITH HANDS</Text>{!isCompleteBook(installedBook)?<Text style={{color:c.muted}}>Install the complete private book to search its text.</Text>:!bookHits.length?<Text style={{color:c.muted}}>No matching book sections.</Text>:bookHits.slice(0,category==='All'?3:limit).map(hit=><Pressable key={hit.id} accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('BookTab',{bookRequest:{id:Date.now(),mode:'Read',trackId:hit.id}})} style={{gap:6,paddingVertical:10}}><Text style={{color:c.gold,fontWeight:'600'}}>{hit.title} ›</Text><Text style={{color:c.text,lineHeight:23}}>{hit.excerpt}</Text></Pressable>)}{category==='Book'&&bookHits.length>limit&&button('More book results',()=>setLimit(v=>v+20))}</View>}
  {q&&(category==='All'||category==='Teachings')&&<View style={surface}><Text style={{color:c.gold,fontSize:12}}>TORN VEIL MINISTRIES · SELECTED TEACHINGS</Text>{!teachingHits.length?<Text style={{color:c.muted}}>No matching built-in teachings.</Text>:teachingHits.map(t=><Pressable key={t.id} accessibilityRole="button" onPress={()=>navigation.navigate('Teachings',{search:t.title})} style={{gap:6,paddingVertical:10}}><Text style={{color:c.gold,fontWeight:'600'}}>{t.title} ›</Text><Text style={{color:c.muted,lineHeight:22}}>{t.description}</Text></Pressable>)}</View>}
  {button('Browse Ancient Library',()=>
   navigation.navigate('AncientLibrary',{query:''})
  )}

  {(q||category==='Theology'?articles.slice(0,limit):articles.slice(0,4)).map(t=>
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

  
  
   {category==='Theology'&&articles.length>limit&&
    button('Show more theology articles',()=>
     setLimit(limit+20)
    )
   }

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

{q&&category!=='Christian'&&category!=='Jewish'&&category!=='Scripture'&&category!=='Biblical'&&<Text style={{color:c.muted}}>
   {results.length} dictionary matches
  </Text>}

  


  {q&&(category==='All'||category==='Biblical')&&
   <View style={{gap:12}}>

    <Text style={{
     color:c.text,
     fontSize:25,
     lineHeight:33,
     fontFamily:serif
    }}>Biblical Encyclopedia</Text>

    <Text style={{color:c.muted}}>
     {biblicalMatches.length.toLocaleString()}
     {' matching articles'}
    </Text>

    {biblicalMatches.slice(
     0,category==='All'?3:limit
    ).map(article=>{
     const opened=expanded==='biblical:'+article.id;

     return <View
      key={article.id}
      style={surface}>

      <Text style={{
       color:c.gold,
       fontSize:11,
       letterSpacing:1
      }}>BIBLICAL REFERENCE</Text>

      <Text selectable style={{
       color:c.text,
       fontSize:24,
       lineHeight:32,
       fontFamily:serif
      }}>{article.name}</Text>

      {(opened
       ?article.definitions
       :article.definitions.slice(0,1)
      ).map((d,i)=>
       <View key={i} style={{gap:8}}>

        <Text style={{
         color:c.gold,fontSize:13
        }}>
         {d.source==='EAS'
          ?"Easton's Bible Dictionary, 1897"
          :d.source==='SMI'
          ?"Smith's Bible Dictionary, 1863"
          :d.source}
        </Text>

        <Text selectable style={{
         color:c.text,
         fontSize:16,
         lineHeight:25
        }}>
         {opened||d.text.length<=400
          ?d.text
          :d.text.slice(0,400)+'…'}
        </Text>
       </View>
      )}

      {opened&&article.refs.length>0&&
       <View style={{gap:8}}>
        <Text style={{
         color:c.gold,fontSize:12
        }}>SCRIPTURE REFERENCES</Text>

        <Text selectable style={{
         color:c.text,lineHeight:24
        }}>{article.refs.join(' · ')}</Text>
       </View>
      }

      {button(
       opened?'Close article':'Read full article',
       ()=>setExpanded(
        opened?'':'biblical:'+article.id
       )
      )}

     </View>;
    })}

    {!biblicalMatches.length&&
     <Text style={{
      color:c.muted,lineHeight:22
     }}>No matching dictionary articles.</Text>
    }

    {category==='All'&&biblicalMatches.length>3&&
     button('View biblical encyclopedia results',()=>{
      setCategory('Biblical');
      setLimit(20);
     })
    }

    {category==='Biblical'&&
     biblicalMatches.length>limit&&
     button('Show more articles',()=>
      setLimit(limit+20)
     )
    }

    <Text style={{
     color:c.muted,fontSize:12,lineHeight:19
    }}>
     Historical reference dictionaries, not modern
     archaeological or critical scholarship.
     Digitized by NEUU from CCEL sources,
     CC BY 4.0. Reformatted for Patristic Mystic.
    </Text>

    {button('Encyclopedia source and license',()=>
     void Linking.openURL(
      'https://github.com/neuu-org/bible-dictionary-dataset'
     ).catch(()=>{})
    )}

   </View>
  }

  {q&&(category==='All'||category==='Scripture')&&
   <View style={{gap:12}}>
    <Text style={{
     color:c.text,fontSize:25,
     lineHeight:33,fontFamily:serif
    }}>Scripture</Text>

    <Text style={{color:c.muted}}>
     {scriptureMatches.count.toLocaleString()}
     {' matching verses'}
    </Text>

    {scriptureMatches.hits.slice(
     0,category==='All'?4:limit
    ).map(hit=>
     <View key={[
      hit.edition,hit.book,
      hit.chapter,hit.verse
     ].join('-')} style={surface}>

      <Text style={{
       color:c.gold,fontSize:12
      }}>{hit.edition}</Text>

      <Text style={{
       color:c.text,fontSize:23,
       lineHeight:31,fontFamily:serif
      }}>
       {bibleBookName(hit.book)}
       {' '+hit.chapter+':'+hit.verse}
      </Text>

      <Text selectable style={{
       color:c.text,fontSize:17,lineHeight:28
      }}>{hit.text}</Text>

      {button('Open Scripture chapter',()=>
       navigation.navigate('BibleLibrary',{
        edition:hit.edition,
        studyReference:{
         book:hit.book,
         chapter:hit.chapter,
         verse:hit.verse,
         edition:hit.edition
        }
       })
      )}
     </View>
    )}

    {scriptureMatches.count===0&&
     <Text style={{color:c.muted,lineHeight:22}}>
      No literal Scripture matches.
      Try another word or a reference,
      such as Romans 8:15.
     </Text>
    }

    {category==='All'&&scriptureMatches.count>0&&
     button('View Scripture results',()=>{
      setCategory('Scripture');
      setLimit(20);
     })
    }

    {category==='Scripture'&&
     scriptureMatches.hits.length>limit&&
     button('Show more verses',()=>
      setLimit(limit+20)
     )
    }

    {category==='Scripture'&&
     scriptureMatches.count>scriptureMatches.hits.length&&
     <Text style={{color:c.muted,fontSize:13}}>
      Results are limited to 60 verses per edition.
      Refine your search for more specific passages.
     </Text>
    }
   </View>
  }

  {q&&[
   {name:'Christian',items:christianMatches},
   {name:'Jewish',items:jewishMatches}
  ].filter(group=>
   category==='All'||category===group.name
  ).map(group=>
   <View key={group.name} style={{gap:12}}>

    <Text style={{
     color:c.text,fontSize:25,fontFamily:serif
    }}>
     {group.name==='Christian'
      ?'Church Fathers'
      :'Ancient Jewish writings'}
    </Text>

    <Text style={{color:c.muted}}>
     {group.items.length} matching reading pages
    </Text>

    {group.items.slice(
     0,category==='All'?3:limit
    ).map((match,i)=>
     <Pressable
      key={match.work.id+'-'+match.page+'-'+i}
      accessibilityRole="button"
      style={surface}
      onPress={()=>navigation.navigate(
       'AncientLibrary',{
        workId:match.work.id,
        readingPage:match.page,
        collection:group.name,
        query:query
       }
      )}>

      <Text style={{
       color:c.gold,fontSize:12
      }}>{match.work.author}</Text>

      <Text style={{
       color:c.text,
       fontFamily:serif,
       fontSize:22,lineHeight:29
      }}>{match.work.title}</Text>

      <Text style={{
       color:c.text,lineHeight:24
      }}>{match.excerpt}</Text>

      <Text style={{
       color:c.muted,fontSize:12
      }}>{match.work.edition}</Text>

      <Text style={{color:c.gold}}>
       Read passage ›
      </Text>
     </Pressable>
    )}

    {!group.items.length&&
     <Text style={{color:c.muted}}>
      No literal matches in this collection.
     </Text>
    }

    {group.items.length>0&&button(
     'Browse all '+group.name+' results',
     ()=>navigation.navigate(
      'AncientLibrary',{
       query:query,
       collection:group.name,
       workId:null,
       readingPage:0
      }
     )
    )}
   </View>
  )}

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

  {q&&!articles.length&&!results.length&&!ancientMatches.length&&!scriptureMatches.count&&!biblicalMatches.length&&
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
