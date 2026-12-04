
import React,{useEffect,useRef,useState} from 'react';
import {
 View,Image,Animated,useWindowDimensions
} from 'react-native';

const door=require(
 '../../assets/images/original-door.webp'
);

export function withLaunchDoor(
 App:React.ComponentType<any>
){
 return function BrandedApplication(props:any){

  const {width,height}=useWindowDimensions();
  const opacity=useRef(new Animated.Value(1)).current;
  const [visible,setVisible]=useState(true);

  useEffect(()=>{
   const timer=setTimeout(()=>{
    Animated.timing(opacity,{
     toValue:0,
     duration:650,
     useNativeDriver:true
    }).start(()=>setVisible(false));
   },900);

   return ()=>clearTimeout(timer);
  },[opacity]);

  return <View style={{
   flex:1,backgroundColor:'#151310'
  }}>

   <App {...props}/>

   {visible&&<Animated.View
    accessibilityLabel="Patristic Mystic"
    style={{
     position:'absolute',
     top:0,bottom:0,left:0,right:0,
     backgroundColor:'#151310',
     alignItems:'center',
     justifyContent:'center',
     zIndex:9999,
     opacity
    }}>

    <Image
     source={door}
     resizeMode="contain"
     style={{
      width:Math.min(width,height*0.9),
      height:height*0.88
     }}
    />

   </Animated.View>}

  </View>;
 };
}
