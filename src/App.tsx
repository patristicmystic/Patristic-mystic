// Root application component. The launch animation overlays initialization,
// rather than delaying the creation of the navigation and authentication tree.
import React,{useCallback,useRef,useState} from 'react';
import {View,StyleSheet} from 'react-native';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {Provider as ReduxProvider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import * as SplashScreen from 'expo-splash-screen';
import {store,persistor} from '@store/index';
import {AppearanceProvider,NavigationAppearance} from './theme/Appearance';
import {AuthProvider} from './auth/Auth';
import RootNavigator from '@navigation/RootNavigator';
import DoorLaunch,{BrandedLoading} from './components/DoorLaunch';

void SplashScreen.preventAutoHideAsync().catch(()=>{});

export default function App(){
 const [intro,setIntro]=useState(true);
 const [nativeReady,setNativeReady]=useState(false);
 const laidOut=useRef(false);
 const onLayout=useCallback(()=>{
  if(laidOut.current)return;
  laidOut.current=true;
  // Reveal the already-mounted branded layer before starting its animation.
  void SplashScreen.hideAsync().catch(()=>{}).finally(()=>setNativeReady(true));
 },[]);
 const dismiss=useCallback(()=>setIntro(false),[]);
 return <View style={styles.root} onLayout={onLayout}>
  <View style={{flex:1}} accessibilityElementsHidden={intro} importantForAccessibility={intro?'no-hide-descendants':'auto'}>
   <ReduxProvider store={store}>
    <PersistGate loading={<BrandedLoading/>} persistor={persistor}>
     <SafeAreaProvider>
      <AppearanceProvider>
       <NavigationAppearance>
        <AuthProvider>
         <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:'transparent'}}>
          <RootNavigator/>
         </SafeAreaView>
        </AuthProvider>
       </NavigationAppearance>
      </AppearanceProvider>
     </SafeAreaProvider>
    </PersistGate>
   </ReduxProvider>
  </View>
  {intro&&<DoorLaunch ready={nativeReady} onDone={dismiss}/>}
 </View>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:'#211913'}});
