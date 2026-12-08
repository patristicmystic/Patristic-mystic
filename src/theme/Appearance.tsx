import {useAuth} from '../auth/Auth';
import DashboardSvg,{Path as DashboardPath,Defs as GlassDefs,LinearGradient as GlassGradient,Stop as GlassStop,Rect as GlassRect} from 'react-native-svg';
import {useFocusEffect as useDashboardFocus} from '@react-navigation/native';

import React,{createContext,useContext,useState,useEffect,useCallback,useMemo} from 'react';
import * as RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {NavigationContainer,DefaultTheme,DarkTheme} from '@react-navigation/native';
import {GlassView,isLiquidGlassAvailable,isGlassEffectAPIAvailable} from 'expo-glass-effect';

type Mode='light'|'dark'|'system';

import {earlyChurchPalettes as palettes} from './earlyChurchPalette';

// Shared sanctuary design language; preserve the original ministry gold and door artwork.
export const sanctuaryDesign={
 space:{xs:4,sm:8,md:12,base:16,edge:18,lg:22,xl:30,xxl:36},
 radius:{control:12,panel:18,hero:24,pill:999},
 surface:{contentWidth:800,readingMeasure:680,rowHeight:54,tabRadius:30,tabLensRadius:24,touchSize:44},
 featureInk:{gold:palettes.dark.gold,ivory:palettes.dark.text,muted:palettes.dark.muted},
 type:{
  display:{fontFamily:RN.Platform.OS==='ios'?'Georgia':'serif',fontSize:36,lineHeight:44,fontWeight:'400' as const},
  title:{fontFamily:RN.Platform.OS==='ios'?'Georgia':'serif',fontSize:29,lineHeight:36,fontWeight:'400' as const},
  section:{fontFamily:RN.Platform.OS==='ios'?'Georgia':'serif',fontSize:22,lineHeight:28,fontWeight:'400' as const},
  headline:{fontSize:17,lineHeight:24,fontWeight:'600' as const},
  body:{fontSize:16,lineHeight:24},
  supporting:{fontSize:14,lineHeight:21},
  eyebrow:{fontSize:11,lineHeight:16,letterSpacing:1.8,fontWeight:'600' as const}
 }
} as const;

const Context=createContext({
 mode:'system' as Mode,
 dark:true,
 colors:palettes.dark,
 change:(_:Mode)=>{},
 ready:false,
 reduceTransparency:true
});

export const useAppearance=()=>useContext(Context);

export function AppearanceProvider({children}:{
 children:React.ReactNode
}){
 const system=RN.useColorScheme();
 const [mode,setMode]=useState<Mode>('dark');
 const appearanceWrites=React.useRef(Promise.resolve());
 const [ready,setReady]=useState(false);
 const [reduceTransparency,setReduceTransparency]=useState(true);
 useEffect(()=>{if(RN.Platform.OS!=='ios')return;let alive=true;RN.AccessibilityInfo.isReduceTransparencyEnabled().then(v=>{if(alive)setReduceTransparency(v)}).catch(()=>{});const sub=RN.AccessibilityInfo.addEventListener('reduceTransparencyChanged',setReduceTransparency);return()=>{alive=false;sub.remove()};},[]);

 useEffect(()=>{
  AsyncStorage.getItem('pm.appearance.v1')
   .then(v=>{
    if(v==='light'||v==='dark'||v==='system')
     setMode(v);
   })
   .catch(()=>{})
   .finally(()=>setReady(true));
 },[]);

 const dark=mode==='system'?system!=='light':mode==='dark';

 const change=useCallback((next:Mode)=>{
  setMode(next);
  appearanceWrites.current=appearanceWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem('pm.appearance.v1',next))
   .catch(()=>RN.Alert.alert('Appearance',
    'Unable to save preference.'));
 },[]);
 const value=useMemo(()=>({mode,dark,colors:palettes[dark?'dark':'light'],change,ready,reduceTransparency}),[mode,dark,change,ready,reduceTransparency]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function NavigationAppearance({children}:{
 children:React.ReactNode
}){
 const {dark,colors:c}=useAppearance();
 const base=dark?DarkTheme:DefaultTheme;

 const theme=useMemo(()=>({...base,colors:{...base.colors,primary:c.gold,background:c.background,card:c.panel,text:c.text,border:c.border}}),[base,c]);
 return <NavigationContainer theme={theme} navigationInChildEnabled>
  <RN.StatusBar barStyle={dark?'light-content':'dark-content'}/>
  {children}
 </NavigationContainer>;
}

const backgrounds=[
 '#151310','#211913','#171410','#211d19',
 '#f5f1ed','#f5efe3','#1a1a2e'
];

const panels=[
 '#24211d','#30251c','#302820','#29231d',
 '#ffffff','#fff','#fffcf5','#2d2d44',
 '#423524','#3d3d54'
];

const golds=[
 '#dbb578','#e5c78c','#ddbc80','#c5a36a',
 '#b18c52','#70502e','#d4af37','#805b29'
];

const texts=[
 '#f0e4d1','#333','#333333','#30271d'
];

const muted=[
 '#c4b49b','#b8a88f','#999','#999999',
 '#555','#666','#666666','#b8b8c5',
 '#756650'
];

const borders=[
 '#534735','#59462f','#e8ddd8',
 '#d4c5b9','#e8dfd7','#d5c4a5'
];

const semanticColors=new WeakMap<object,Set<string>>();
// Cache registered, immutable StyleSheet IDs per palette. Dynamic styles are still adapted each render.
const registeredStyles=new WeakMap<object,Map<number,any>>();
function paletteColors(c:typeof palettes.dark){let found=semanticColors.get(c);if(!found){found=new Set(Object.values(c).map(color=>color.toLowerCase()));semanticColors.set(c,found);}return found;}
function adapt(style:any,c:typeof palettes.dark):any{
 if(typeof style==='function')
  return (state:any)=>adapt(style(state),c);

 const registered=typeof style==='number';let cache=registeredStyles.get(c);
 if(registered&&!cache){cache=new Map();registeredStyles.set(c,cache);}
 if(registered&&cache?.has(style))return cache.get(style);
 const flat=RN.StyleSheet.flatten(style);
 if(!flat)return style;

 const entries=Object.entries(flat);
 const result=Object.fromEntries(
  entries.map(([key,value])=>{
   if(typeof value!=='string')return [key,value];
   const v=value.toLowerCase();
   // Explicit semantic colors from the active palette must not be remapped.
   // Legacy style constants are still translated below.
   if(paletteColors(c).has(v))return [key,value];

   if(key.toLowerCase().includes('border')){
    if(v.startsWith('rgba(219,190,135'))return [key,c.border];
    if(borders.includes(v))return [key,c.border];
    if(golds.includes(v))return [key,c.gold];
   }

   if(key==='backgroundColor'){
    if(backgrounds.includes(v))return [key,c.background];
    if(panels.includes(v))return [key,c.panel];
    if(golds.includes(v))return [key,c.gold];
    if(v.startsWith('rgba(219,190,135'))
     return [key,c.panel];
   }

   if(key==='color'){
    if(golds.includes(v))return [key,c.gold];
    if(texts.includes(v))return [key,c.text];
    if(muted.includes(v))return [key,c.muted];
    if(v==='#151310'||v==='#211913'||v==='#ffffff'&&flat.backgroundColor==='#e5c78c')
     return [key,c.inverse];
   }

   return [key,value];
  })
 );
 // Reuse the original flattened object when no semantic translation was necessary.
 const adapted=entries.every(([key,value])=>result[key]===value)?flat:result;
 if(registered)cache?.set(style,adapted);
 return adapted;
}

function themed(Component:any){
 return React.forwardRef<any,any>((props,ref)=>{
  const {colors:c}=useAppearance();
  const next={...props};

  for(const key of ['style','contentContainerStyle']){
   if(next[key])next[key]=adapt(next[key],c);
  }

  if(next.placeholderTextColor)
   next.placeholderTextColor=c.muted;

  return React.createElement(Component,{...next,ref});
 });
}

export const View=themed(RN.View) as unknown as typeof RN.View;
export const Text=themed(RN.Text) as unknown as typeof RN.Text;
export const Pressable=themed(RN.Pressable) as unknown as typeof RN.Pressable;
export const TouchableOpacity=themed(RN.TouchableOpacity) as unknown as typeof RN.TouchableOpacity;
export const TextInput=themed(RN.TextInput) as unknown as typeof RN.TextInput;
export const ScrollView=themed(RN.ScrollView) as unknown as typeof RN.ScrollView;
export type ScrollView=React.ComponentRef<typeof RN.ScrollView>;
export const KeyboardAvoidingView=themed(RN.KeyboardAvoidingView) as unknown as typeof RN.KeyboardAvoidingView;

// Use the platform glass material on supported iOS devices. Keep the fallback
// legible, with a quiet gradient and highlight rather than a heavy opaque card.
export const GlassBackdrop=React.memo(function GlassBackdrop({radius=26,tone='surface'}:{radius?:number;tone?:'surface'|'hero'}={}){
 const {dark,colors:c,reduceTransparency}=useAppearance();
 const hero=tone==='hero';
 const style={position:'absolute' as const,top:0,right:0,bottom:0,left:0,borderRadius:radius};
 const native=RN.Platform.OS==='ios'&&!reduceTransparency&&isLiquidGlassAvailable()&&isGlassEffectAPIAvailable();
 const darkGlass=hero||dark;
 return <RN.View pointerEvents="none" accessible={false} style={[style,{overflow:'hidden',borderCurve:'continuous'}]}>
  {native?<GlassView colorScheme={darkGlass?'dark':'light'} glassEffectStyle="regular" style={style}/>
   :<RN.View style={[style,{backgroundColor:hero?(reduceTransparency?'#2C2D1C':'rgba(35,34,19,.82)'):c.panel}]}/>}
  {!reduceTransparency&&!native&&<DashboardSvg width="100%" height="100%" style={RN.StyleSheet.absoluteFill}>
   <GlassDefs><GlassGradient id="glassReflection" x1="0%" y1="0%" x2="75%" y2="100%">
    <GlassStop offset="0%" stopColor={darkGlass?'#FFF0C8':'#FFFFFF'} stopOpacity={darkGlass?.13:.54}/>
    <GlassStop offset="42%" stopColor={darkGlass?'#D7AE60':'#FFF3D6'} stopOpacity={.025}/>
    <GlassStop offset="100%" stopColor={darkGlass?'#15170E':'#C2A270'} stopOpacity={darkGlass?.12:.055}/>
   </GlassGradient></GlassDefs><GlassRect width="100%" height="100%" fill="url(#glassReflection)"/>
  </DashboardSvg>}
  <RN.View style={[style,{borderTopWidth:RN.StyleSheet.hairlineWidth,borderColor:darkGlass?'rgba(251,221,153,.38)':'rgba(255,255,255,.90)'}]}/>
 </RN.View>;
});

export function AppearancePicker(){
 const {mode,change,colors:c,ready}=useAppearance();

 return <RN.View style={{
  backgroundColor:c.panel,borderColor:c.border,
  borderWidth:1,borderRadius:24,padding:15,gap:12
 }}>
  <RN.Text style={{
   color:c.gold,fontSize:12,letterSpacing:2
  }}>APPEARANCE</RN.Text>

  <RN.View style={{flexDirection:'row',gap:7}}>
   {(['light','dark','system'] as Mode[]).map(m=>
    <RN.Pressable key={m}
     accessibilityRole="button"
     accessibilityState={{selected:mode===m}}
     disabled={!ready} onPress={()=>change(m)}
     style={{flex:1,paddingVertical:13,
      alignItems:'center',borderRadius:18,
      backgroundColor:mode===m?c.gold:c.background}}>
     <RN.Text style={{
      color:mode===m?c.inverse:c.text,
      fontWeight:'600'
     }}>{m.charAt(0).toUpperCase()+m.slice(1)}</RN.Text>
    </RN.Pressable>)}
  </RN.View>
 </RN.View>;
}


type ReadingProgress={
 edition:string;
 book:string;
 chapter:string;
 label:string;
};

const widgetPaths:Record<string,string>={
 scripture:'M12 5V21 M12 5C8 2 4 3 2 4V20C6 18 9 19 12 21 M12 5C16 2 20 3 22 4V20C18 18 15 19 12 21',
 fathers:'M3 3H16V14H8L3 18Z M19 7H22V19L18 16H12',
 temple:'M3 21H21 M6 21V11L12 5L18 11V21 M12 1V7 M9 3H15 M10 21V15H14V21',
 journal:'M5 3H20V21H5Z M2 7H8 M2 12H8 M2 17H8 M11 8H16 M11 12H16',
 reading:'M5 3H19V21L12 16L5 21Z'
};

export function DashboardWidgets(props:any){const {session}=useAuth();return <ScopedDashboardWidgets key={session?.user.id||'guest'} {...props}/>;}
function ScopedDashboardWidgets({navigation}:any){
 const {session}=useAuth();const owner=session?.user.id||'guest';
 const {colors:c}=useAppearance();

 const [last,setLast]=useState<ReadingProgress|null>(null);
 const [availableWidth,setAvailableWidth]=useState(0);const {fontScale}=RN.useWindowDimensions();

 useDashboardFocus(React.useCallback(()=>{
  let active=true;

  AsyncStorage.getItem('pm.reading.progress.v2.'+owner)
   .then(raw=>{
    if(!active)return;
    const data=raw?JSON.parse(raw):null;
    setLast(data?.book&&data?.chapter&&data?.edition?data:null);
   })
   .catch(()=>{});

  return ()=>{active=false;};
 },[]));

 const readings=[
  ['John 17','JHN','17'],
  ['Romans 8','ROM','8'],
  ['Galatians 4','GAL','4'],
  ['2 Corinthians 3','2CO','3']
 ];

 const date=new Date();
 const today=readings[
  Math.floor(Date.UTC(date.getFullYear(),
   date.getMonth(),date.getDate())/86400000)%readings.length
 ];

 const widgets=[
  {icon:'scripture',label:'DAILY SCRIPTURE',
   title:today[0],detail:'Read and compare',
   open:()=>navigation.navigate('BibleLibrary',{
    studyReference:{book:today[1],chapter:today[2]}
   })},
  {icon:'fathers',label:'ANCIENT CHURCH',
   title:'The Fathers',detail:'Explore the witnesses',
   open:()=>navigation.getParent()?.navigate('ChatWithFathers')},
  {icon:'temple',label:'SACRED SPACES',
   title:'Living Temple',detail:'Explore the sanctuary',
   open:()=>navigation.navigate('SacredSpaces')},
  {icon:'journal',label:'MY SANCTUARY',
   title:'Journal',detail:'Prayer and reflection',
   open:()=>navigation.navigate('PersonalSanctuary')}
 ];

 function Icon({name}:{name:string}){
  return <DashboardSvg width={29} height={29}
   viewBox="0 0 24 24">
   <DashboardPath d={widgetPaths[name]}
    stroke={c.gold} strokeWidth={1.5}
    strokeLinecap="round" strokeLinejoin="round"
    fill="none"/>
  </DashboardSvg>;
 }

 return <RN.View style={{gap:14}}
  onLayout={e=>{const next=e.nativeEvent.layout.width;if(next>0)setAvailableWidth(old=>Math.abs(old-next)<.5?old:next);}}>

  <RN.Text style={{color:c.gold,fontSize:11,
   fontWeight:'600',letterSpacing:2}}>
   YOUR SANCTUARY
  </RN.Text>

  <RN.Pressable accessibilityRole="button"
   accessibilityLabel="Continue reading Scripture"
   onPress={()=>navigation.navigate('BibleLibrary',{
    studyReference:last
     ?{edition:last.edition,book:last.book.toUpperCase(),
       chapter:last.chapter}
     :{book:today[1],chapter:today[2]}
   })}
   style={{borderRadius:26,borderWidth:1,
    borderColor:c.border,padding:20,gap:12,
    overflow:'hidden'}}>
   <GlassBackdrop/>

   <RN.View style={{flexDirection:'row',
    alignItems:'center',gap:14}}>
    <Icon name="reading"/>
    <RN.View style={{flex:1,gap:5}}>
     <RN.Text style={{color:c.gold,fontSize:11,
      letterSpacing:1.6}}>
      CONTINUE READING
     </RN.Text>
     <RN.Text style={{color:c.text,fontSize:24,
      fontFamily:RN.Platform.OS==='ios'?'Georgia':'serif'}}>
      {last?.label||today[0]}
     </RN.Text>
     <RN.Text style={{color:c.muted,fontSize:13}}>
      {last?.edition||'Begin your Scripture study'}
     </RN.Text>
    </RN.View>
    <RN.Text style={{color:c.gold,fontSize:24}}>›</RN.Text>
   </RN.View>
  </RN.Pressable>

  <RN.View style={{flexDirection:'row',
   flexWrap:'wrap',justifyContent:'space-between',
   rowGap:12}}>
   {widgets.map(w=>
    <RN.Pressable key={w.label}
     accessibilityRole="button"
     accessibilityLabel={w.title}
     onPress={w.open}
     style={{width:fontScale>=1.4||availableWidth<320?'100%':availableWidth>=920?'23.5%':'48%',
      minHeight:164,borderRadius:26,
      borderWidth:1,borderColor:c.border,
      overflow:'hidden',padding:17,gap:10}}>
     <GlassBackdrop/>
     <Icon name={w.icon}/>
     <RN.Text style={{color:c.gold,fontSize:10,
      fontWeight:'600',letterSpacing:1.1}}>
      {w.label}
     </RN.Text>
     <RN.Text style={{color:c.text,fontSize:21,
      fontFamily:RN.Platform.OS==='ios'?'Georgia':'serif'}}>
      {w.title}
     </RN.Text>
     <RN.Text style={{color:c.muted,fontSize:12}}>
      {w.detail} ›
     </RN.Text>
    </RN.Pressable>)}
  </RN.View>
 </RN.View>;
}
