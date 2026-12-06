
import React,{useState,useMemo} from 'react';
import {
 View,Text as RNText,Pressable,
 ScrollView,Modal,Platform
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {useAppearance} from '../theme/Appearance';

type Entry={
 lemma?:string;
 translit?:string;
 xlit?:string;
 strongs_def?:string;
 derivation?:string;
 kjv_def?:string;
};

type WordTag=[string,string,string];

let dictionary:Record<string,Entry>|undefined;
let morphology:Record<string,WordTag[]>|undefined;
function lexicon():Record<string,Entry>{return dictionary??=require('../data/strongs-greek.json');}
function morphologyIndex():Record<string,WordTag[]>{return morphology??=require('../data/greekMorphology.json');}

function norm(value:string){
 return value.normalize('NFD')
  .toLowerCase()
  .replace(/ς/g,'σ')
  .replace(/[^α-ω]/g,'');
}

let lemmaIndex:Record<string,string[]>|undefined;

function lookup(word:string){
 if(!lemmaIndex){
  lemmaIndex={};

  for(const [id,entry] of Object.entries(lexicon())){
   const key=norm(entry.lemma||'');
   if(key)(lemmaIndex[key]??=[]).push(id);
  }
 }

 return lemmaIndex[norm(word)]||[];
}

function explain(tag:string){
 const cases:Record<string,string>={
  N:'Nominative',G:'Genitive',
  D:'Dative',A:'Accusative',V:'Vocative'
 };

 const numbers:Record<string,string>={
  S:'Singular',P:'Plural'
 };

 const genders:Record<string,string>={
  M:'Masculine',F:'Feminine',N:'Neuter'
 };

 const pos:Record<string,string>={
  N:'Noun',A:'Adjective',T:'Article',
  P:'Personal pronoun',R:'Relative pronoun',
  D:'Demonstrative pronoun',
  ADV:'Adverb',PREP:'Preposition',
  CONJ:'Conjunction',PRT:'Particle',
  V:'Verb'
 };

 const parts=tag.split('-');

 if(parts[0]!=='V'&&
  /^[NGDAV][SP][MFN]$/.test(parts[1]||'')){
  const p=parts[1];

  return [
   pos[parts[0]]||parts[0],
   cases[p[0]],numbers[p[1]],
   genders[p[2]]
  ].join(' · ');
 }

 if(parts[0]==='V'){
  const tense=parts[1]||'';
  const form=tense.replace(/^2/,'');

  const t:Record<string,string>={
   P:'Present',I:'Imperfect',
   F:'Future',A:'Aorist',
   R:'Perfect',L:'Pluperfect'
  };

  const voice:Record<string,string>={
   A:'Active',M:'Middle',
   P:'Passive',D:'Middle deponent',
   O:'Passive deponent',
   N:'Middle/passive deponent'
  };

  const mood:Record<string,string>={
   I:'Indicative',S:'Subjunctive',
   O:'Optative',M:'Imperative',
   N:'Infinitive',P:'Participle'
  };

  if(t[form[0]]&&voice[form[1]]&&mood[form[2]]){
   const result=[
    'Verb',t[form[0]],
    voice[form[1]],mood[form[2]]
   ];

   const person=parts[2]||'';

   if(/^[123][SP]$/.test(person)){
    result.push(
     person[0]+' person',
     numbers[person[1]]
    );
   }

   if(/^[NGDAV][SP][MFN]$/.test(person)){
    result.push(
     cases[person[0]],
     numbers[person[1]],
     genders[person[2]]
    );
   }

   return result.join(' · ');
  }
 }

 return pos[parts[0]]||tag;
}

// Keep ordinary reading free of per-verse navigation, context and modal state.
export default function GreekStudyVerse(props:any){
 if(!String(props.edition).includes('Greek')){
  const {TextComponent,text,edition,book,chapter,verseNumber,children,selectable,showVerseNumber,...textProps}=props;
  return <TextComponent {...textProps} selectable={selectable}>{children??text}</TextComponent>;
 }
 return <InteractiveGreekVerse {...props}/>;
}
function InteractiveGreekVerse({
 text,edition,book,chapter,verseNumber,
 TextComponent,children,selectable,showVerseNumber=true,inlineStudy=false,...props
}:any){

 const {colors:c}=useAppearance();
 const navigation=useNavigation<any>();
 function research(query:string){
  setActive(null);
  const params={wordStudyQuery:query};
  if(navigation.getState()?.routeNames?.includes('ResearchLibrary'))navigation.navigate('ResearchLibrary',params);
  else navigation.navigate('Home',{screen:'ResearchLibrary',params});
 }

 const [active,setActive]=useState<{
  word:string;
  ids:string[];
  tag?:string;
 }|null>(null);

 const greek=String(edition).includes('Greek');

 const parts=useMemo(()=>String(text).split(/([\u0370-\u03ff\u1f00-\u1fff\u0300-\u036f]+)/g),[text]);
 const words=useMemo(()=>parts.map(norm).filter(Boolean),[parts]);
 const reference=[book,chapter,verseNumber].join(':');
 // Load contextual parsing only for an actual Greek NT word lookup,
 // never while merely opening or scrolling an LXX or English chapter.
 function contextualTag(index:number){
  if(String(edition)!=='Greek NT')return undefined;
  const tagged=morphologyIndex()[reference];
  // Grammatical data are shown only when the complete normalized verse matches.
  const aligned=tagged&&tagged.length===words.length&&tagged.every((t,i)=>t[0]===words[i]);
  return aligned?tagged[index]:undefined;
 }

 let position=0;

 const serif=Platform.OS==='ios'?'Georgia':'serif';
 const studyDetails=active?<View style={{gap:16}}>
    <Pressable
     accessibilityRole="button"
     onPress={()=>setActive(null)}
     style={{alignSelf:'flex-end',padding:12}}>
     <RNText style={{
      color:c.gold,fontSize:17
     }}>Done</RNText>
    </Pressable>

    <RNText style={{
     color:c.gold,fontSize:12,letterSpacing:2
    }}>GREEK WORD STUDY</RNText>

    <RNText selectable style={{
     color:c.text,fontSize:38,
     lineHeight:52,fontFamily:serif
    }}>{active.word}</RNText>

    {active.ids.map(id=>{
     const entry=lexicon()[id];

     return <View key={id} style={{
      backgroundColor:c.panel,
      borderRadius:24,padding:20,gap:12
     }}>

      <RNText style={{
       color:c.gold,fontSize:13
      }}>{id}</RNText>

      <RNText selectable style={{
       color:c.text,fontSize:29,
       lineHeight:40,fontFamily:serif
      }}>{entry?.lemma||active.word}</RNText>

      <RNText style={{
       color:c.gold,fontSize:18
      }}>{entry?.translit||entry?.xlit||''}</RNText>

      <RNText style={{
       color:c.gold,fontSize:12
      }}>LEXICAL DEFINITION</RNText>

      <RNText selectable style={{
       color:c.text,fontSize:18,lineHeight:28
      }}>
       {entry?.strongs_def||
        'Definition unavailable in this dictionary.'}
      </RNText>

      {entry?.derivation&&<>
       <RNText style={{
        color:c.gold,fontSize:12
       }}>DERIVATION</RNText>

       <RNText selectable style={{
        color:c.text,lineHeight:25
       }}>{entry.derivation}</RNText>
      </>}

      {!inlineStudy&&<Pressable
       accessibilityRole="button"
       onPress={()=>{
        research(id);
       }}
       style={{
        backgroundColor:c.background,
        borderRadius:16,padding:16
       }}>
       <RNText style={{
        color:c.gold,fontWeight:'600'
       }}>Explore related research ›</RNText>
      </Pressable>}

     </View>;
    })}

    <View style={{
     backgroundColor:c.panel,
     borderRadius:24,padding:20,gap:10
    }}>

     <RNText style={{
      color:c.gold,fontSize:12
     }}>GRAMMATICAL ANALYSIS</RNText>

     <RNText style={{
      color:c.text,fontSize:17,lineHeight:26
     }}>
      {active.tag
       ?explain(active.tag)
       :'No verified contextual parsing for this word.'}
     </RNText>

     {active.tag&&
      <RNText style={{color:c.muted}}>
       Robinson parsing code: {active.tag}
      </RNText>
     }

     {!active.tag&&
      <RNText style={{
       color:c.muted,lineHeight:22
      }}>
       Dictionary matches alone do not establish
       the grammatical form or contextual meaning.
      </RNText>
     }

    </View>

    {!inlineStudy&&<Pressable
     accessibilityRole="button"
     onPress={()=>{
      research(active.word);
     }}
     style={{
      backgroundColor:c.gold,
      padding:18,borderRadius:20
     }}>
     <RNText style={{
      color:c.inverse,
      textAlign:'center',
      fontWeight:'600'
     }}>Find this word in Scripture</RNText>
    </Pressable>}

    <RNText style={{
     color:c.muted,fontSize:12,lineHeight:20
    }}>
     Grammar source: Maurice Robinson's
     Westcott–Hort Greek New Testament.
     Public domain. Tags are displayed only
     for matching verse sequences.
     Definitions: Open Scriptures Strong's
     Greek Dictionary, CC BY-SA.
    </RNText>

 </View>:null;

 return <>

  <TextComponent
   {...props}
   selectable={greek?false:selectable}>

   {greek?<>
    {showVerseNumber?String(verseNumber)+'  ':null}

    {parts.map((part,i)=>{
     if(!norm(part))return part;

     const index=position++;

     return <RNText key={i}
      onPress={()=>{
       const tag=contextualTag(index);

       setActive({
        word:part,
        ids:tag?[tag[1]]:lookup(part),
        tag:tag?.[2]
       });
      }}
      accessibilityRole="button">
      {part}
     </RNText>;
    })}
   </>:children}

  </TextComponent>

  {active&&inlineStudy&&<View style={{gap:10,marginTop:12,paddingTop:12,borderTopWidth:1,borderColor:c.border}}>{studyDetails}</View>}
  {active&&!inlineStudy&&<Modal
   visible
   animationType="slide"
   presentationStyle={
    Platform.OS==='ios'?'pageSheet':'fullScreen'
   }
   onRequestClose={()=>setActive(null)}>

   <SafeAreaProvider style={{flex:1,backgroundColor:c.background}}><SafeAreaView style={{flex:1,backgroundColor:c.background}}>
   <ScrollView
    style={{
     flex:1,backgroundColor:c.background
    }}
    contentContainerStyle={{
     padding:24,paddingBottom:60,
     gap:18,width:'100%',
     maxWidth:760,alignSelf:'center'
    }}>

    {studyDetails}

   </ScrollView>
   </SafeAreaView></SafeAreaProvider>

  </Modal>}

 </>;
}
