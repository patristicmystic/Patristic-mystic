import {LocalHorizontalScroll} from '../navigation/TabSwipeSurface';
import {useAuth} from '../auth/Auth';
import {resolveFatherPortrait} from './FatherPortraits';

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

import {useAppearance,sanctuaryDesign as d} from
 '../theme/Appearance';

const themes:Record<string,string>={paul:'Sonship · Grace',john:'Abiding · Divine life',peter:'Hope · Holiness',mary:'Incarnation · Discipleship',ignatius:'Christ · Unity',irenaeus:'Adam · Restoration',athanasius:'Incarnation · Theosis',basil:'Life in the Spirit',gregory:'Divine likeness',cyril:'Union with Christ',isaac:'Prayer · Mercy',ephrem:'Paradise · Symbolism',maximus:'Logos · Participation',chrysostom:'Scripture · Pastoral life'};
import catalog from '../data/libraryCatalog.json';
const authorAliases:Record<string,string>={irenaeusoflyons:'Irenaeus',athanasiusofalexandria:'Athanasius',basilofcaesarea:'Basil the Great'};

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

 const alias=authorAliases[n];
 const authors=Array.from(new Set(catalog.filter(w=>w.collection==='Christian').map(w=>w.author)));
 return authors.find(a=>a===alias||normalize(a)===n);
}

export default function FathersGallery(props:any){
 const {session}=useAuth();const owner=session?.user.id||'guest';
 return <ScopedGallery key={owner} {...props} owner={owner}/>;
}
function ScopedGallery({profiles,portraits,onSelect,owner,favoriteRequest}:any){

 const {colors:c}=useAppearance();const {fontScale}=useWindowDimensions();const [available,setAvailable]=useState(0);const columns=available>=700&&fontScale<=1.2?2:1;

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

 const visible=people.filter(p=>(filter==='All'||(onlyFavorites?favorites.includes(p.id):groups[filter]?.includes(p.id)))&&
  (p.name+' '+p.style+' '+(themes[p.id]||'')+' '+(roles[p.id]||''))
   .toLowerCase()
   .includes(query.toLowerCase().trim())
 );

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

   <View style={{gap:6,paddingTop:4}}>
    <Text accessibilityRole="header" style={{...d.type.display,color:c.text,fontSize:30,lineHeight:37}}>The Fathers</Text>
    <Text style={{...d.type.body,color:c.muted,maxWidth:540}}>Explore the lives, writings and spiritual theology of the early Christian witnesses.</Text>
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

   <LocalHorizontalScroll horizontal showsHorizontalScrollIndicator={false} directionalLockEnabled contentContainerStyle={{gap:7}}>{['All','Apostles','Early Church','Later Fathers','Biblical witness','Favorites'].map(item=><Pressable key={item} accessibilityRole="button" accessibilityState={{selected:filter===item}} onPress={()=>setFilter(item)} style={{minHeight:44,paddingHorizontal:14,borderRadius:22,borderWidth:1,borderColor:filter===item?c.gold:c.border,backgroundColor:filter===item?c.gold:c.panel,justifyContent:'center'}}><Text style={{fontSize:14,color:filter===item?c.inverse:c.text,fontWeight:'600'}}>{item==='Favorites'?'Favorites ('+favorites.filter(id=>people.some(p=>p.id===id)).length+')':item}</Text></Pressable>)}</LocalHorizontalScroll>
   {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
   <View style={{flexDirection:'row',alignItems:'baseline',justifyContent:'space-between',gap:8}}><Text style={{...d.type.section,color:c.text}}>The witnesses</Text><Text style={{...d.type.supporting,color:c.muted}}>{visible.length} profiles</Text></View>

   <View onLayout={e=>setAvailable(e.nativeEvent.layout.width)} style={{flexDirection:'row',flexWrap:'wrap',gap:12}}>
    {visible.map(p=>{
     const image=resolveFatherPortrait(p.id,p.name,portraits),marked=favorites.includes(p.id);
     return <View key={p.id} style={{width:columns===2?Math.floor((available-12)/2):'100%',flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:c.border,borderRadius:18,backgroundColor:c.panel,padding:12}}>
      <Pressable accessibilityRole="button" accessibilityLabel={'Open profile of '+p.name} onPress={()=>onSelect(p.id)} style={({pressed})=>({flex:1,flexDirection:'row',alignItems:'center',gap:15,minHeight:90,opacity:pressed?.65:1})}>
       <View style={{width:72,height:94,borderRadius:8,borderWidth:1,borderColor:c.heroLine,overflow:'hidden',backgroundColor:c.quiet,alignItems:'center',justifyContent:'center'}}>{image?<Image source={image} resizeMode="contain" style={{width:'100%',height:'100%'}}/>:<Text style={{fontFamily:serif,fontSize:32,color:c.gold}}>{p.name.charAt(0)}</Text>}</View>
       <View style={{flex:1,gap:5}}><Text style={{fontFamily:serif,fontSize:21,lineHeight:27,color:c.text}}>{p.name}</Text><Text style={{fontSize:12,color:c.gold}}>{roles[p.id]||'Ancient witness'}</Text><Text style={{...d.type.supporting,color:c.muted}}>{themes[p.id]||'Ancient Christian wisdom'}</Text></View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={(marked?'Remove ':'Save ')+p.name+(marked?' from favorites':' to favorites')} accessibilityState={{selected:marked,disabled:!loaded||saving}} disabled={!loaded||saving} onPress={()=>void toggleFavorite(p.id)} style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Svg width={18} height={20} viewBox="0 0 24 24"><Path d="M6 3H18V21L12 17L6 21Z" stroke={c.gold} strokeWidth={1.5} strokeLinejoin="round" fill={marked?c.gold:'none'}/></Svg></Pressable>
     </View>;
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
