import {useAuth} from '../auth/Auth';
import {BrandMark} from './BrandIdentity';
import {resolveFatherPortrait} from './FatherPortraits';
import SanctuaryCarousel from './SanctuaryCarousel';

import React,{useState,useEffect,useRef,useMemo} from 'react';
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

import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from
 '../theme/Appearance';

const door=require('../../assets/images/original-door.webp');
const themes:Record<string,string>={paul:'Sonship · Grace',john:'Abiding · Divine life',peter:'Hope · Holiness',mary:'Incarnation · Discipleship',ignatius:'Christ · Unity',irenaeus:'Adam · Restoration',athanasius:'Incarnation · Theosis',basil:'Life in the Spirit',gregory:'Divine likeness',cyril:'Union with Christ',isaac:'Prayer · Mercy',ephrem:'Paradise · Symbolism',maximus:'Logos · Participation',chrysostom:'Scripture · Pastoral life'};
const library=[...require(
 '../data/ancient-library.json'
), ...require('../data/ancient-selections.json')];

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
function ScopedGallery({profiles,portraits,onSelect,owner,favoriteRequest}:any){

 const {colors:c,dark}=useAppearance();
 const {width,fontScale}=useWindowDimensions();

 const [query,setQuery]=useState('');
 const [favorites,setFavorites]=useState<string[]>([]);
 const [filter,setFilter]=useState(favoriteRequest?'Favorites':'All');
 useEffect(()=>{if(favoriteRequest){setFilter('Favorites');setQuery('');}},[favoriteRequest]);
 const onlyFavorites=filter==='Favorites';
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

 const people=useMemo(()=>makeProfiles(profiles),[profiles]);
 const roles:Record<string,string>={paul:'Apostle',john:'Apostle',peter:'Apostle',mary:'Biblical witness',ignatius:'Apostolic Father',irenaeus:'Early Father',athanasius:'Bishop · Theologian',basil:'Cappadocian Father',gregory:'Cappadocian Father',cyril:'Bishop · Theologian',isaac:'Ascetic · Syriac tradition',ephrem:'Poet · Syriac tradition',maximus:'Theologian · Confessor',chrysostom:'Bishop · Preacher'};
 const groups:Record<string,string[]>={'Apostles':['paul','john','peter'],'Early Church':['ignatius','irenaeus'],'Later Fathers':['athanasius','basil','gregory','cyril','isaac','ephrem','maximus','chrysostom'],'Biblical witness':['mary']};
 const featured=people.filter(p=>['paul','john','irenaeus','athanasius','chrysostom'].includes(p.id));

 const visible=people.filter(p=>(filter==='All'||(onlyFavorites?favorites.includes(p.id):groups[filter]?.includes(p.id)))&&
  (p.name+' '+p.style+' '+(themes[p.id]||'')+' '+(roles[p.id]||''))
   .toLowerCase()
   .includes(query.toLowerCase().trim())
 );

 const usable=Math.min(width,1100)-d.space.edge*2;

 const columns=fontScale>1.25?1:width>=900?3:width>=600?2:width>=360?2:1;
 const compact=columns>1&&width<600;

 const cardWidth=Math.floor((usable-(columns-1)*12)/columns);

 const portraitTones=['#3A4731','#3F3047','#443323','#293E4C','#4B3027'];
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
    padding:d.space.edge,paddingBottom:54,
    gap:14,width:'100%',
    maxWidth:1100,alignSelf:'center'
   }}>

   <View style={{gap:8,paddingTop:4}}>
    <Text style={{...d.type.eyebrow,color:c.gold}}>THE ANCIENT WITNESSES</Text>
    <Text accessibilityRole="header" style={{...d.type.display,color:c.text,fontSize:30,lineHeight:37}}>The Fathers</Text>
    <Text style={{...d.type.body,color:c.muted,maxWidth:540}}>Study Scripture and the ancient witnesses through their original writings.</Text>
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
     padding:13,fontSize:16,
     borderRadius:18,borderWidth:1,borderColor:c.border
    }}/>

   <ScrollView horizontal showsHorizontalScrollIndicator={false} directionalLockEnabled contentContainerStyle={{gap:7}}>{['All','Apostles','Early Church','Later Fathers','Biblical witness','Favorites'].map(item=><Pressable key={item} accessibilityRole="button" accessibilityState={{selected:filter===item}} onPress={()=>setFilter(item)} style={{minHeight:44,paddingHorizontal:14,borderRadius:22,borderWidth:1,borderColor:filter===item?c.gold:c.border,backgroundColor:filter===item?c.gold:c.panel,justifyContent:'center'}}><Text style={{fontSize:14,color:filter===item?c.inverse:c.text,fontWeight:'600'}}>{item==='Favorites'?'Favorites ('+favorites.filter(id=>people.some(p=>p.id===id)).length+')':item}</Text></Pressable>)}</ScrollView>
   {filter==='All'&&!query.trim()&&featured.length>0&&<View style={{gap:8}}><Text style={{...d.type.section,color:c.text}}>Begin with the witnesses</Text><SanctuaryCarousel label="featured witness" items={featured} keyFor={p=>p.id} renderItem={p=><Pressable accessibilityRole="button" accessibilityLabel={'Study '+p.name} onPress={()=>onSelect(p.id)} style={{flex:1,flexDirection:'row',alignItems:'center',gap:14,padding:14,borderRadius:24,borderCurve:'continuous',backgroundColor:c.hero,borderWidth:1,borderColor:c.heroLine}}><Image source={resolveFatherPortrait(p.id,p.name,portraits)} resizeMode="contain" accessibilityLabel={'Traditional icon of '+p.name} style={{width:82,height:112,borderRadius:12,backgroundColor:'#2B251C'}}/><View style={{flex:1,gap:6}}><Text style={{...d.type.eyebrow,color:'#F4CB70'}}>{roles[p.id]}</Text><Text style={{...d.type.section,color:'#FFF5DF'}}>{p.name}</Text><Text style={{...d.type.supporting,color:'#E8D9B9'}}>{themes[p.id]}</Text><Text style={{color:'#F4CB70',fontWeight:'600'}}>Study the sources ›</Text></View></Pressable>}/></View>}
   {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
   <View style={{flexDirection:'row',alignItems:'baseline',justifyContent:'space-between',gap:8}}><Text style={{...d.type.section,color:c.text}}>Explore all witnesses</Text><Text style={{...d.type.supporting,color:c.muted}}>{visible.length} profiles</Text></View>

   <View style={{
    flexDirection:'row',
    flexWrap:'wrap',gap:12
   }}>

    {visible.map((p,portraitIndex)=>{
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
       borderRadius:22,borderCurve:'continuous',
       overflow:'hidden',borderWidth:1,borderColor:c.border,
       backgroundColor:c.panel,padding:compact?0:14,flexDirection:compact?'column':'row',alignItems:compact?'stretch':'center',gap:compact?0:12
      })}>

      {image?<View style={{width:compact?'100%':96,height:compact?Math.max(125,Math.min(172,cardWidth*.95)):130,backgroundColor:portraitTones[people.findIndex(x=>x.id===p.id)%portraitTones.length],padding:5,borderBottomWidth:compact?1:0,borderColor:'#B88B43',borderRadius:compact?0:14}}><Image
       source={image}
       resizeMode="contain"
       style={{
        width:'100%',height:'100%',
        borderRadius:12,borderWidth:1,borderColor:'#B88B43',
        backgroundColor:'#30291E'
       }}/></View>:<View style={{
        width:compact?'100%':88,height:compact?158:108,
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
       flex:1,paddingVertical:compact?12:8,paddingHorizontal:compact?12:0,paddingRight:compact?12:38,gap:5,minHeight:compact?116:0
      }}>
       <Text style={{fontSize:11,lineHeight:15,color:c.gold,fontWeight:'600'}}>{roles[p.id]||'Ancient witness'}</Text>
       <Text style={{
        ...d.type.section,fontSize:compact?17:20,lineHeight:compact?22:26,color:c.text
       }}>{p.name}</Text>

       <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>{themes[p.id]||'Ancient Christian wisdom'}</Text>
       <Text style={{color:c.gold,fontSize:13,fontWeight:'600',paddingTop:2}}>Study ›</Text>
      </View>
     </Pressable>
     <Pressable accessibilityRole="button" accessibilityLabel={(marked?'Remove ':'Save ')+p.name+(marked?' from favorites':' to favorites')} accessibilityState={{selected:marked,disabled:!loaded||saving}} disabled={!loaded||saving} onPress={()=>void toggleFavorite(p.id)} style={{position:'absolute',top:8,right:8,width:44,height:44,borderRadius:22,backgroundColor:compact?'rgba(23,21,15,.84)':c.porphyryWash,borderWidth:1,borderColor:compact?'#E5C78C':c.border,alignItems:'center',justifyContent:'center'}}>
      <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M6 3H18V21L12 17L6 21Z" stroke={compact?'#E5C78C':c.gold} strokeWidth={1.5} strokeLinejoin="round" fill={marked?(compact?'#E5C78C':c.gold):'none'}/></Svg>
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
