import React,{useMemo,useRef,useState} from 'react';
import {View,Text,Pressable,ActivityIndicator} from 'react-native';
import {WebView} from 'react-native-webview';
import {holyPlaceHtml,type SanctuaryEra} from './holyPlaceHtml';
export default function HolyPlaceViewer({era='tabernacle'}:{era?:SanctuaryEra}){
 const web=useRef<React.ComponentRef<typeof WebView>>(null);
 const [ready,setReady]=useState(false),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const source=useMemo(()=>({html:holyPlaceHtml(era),baseUrl:'about:blank'}),[era]);
 React.useEffect(()=>{if(ready||error)return;const timer=setTimeout(()=>setError(true),12000);return()=>clearTimeout(timer);},[ready,error,retry]);
 const control=(action:string)=>web.current?.injectJavaScript('window.pmHolyPlace&&window.pmHolyPlace('+JSON.stringify(action)+');true;');
 const btn=(label:string,action:string)=><Pressable key={action} accessibilityRole="button" disabled={!ready||error} onPress={()=>control(action)} style={{minHeight:44,flexGrow:1,paddingHorizontal:10,justifyContent:'center',alignItems:'center',backgroundColor:'#392D20',borderRadius:12,opacity:ready&&!error?1:.5}}><Text style={{color:'#F0D7A5',fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{gap:12,padding:12,backgroundColor:'#1E1812',borderRadius:20}}>
 <Text accessibilityRole="header" style={{fontFamily:'Georgia',fontSize:23,color:'#FFF0D3'}}>{era==='eden'?'Walk through the garden':era==='church'?'Inside the Christian sanctuary':era==='solomon'?'Inside Solomon’s Temple':era==='herodian'?'Inside the Herodian sanctuary':'Inside the Holy Place'}</Text>
 <Text style={{color:'#D6C4A5',lineHeight:20}}>{era==='eden'?'Drag to look around. Follow the garden path or choose a viewpoint.':'Drag to look around. Move along the central aisle or select a viewpoint.'}</Text>
 <View style={{height:340,borderRadius:12,overflow:'hidden',backgroundColor:'#211A14'}}>
 {!error&&<WebView key={retry} ref={web} source={source} style={{flex:1,backgroundColor:'#211A14'}} originWhitelist={['about:blank','data:*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'||r.url.startsWith('data:text/html')} javaScriptEnabled scrollEnabled={false} bounces={false} onMessage={e=>{if(e.nativeEvent.data==='ready')setReady(true);else if(e.nativeEvent.data==='error')setError(true);}} onError={()=>setError(true)}/>}
 {!ready&&!error&&<View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,justifyContent:'center',alignItems:'center'}}><ActivityIndicator color="#E5C78C"/></View>}
 {error&&<View style={{flex:1,justifyContent:'center',padding:18,gap:14}}><Text style={{color:'#FFF0D3'}}>This viewer is unavailable on your device. You can still use the photographs and station readings.</Text><Pressable accessibilityRole="button" onPress={()=>{setReady(false);setError(false);setRetry(v=>v+1);}}><Text style={{color:'#E5C78C'}}>Retry viewer</Text></Pressable></View>}
 </View>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{[['Step forward','forward'],['Step back','back'],['Reset','reset'],['Zoom +','in'],['Zoom −','out']].map(([a,b])=>btn(a,b))}</View>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(era==='eden'?[['Garden path','garden'],['River','river'],['Tree of life','tree']]:era==='church'?[['Nave','nave'],['Royal Doors','doors'],['Candles','candles']]:[[era==='solomon'?'Lampstands':'Lampstand','lamp'],[era==='solomon'?'Tables':'Bread table','bread'],['Incense altar','incense']]).map(([a,b])=>btn(a,b))}</View>
 <Text style={{color:'#D6C4A5',fontSize:12,lineHeight:18}}>Computer-rendered educational reconstruction · approximate dimensions and interpretive materials, not photorealistic or archaeological documentation. {era==='eden'?'Illustrative landscape inspired by Genesis 2–3; not an identified geographical location.':era==='church'?'Representative Orthodox nave with stylized icon panels and closed Royal Doors; not a particular historic church. Real church photography remains available.':era==='solomon'?'Inner doors remain closed. Ten lampstands and ten tables follow 2 Chronicles 4:7–8; their exact forms and table arrangement are interpretive. See 1 Kings 6–7.':era==='herodian'?'The inner veil remains closed. Josephus describes the lampstand, bread table, incense altar and empty innermost chamber (Jewish War 5.5.5). No Ark is depicted.':'The veil remains closed. Exodus 25–26; 30:1–6; Leviticus 24:5–9.'}</Text>
 </View>;
}
