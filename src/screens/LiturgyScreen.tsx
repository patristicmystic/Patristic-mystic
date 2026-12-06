import React,{useState,useEffect,useMemo} from 'react';
import {View,Text,ScrollView,Pressable,Modal,FlatList,Platform,ImageBackground,TextInput,AccessibilityInfo,AppState, useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import prayerSections from '../data/orthodoxPrayers.json';
import {modernMorning,modernMorningCredit} from '../data/modernMorning';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import NarrationControl from '../components/NarrationControl';
import PrayerJourney from '../components/PrayerJourney';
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
function currentIndex(){const h=new Date().getHours();return h<9?0:h>=9&&h<12?1:h>=12&&h<15?2:h>=15&&h<18?3:4;}
const brenton=(corpus as unknown as Record<string,Record<string,Record<string,string[][]>>>).Brenton;
const psalmBook=Object.keys(brenton||{}).find(k=>['psa','ps','psalm','psalms'].includes(k.toLowerCase()));

export const LiturgyScreen:React.FC<any>=({navigation})=>{
 const {colors:c}=useAppearance();const focused=useIsFocused();const {width}=useWindowDimensions();
 const [sizeReady,setSizeReady]=useState(false);
 useEffect(()=>{let alive=true;AsyncStorage.getItem('pm.prayer.font.v1').then(raw=>{const n=Number(raw);if(alive&&Number.isFinite(n)&&n>=16&&n<=32)setSize(n)}).catch(()=>{}).finally(()=>{if(alive)setSizeReady(true)});return()=>{alive=false}},[]);
 const [query,setQuery]=useState(''),[reduceMotion,setReduceMotion]=useState(true),[appActive,setAppActive]=useState(AppState.currentState==='active');
 useEffect(()=>{let alive=true;AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(alive)setReduceMotion(value)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{alive=false;sub.remove()}},[]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>setAppActive(state==='active'));return()=>sub.remove()},[]);
 const [selected,setSelected]=useState(currentIndex),[open,setOpen]=useState<string|null>(null),[size,setSize]=useState(21),[quiet,setQuiet]=useState(false),[seconds,setSeconds]=useState(60);
 const [traditional,setTraditional]=useState(false);
 const [journeyOpen,setJourneyOpen]=useState(false);
 const edgeBack=useEdgeBack(!!open,()=>setOpen(null));
 const tabBack=useEdgeBack(()=>focused&&!open&&!journeyOpen&&canPopTab(navigation),()=>{popTab(navigation);});
 const current=hours[selected];
 const psalms=current.psalms.map(psalm=>({psalm,verses:psalmBook?brenton[psalmBook]?.[psalm]||[]:[]}));
 const scripturePrayer=psalmBook?brenton[psalmBook]?.['118']?.find(([n])=>String(n)==='18')?.[1]:undefined;
 const items=useMemo(()=>[...prayerSections.map(p=>p.id==='morning'&&!traditional?{...p,paragraphs:modernMorning,detail:'Contemporary English · traditional rule'}:p),{id:'scripture',title:'Before reading Scripture',detail:'Psalm 118:18 · Brenton LXX',paragraphs:scripturePrayer?[scripturePrayer]:[]},{id:'jesus',title:'The Jesus Prayer',detail:'Traditional prayer',paragraphs:['Lord Jesus Christ, Son of God, have mercy on me, a sinner.']}],[scripturePrayer,traditional]);
 const normalized=query.trim().toLocaleLowerCase();
 const matching=useMemo(()=>new Set(items.filter(item=>item.paragraphs.length>0&&(!normalized||[item.title,item.detail,...item.paragraphs].some(text=>text.toLocaleLowerCase().includes(normalized)))).map(item=>item.id)),[items,normalized]);
 const entry=items.find(x=>x.id===open);
 const paragraphs=open==='hour'?[current.prayer,...psalms.flatMap(p=>['Psalm '+p.psalm,...p.verses.map(([,t])=>t)])]:entry?.paragraphs||[];
 const source=open==='morning'&&!traditional?modernMorningCredit:open==='hour'?'Hapgood, Service Book (1906) · Brenton Septuagint. Selected texts, not the complete office.':open==='scripture'?'Brenton Septuagint · Psalm 118:18':open==='jesus'?'Traditional Jesus Prayer':'Orthodox Daily Prayers · St. Tikhon’s Seminary Press, 1982. Historical prayer-book edition; follow local pastoral guidance for liturgical rubrics.';
 const title=open==='hour'?current.name:entry?.title||'Prayer';
 const spoken=paragraphs.map(x=>x.replace(/_[^_]+_/g,' ').trim()).filter(Boolean).join('\n\n');
 function changeSize(delta:number){if(!sizeReady)return;const next=Math.min(32,Math.max(16,size+delta));setSize(next);void AsyncStorage.setItem('pm.prayer.font.v1',String(next)).catch(()=>{});}
 useEffect(()=>{if(!focused||!appActive||journeyOpen||!quiet||seconds===0)return;const t=setTimeout(()=>setSeconds(v=>Math.max(0,v-1)),1000);return()=>clearTimeout(t)},[quiet,seconds,focused,appActive,journeyOpen]);
 useEffect(()=>{if(!focused||!appActive||journeyOpen)setQuiet(false)},[focused,appActive,journeyOpen]);
 const button=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:44,borderRadius:22,paddingHorizontal:16,borderWidth:1,borderColor:c.border,overflow:'hidden',alignItems:'center',justifyContent:'center',opacity:pressed?.7:1})}><GlassBackdrop/><Text style={{color:c.emerald,fontWeight:'600'}}>{label}</Text></Pressable>;
 const categories=[{name:'Daily prayer',ids:['morning','evening','opening','jesus','scripture','meals']},{name:'Holy Communion',ids:['communion-canon','communion','thanksgiving','canons']},{name:'Night prayer & intercession',ids:['compline','living']}];
 return <View {...tabBack} style={{flex:1,backgroundColor:c.background}}>
 <SafeAreaView edges={[]} style={{flex:1}}>
 <ScrollView contentContainerStyle={{width:'100%',maxWidth:840,alignSelf:'center',paddingHorizontal:width>=760?30:d.space.edge,paddingTop:d.space.base,paddingBottom:32,gap:d.space.lg}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
 <View><Text style={[d.type.eyebrow,{color:c.emerald}]}>DAILY COMMUNION</Text><Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>Prayer</Text><Text style={[d.type.body,{color:c.muted}]}>A life of communion with God</Text></View>
 <PrayerJourney active={focused&&!open} onOpenChange={setJourneyOpen}/>
 <Pressable accessibilityRole="button" onPress={()=>{setTraditional(false);setOpen('morning')}} style={({pressed})=>({minHeight:76,padding:16,borderRadius:d.radius.panel,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,flexDirection:'row',alignItems:'center',gap:12,opacity:pressed?.75:1})}><View style={{flex:1,gap:4}}><Text style={[d.type.eyebrow,{color:c.emerald}]}>BEGIN THE DAY</Text><Text style={[d.type.section,{color:c.text}]}>Morning prayers</Text><Text style={[d.type.supporting,{color:c.muted}]}>Modern English · offline</Text></View><Text style={{color:c.emerald,fontSize:25}}>›</Text></Pressable>
 <ImageBackground source={require('../../assets/images/fathers/john.jpg')} imageStyle={{opacity:.32,borderRadius:24}} style={{backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,borderRadius:24,overflow:'hidden'}}>
 <View style={{padding:25,gap:16,backgroundColor:'rgba(21,23,14,.45)'}}><Text style={[d.type.eyebrow,{color:'#E5C78C'}]}>SELECTED PRAYERS OF THE HOURS · {current.time}</Text><Text style={[d.type.title,{color:'#FFF4DF'}]}>{current.name}</Text><Text style={[d.type.body,{color:'#E8DAC0'}]}>{current.focus}</Text><Pressable accessibilityRole="button" onPress={()=>setOpen('hour')} style={{alignSelf:'flex-start',minHeight:48,justifyContent:'center',paddingHorizontal:24,borderRadius:24,backgroundColor:'#E5C78C'}}><Text style={{color:'#211913',fontWeight:'700'}}>Pray the selected texts ›</Text></Pressable></View>
 </ImageBackground>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{hours.map((h,i)=><Pressable key={h.name} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>setSelected(i)} style={{minHeight:48,paddingHorizontal:16,paddingVertical:9,borderRadius:25,backgroundColor:i===selected?c.gold:c.panel,borderWidth:1,borderColor:c.border,justifyContent:'center'}}><Text style={{color:i===selected?c.inverse:c.text,fontWeight:'600'}}>{h.name}</Text><Text style={{fontSize:12,color:i===selected?c.inverse:c.muted}}>{h.time}</Text></Pressable>)}</ScrollView>
 <View style={{gap:8}}><Text style={[d.type.section,{color:c.text}]}>Prayer library</Text><TextInput accessibilityLabel="Search prayers and prayer text" value={query} onChangeText={setQuery} placeholder="Find a prayer, phrase or topic" placeholderTextColor={c.muted} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" style={{minHeight:50,borderRadius:16,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,color:c.text,fontSize:16,paddingHorizontal:15}}/>{!!normalized&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={[d.type.supporting,{color:c.muted,flex:1}]}>{matching.size?matching.size+' matching prayer collections':'No matching prayers. Try another word or phrase.'}</Text>{button('Clear',()=>setQuery(''))}</View>}</View>
 {categories.filter(group=>group.ids.some(id=>matching.has(id))).map(group=><View key={group.name} style={{gap:4}}><Text style={[d.type.section,{color:c.text,marginBottom:8}]}>{group.name}</Text>{group.ids.filter(id=>matching.has(id)).map(id=>{const t=items.find(x=>x.id===id);if(!t)return null;return <Pressable key={id} accessibilityRole="button" onPress={()=>setOpen(id)} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,paddingVertical:13,minHeight:60,borderBottomWidth:1,borderColor:c.border,opacity:pressed?.65:1})}><View style={{width:38,height:38,borderRadius:19,backgroundColor:c.emeraldWash,alignItems:'center',justifyContent:'center'}}><Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M12 2V22 M5 8H19" stroke={c.gold} strokeWidth={1.5}/></Svg></View><View style={{flex:1,gap:3}}><Text style={[d.type.headline,{color:c.text}]}>{t.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{t.detail}</Text></View><Text style={{color:c.emerald,fontSize:23}}>›</Text></Pressable>})}</View>)}
 <View style={{gap:12,padding:20,borderRadius:d.radius.hero,borderCurve:'continuous',borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}><Text style={[d.type.section,{color:c.text}]}>Stillness</Text><Text style={[d.type.body,{color:c.muted}]}>A moment of quiet personal prayer.</Text><Text style={[d.type.display,{color:c.emerald,textAlign:'center',fontVariant:['tabular-nums']}]}>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</Text><View style={{flexDirection:'row',justifyContent:'center',gap:10}}>{button(seconds===0?'Begin again':quiet?'Pause':'Begin',()=>{if(seconds===0){setSeconds(60);setQuiet(true)}else setQuiet(v=>!v)})}{button('Reset',()=>{setQuiet(false);setSeconds(60)})}</View>{button('Open my journal',()=>navigation.navigate('Home',{screen:'PersonalSanctuary'}))}</View>
 <Text style={[d.type.supporting,{color:c.muted}]}>All prayer collections are stored within the app. The Hours contain selected texts, not complete canonical offices.</Text>
 </ScrollView></SafeAreaView>
 <Modal visible={!!open} animationType={reduceMotion?'none':'slide'} presentationStyle="fullScreen" onRequestClose={()=>setOpen(null)}>
 <SafeAreaView {...edgeBack} style={{flex:1,backgroundColor:c.background}} edges={['top','bottom','left','right']}><View style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,paddingVertical:8,borderBottomWidth:1,borderColor:c.border}}>{button('‹ Prayer',()=>setOpen(null))}<Text numberOfLines={2} style={[d.type.headline,{color:c.text,flex:1,textAlign:'center'}]}>{title}</Text><View style={{width:44}}/></View>
 <FlatList key={(open||'closed')+':'+traditional} data={paragraphs} keyExtractor={(_,i)=>String(i)} contentContainerStyle={{width:'100%',maxWidth:700,alignSelf:'center',padding:24,paddingBottom:34,gap:18}} ListHeaderComponent={<View style={{gap:14,paddingBottom:12}}><Text style={[d.type.title,{textAlign:'center',color:c.text}]}>{title}</Text>{open==='morning'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8}}>{[false,true].map(v=><Pressable key={String(v)} accessibilityRole="button" accessibilityState={{selected:traditional===v}} onPress={()=>setTraditional(v)} style={{minHeight:44,justifyContent:'center',paddingHorizontal:14,borderRadius:22,backgroundColor:traditional===v?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:traditional===v?c.inverse:c.text,fontWeight:'600'}}>{v?'Traditional':'Modern English'}</Text></Pressable>)}</View>}<View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8}}>{button('A−',()=>changeSize(-2))}<Text style={[d.type.supporting,{color:c.muted}]}>Reading size</Text>{button('A+',()=>changeSize(2))}</View><NarrationControl text={spoken} voiceProfile="prayer" active={focused&&appActive&&!!open} label="Listen to prayer"/></View>} renderItem={({item})=>{const rubric=/^_.*_$/.test(item);return <Text selectable style={{fontFamily:rubric?undefined:Platform.OS==='ios'?'Georgia':'serif',color:rubric?c.muted:c.text,fontSize:rubric?Math.max(13,size-6):size,lineHeight:rubric?(size-6)*1.55:size*1.65,fontStyle:rubric?'italic':'normal'}}>{item.replace(/_/g,'')}</Text>}} ListFooterComponent={<Text style={[d.type.supporting,{color:c.muted,paddingTop:16,borderTopWidth:1,borderColor:c.border}]}>{source}</Text>}/>
 </SafeAreaView></Modal></View>
};
export default LiturgyScreen;
