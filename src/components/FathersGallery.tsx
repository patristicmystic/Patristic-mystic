import {useAuth} from '../auth/Auth';
import {BrandMark} from './BrandIdentity';
import {resolveFatherPortrait} from './FatherPortraits';

import React,{useState,useEffect,useRef} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg,{Path} from 'react-native-svg';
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

const door=require('../../assets/images/original-door.webp');
const themes:Record<string,string>={paul:'Sonship · Grace',john:'Abiding · Divine life',peter:'Hope · Holiness',mary:'Incarnation · Discipleship',ignatius:'Christ · Unity',irenaeus:'Adam · Restoration',athanasius:'Incarnation · Theosis',basil:'Life in the Spirit',gregory:'Divine likeness',cyril:'Union with Christ',isaac:'Prayer · Mercy',ephrem:'Paradise · Symbolism',maximus:'Logos · Participation',chrysostom:'Scripture · Pastoral life'};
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

export function findAuthor(name:string){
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

export default function FathersGallery(props:any){
 const {session}=useAuth();const owner=session?.user.id||'guest';
 return <ScopedGallery key={owner} {...props} owner={owner}/>;
}
function ScopedGallery({profiles,portraits,onSelect,owner}:any){

 const {colors:c,dark}=useAppearance();
 const {width,fontScale}=useWindowDimensions();

 const [query,setQuery]=useState('');
 const [favorites,setFavorites]=useState<string[]>([]);
 const [onlyFavorites,setOnlyFavorites]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const [saving,setSaving]=useState(false);
 const [notice,setNotice]=useState('');
 const lock=useRef(false);
 const favoriteKey='pm.fathers.favorites.v2.'+owner;
 useEffect(()=>{let active=true;AsyncStorage.getItem(favoriteKey).then(raw=>{if(!active)return;const data=raw?JSON.parse(raw):[];setFavorites(Array.isArray(data)?Array.from(new Set<string>(data.filter((id:unknown)=>typeof id==='string'))):[]);setLoaded(true)}).catch(()=>{if(active)setNotice('Unable to load saved favorites.');});return()=>{active=false}},[]);
 async function toggleFavorite(id:string){
  if(!loaded||lock.current)return;
  lock.current=true;setSaving(true);setNotice('');
  const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
  try{await AsyncStorage.setItem(favoriteKey,JSON.stringify(next));setFavorites(next)}catch{setNotice('Unable to save your favorites.');}finally{lock.current=false;setSaving(false)}
 }

 const people=makeProfiles(profiles);

 const visible=people.filter(p=>(!onlyFavorites||favorites.includes(p.id))&&
  (p.name+' '+p.style+' '+(themes[p.id]||''))
   .toLowerCase()
   .includes(query.toLowerCase().trim())
 );

 const usable=Math.min(width,1100)-d.space.edge*2;

 const columns=fontScale>1.25?1:
  width>=900?4:
  width>=650?3:
  width>=360?2:1;

 const cardWidth=Math.floor((usable-(columns-1)*12)/columns);

 const serif=Platform.OS==='ios'
  ?'Georgia':'serif';

 return <SafeAreaView
  edges={[]}
  style={{
   flex:1,backgroundColor:c.background
  }}>

  <ScrollView
   keyboardShouldPersistTaps="handled"
   contentContainerStyle={{
    padding:d.space.edge,paddingBottom:d.space.xxl,
    gap:d.space.base,width:'100%',
    maxWidth:1100,alignSelf:'center'
   }}>

   <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
    <BrandMark size={42}/>
    <View style={{flex:1}}><Text style={{...d.type.eyebrow,color:c.gold}}>TORN VEIL MINISTRIES</Text><Text style={{...d.type.supporting,color:c.muted}}>The Patristic Study Room</Text></View>
   </View>
   <View style={{backgroundColor:c.hero,borderRadius:26,borderWidth:1,borderColor:c.heroLine,overflow:'hidden'}}>
    <Image source={door} resizeMode="cover" style={{position:'absolute',right:0,top:0,width:'100%',height:'100%',opacity:.30}}/>
    <View style={{padding:20,gap:8,backgroundColor:'rgba(19,17,15,.68)'}}>
     <Text style={{...d.type.eyebrow,color:'#E5C78C'}}>THE ANCIENT WITNESSES</Text>
     <Text style={{...d.type.display,color:'#FFF4DF',fontSize:30,lineHeight:37}}>Converse with the Fathers</Text>
     <Text style={{...d.type.supporting,color:'#E5D8C0',maxWidth:460}}>Study the ancient faith through Scripture, original writings and historical dialogue.</Text>
    </View>
   </View>
   <TextInput
    accessibilityLabel="Find a historical figure"
    value={query}
    onChangeText={setQuery}
    placeholder="Search teachers or themes"
    placeholderTextColor={c.muted}
    style={{
     backgroundColor:c.panel,
     color:c.text,
     padding:16,fontSize:16,
     borderRadius:d.radius.control,borderWidth:1,borderColor:c.border
    }}/>

   <View style={{flexDirection:'row',gap:8}}>
    {[false,true].map(filter=><Pressable key={String(filter)} accessibilityRole="button" accessibilityState={{selected:onlyFavorites===filter}} onPress={()=>setOnlyFavorites(filter)} style={{flex:1,minHeight:44,borderRadius:d.radius.pill,borderWidth:1,borderColor:c.border,backgroundColor:onlyFavorites===filter?c.gold:c.panel,justifyContent:'center',alignItems:'center'}}><Text style={{color:onlyFavorites===filter?c.inverse:c.text,fontWeight:'600'}}>{filter?'Favorites ('+favorites.filter(id=>people.some(p=>p.id===id)).length+')':'All profiles'}</Text></Pressable>)}
   </View>
   {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
   <View style={{flexDirection:'row',alignItems:'baseline',justifyContent:'space-between',gap:8}}><Text style={{...d.type.section,color:c.text}}>Choose a teacher</Text><Text style={{...d.type.supporting,color:c.muted}}>{visible.length} profiles</Text></View>

   <View style={{
    flexDirection:'row',
    flexWrap:'wrap',gap:12
   }}>

    {visible.map(p=>{
     const image=
      resolveFatherPortrait(p.id,p.name,portraits);

     const marked=favorites.includes(p.id);
     return <View key={p.id} style={{width:cardWidth,position:'relative'}}><Pressable
      accessibilityRole="button"
      accessibilityLabel={
       'Open profile of '+p.name
      }
      onPress={()=>onSelect(p.id)}
      style={({pressed})=>({
       width:'100%',minWidth:0,opacity:pressed?.76:1,
       borderRadius:d.radius.panel,borderCurve:'continuous',
       overflow:'hidden',borderWidth:1,borderColor:c.border,
       backgroundColor:c.panel,padding:8
      })}>

      {image?<Image
       source={image}
       resizeMode="contain"
       style={{
        width:'100%',
        height:Math.min((cardWidth-18)*1.12,228),
        borderRadius:12,borderWidth:1,borderColor:dark?'#85704B':'#C8B18B',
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
       padding:8,paddingTop:12,gap:5
      }}>
       <Text style={{
        ...d.type.section,fontSize:19,lineHeight:24,color:c.text
       }}>{p.name}</Text>

       <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>{themes[p.id]||'Ancient Christian wisdom'}</Text>
       <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4,minHeight:36,borderTopWidth:1,borderColor:c.border,marginTop:4}}><Text style={{color:c.gold,fontSize:13,fontWeight:'600',flex:1}}>Converse</Text><Text style={{color:c.gold,fontSize:20}}>›</Text></View>
      </View>
     </Pressable>
     <Pressable accessibilityRole="button" accessibilityLabel={(marked?'Remove ':'Save ')+p.name+(marked?' from favorites':' to favorites')} accessibilityState={{selected:marked,disabled:!loaded||saving}} disabled={!loaded||saving} onPress={()=>void toggleFavorite(p.id)} style={{position:'absolute',top:13,right:13,width:44,height:44,borderRadius:22,backgroundColor:'#211913',borderWidth:1,borderColor:'#E5C78C',alignItems:'center',justifyContent:'center'}}>
      <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M6 3H18V21L12 17L6 21Z" stroke="#E5C78C" strokeWidth={1.5} strokeLinejoin="round" fill={marked?'#E5C78C':'none'}/></Svg>
     </Pressable></View>;
    })}
   </View>

   {!visible.length&&
    <Text style={{color:c.muted}}>
     {onlyFavorites?'No saved profiles match this search. Save a profile using its bookmark icon.':'No matching historical profiles.'}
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
