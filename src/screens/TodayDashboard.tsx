
import React,{useState,useCallback} from 'react';
import {View,Text,Image,Pressable,ScrollView,Platform} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import {useAppearance,GlassBackdrop} from '../theme/Appearance';
import wisdom from '../data/dailyWisdom.json';
import {scriptureOfDay} from '../data/patristicResearch';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const logo=require('../../assets/images/original-door.webp');
const serif=Platform.OS==='ios'?'Georgia':'serif';

const paths:Record<string,string>={
 book:'M12 5V21 M12 5C8 2 5 3 2 4V19C6 18 9 18 12 21C15 18 18 18 22 19V4C19 3 16 2 12 5Z',
 prayer:'M12 2V22 M5 9H19',
 temple:'M3 21H21 M6 21V10L12 4L18 10V21 M12 1V4 M10 21V15H14V21',
 fathers:'M3 3H18V15H9L3 20Z M7 7H14 M7 11H12',
 journal:'M5 3H20V21H5Z M2 7H8 M2 12H8 M2 17H8 M11 8H16 M11 12H16',
 compass:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2 M16 8L14 14L8 16L10 10Z',
 settings:'M12 3V6 M12 18V21 M3 12H6 M18 12H21 M6 6L8 8 M16 16L18 18 M6 18L8 16 M16 8L18 6 M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7',
 search:'M10 3A7 7 0 1 0 10 17A7 7 0 1 0 10 3 M15 15L22 22',
 bookmark:'M5 3H19V21L12 16L5 21Z',
 play:'M5 3L21 12L5 21Z',
 shop:'M3 7H21L19 22H5Z M8 7V5A4 4 0 0 1 16 5V7',
 person:'M12 3A4 4 0 1 0 12 11A4 4 0 1 0 12 3 M4 22V19C4 12 20 12 20 19V22'
};

type Item={
 title:string;
 detail:string;
 icon:string;
 route:string;
 tab?:boolean;
 params?:any;
};

const collections:Record<string,Item[]>={
 Library:[
 {title:'Scripture',detail:'Greek and English',icon:'book',route:'BibleLibrary'},
 {title:'The Fathers',detail:'Ancient witnesses',icon:'fathers',route:'ChatWithFathers',tab:true},
 {title:'Greek Studies',detail:'Language of Scripture',icon:'book',route:'Lexicon',tab:true},
 {title:'Sacred Spaces',detail:'Eden and the Temple',icon:'temple',route:'SacredSpaces'},
 {title:'Research',detail:'Study resources',icon:'search',route:'ResearchLibrary'},
{title:'Ancient Library',detail:'Study resources',icon:'search',route:'AncientLibrary'},
 {title:'Saved Research',detail:'Your collection',icon:'bookmark',route:'Bookmarks'}
 ],
 Formation:[
 {title:'Sonship',detail:'Identity in Christ',icon:'person',route:'Academy',params:{pillar:'Sonship'}},
 {title:'Union with God',detail:'Divine participation',icon:'prayer',route:'Academy',params:{pillar:'Union with God'}},
 {title:'Living Temple',detail:'God’s dwelling',icon:'temple',route:'Academy',params:{pillar:'Living Temple'}},
 {title:'Living Spirit',detail:'Prayer and discernment',icon:'prayer',route:'Academy',params:{pillar:'Living Spirit'}},
 {title:'Mystic Academy',detail:'Guided study',icon:'book',route:'Academy',params:{pillar:null}},
 {title:'The Journey',detail:'Spiritual formation',icon:'compass',route:'Journey'},
 {title:'My Journal',detail:'Personal reflections',icon:'journal',route:'PersonalSanctuary'},
 {title:'The Hours',detail:'Daily prayer',icon:'prayer',route:'Liturgy',tab:true},
 {title:'Calendar',detail:'Daily resources',icon:'book',route:'Daily'},
 {title:'Church Fathers',detail:'Guided theology',icon:'fathers',route:'Academy',params:{pillar:'Church Fathers'}}
 ],
 Ministry:[
 {title:'Teaching Vault',detail:'Torn Veil Ministries',icon:'play',route:'Teachings'},
 {title:'From Adam to Christ',detail:'Book companion',icon:'book',route:'BookCompanion'},
 {title:'Patristic Mystic Shop',detail:'Ministry merchandise',icon:'shop',route:'Shop'},
 {title:'My Account',detail:'Personal sanctuary',icon:'person',route:'AccountTab',tab:true},
 {title:'Ministry Studio',detail:'Administration',icon:'settings',route:'Admin'}
 ]
};

export default function TodayDashboard({navigation}:any){
 const {colors:c,dark}=useAppearance();

 const [page,setPage]=useState('Today');
 const [category,setCategory]=useState('Library');
 const insets=useSafeAreaInsets();
 const [width,setWidth]=useState(0);
 const [last,setLast]=useState<any>(null);

 useFocusEffect(useCallback(()=>{
  let active=true;
  AsyncStorage.getItem('pm.reading.progress.v1')
   .then(raw=>{
    if(active)setLast(raw?JSON.parse(raw):null);
   }).catch(()=>{});
  return ()=>{active=false;};
 },[]));

 const now=new Date();
 const day=Math.floor(Date.UTC(
  now.getFullYear(),now.getMonth(),now.getDate()
 )/86400000);
 const daily=wisdom[day%wisdom.length];

 const date=now.toLocaleDateString(undefined,{
  weekday:'long',month:'long',day:'numeric'
 });

 

 const verse=scriptureOfDay(now);
 const reading=[verse.label,verse.book,verse.chapter];
 const openVerse=()=>navigation.navigate('BibleLibrary',{studyReference:{edition:verse.edition,book:verse.book,chapter:verse.chapter,verse:verse.verse}});

 function open(item:Item){
  if(item.tab){
   navigation.getParent()?.navigate(item.route);
  }else{
   navigation.navigate(item.route,item.params);
  }
 }

 function icon(name:string,size=26){
  return <Svg width={size} height={size} viewBox="0 0 24 24">
   <Path d={paths[name]} stroke={c.gold}
    strokeWidth={1.5} fill="none"
    strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>;
 }

 const surface=dark?'#24211d':'#fffcf5';

 function tiles(items:Item[]){
  return <View style={{
   flexDirection:'row',flexWrap:'wrap',
   justifyContent:'space-between',rowGap:12
  }}>
   {items.map(item=>
    <Pressable key={item.title}
     accessibilityRole="button"
     accessibilityLabel={item.title}
     onPress={()=>open(item)}
     style={{
      width:width>=750?'32%':'48%',
      minHeight:108,borderRadius:18,
      backgroundColor:surface,padding:17,
      gap:11,justifyContent:'center'
     }}>
     {icon(item.icon)}
     <Text style={{
      color:c.text,fontSize:19,fontFamily:serif
     }}>{item.title}</Text>
     <Text style={{
      color:c.muted,fontSize:12,lineHeight:17
     }}>{item.detail}</Text>
    </Pressable>
   )}
  </View>;
 }

 return <ScrollView
  style={{flex:1,backgroundColor:c.background}}
  contentContainerStyle={{
   width:'100%',maxWidth:1100,
   alignSelf:'center',paddingHorizontal:18,paddingTop:Math.max(insets.top,12)+8,
   paddingBottom:24,gap:18
  }}
  keyboardShouldPersistTaps="handled">

  <View style={{
   flexDirection:'row',alignItems:'center',gap:12
  }}>
   <Image source={logo}
    accessibilityLabel="Torn Veil Ministries original logo"
    style={{width:48,height:48,borderRadius:13}}/>

   <View style={{flex:1,gap:4}}>
    <Text style={{
     color:c.gold,fontSize:12,letterSpacing:1.7
    }}>PATRISTIC MYSTIC</Text>
    <Text style={{
     color:c.muted,fontSize:11
    }}>Face to Face with God</Text>
   </View>

   <Pressable accessibilityLabel="Search"
    onPress={()=>navigation.navigate('ResearchLibrary')}
    style={{padding:10}}>
    {icon('search',23)}
   </Pressable>

   <Pressable accessibilityRole="button" accessibilityLabel="My account"
    onPress={()=>navigation.getParent()?.navigate('AccountTab')}
    style={{padding:10}}>
    {icon('person',23)}
   </Pressable>
  </View>

  <View style={{
   flexDirection:'row',gap:5,padding:5,
   borderRadius:24,overflow:'hidden'
  }}>
   <GlassBackdrop/>
   {['Today','Explore'].map(name=>
    <Pressable key={name}
     accessibilityRole="button"
     accessibilityState={{selected:page===name}}
     onPress={()=>setPage(name)}
     style={{
      flex:1,padding:12,borderRadius:20,
      alignItems:'center',
      backgroundColor:page===name?c.gold:'transparent'
     }}>
     <Text style={{
      color:page===name?c.inverse:c.text,
      fontWeight:'600'
     }}>{name}</Text>
    </Pressable>
   )}
  </View>

  <View onLayout={e=>setWidth(e.nativeEvent.layout.width)}
   style={{gap:22}}>

  {page==='Today'?<>
   <View style={{gap:5}}>
    <Text style={{
     color:c.muted,fontSize:13
    }}>{date}</Text>
    <Text style={{
     color:c.text,fontSize:36,fontFamily:serif
    }}>Today</Text>
   </View>

   <Pressable accessibilityRole="button" accessibilityLabel={'Scripture of the day, '+verse.label} onPress={openVerse}
    style={{backgroundColor:surface,borderRadius:24,padding:22,gap:10,borderWidth:1,borderColor:c.border}}>
    <Text style={{color:c.gold,fontSize:11,letterSpacing:1.6}}>SCRIPTURE OF THE DAY</Text>
    <Text style={{color:c.text,fontFamily:serif,fontSize:23,lineHeight:34}}>{verse.text||verse.label}</Text>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
     <Text style={{color:c.gold,fontSize:15,fontWeight:'600'}}>{verse.label}</Text>
     <Text style={{color:c.gold,fontSize:13}}>Read in Bible ›</Text>
    </View>
   </Pressable>

   <Pressable accessibilityRole="button"
    onPress={()=>navigation.navigate('BookCompanion')}
    style={{
     backgroundColor:dark?'#302820':'#e9ddc7',
     borderRadius:30,padding:25,gap:17
    }}>
    <Text style={{
     color:c.gold,fontSize:11,letterSpacing:2
    }}>DAILY WISDOM</Text>
    <Text style={{
     color:c.text,fontFamily:serif,
     fontSize:27,lineHeight:38
    }}>“{daily.quote}”</Text>
    <Text style={{
     color:c.muted,fontSize:12,lineHeight:19
    }}>A House Not Made With Hands
     {'\n'}{daily.chapter}, p. {daily.page}</Text>
    <Text style={{
     color:c.gold,fontSize:13
    }}>Read reflection  ›</Text>
   </Pressable>

   <Text style={{
    color:c.text,fontSize:24,fontFamily:serif
   }}>Your daily rhythm</Text>

   {tiles([
    {title:'Bible',detail:'Read and study',icon:'book',route:'BibleLibrary'},
    {title:'Prayer',detail:'The Hours',icon:'prayer',
     route:'Liturgy',tab:true},
    {title:'The Fathers',detail:'Ancient wisdom',icon:'fathers',
     route:'ChatWithFathers',tab:true},
    {title:'My Journal',detail:'Personal reflection',icon:'journal',
     route:'PersonalSanctuary'}
   ])}

   <Pressable accessibilityRole="button"
    onPress={()=>navigation.navigate('BibleLibrary',{
     studyReference:last?{
      edition:last.edition,
      book:last.book.toUpperCase(),
      chapter:last.chapter
     }:{book:reading[1],chapter:reading[2]}
    })}
    style={{
     backgroundColor:surface,borderRadius:25,
     padding:20,flexDirection:'row',
     alignItems:'center',gap:16
    }}>
    {icon('bookmark',30)}
    <View style={{flex:1,gap:6}}>
     <Text style={{
      color:c.gold,fontSize:10,letterSpacing:1.5
     }}>CONTINUE READING</Text>
     <Text style={{
      color:c.text,fontSize:23,fontFamily:serif
     }}>{last?.label||reading[0]}</Text>
     <Text style={{
      color:c.muted,fontSize:12
     }}>{last?'Resume your study':'Begin your study'}</Text>
    </View>
    <Text style={{color:c.gold,fontSize:25}}>›</Text>
   </Pressable>

   <Pressable onPress={()=>setPage('Explore')}
    style={{alignItems:'center',padding:14}}>
    <Text style={{color:c.gold,fontSize:15}}>
     Explore the library  ›
    </Text>
   </Pressable>
  </>:<>
   <View style={{gap:6}}>
    <Text style={{
     color:c.text,fontSize:42,fontFamily:serif
    }}>Explore</Text>
    <Text style={{
     color:c.muted,fontSize:14
    }}>Discover the ancient faith</Text>
   </View>

   <View style={{
    flexDirection:'row',gap:8
   }}>
    {Object.keys(collections).map(name=>
     <Pressable key={name}
      accessibilityRole="button"
      accessibilityState={{selected:category===name}}
      onPress={()=>setCategory(name)}
      style={{
       flex:1,borderRadius:20,paddingVertical:13,
       alignItems:'center',
       backgroundColor:category===name?c.gold:surface
      }}>
      <Text style={{
       color:category===name?c.inverse:c.text,
       fontSize:13,fontWeight:'600'
      }}>{name}</Text>
     </Pressable>
    )}
   </View>

   {tiles(collections[category])}
  </>}

  </View>
 </ScrollView>;
}
