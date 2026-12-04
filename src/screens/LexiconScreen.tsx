import React, {useState} from 'react';
import {View,Text,TextInput,Pressable} from '@theme/Appearance';
import {Page,S} from './MinistryScreens';
import LexiconService from '@services/LexiconService';
import corpus from '../data/scriptureLibrary.json';

const studies = [
 {
  greek:'υἱοθεσία',trans:'huiothesia',
  meaning:'Adoption as sons',
  grammar:'Feminine noun',
  theme:'Sonship',
  note:'Paul connects adoption with the Spirit, inheritance and redemption. Believers receive sonship through Christ.',
  refs:'Romans 8:15,23; Galatians 4:5; Ephesians 1:5',
  forms:'υἱοθεσία υἱοθεσίαν υἱοθεσίας'
 },
 {
  greek:'κοινωνία',trans:'koinonia',
  meaning:'Participation, fellowship, sharing',
  grammar:'Feminine noun',
  theme:'Union with God',
  note:'Participation in Christ includes communion with his body and blood and fellowship in the Spirit.',
  refs:'1 Corinthians 10:16; Philippians 2:1; 1 John 1:3',
  forms:'κοινωνία κοινωνίαν κοινωνίας κοινωνίᾳ'
 },
 {
  greek:'χάρις',trans:'charis',
  meaning:'Grace, favor',
  grammar:'Feminine noun',
  theme:'Salvation',
  note:'Divine generosity and favor. In Paul, grace is also associated with effective divine action.',
  refs:'Romans 5:15–21; 1 Corinthians 15:10; Ephesians 2:8',
  forms:'χάρις χάριν χάριτος χάριτι'
 },
 {
  greek:'ναός',trans:'naos',
  meaning:'Temple, sanctuary',
  grammar:'Masculine noun',
  theme:'Temple theology',
  note:'Paul applies sanctuary imagery to the believing community and to the body in relation to the Holy Spirit.',
  refs:'John 2:19–21; 1 Corinthians 3:16–17; 6:19',
  forms:'ναός ναόν ναοῦ ναῷ ναοί ναούς'
 },
 {
  greek:'κατοικητήριον',trans:'katoiketerion',
  meaning:'Dwelling place',
  grammar:'Neuter noun',
  theme:'Temple theology',
  note:'In Ephesians, believers are built together into a dwelling place of God in the Spirit.',
  refs:'Ephesians 2:22; Revelation 18:2',
  forms:'κατοικητήριον κατοικητηρίου'
 },
 {
  greek:'πλήρωμα',trans:'pleroma',
  meaning:'Fullness, completion',
  grammar:'Neuter noun',
  theme:'Union with God',
  note:'Its meaning depends on context. Colossians connects fullness with Christ and believers’ relationship to him.',
  refs:'Ephesians 3:19; Colossians 1:19; 2:9–10',
  forms:'πλήρωμα πληρώματος πληρώματι'
 },
 {
  greek:'εἰκών',trans:'eikon',
  meaning:'Image, representation',
  grammar:'Feminine noun',
  theme:'Image and likeness',
  note:'Christ is the image of the invisible God. Humanity is renewed and conformed to the image of the Son.',
  refs:'Romans 8:29; 2 Corinthians 3:18; Colossians 1:15',
  forms:'εἰκών εἰκόνα εἰκόνος εἰκόνι'
 },
 {
  greek:'δόξα',trans:'doxa',
  meaning:'Glory, honor',
  grammar:'Feminine noun',
  theme:'Divine glory',
  note:'Biblical glory includes divine self-manifestation and honor. Paul connects glory with transformation.',
  refs:'John 17:22; Romans 8:18; 2 Corinthians 3:18',
  forms:'δόξα δόξαν δόξης δόξῃ'
 },
 {
  greek:'μένω',trans:'meno',
  meaning:'Remain, abide',
  grammar:'Verb',
  theme:'Johannine theology',
  note:'Abiding in Christ describes enduring communion, discipleship and dependence upon him.',
  refs:'John 15:1–10; 1 John 2:24–28',
  forms:'μένω μένει μένετε μείνατε μείνῃ μένων'
 },
 {
  greek:'ἀνακεφαλαιόω',trans:'anakephalaioo',
  meaning:'Sum up, bring together',
  grammar:'Contract verb',
  theme:'Recapitulation',
  note:'Ephesians speaks of summing up all things in Christ. Irenaeus develops recapitulation as a theological account of salvation.',
  refs:'Romans 13:9; Ephesians 1:10; Against Heresies III.18',
  forms:'ἀνακεφαλαιώσασθαι ἀνακεφαλαιοῦται'
 }
];

type Books=Record<string,Record<string,string[][]>>;
const library=corpus as unknown as Record<string,Books>;
const normalize=(s:string)=>s.normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/ς/g,'σ');

type Result={
 book:string;chapter:string;verse:string;text:string;
};

export function LexiconScreen({navigation}:any){
 const [query,setQuery]=useState('');
 const [selected,setSelected]=useState(studies[0]);
 const [forms,setForms]=useState(studies[0].forms);
 const [edition,setEdition]=useState('Greek NT');
 const [results,setResults]=useState<Result[]>([]);
 const [total,setTotal]=useState<number|null>(null);
 const [legacy,setLegacy]=useState(false);

 function clearResults(){
  setResults([]);setTotal(null);
 }

 function findOccurrences(){
  const words=new Set(normalize(forms).split(/\s+/).filter(Boolean));
  const found:Result[]=[];
  let count=0;
  for(const [book,chapters] of Object.entries(library[edition])){
   for(const [chapter,verses] of Object.entries(chapters)){
    for(const [verse,text] of verses){
     const tokens=normalize(text).match(/[α-ω]+/g)||[];
     if(tokens.some(t=>words.has(t))){
      count++;
      if(found.length<60)found.push({book,chapter,verse,text});
     }
    }
   }
  }
  setResults(found);setTotal(count);
 }

 const filtered=studies.filter(x=>
  normalize([x.greek,x.trans,x.meaning,x.theme].join(' '))
   .includes(normalize(query.trim()))
 );

 return <Page>
  <Text style={S.eyebrow}>PATRISTIC MYSTIC · GREEK STUDIES</Text>
  <Text style={S.title}>The Language of Scripture</Text>
  <Text style={S.muted}>
   Explore biblical Greek, sonship, divine participation
   and Temple theology.
  </Text>

  <TextInput style={S.input} value={query}
   onChangeText={setQuery}
   placeholder="Search Greek or English"
   placeholderTextColor="#b8a88f"/>

  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {filtered.map(x=>
    <Pressable key={x.greek}
     style={[S.card,selected===x&&{borderColor:'#dbb578'}]}
     onPress={()=>{setSelected(x);setForms(x.forms);clearResults();}}>
     <Text style={S.heading}>{x.greek}</Text>
     <Text style={S.muted}>{x.meaning}</Text>
    </Pressable>
   )}
  </View>

  <View style={S.card}>
   <Text style={S.eyebrow}>{selected.theme}</Text>
   <Text selectable style={{fontSize:36,fontFamily:'serif',color:'#dbb578'}}>
    {selected.greek}
   </Text>
   <Text style={S.muted}>{selected.trans} · {selected.grammar}</Text>
   <Text style={S.heading}>{selected.meaning}</Text>
   <Text style={S.body}>{selected.note}</Text>
   <Text style={S.eyebrow}>KEY REFERENCES</Text>
   <Text selectable style={S.body}>{selected.refs}</Text>
  </View>

  <View style={S.card}>
   <Text style={S.heading}>Biblical Occurrences</Text>
   <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>
    {['Greek NT','Greek LXX'].map(e=>
     <Pressable key={e}
      style={[S.card,e===edition&&{borderColor:'#dbb578'}]}
      onPress={()=>{setEdition(e);clearResults();}}>
      <Text style={S.body}>{e}</Text>
     </Pressable>
    )}
   </View>
   <Text style={S.muted}>
    Search selected Greek word forms, ignoring accents.
    This is not a complete morphological concordance.
   </Text>
   <TextInput style={S.input} value={forms}
    onChangeText={v=>{setForms(v);clearResults();}}
    multiline placeholderTextColor="#b8a88f"/>
   <Pressable style={S.button} onPress={findOccurrences}>
    <Text style={S.buttonText}>Find in Scripture</Text>
   </Pressable>
   {total!==null&&<Text style={S.muted}>
    {total} matching verses. Showing {results.length}.
   </Text>}
   {results.map((r,i)=>
    <View key={r.book+r.chapter+r.verse+i} style={S.card}>
     <Text style={S.eyebrow}>{r.book} {r.chapter}:{r.verse}</Text>
     <Text selectable style={{fontSize:21,lineHeight:32,
       color:'#f0e4d1',fontFamily:'serif'}}>
      {r.text}
     </Text>
    </View>
   )}
  </View>

  <Pressable style={S.card} onPress={()=>setLegacy(!legacy)}>
   <Text style={S.heading}>
    {legacy?'Hide':'Explore'} original Greek glossary
   </Text>
   <Text style={S.muted}>Legacy entries — pending scholarly review.</Text>
  </Pressable>

  {legacy&&LexiconService.getAllTerms().filter(x=>
   normalize(x.greek+' '+x.englishMeaning+' '+x.transliteration)
    .includes(normalize(query))
  ).map(x=>
   <Pressable key={x.id} style={S.card}
    onPress={()=>navigation.navigate('LexiconDetail',{termId:x.id})}>
    <Text style={S.heading}>{x.greek}</Text>
    <Text style={S.body}>{x.englishMeaning}</Text>
   </Pressable>
  )}
 </Page>;
}

export default LexiconScreen;
