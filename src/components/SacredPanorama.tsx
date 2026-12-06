import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ActivityIndicator,Modal,Pressable,Text,View,Image,AccessibilityInfo,ScrollView,Linking} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import {File,Paths} from 'expo-file-system';
import {type SacredPanoramaScene} from '../data/sacredPanoramas';
import {panoramaHtml} from './panoramaHtml';
import {useEdgeBack} from './EdgeBack';
export default function SacredPanorama({visible,onClose,scene}:{visible:boolean;onClose:()=>void;scene:SacredPanoramaScene}){
 const [flat,setFlat]=useState(false);const [data,setData]=useState(''),[error,setError]=useState(''),[ready,setReady]=useState(false),[retry,setRetry]=useState(0);
 const view=useRef<React.ComponentRef<typeof WebView>>(null);
 const edge=useEdgeBack(visible,onClose);
 const [reduceMotion,setReduceMotion]=useState(true);useEffect(()=>{let active=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{active=false;sub.remove()}},[]);
 useEffect(()=>{if(!visible)return;let active=true;setReady(false);setError('');setData('');setFlat(false);
 (async()=>{try{const cached=new File(Paths.cache,'pm-'+scene.id+'-panorama-v1.jpg');let file=cached;if(!cached.exists){try{file=await File.downloadFileAsync(scene.uri,cached,{idempotent:true})}catch{file=await File.downloadFileAsync(scene.original,cached,{idempotent:true})}}if(!file.size||file.size>10000000){try{file.delete()}catch{}throw Error('Image size');}const base64=await file.base64();if(active)setData('data:image/jpeg;base64,'+base64);}catch{if(active)setError('The panorama could not be loaded. Check your connection and try again.');}})();
 return()=>{active=false}},[visible,retry,scene]);
 const html=useMemo(()=>{try{return data?panoramaHtml(data):''}catch{return ''}}, [data]);
 useEffect(()=>{if(!visible||ready||error)return;const timer=setTimeout(()=>setError('The viewer did not finish loading. Please retry.'),30000);return()=>clearTimeout(timer)},[visible,ready,error,retry]);
 function control(action:string){view.current?.injectJavaScript('window.pmPanorama&&window.pmPanorama('+JSON.stringify(action)+');true;');}
 const action=(label:string,fn:()=>void,disabled=false,description=label)=><Pressable accessibilityRole="button" accessibilityLabel={description} disabled={disabled} onPress={fn} style={{minHeight:44,minWidth:44,paddingHorizontal:11,justifyContent:'center',alignItems:'center',borderRadius:22,backgroundColor:'#30271D',opacity:disabled?.4:1}}><Text style={{color:'#E5C78C',fontWeight:'600'}}>{label}</Text></Pressable>;
 return <Modal visible={visible} animationType={reduceMotion?'none':'fade'} presentationStyle="fullScreen" onRequestClose={onClose}>
  <SafeAreaView {...edge} style={{flex:1,backgroundColor:'#14120F'}} edges={['top','bottom','left','right']}>
   <View style={{flexDirection:'row',alignItems:'center',padding:16,gap:10}}>{action('‹ Back',onClose,false,'Return to Sacred Spaces')}<View style={{flex:1}}><Text style={{color:'#E5C78C',fontSize:11,letterSpacing:1.4}}>SACRED SPACES · REAL PHOTOGRAPHY</Text><Text style={{color:'#FFF4DF',fontSize:23,fontWeight:'600'}}>{scene.title}</Text><Text style={{color:'#B9AA92'}}>{scene.location}</Text></View></View>
   <View style={{flex:1,backgroundColor:'#201C17'}}>
    {visible&&!!html&&!error&&!flat&&<WebView ref={view} source={{html}} style={{flex:1,backgroundColor:'#14120F'}} originWhitelist={['*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'||r.url.startsWith('data:text/html')} javaScriptEnabled scrollEnabled={false} bounces={false} onMessage={e=>{if(e.nativeEvent.data==='ready')setReady(true);else if(e.nativeEvent.data==='error')setError('360° rendering is unavailable on this device.');}} onError={()=>setError('Unable to open the panorama.')}/>}
    {!ready&&!error&&!flat&&<View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,alignItems:'center',justifyContent:'center',gap:10}}><ActivityIndicator color="#E5C78C"/><Text style={{color:'#FFF4DF'}}>Opening the sanctuary…</Text></View>}
    {(!!error||flat)&&<View style={{flex:1,gap:10,padding:12}}><ScrollView style={{flex:1}} contentContainerStyle={{flexGrow:1,justifyContent:'center'}} minimumZoomScale={1} maximumZoomScale={4} centerContent><Image source={{uri:data||scene.original}} resizeMode="contain" style={{width:'100%',aspectRatio:2}} accessibilityLabel={'Flat photograph of '+scene.title}/></ScrollView><Text style={{color:'#FFF4DF',textAlign:'center'}}>{error||'Flat photographic view · pinch to enlarge on iOS'}</Text>{action('Retry 360° viewer',()=>setRetry(v=>v+1))}</View>}
   </View>
   <View style={{padding:12,gap:8}}><Text style={{color:'#FFF4DF',textAlign:'center',fontSize:14}}>{flat||error?'Photographic fallback':'Drag to look around · use controls to zoom or turn'}</Text>{!flat&&!error&&action('Open flat photograph',()=>setFlat(true))}<View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:6}}>{[['←','left','Look left'],['↑','up','Look up'],['↓','down','Look down'],['→','right','Look right'],['−','out','Zoom out'],['+','in','Zoom in'],['Reset','reset','Reset viewpoint']].map(([label,cmd,description])=><React.Fragment key={cmd}>{action(label,()=>control(cmd),!ready||!!error||flat,description)}</React.Fragment>)}</View><Text style={{fontSize:11,lineHeight:16,color:'#B9AA92',textAlign:'center'}}>{scene.credit}. A real photographic viewpoint; not free walking or a reconstruction of the representative floor plan.</Text><Pressable accessibilityRole="link" onPress={()=>void Linking.openURL(scene.source).catch(()=>{})} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:'#E5C78C',textAlign:'center'}}>Photo source & license ›</Text></Pressable></View>
  </SafeAreaView></Modal>;
}
