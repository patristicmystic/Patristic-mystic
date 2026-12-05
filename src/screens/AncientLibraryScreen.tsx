import {BrandSignature} from '../components/BrandIdentity';
import NarrationControl from '../components/NarrationControl';
import {Alert as SourceAlert} from 'react-native';
import {useWindowDimensions} from 'react-native';

import React,{useState,useMemo,useEffect} from 'react';
import {
 View,Text,TextInput,Pressable,
 ScrollView,Platform,Linking
} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

type Work={
 collection?:string;
 id:string;
 author:string;
 title:string;
 edition:string;
 source:string;
 note:string;
 pages:string[];
};

const library:Work[]=
 require('../data/ancient-library.json');

const authors=Array.from(new Set(
 library.map(w=>w.author)
));

export default function AncientLibraryScreen(
 {route}:any
){
 const {colors:c}=useAppearance();
 const {width,fontScale}=useWindowDimensions();

 const usableWidth=Math.min(width,1050)-40;

 const columns=fontScale>1.2?1:width>=850?2:1;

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
 const [page,setPage]=useState(0);
 const [font,setFont]=useState(19);
 const [limit,setLimit]=useState(25);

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

  const requested=Number(params.readingPage)||0;

  setSelected(work);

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
  route?.params?.query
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
    if(at>=0){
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

 function open(work:Work,index=0){
  setSelected(work);
  setPage(index);
 }

 if(selected){
  return <ScrollView
   key={selected.id+'-'+page}
   style={{
    flex:1,backgroundColor:c.background
   }}
   contentContainerStyle={{
    padding:22,paddingBottom:130,gap:18,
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

   <View style={{
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-between'
   }}>
    {button('A −',()=>setFont(
     Math.max(15,font-1)
    ))}
    <Text style={{color:c.muted}}>
     Reading page {page+1} of
     {' '+selected.pages.length}
    </Text>
    {button('A +',()=>setFont(
     Math.min(30,font+1)
    ))}
   </View>

   <NarrationControl text={selected.pages[page]} label="Listen to this reading"/>
   <Text selectable style={{
    color:c.text,fontSize:font,
    lineHeight:font*1.65,fontFamily:serif
   }}>{selected.pages[page]}</Text>

   <View style={{
    flexDirection:'row',
    justifyContent:'space-between'
   }}>
    {page>0&&button('‹ Previous',()=>
     setPage(page-1)
    )}
    {page<selected.pages.length-1&&
     button('Next ›',()=>setPage(page+1))
    }
   </View>

   <Text style={{
    color:c.muted,fontSize:12,lineHeight:19
   }}>
    Public-domain historical edition.
    Reading pages are generated for this app;
    they are not original chapter numbers.
   </Text>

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

  <Text style={{
   ...d.type.title,color:c.text
  }}>Ancient Library</Text>

  <Text style={{color:c.muted,lineHeight:23}}>
   Explore ancient Christian and Jewish literature.
   Authentic historical texts, available offline.
  </Text>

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
  </>:<View style={{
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
       minHeight:100,borderWidth:1,borderColor:c.border,borderRadius:12,padding:15
      }
     ]}>
     <Text style={{
      color:c.gold,fontSize:12
     }}>{work.author}</Text>
     <Text style={{
      color:c.text,fontSize:21,
      lineHeight:29,fontFamily:serif
     }}>{work.title}</Text>
     <Text style={{color:c.muted,fontSize:12}}>
      Read original work ›
     </Text>
    </Pressable>
   )}
  </View>}

  <View style={surface}>
   <Text style={{color:c.gold}}>
    COLLECTION SOURCES
   </Text>
   <Text style={{
    color:c.muted,lineHeight:20,fontSize:13
   }}>
    Ante-Nicene Fathers and Nicene and
    Post-Nicene Fathers. Public-domain
    digital editions from Tertullian.org.
    HTML converted into reading pages.
    Attribution and original source links
    are retained for each work.
   </Text>

   {button('Edition archive',()=>
    void Linking.openURL(
     'https://www.tertullian.org/fathers2/'
    ).catch(()=>{})
   )}
  </View>

 </ScrollView>;
}
