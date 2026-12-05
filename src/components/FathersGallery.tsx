import {resolveFatherPortrait} from './FatherPortraits';

import React,{useState} from 'react';
import {
 View,Text,Image,TextInput,Pressable,
 ScrollView,Platform,useWindowDimensions
} from 'react-native';

import {SafeAreaView} from
 'react-native-safe-area-context';

import {useNavigation} from
 '@react-navigation/native';

import {useAppearance,sanctuaryDesign as d} from
 '../theme/Appearance';

const library=require(
 '../data/ancient-library.json'
);

function makeProfiles(profiles:any){
 const rows=Array.isArray(profiles)
  ?profiles.map((p:any,i:number)=>[
    String(p?.id||p?.name||i),p
   ])
  :Object.entries(profiles||{});

 return rows.map(([key,p]:any)=>({
  id:String(p?.id||key),
  name:String(p?.name||p?.title||key),
  style:typeof p?.style==='string'
   ?p.style:''
 }));
}

function normalize(value:string){
 return value.toLowerCase()
  .replace(/[^a-z]/g,'');
}

function findAuthor(name:string){
 const n=normalize(name);

 const authors:string[]=Array.from(
  new Set(library.filter(
   (w:any)=>
    (w.collection||'Christian')==='Christian'
  ).map((w:any)=>String(w.author)))
 );

 return authors.find(a=>{
  const key=normalize(a);
  return key.length>3&&(
   n.includes(key)||key.includes(n)
  );
 });
}

export default function FathersGallery({
 profiles,portraits,onSelect
}:any){

 const {colors:c}=useAppearance();
 const {width,fontScale}=useWindowDimensions();

 const [query,setQuery]=useState('');

 const people=makeProfiles(profiles);

 const visible=people.filter(p=>
  (p.name+' '+p.style)
   .toLowerCase()
   .includes(query.toLowerCase().trim())
 );

 const usable=Math.min(width,1100)-40;

 const columns=fontScale>1.25?1:
  width>=900?4:
  width>=650?3:
  width>=350?2:1;

 const cardWidth=(
  usable-(columns-1)*12
 )/columns;

 const serif=Platform.OS==='ios'
  ?'Georgia':'serif';

 return <SafeAreaView
  edges={['top']}
  style={{
   flex:1,backgroundColor:c.background
  }}>

  <ScrollView
   keyboardShouldPersistTaps="handled"
   contentContainerStyle={{
    padding:d.space.edge,paddingBottom:d.space.xxl,
    gap:d.space.lg,width:'100%',
    maxWidth:1100,alignSelf:'center'
   }}>

   <Text style={{
    color:c.gold,fontSize:11,
    letterSpacing:2
   }}>PATRISTIC MYSTIC</Text>

   <Text style={{
    ...d.type.title,color:c.text
   }}>Voices of the Ancient Faith</Text>

   <Text style={{
    color:c.muted,fontSize:16,
    lineHeight:25
   }}>
    Explore the Apostles and early
    Christian teachers.
   </Text>

   <TextInput
    accessibilityLabel="Find a historical figure"
    value={query}
    onChangeText={setQuery}
    placeholder="Find a Father or Apostle"
    placeholderTextColor={c.muted}
    style={{
     backgroundColor:c.panel,
     color:c.text,
     padding:16,fontSize:16,
     borderRadius:d.radius.control,borderWidth:1,borderColor:c.border
    }}/>

   <Text style={{
    color:c.gold,fontSize:13
   }}>{visible.length} historical profiles</Text>

   <View style={{
    flexDirection:'row',
    flexWrap:'wrap',gap:12
   }}>

    {visible.map(p=>{
     const image=
      resolveFatherPortrait(p.id,p.name,portraits);

     return <Pressable
      key={p.id}
      accessibilityRole="button"
      accessibilityLabel={
       'Open profile of '+p.name
      }
      onPress={()=>onSelect(p.id)}
      style={{
       width:cardWidth,minWidth:0,
       borderRadius:d.radius.panel,borderCurve:'continuous',
       overflow:'hidden',borderWidth:1,borderColor:c.border,
       backgroundColor:c.panel
      }}>

      {image?<Image
       source={image}
       resizeMode="contain"
       style={{
        width:'100%',
        height:cardWidth*1.28,
        backgroundColor:c.quiet
       }}/>:<View style={{
        height:cardWidth*0.85,
        backgroundColor:c.border,
        alignItems:'center',
        justifyContent:'center'
       }}>
        <Text style={{
         color:c.gold,
         fontFamily:serif,fontSize:40
        }}>{p.name.charAt(0)}</Text>
       </View>}

      <View style={{
       padding:d.space.base,gap:d.space.sm
      }}>
       <Text style={{
        ...d.type.section,color:c.text
       }}>{p.name}</Text>

       <Text style={{
        color:c.gold,fontSize:13,
        lineHeight:20
       }}>Explore profile</Text>
      </View>
     </Pressable>;
    })}
   </View>

   {!visible.length&&
    <Text style={{color:c.muted}}>
     No matching historical profiles.
    </Text>
   }

   <Text style={{
    color:c.muted,fontSize:12,
    lineHeight:19
   }}>
    Traditional religious portraits are
    artistic representations, not verified
    photographic likenesses.
   </Text>

  </ScrollView>

 </SafeAreaView>;
}

export function FathersProfileFrame({
 children,onBack,profiles,profile
}:any){

 const {colors:c}=useAppearance();
 const navigation=useNavigation<any>();

 const person=makeProfiles(profiles).find(
  p=>p.id===String(profile)
 );

 const author=findAuthor(
  person?.name||String(profile)
 );

 return <SafeAreaView
  edges={['top']}
  style={{
   flex:1,backgroundColor:c.background
  }}>

  <View style={{
   paddingHorizontal:16,
   paddingVertical:10,
   flexDirection:'row',
   flexWrap:'wrap',
   alignItems:'center',gap:10
  }}>

   <Pressable
    accessibilityRole="button"
    onPress={onBack}
    style={{
     padding:13,borderRadius:18,
     backgroundColor:c.panel
    }}>
    <Text style={{
     color:c.gold,fontWeight:'600'
    }}>‹ All profiles</Text>
   </Pressable>

   {author&&<Pressable
    accessibilityRole="button"
    onPress={()=>navigation.navigate(
     'AncientLibrary',{
      query:author,
      collection:'Christian',
      workId:null
     }
    )}
    style={{
     padding:13,borderRadius:18,
     backgroundColor:c.panel
    }}>
    <Text style={{
     color:c.gold,fontWeight:'600'
    }}>Original writings</Text>
   </Pressable>}

  </View>

  <View style={{flex:1}}>
   {children}
  </View>

 </SafeAreaView>;
}
