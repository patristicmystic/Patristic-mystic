import {LocalHorizontalScroll} from '../navigation/TabSwipeSurface';
import React,{useState,useEffect,useMemo} from 'react';
import {View,Text,ScrollView,Pressable,Modal,FlatList,Platform,ImageBackground,TextInput,AccessibilityInfo,AppState,Alert,Keyboard,StyleSheet, useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import prayerSections from '../data/orthodoxPrayers.json';
import {modernMorning,modernMorningCredit} from '../data/modernMorning';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import NarrationControl from '../components/NarrationControl';
import PrayerReminderSettings from '../components/PrayerReminderSettings';
import PrayerJourney from '../components/PrayerJourney';
import SanctuaryRow from '../components/SanctuaryRow';
import {prayerSecondsRemaining} from '../services/prayerCountdown';
import {useAuth} from '../auth/Auth';
import {useIsFocused} from '@react-navigation/native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import corpus from '../data/scriptureLibrary.json';
import {hasUsablePsalmText} from '../data/prayerJourney';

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
 const [advanced,setAdvanced]=useState(false),[ruleOpen,setRuleOpen]=useState(false);
 const [query,setQuery]=useState(''),[reduceMotion,setReduceMotion]=useState(true),[appActive,setAppActive]=useState(AppState.currentState==='active');
 useEffect(()=>{let alive=true;AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(alive)setReduceMotion(value)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{alive=false;sub.remove()}},[]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>setAppActive(state==='active'));return()=>sub.remove()},[]);
 const [selected,setSelected]=useState(currentIndex),[open,setOpen]=useState<string|null>(null),[size,setSize]=useState(21),[quiet,setQuiet]=useState(false),[seconds,setSeconds]=useState(60);
 const [traditional,setTraditional]=useState(false);const [prayerTools,setPrayerTools]=useState(false);const sizeRef=React.useRef(size);sizeRef.current=size;const sizeWrites=React.useRef(Promise.resolve());
 useEffect(()=>{setPrayerTools(false);},[open]);
 const [journeyOpen,setJourneyOpen]=useState(false);
 const stillnessDeadline=React.useRef<number|null>(null);
 const stillnessAllowed=focused&&appActive&&!journeyOpen&&!open;
 const edgeBack=useEdgeBack(!!open,()=>setOpen(null));
 const tabBack=useEdgeBack(()=>focused&&!open&&!journeyOpen&&canPopTab(navigation),()=>{popTab(navigation);});
 const current=hours[selected];
 const psalms=useMemo(()=>current.psalms.map(psalm=>{const verses=psalmBook?brenton[psalmBook]?.[psalm]:undefined;return {psalm,verses:hasUsablePsalmText(verses)?verses!:[]};}),[current]);
 const scripturePrayer=psalmBook?brenton[psalmBook]?.['118']?.find(([n])=>String(n)==='18')?.[1]:undefined;
 const items=useMemo(()=>[...prayerSections.map(p=>p.id==='morning'&&!traditional?{...p,paragraphs:modernMorning,detail:'Editorial adaptation · traditional rule'}:p),{id:'scripture',title:'Before reading Scripture',detail:'Psalm 118:18 · Brenton LXX',paragraphs:scripturePrayer?[scripturePrayer]:[]},{id:'jesus',title:'The Jesus Prayer',detail:'Traditional prayer',paragraphs:['Lord Jesus Christ, Son of God, have mercy on me, a sinner.']}],[scripturePrayer,traditional]);
 const normalized=query.trim().toLocaleLowerCase();
 const matching=useMemo(()=>new Set(items.filter(item=>item.paragraphs.length>0&&(!normalized||[item.title,item.detail,...item.paragraphs].some(text=>text.toLocaleLowerCase().includes(normalized)))).map(item=>item.id)),[items,normalized]);
 const entry=items.find(x=>x.id===open);
 const paragraphs=useMemo(()=>open==='hour'?[current.prayer,...psalms.flatMap(p=>['Psalm '+p.psalm,...(p.verses.length?p.verses.map(([,t])=>t):['Psalm text unavailable in the installed Brenton edition.'])])]:entry?.paragraphs||[],[open,current,psalms,entry]);
 const source=open==='morning'&&!traditional?modernMorningCredit+' Prayer-book Psalms are adapted from the RSV, not Brenton.':open==='hour'?'Hapgood, Service Book (1906) · Brenton Septuagint. Selected texts, not the complete office.':open==='scripture'?'Brenton Septuagint · Psalm 118:18':open==='jesus'?'Traditional Jesus Prayer':'Orthodox Daily Prayers · St. Tikhon’s Seminary Press, 1982. Prayer-book Psalms follow Septuagint numbering and use an adapted RSV text, not Brenton. Follow local pastoral guidance for liturgical rubrics.';
 const title=open==='hour'?current.name:entry?.title||'Prayer';
 const spoken=useMemo(()=>paragraphs.filter(x=>x!=='Psalm text unavailable in the installed Brenton edition.').map(x=>x.replace(/_[^_]+_/g,' ').trim()).filter(Boolean).join('\n\n'),[paragraphs]);
 function changeSize(delta:number){if(!sizeReady)return;const next=Math.min(32,Math.max(16,sizeRef.current+delta));sizeRef.current=next;setSize(next);sizeWrites.current=sizeWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem('pm.prayer.font.v1',String(next))).catch(()=>Alert.alert('Prayer','Unable to save reading size.'));}
 function stopStillness(){
  const deadline=stillnessDeadline.current;
  stillnessDeadline.current=null;
  if(deadline!==null)setSeconds(prayerSecondsRemaining(deadline,Date.now()));
  setQuiet(false);
 }
 function toggleStillness(){
  if(stillnessDeadline.current!==null){stopStillness();return;}
  if(!stillnessAllowed)return;
  const duration=seconds||60;
  stillnessDeadline.current=Date.now()+duration*1000;
  setSeconds(duration);setQuiet(true);
 }
 function openPrayer(id:string){
  Keyboard.dismiss();stopStillness();setOpen(id);
 }
 useEffect(()=>{
  if(!quiet||!stillnessAllowed)return;
  const timer=setInterval(()=>{
   const deadline=stillnessDeadline.current;
   if(deadline===null)return;
   const next=prayerSecondsRemaining(deadline,Date.now());
   setSeconds(next);
   if(next===0)stopStillness();
  },250);
  return()=>clearInterval(timer);
 },[quiet,stillnessAllowed]);
 useEffect(()=>{if(!stillnessAllowed)stopStillness();},[stillnessAllowed]);
 const prayerIcon=(path:string)=><Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}><Path d={path} fill="none" stroke={c.emerald} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/></Svg>;
 const button=(label:string,fn:()=>void)=> <Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:d.surface.touchSize,borderRadius:d.radius.control,paddingHorizontal:d.space.md,backgroundColor:c.quiet,alignItems:'center',justifyContent:'center',opacity:pressed?.7:1})}><Text style={{color:c.emerald,fontWeight:'600'}}>{label}</Text></Pressable>;
 const categories=[{name:'Daily prayer',ids:['morning','evening','opening','jesus','scripture','meals']},{name:'Holy Communion',ids:['communion-canon','communion','thanksgiving','canons']},{name:'Night prayer & intercession',ids:['compline','living']}];
 return <View {...tabBack} style={{flex:1,backgroundColor:c.background}}>
 <SafeAreaView edges={[]} style={{flex:1}}>
 <ScrollView contentContainerStyle={{width:'100%',maxWidth:840,alignSelf:'center',paddingHorizontal:width>=760?30:d.space.edge,paddingTop:d.space.base,paddingBottom:32,gap:d.space.lg}} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
 <View style={{gap:d.space.xs}}><Text accessibilityRole="header" style={[d.type.display,{color:c.text}]}>Prayer</Text><Text style={[d.type.body,{color:c.muted}]}>Come as you are. Take a moment to be with Him.</Text></View>

 <Pressable accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'SecretPlace'})} style={({pressed})=>({minHeight:76,padding:d.space.lg,gap:d.space.xs,borderRadius:d.radius.hero,backgroundColor:c.emeraldWash,opacity:pressed?.75:1})}><Text style={{...d.type.section,color:c.text}}>The Secret Place ›</Text><Text style={{...d.type.supporting,color:c.muted}}>Stillness, Scripture meditation and intercession.</Text></Pressable>
 <PrayerJourney active={focused&&!open} onOpenChange={setJourneyOpen}/>
 <View>
  <SanctuaryRow title="Morning prayers" detail="Modern English adaptation" icon={prayerIcon('M12 3v4m0 10v4M3 12h4m10 0h4M8 8l-2-2m12 12-2-2m0-8 2-2M8 16l-2 2 M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8')} separator onPress={()=>{setTraditional(false);openPrayer('morning');}}/>
  <SanctuaryRow title="Evening prayers" separator icon={prayerIcon('M17 3a9 9 0 1 0 4 13A8 8 0 0 1 17 3Z')} onPress={()=>openPrayer('evening')}/>
  <SanctuaryRow title="The Psalter" detail="Brenton Septuagint" icon={prayerIcon('M12 5C8 2 5 3 3 4v15c4-1 7-1 9 2 2-3 5-3 9-2V4c-2-1-5-2-9 1Zm0 0v16')} onPress={()=>navigation.navigate('Home',{screen:'Psalter'})}/>
 </View>
 <Pressable accessibilityRole="button" accessibilityState={{expanded:advanced}} onPress={()=>{if(advanced)stopStillness();setAdvanced(v=>!v);}} style={{minHeight:48,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={{...d.type.section,color:c.text}}>Explore prayers & the Hours</Text><Text style={{color:c.gold,fontSize:24}}>{advanced?'−':'+'}</Text></Pressable>
 {advanced&&<> <ImageBackground source={require('../../assets/images/fathers/john.jpg')} imageStyle={{opacity:.32,borderRadius:24}} style={{backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,borderRadius:24,overflow:'hidden'}}>
 <View style={{padding:25,gap:16,backgroundColor:'rgba(21,23,14,.45)'}}><Text style={[d.type.eyebrow,{color:'#E5C78C'}]}>SELECTED PRAYERS OF THE HOURS · {current.time}</Text><Text style={[d.type.title,{color:'#FFF4DF'}]}>{current.name}</Text><Text style={[d.type.body,{color:'#E8DAC0'}]}>{current.focus}</Text><Pressable accessibilityRole="button" onPress={()=>openPrayer('hour')} style={{alignSelf:'flex-start',minHeight:48,justifyContent:'center',paddingHorizontal:24,borderRadius:24,backgroundColor:'#E5C78C'}}><Text style={{color:'#211913',fontWeight:'700'}}>Pray the selected texts ›</Text></Pressable></View>
 </ImageBackground>
 <LocalHorizontalScroll horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:3}}>{hours.map((h,i)=><Pressable key={h.name} accessibilityRole="button" accessibilityState={{selected:i===selected}} onPress={()=>setSelected(i)} style={{minHeight:48,paddingHorizontal:16,paddingVertical:9,borderRadius:25,backgroundColor:i===selected?c.gold:c.panel,borderWidth:1,borderColor:c.border,justifyContent:'center'}}><Text style={{color:i===selected?c.inverse:c.text,fontWeight:'600'}}>{h.name}</Text><Text style={{fontSize:12,color:i===selected?c.inverse:c.muted}}>{h.time}</Text></Pressable>)}</LocalHorizontalScroll>
 <View style={{gap:8}}><Text style={[d.type.section,{color:c.text}]}>Prayer library</Text><TextInput accessibilityLabel="Search prayers and prayer text" value={query} onChangeText={setQuery} placeholder="Find a prayer, phrase or topic" placeholderTextColor={c.muted} autoCorrect={false} returnKeyType="search" clearButtonMode="while-editing" style={{minHeight:50,borderRadius:16,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,color:c.text,fontSize:16,paddingHorizontal:15}}/>{!!normalized&&<View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Text style={[d.type.supporting,{color:c.muted,flex:1}]}>{matching.size?matching.size+' matching prayer collections':'No matching prayers. Try another word or phrase.'}</Text>{button('Clear',()=>setQuery(''))}</View>}</View>
 {categories.filter(group=>group.ids.some(id=>matching.has(id))).map(group=><View key={group.name} style={{gap:4}}><Text style={[d.type.section,{color:c.text,marginBottom:8}]}>{group.name}</Text>{group.ids.filter(id=>matching.has(id)).map(id=>{const t=items.find(x=>x.id===id);if(!t)return null;return <Pressable key={id} accessibilityRole="button" onPress={()=>openPrayer(id)} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:14,paddingVertical:13,minHeight:60,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border,opacity:pressed?.65:1})}><View style={{width:38,height:38,borderRadius:19,backgroundColor:c.emeraldWash,alignItems:'center',justifyContent:'center'}}><Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M12 2V22 M5 8H19" stroke={c.gold} strokeWidth={1.5}/></Svg></View><View style={{flex:1,gap:3}}><Text style={[d.type.headline,{color:c.text}]}>{t.title}</Text><Text style={[d.type.supporting,{color:c.muted}]}>{t.detail}</Text></View><Text style={{color:c.emerald,fontSize:23}}>›</Text></Pressable>})}</View>)}
 <View style={{gap:d.space.md,padding:d.space.lg,borderRadius:d.radius.hero,borderCurve:'continuous',backgroundColor:c.emeraldWash}}><Text style={[d.type.section,{color:c.text}]}>Stillness</Text><Text style={[d.type.body,{color:c.muted}]}>A moment of quiet personal prayer.</Text><Text style={[d.type.display,{color:c.emerald,textAlign:'center',fontVariant:['tabular-nums']}]}>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</Text><View style={{flexDirection:'row',justifyContent:'center',gap:10}}>{button(seconds===0?'Begin again':quiet?'Pause':'Begin',toggleStillness)}{button('Reset',()=>{stopStillness();setSeconds(60)})}</View>{button('Open my journal',()=>navigation.navigate('Home',{screen:'PersonalSanctuary'}))}</View>
 </>}
 <Pressable accessibilityRole="button" accessibilityState={{expanded:ruleOpen}} onPress={()=>setRuleOpen(v=>!v)} style={{minHeight:48,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{ruleOpen?'Hide prayer settings':'Set a personal prayer rhythm'} ›</Text></Pressable>
 {ruleOpen&&<PrayerRuleSettings active={focused&&appActive} onMorning={()=>{setTraditional(false);openPrayer('morning')}} onNoon={()=>{setSelected(2);openPrayer('hour')}} onEvening={()=>openPrayer('evening')}/>}
 <Text style={[d.type.supporting,{color:c.muted}]}>All prayer collections are stored within the app. The Hours contain selected texts, not complete canonical offices.</Text>
 </ScrollView></SafeAreaView>
 {open&&<Modal visible={!!open} animationType={reduceMotion?'none':'slide'} presentationStyle="fullScreen" onRequestClose={()=>setOpen(null)}>
 <SafeAreaView {...edgeBack} style={{flex:1,backgroundColor:c.background}} edges={['top','bottom','left','right']}><View style={{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,paddingVertical:8,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border}}>{button('‹ Prayer',()=>setOpen(null))}<Text numberOfLines={2} style={[d.type.headline,{color:c.text,flex:1,textAlign:'center'}]}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Prayer reading tools" accessibilityState={{expanded:prayerTools}} onPress={()=>setPrayerTools(v=>!v)} style={{minHeight:44,minWidth:44,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Aa</Text></Pressable></View>
 <FlatList key={(open||'closed')+':'+traditional} data={paragraphs} keyExtractor={(_,i)=>String(i)} contentContainerStyle={{width:'100%',maxWidth:700,alignSelf:'center',padding:24,paddingBottom:34,gap:18}} ListHeaderComponent={<View style={{gap:14,paddingBottom:12}}><Text style={[d.type.title,{textAlign:'center',color:c.text}]}>{title}</Text>{prayerTools&&open==='morning'&&<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8}}>{[false,true].map(v=><Pressable key={String(v)} accessibilityRole="button" accessibilityState={{selected:traditional===v}} onPress={()=>setTraditional(v)} style={{minHeight:44,justifyContent:'center',paddingHorizontal:14,borderRadius:22,backgroundColor:traditional===v?c.gold:c.panel,borderWidth:1,borderColor:c.border}}><Text style={{color:traditional===v?c.inverse:c.text,fontWeight:'600'}}>{v?'Traditional edition':'Modern adaptation'}</Text></Pressable>)}</View>}{prayerTools&&<View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:8}}>{button('A−',()=>changeSize(-2))}<Text style={[d.type.supporting,{color:c.muted}]}>{size} pt</Text>{button('A+',()=>changeSize(2))}</View>}<NarrationControl text={spoken} voiceProfile="prayer" active={focused&&appActive&&!!open} label="Listen to prayer"/></View>} renderItem={({item})=>{const rubric=/^_.*_$/.test(item);return <Text selectable style={{fontFamily:rubric?undefined:Platform.OS==='ios'?'Georgia':'serif',color:rubric?c.muted:c.text,fontSize:rubric?Math.max(13,size-6):size,lineHeight:rubric?(size-6)*1.55:size*1.65,fontStyle:rubric?'italic':'normal'}}>{item.replace(/_/g,'')}</Text>}} ListFooterComponent={<Text style={[d.type.supporting,{color:c.muted,paddingTop:16,borderTopWidth:1,borderColor:c.border}]}>{source}</Text>}/>
 </SafeAreaView></Modal>}</View>
};
export default LiturgyScreen;

type PrayerRule={morning:string;noon:string;evening:string};
const defaultRule:PrayerRule={morning:'06:00',noon:'12:00',evening:'18:00'};
const ruleSlots=[{key:'morning',title:'Morning prayers'},{key:'noon',title:'Midday · Sixth Hour'},{key:'evening',title:'Evening prayers'}] as const;
const validTime=(s:unknown):s is string=>typeof s==='string'&&/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(s);
function PrayerRuleSettings(props:{active:boolean;onMorning:()=>void;onNoon:()=>void;onEvening:()=>void}){const {session}=useAuth();return <PrayerRuleEditor key={session?.user.id||'guest'} owner={session?.user.id||'guest'} {...props}/>;}
function PrayerRuleEditor({owner,active,onMorning,onNoon,onEvening}:{owner:string;active:boolean;onMorning:()=>void;onNoon:()=>void;onEvening:()=>void}){
 const {colors:c}=useAppearance();const [rule,setRule]=useState<PrayerRule>(defaultRule),[draft,setDraft]=useState<PrayerRule>(defaultRule),[ready,setReady]=useState(false),[editing,setEditing]=useState(false),[busy,setBusy]=useState(false),[clock,setClock]=useState(()=>new Date());
 const storage='pm.prayer.rule.v1.'+owner;const lock=React.useRef(false);
 useEffect(()=>{let live=true;AsyncStorage.getItem(storage).then(raw=>{if(!live)return;const x=raw?JSON.parse(raw):null;const next={morning:validTime(x?.morning)?x.morning:defaultRule.morning,noon:validTime(x?.noon)?x.noon:defaultRule.noon,evening:validTime(x?.evening)?x.evening:defaultRule.evening};setRule(next);setDraft(next);setReady(true);}).catch(()=>{if(live)Alert.alert('Prayer rule','Could not load your prayer schedule.');});return()=>{live=false};},[storage]);
 useEffect(()=>{if(!active)return;setClock(new Date());const timer=setInterval(()=>setClock(new Date()),30000);return()=>clearInterval(timer)},[active]);
 async function save(){if(!ready||lock.current)return;if(!ruleSlots.every(x=>validTime(draft[x.key]))){Alert.alert('Prayer rule','Enter each time in 24-hour HH:MM format.');return;}lock.current=true;setBusy(true);try{await AsyncStorage.setItem(storage,JSON.stringify(draft));setRule({...draft});setEditing(false);Keyboard.dismiss();}catch{Alert.alert('Prayer rule','Could not save your schedule.');}finally{lock.current=false;setBusy(false);}}
 const now=clock.getHours()*60+clock.getMinutes();const minutes=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3));const next=ruleSlots.map(slot=>({...slot,delta:(minutes(rule[slot.key])-now+1440)%1440})).sort((a,b)=>a.delta-b.delta)[0];
 const actions={morning:onMorning,noon:onNoon,evening:onEvening};
 const chip=(label:string,onPress:()=>void,primary=false,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{disabled}} onPress={onPress} style={{minHeight:44,paddingHorizontal:14,paddingVertical:10,borderRadius:22,justifyContent:'center',alignItems:'center',borderWidth:1,borderColor:c.border,backgroundColor:primary?c.gold:c.raised,opacity:disabled?.45:1}}><Text style={{color:primary?c.inverse:c.text,fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{backgroundColor:c.emeraldWash,borderColor:c.border,borderWidth:1,borderRadius:24,padding:18,gap:12}}><View style={{flexDirection:'row',gap:10,alignItems:'center'}}><View style={{flex:1,gap:4}}><Text style={{...d.type.eyebrow,color:c.emerald}}>PRAYER LIFE</Text><Text style={{...d.type.section,color:c.text}}>My daily prayer rule</Text></View>{chip(editing?'Cancel':'Edit times',()=>{setDraft({...rule});setEditing(v=>!v)},false,!ready||busy)}</View><Text style={{color:c.text,lineHeight:23}}>Next: {next.title} · {rule[next.key]}{next.delta===0?' · now':next.delta===1?' · in 1 minute':' · in '+Math.floor(next.delta/60)+'h '+next.delta%60+'m'}</Text>{ruleSlots.map(slot=><View key={slot.key} style={{flexDirection:'row',alignItems:'center',gap:10,borderTopWidth:1,borderColor:c.border,paddingTop:10}}><Text style={{flex:1,color:c.text,fontWeight:'600'}}>{slot.title}</Text>{editing?<TextInput accessibilityLabel={slot.title+' time, 24 hour format'} value={draft[slot.key]} onChangeText={value=>setDraft(prev=>({...prev,[slot.key]:value}))} maxLength={5} placeholder="HH:MM" placeholderTextColor={c.muted} autoCorrect={false} style={{minHeight:44,minWidth:90,color:c.text,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,borderRadius:12,padding:10,fontSize:17,textAlign:'center'}}/>:<><Text style={{color:c.emerald,fontWeight:'700'}}>{rule[slot.key]}</Text>{chip('Pray',actions[slot.key])}</>}</View>)}{editing&&chip(busy?'Saving…':'Save prayer times',()=>void save(),true,!ready||busy)}<Text style={{...d.type.supporting,color:c.muted}}>Your personal schedule is stored on this device.</Text>{ready&&<PrayerReminderSettings times={rule} active={active}/>}</View>;
}
