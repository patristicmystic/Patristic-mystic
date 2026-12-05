import React,{useState,useEffect} from 'react';
import {View,Text,ScrollView,Pressable,useWindowDimensions,Linking,Alert,Modal,SafeAreaView} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import Header from '@components/Shared/Header';
import NarrationControl from '../components/NarrationControl';
import {useIsFocused} from '@react-navigation/native';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import corpus from '../data/scriptureLibrary.json';

// Traditional prayers: Isabel F. Hapgood, Service Book (1906), public-domain English translation.
const heavenlyKing='O heavenly King, the Comforter, Spirit of Truth, who art in all places and fillest all things; Treasury of good things and Giver of life: Come and take up thine abode in us, and cleanse us from every stain; and save our souls, O Good One.';
const vespersHymn='O gladsome radiance of the holy glory of the Father immortal, heavenly, holy, blessed, Jesus Christ!\n\nIn that we now are come unto the setting of the sun, and behold the light of even, we hymn thee, Father, Son, and Holy Spirit, God.\n\nFor meet is it that at all times thou shouldest be magnified by voices propitious, O Son of God, who bestowest life. For which cause all the world doth glorify thee.';
const hours=[
 {name:'First Hour',time:'6 AM',psalms:['5','89','100'],focus:'At the beginning of the day.',prayer:heavenlyKing},
 {name:'Third Hour',time:'9 AM',psalms:['16','24','50'],focus:'Prayer in the Holy Spirit.',prayer:heavenlyKing},
 {name:'Sixth Hour',time:'Noon',psalms:['53','54','90'],focus:'Prayer at midday.',prayer:heavenlyKing},
 {name:'Ninth Hour',time:'3 PM',psalms:['83','84','85'],focus:'Remember the Cross.',prayer:heavenlyKing},
 {name:'Vespers',time:'Evening',psalms:['140'],focus:'Give thanks at the setting of the sun.',prayer:vespersHymn}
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
 const [sourcesOpen,setSourcesOpen]=useState(false),[prayerFocus,setPrayerFocus]=useState(false);
 const current=hours[selected];
 const eveningPrayer='The Father is my hope; the Son is my refuge; the Holy Spirit is my protector. O Holy Trinity, glory to thee.';
 const trisagion='O Holy God, Holy Mighty, Holy Immortal One, have mercy upon us.';
 const focused=useIsFocused();
 const psalms=current.psalms.map(psalm=>({psalm,verses:psalmBook?brenton[psalmBook]?.[psalm]||[]:[]}));
 useEffect(()=>{
  if(!focused||!quiet||seconds===0)return;
  const timer=setTimeout(()=>setSeconds(v=>Math.max(0,v-1)),1000);
  return ()=>clearTimeout(timer);
 },[quiet,seconds,focused]);
 const choose=(i:number)=>{setSelected(i);setQuiet(false);setSeconds(60);};
 const button=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:44,borderRadius:d.radius.pill,padding:12,borderWidth:1,borderColor:c.border,overflow:'hidden',alignItems:'center',justifyContent:'center',opacity:pressed?.7:1})}><GlassBackdrop/><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 return <View style={{flex:1,backgroundColor:c.background}}>
  <Header title="Prayer" subtitle="A rhythm of prayer" showBack={false}/>
  <Modal visible={prayerFocus} animationType="fade" onRequestClose={()=>setPrayerFocus(false)}><SafeAreaView style={{flex:1,backgroundColor:c.background}}><View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:18}}><Text style={[d.type.eyebrow,{color:c.gold}]}>{current.name.toUpperCase()}</Text>{button('Done',()=>setPrayerFocus(false))}</View><ScrollView contentContainerStyle={{padding:26,paddingBottom:48,maxWidth:700,width:'100%',alignSelf:'center',gap:22}}><Text style={[d.type.title,{color:c.text,textAlign:'center'}]}>In His presence</Text><Text selectable style={[d.type.section,{color:c.text,fontSize:size,lineHeight:size*1.65}]}>{current.prayer}</Text>{psalms.map(p=><View key={p.psalm} style={{gap:12}}><Text style={[d.type.eyebrow,{color:c.gold}]}>PSALM {p.psalm} · BRENTON LXX</Text>{p.verses.map(([n,t],i)=><Text key={n+i} selectable style={[d.type.section,{color:c.text,fontSize:size,lineHeight:size*1.65}]}>{t}</Text>)}</View>)}<Text style={[d.type.supporting,{color:c.muted}]}>Selected texts, not the complete office.</Text></ScrollView></SafeAreaView></Modal>
  <ScrollView contentContainerStyle={{width:'100%',maxWidth:width>=760?760:1100,alignSelf:'center',padding:d.space.edge,paddingBottom:64,gap:d.space.lg}}>
   <View style={{borderRadius:d.radius.hero,borderCurve:'continuous',backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,padding:d.space.lg,gap:d.space.md,alignItems:'center'}}>
    <Svg width={48} height={48} viewBox="0 0 48 48" accessible={false}><Path d="M24 3V45 M10 17H38 M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24" stroke="#E5C78C" strokeWidth="1.2" strokeLinecap="round" fill="none"/></Svg>
    <Text style={[d.type.eyebrow,{color:'#E5C78C'}]}>A MOMENT IN HIS PRESENCE</Text>
    <Text style={[d.type.title,{color:c.onHero,textAlign:'center'}]}>{current.name} · {current.time}</Text>
    <Text style={[d.type.supporting,{color:'#D6C4A5',textAlign:'center'}]}>{current.focus}</Text><Pressable accessibilityRole="button" onPress={()=>setPrayerFocus(true)} style={{paddingHorizontal:22,minHeight:48,justifyContent:'center',borderRadius:24,backgroundColor:'#E5C78C'}}><Text style={{color:'#211913',fontWeight:'600'}}>Enter prayer ›</Text></Pressable>
   </View>
   <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
    {hours.map((h,i)=><Pressable key={h.name} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>choose(i)} style={{minHeight:44,paddingHorizontal:14,paddingVertical:10,borderRadius:d.radius.pill,backgroundColor:i===selected?c.gold:c.panel,borderColor:c.border,borderWidth:1,alignItems:'center'}}>
     <Text style={{color:i===selected?c.inverse:c.text,fontWeight:'600'}}>{h.name}</Text><Text style={{color:i===selected?c.inverse:c.muted,fontSize:12}}>{h.time}</Text>
    </Pressable>)}
   </View>
   <View style={{gap:10}}><Text style={[d.type.section,{color:c.text}]}>Orthodox prayer library</Text>{[['O Heavenly King and Trisagion','trisagion'],['Morning prayers','morning-prayers'],['Evening prayers','evening-prayers'],['Before and after Holy Communion','before-and-after-holy-communion'],['Before reading Scripture','before-reading-the-holy-scripture'],['Prayer of the Hours','prayer-of-the-hours'],['Complete prayer directory','']].map(([label,slug])=><Pressable key={slug} accessibilityRole="link" onPress={()=>void Linking.openURL('https://www.oca.org/orthodoxy/prayers/'+slug).catch(()=>Alert.alert('Unable to open prayer source'))} style={{minHeight:48,justifyContent:'center',borderBottomWidth:1,borderColor:c.border}}><Text style={[d.type.headline,{color:c.gold}]}>{label} ↗</Text><Text style={[d.type.supporting,{color:c.muted}]}>Orthodox Church in America</Text></Pressable>)}</View>
   <Text style={[d.type.supporting,{color:c.muted}]}>Selected prayers and Psalms from the Orthodox tradition for personal devotion. This is not the complete office. Liturgical texts vary by season and local practice.</Text>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>{selected===4?'01 · EVENING HYMN':'01 · TRADITIONAL PRAYER'}</Text>
    <Text selectable style={[d.type.section,{color:c.text,lineHeight:36,fontStyle:'italic'}]}>{current.prayer}</Text>
    <Text style={[d.type.supporting,{color:c.muted}]}>Hapgood Service Book (1906) · traditional text</Text>
   </View>
   <Pressable accessibilityRole="button" accessibilityState={{expanded:sourcesOpen}} onPress={()=>setSourcesOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>{sourcesOpen?'Hide prayer sources':'Prayer sources and complete office'} {sourcesOpen?'−':'+'}</Text></Pressable>
   {sourcesOpen&&<Pressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://archive.org/details/cu31924029363128').catch(()=>Alert.alert('Unable to open service book'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Read the historical service book ↗</Text></Pressable>}
   <View style={{height:1,backgroundColor:c.border}}/>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>02 · SCRIPTURE</Text>
    <Text style={[d.type.title,{color:c.text}]}>{current.psalms.length>1?'Psalms':'Psalm'} {current.psalms.join(', ')}</Text>
    <Text style={[d.type.supporting,{color:c.muted}]}>Brenton · Septuagint collection</Text>
    <View style={{flexDirection:'row',gap:8}}>{button('A−',()=>setSize(v=>Math.max(16,v-2)))}{button('A+',()=>setSize(v=>Math.min(32,v+2)))}</View>
    <NarrationControl text={current.prayer+'\n'+psalms.map(p=>p.verses.map(([,t])=>t).join('\n')).join('\n')} active={focused&&!prayerFocus} label="Listen to selected prayers and Psalms"/>
    {psalms.map(p=><View key={p.psalm} style={{gap:10}}><Text style={[d.type.headline,{color:c.gold}]}>Psalm {p.psalm}</Text>{p.verses.length?p.verses.map(([number,text],i)=><Text key={number+i} selectable style={[d.type.section,{fontSize:size,lineHeight:size*1.65,color:c.text}]}><Text style={{fontSize:12,color:c.gold}}>{number}  </Text>{text}</Text>):<Text style={[d.type.body,{color:c.muted}]}>This Psalm is not available in the installed edition.</Text>}</View>)}
   </View>
   <View style={{height:1,backgroundColor:c.border}}/>
   <View style={{gap:8}}><Text style={[d.type.eyebrow,{color:c.gold}]}>TRADITIONAL PRAYER RULE</Text>
    <Text selectable style={[d.type.body,{color:c.text}]}>Lord Jesus Christ, Son of God, have mercy on me, a sinner.</Text>
    <Text selectable style={[d.type.body,{color:c.text}]}>{trisagion}</Text><Text style={[d.type.supporting,{color:c.muted}]}>Trisagion · Hapgood 1906. Traditionally said three times.</Text><View style={{gap:6,paddingVertical:14}}><Text style={[d.type.eyebrow,{color:c.gold}]}>BEFORE SLEEP</Text><Text selectable style={[d.type.section,{color:c.text}]}>{eveningPrayer}</Text><Text style={[d.type.supporting,{color:c.muted}]}>Grand Compline · Hapgood 1906, p. 162</Text><Pressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://thelampada.com/prayers/short-prayer-before-sleep').catch(()=>{})} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Historical text and source ↗</Text></Pressable></View>
    {sourcesOpen&&[['Morning prayers','morning-prayers'],['O Heavenly King and Trisagion prayers','trisagion'],['Prayer of the Hours','prayer-of-the-hours'],['Evening prayers','evening-prayers']].map(([label,slug])=><Pressable key={slug} accessibilityRole="link" onPress={()=>void Linking.openURL('https://www.oca.org/orthodoxy/prayers/'+slug).catch(()=>Alert.alert('Unable to open prayer source'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>{label} · Orthodox Church in America ↗</Text></Pressable>)}
    <Text style={[d.type.supporting,{color:c.muted}]}>The complete office includes additional prescribed prayers, hymns and seasonal variations. Follow the published rule rather than treating these selected texts as the full service.</Text>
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
