import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Platform,Pressable,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,LinearGradient,RadialGradient,Stop,Path,Circle,Rect,ClipPath,G} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#211913';
const gold='#E5C78C';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};

// Coordinates are traced from the existing approved 1254px door artwork.
// Only the interior is animated; the original textured frame and final logo are unchanged.
function OpeningLeaf({progress}:{progress:number}){
 const t=smooth(progress/.70);
 const blend=1-smooth((progress-.62)/.18);
 const x=834+(643-834)*t;
 const top=195+(267-195)*t;
 const bottom=1030+(964-1030)*t;
 const xy=(u:number,v:number)=>{
  const left=195+835*v;
  const right=top+(bottom-top)*v;
  return [420+(x-420)*u,left+(right-left)*u];
 };
 const quad=(u1:number,v1:number,u2:number,v2:number)=>
  'M'+[xy(u1,v1),xy(u2,v1),xy(u2,v2),xy(u1,v2)].map(p=>p.join(' ')).join(' L')+' Z';
 const knob=xy(.87,.53);
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs>
   <LinearGradient id="leaf" x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0" stopColor="#302117"/><Stop offset=".55" stopColor="#21150F"/><Stop offset="1" stopColor="#382319"/></LinearGradient>
   <LinearGradient id="rim" x1="0%" y1="0%" x2="100%" y2="100%"><Stop offset="0" stopColor="#FFE1A0"/><Stop offset=".35" stopColor="#C98B30"/><Stop offset=".65" stopColor="#F5C76A"/><Stop offset="1" stopColor="#A66C21"/></LinearGradient>
   <RadialGradient id="light" cx="80%" cy="55%" rx="82%" ry="80%"><Stop offset="0" stopColor="#FFF3C9" stopOpacity=".94"/><Stop offset=".32" stopColor="#E2A23E" stopOpacity=".9"/><Stop offset="1" stopColor="#39200E"/></RadialGradient>
   <ClipPath id="opening"><Rect x={420} y={187} width={414} height={850}/></ClipPath>
  </Defs>
  <G clipPath="url(#opening)" opacity={blend}>
   <Rect x={420} y={187} width={414} height={850} fill="#21150D"/>
   <Rect x={420} y={187} width={414} height={850} fill="url(#light)" opacity={.25+.75*t}/>
   <Path d={quad(0,0,1,1)} fill="url(#leaf)" stroke="url(#rim)" strokeWidth={24} strokeLinejoin="round"/>
   <Path d={quad(.12,.12,.82,.45)} fill="none" stroke="url(#rim)" strokeWidth={13} strokeLinejoin="round"/>
   <Path d={quad(.12,.57,.82,.88)} fill="none" stroke="url(#rim)" strokeWidth={13} strokeLinejoin="round"/>
   <Circle cx={knob[0]} cy={knob[1]} r={17} fill="url(#rim)" stroke="#F8D28A" strokeWidth={2}/>
  </G>
 </Svg>;
}

export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic">
  <Image source={logo} resizeMode="contain" style={{width:220,height:220,borderRadius:24}}/>
 </View>;
}

export default function DoorLaunch({ready,onDone}:{ready:boolean;onDone:()=>void}){
 const {width,height}=useWindowDimensions();
 // The original artwork has a generous textured border. Enlarge the artwork
 // behind a clipped stage so the actual door, not its padding, dominates.
 const landscape=width>height*1.15;
 const size=landscape?Math.min(width*.90,height*1.03,900):Math.min(width*1.96,height*.88,1024);
 const stageWidth=landscape?Math.min(width*.53,size):Math.min(width,size);
 const stageHeight=size*.78;
 const value=useRef(new Animated.Value(0)).current;
 const [progress,setProgress]=useState(0);
 const [motion,setMotion]=useState<boolean|null>(null);
 const completed=useRef(false);
 const done=useRef(onDone);
 done.current=onDone;
 const finish=React.useCallback(()=>{
  if(completed.current)return;
  completed.current=true;
  value.stopAnimation();
  done.current();
 },[value]);

 useEffect(()=>{
  let active=true;
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',enabled=>{if(active)setMotion(enabled);if(enabled&&active)finish();});
  const timeout=setTimeout(()=>{if(active)setMotion(v=>v??true);},250);
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setMotion(old=>old??v)}).catch(()=>{if(active)setMotion(true)});
  return ()=>{active=false;clearTimeout(timeout);sub.remove();};
 },[finish]);

 useEffect(()=>{
  if(!ready||motion===null||completed.current)return;
  if(motion){finish();return;}
  const listener=value.addListener(({value:v})=>setProgress(v));
  const anim=Animated.timing(value,{toValue:1,duration:2100,easing:Easing.linear,useNativeDriver:false});
  anim.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,2800);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return ()=>{clearTimeout(deadline);state.remove();value.removeListener(listener);anim.stop()};
 },[ready,motion,value,finish]);

 const reveal=smooth((progress-.18)/.4);
 const opacity=1-smooth((progress-.86)/.14);
 return <View accessibilityViewIsModal style={[styles.overlay,{opacity}]}>
  <StatusBar barStyle="light-content"/>
  <View style={{alignItems:'center',justifyContent:'center',flexDirection:landscape?'row':'column',gap:landscape?24:12,paddingHorizontal:landscape?24:0,width:'100%'}}>
   <View style={{width:stageWidth,height:stageHeight,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
   <View style={{width:size,height:size}}>
    <Image source={logo} resizeMode="contain" accessibilityLabel="Torn Veil Ministries gold door" style={{width:'100%',height:'100%'}}/>
    {ready&&motion===false&&<OpeningLeaf progress={progress}/>}
   </View></View>
   <View style={{alignItems:'center',gap:9,maxWidth:landscape?width*.39:width-36,opacity:motion===false?reveal:1}}>
    <Text style={styles.brand}>TORN VEIL MINISTRIES</Text>
    <Text style={styles.title}>Patristic Mystic</Text>
    <Text style={styles.subtitle}>Face to Face with God</Text>
   </View>
  </View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={styles.skip}>
   <Text style={{color:'#D6C4A5',fontSize:14}}>Skip</Text>
  </Pressable>}
 </View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background,alignItems:'center',justifyContent:'center'},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:background,alignItems:'center',justifyContent:'center'},
 brand:{color:gold,fontSize:11,fontWeight:'600',letterSpacing:2.5,textAlign:'center'},
 title:{color:'#F4E9D5',fontSize:34,fontFamily:Platform.OS==='ios'?'Georgia':'serif',textAlign:'center'},
 subtitle:{color:'#D6C4A5',fontSize:15,letterSpacing:.6,textAlign:'center'},
 skip:{position:'absolute',bottom:28,right:24,minHeight:44,minWidth:60,alignItems:'center',justifyContent:'center'}
});
