import React,{useState,useEffect} from 'react';
import {View,Text,ScrollView,Pressable,useWindowDimensions,Linking,Alert} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import Header from '@components/Shared/Header';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import corpus from '../data/scriptureLibrary.json';

// Traditional prayers: Isabel F. Hapgood, Service Book (1906), public-domain English translation.
const heavenlyKing='O heavenly King, the Comforter, Spirit of Truth, who art in all places and fillest all things; Treasury of good things and Giver of life: Come and take up thine abode in us, and cleanse us from every stain; and save our souls, O Good One.';
const vespersHymn='O gladsome radiance of the holy glory of the Father immortal, heavenly, holy, blessed, Jesus Christ!\n\nIn that we now are come unto the setting of the sun, and behold the light of even, we hymn thee, Father, Son, and Holy Spirit, God.\n\nFor meet is it that at all times thou shouldest be magnified by voices propitious, O Son of God, who bestowest life. For which cause all the world doth glorify thee.';
const hours=[
 {name:'First Hour',time:'6 AM',psalm:'5',focus:'At the beginning of the day.',prayer:heavenlyKing},
 {name:'Third Hour',time:'9 AM',psalm:'50',focus:'Prayer in the Holy Spirit.',prayer:heavenlyKing},
 {name:'Sixth Hour',time:'Noon',psalm:'90',focus:'Prayer at midday.',prayer:heavenlyKing},
 {name:'Ninth Hour',time:'3 PM',psalm:'83',focus:'Remember the Cross.',prayer:heavenlyKing},
 {name:'Vespers',time:'Evening',psalm:'140',focus:'Give thanks at the setting of the sun.',prayer:vespersHymn}
];
function currentIndex(){const h=new Date().getHours();return h>=6&&h<9?0:h>=9&&h<12?1:h>=12&&h<15?2:h>=15&&h<18?3:4;}
const brenton=(corpus as unknown as Record<string,Record<string,Record<string,string[][]>>>).Brenton;
const psalmBook=Object.keys(brenton||{}).find(k=>['psa','ps','psalm','psalms'].includes(k.toLowerCase()));

export const LiturgyScreen:React.FC<any>=({navigation})=>{
 const {colors:c}=useAppearance();
 const {width}=useWindowDimensions();
 const [selected,setSelected]=useState(currentIndex);
 const [quiet,setQuiet]=useState(false);
 const [seconds,setSeconds]=useState(60);
 const [size,setSize]=useState(22);
 const current=hours[selected];
 const verses=psalmBook?brenton[psalmBook]?.[current.psalm]||[]:[];
 useEffect(()=>{
  if(!quiet||seconds===0)return;
  const timer=setTimeout(()=>setSeconds(v=>Math.max(0,v-1)),1000);
  return ()=>clearTimeout(timer);
 },[quiet,seconds]);
 const choose=(i:number)=>{setSelected(i);setQuiet(false);setSeconds(60);};
 const button=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:44,borderRadius:d.radius.control,padding:12,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,alignItems:'center',justifyContent:'center',opacity:pressed?.7:1})}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:c.background}}>
  <Header title="The Hours" subtitle="A rhythm of prayer" showBack={false}/>
  <ScrollView contentContainerStyle={{width:'100%',maxWidth:width>=760?760:1100,alignSelf:'center',padding:d.space.edge,paddingBottom:d.space.xxl,gap:d.space.lg}}>
   <View style={{borderRadius:d.radius.hero,borderCurve:'continuous',backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,padding:d.space.lg,gap:d.space.md,alignItems:'center'}}>
    <Svg width={48} height={48} viewBox="0 0 48 48" accessible={false}><Path d="M24 3V45 M10 17H38 M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24" stroke="#E5C78C" strokeWidth="1.2" strokeLinecap="round" fill="none"/></Svg>
    <Text style={[d.type.eyebrow,{color:'#E5C78C'}]}>A MOMENT IN HIS PRESENCE</Text>
    <Text style={[d.type.title,{color:c.onHero,textAlign:'center'}]}>{current.name} · {current.time}</Text>
    <Text style={[d.type.supporting,{color:'#D6C4A5',textAlign:'center'}]}>{current.focus}</Text>
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {hours.map((h,i)=><Pressable key={h.name} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>choose(i)} style={{minHeight:44,paddingHorizontal:14,paddingVertical:10,borderRadius:d.radius.pill,backgroundColor:i===selected?c.gold:c.panel,borderColor:c.border,borderWidth:1,alignItems:'center'}}>
     <Text style={{color:i===selected?c.inverse:c.text,fontWeight:'600'}}>{h.name}</Text><Text style={{color:i===selected?c.inverse:c.muted,fontSize:12}}>{h.time}</Text>
    </Pressable>)}
   </View>
   <Text style={[d.type.supporting,{color:c.muted}]}>Selected prayers and Psalms from the Orthodox tradition for personal devotion. This is not the complete office. Liturgical texts vary by season and local practice.</Text>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>{selected===4?'01 · EVENING HYMN':'01 · TRADITIONAL PRAYER'}</Text>
    <Text selectable style={[d.type.section,{color:c.text,lineHeight:36,fontStyle:'italic'}]}>{current.prayer}</Text>
    <Text style={[d.type.supporting,{color:c.muted}]}>Hapgood Service Book (1906) · traditional text</Text>
   </View>
   <Pressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://archive.org/details/cu31924029363128').catch(()=>Alert.alert('Unable to open service book'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Read the historical service book ↗</Text></Pressable>
   <View style={{height:1,backgroundColor:c.border}}/>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>02 · SCRIPTURE</Text>
    <Text style={[d.type.title,{color:c.text}]}>Psalm {current.psalm}</Text>
    <Text style={[d.type.supporting,{color:c.muted}]}>Brenton · Septuagint collection</Text>
    <View style={{flexDirection:'row',gap:8}}>{button('A−',()=>setSize(v=>Math.max(16,v-2)))}{button('A+',()=>setSize(v=>Math.min(32,v+2)))}</View>
    {verses.length?verses.map(([number,text],i)=><Text key={number+i} selectable style={[d.type.section,{fontSize:size,lineHeight:size*1.65,color:c.text}]}><Text style={{fontSize:12,color:c.gold}}>{number}  </Text>{text}</Text>):<Text style={[d.type.body,{color:c.muted}]}>This Psalm is not available in the installed edition.</Text>}
   </View>
   <View style={{height:1,backgroundColor:c.border}}/>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>03 · OPTIONAL PERSONAL DEVOTION</Text>
    <Text style={[d.type.body,{color:c.text}]}>Spend a minute in quiet prayer. You may continue for as long as you wish.</Text>
    <Text accessibilityLabel={seconds+' seconds remaining'} style={[d.type.display,{textAlign:'center',color:c.gold,fontVariant:['tabular-nums']}]}>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</Text>
    {button(seconds===0?'Begin again':quiet?'Pause':'Begin stillness',()=>{if(seconds===0){setSeconds(60);setQuiet(true);}else setQuiet(v=>!v);})}
    {button('Reset',()=>{setQuiet(false);setSeconds(60);})}
   </View>
   {button('Reflect in my journal',()=>navigation.navigate('Home',{screen:'PersonalSanctuary'}))}
  </ScrollView>
 </View>;
};
export default LiturgyScreen;
