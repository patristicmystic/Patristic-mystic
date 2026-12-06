// Root application component. The launch animation overlays initialization,
// rather than delaying the creation of the navigation and authentication tree.
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,StyleSheet,AppState} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {refreshScriptureWidget} from './services/scriptureWidget';
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context';
import {Provider as ReduxProvider} from 'react-redux';
import {PersistGate} from 'redux-persist/integration/react';
import * as SplashScreen from 'expo-splash-screen';
import {store,persistor} from '@store/index';
import {AppearanceProvider,NavigationAppearance,useAppearance} from './theme/Appearance';
import {AuthProvider} from './auth/Auth';
import RootNavigator from '@navigation/RootNavigator';
import {ReadingSyncReload} from './components/ReadingSyncPanel';
import AppErrorBoundary from './components/AppErrorBoundary';
import {PrivateLibraryProvider} from './components/PrivateLibraryProvider';
import {LaunchReadyContext,useLaunchReady} from './components/LaunchReady';
import DoorLaunch,{BrandedLoading} from './components/DoorLaunch';
import {launchTiming} from './services/launchTiming';

void SplashScreen.preventAutoHideAsync().catch(()=>{});

function AppSurface(){
 const {colors:c}=useAppearance();const [readerRevision,setReaderRevision]=useState(0);const reloadReaders=useCallback(()=>setReaderRevision(v=>v+1),[]);
 const launchReady=useLaunchReady();
 useEffect(()=>{
  if(!launchReady)return;
  const refresh=()=>{if(AppState.currentState==='active')void refreshScriptureWidget();};
  const initial=setTimeout(refresh,500);
  const interval=setInterval(refresh,60000);
  const sub=AppState.addEventListener('change',s=>{if(s==='active')refresh();});
  return()=>{clearTimeout(initial);clearInterval(interval);sub.remove();};
 },[launchReady]);
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:c.background}}><ReadingSyncReload.Provider value={reloadReaders}><RootNavigator key={readerRevision}/></ReadingSyncReload.Provider></SafeAreaView>;
}

export default function App(){return <AppErrorBoundary><GestureHandlerRootView style={{flex:1}}><AppRoot/></GestureHandlerRootView></AppErrorBoundary>;}
function AppRoot(){
 const [intro,setIntro]=useState(true);
 const [nativeReady,setNativeReady]=useState(false);
 const [hydrated,setHydrated]=useState(false);
 const [authReady,setAuthReady]=useState(false);
 const [libraryReady,setLibraryReady]=useState(false);
 const [artReady,setArtReady]=useState(false);
 const [layoutReady,setLayoutReady]=useState(false);
 const laidOut=useRef(false);
 const splashHiding=useRef(false);
 const onLayout=useCallback(()=>{
  if(laidOut.current)return;
  laidOut.current=true;
  launchTiming.mark('rootLayout');setLayoutReady(true);
 },[]);
 const artworkReady=useCallback(()=>{launchTiming.mark('artwork');setArtReady(true);},[]);
 useEffect(()=>{
  if(!layoutReady)return;
  // If local artwork fails to load, never trap the user at launch.
  const timeout=setTimeout(()=>setArtReady(true),1200);
  return ()=>clearTimeout(timeout);
 },[layoutReady]);
 useEffect(()=>{
  if(!layoutReady||!artReady||!hydrated||!authReady||!libraryReady||splashHiding.current)return;
  splashHiding.current=true;
  // The opening starts immediately after the native splash; never show a
  // stationary app-owned door while account or private library restoration is in progress.
  void SplashScreen.hideAsync().catch(()=>{}).finally(()=>{launchTiming.mark('splashHidden');setNativeReady(true);});
 },[layoutReady,artReady,hydrated,authReady,libraryReady]);
 const onHydrated=useCallback(()=>{launchTiming.mark('redux');setHydrated(true);},[]);
 const accountReady=useCallback(()=>{launchTiming.mark('account');setAuthReady(true);},[]);
 const contentReady=useCallback(()=>{launchTiming.mark('library');setLibraryReady(true);},[]);
 const dismiss=useCallback(()=>{launchTiming.mark('interactive');setIntro(false);},[]);
 return <View style={styles.root} onLayout={onLayout}>
  <View style={{flex:1}} accessibilityElementsHidden={intro} importantForAccessibility={intro?'no-hide-descendants':'auto'}>
   <ReduxProvider store={store}>
    <PersistGate loading={<BrandedLoading/>} persistor={persistor} onBeforeLift={onHydrated}>
     <SafeAreaProvider>
      <AppearanceProvider>
       <NavigationAppearance>
        <AuthProvider onReady={accountReady}>
         <LaunchReadyContext.Provider value={!intro}><PrivateLibraryProvider onReady={contentReady}><AppSurface/></PrivateLibraryProvider></LaunchReadyContext.Provider>
        </AuthProvider>
       </NavigationAppearance>
      </AppearanceProvider>
     </SafeAreaProvider>
    </PersistGate>
   </ReduxProvider>
  </View>
  {intro&&<DoorLaunch ready={nativeReady&&hydrated&&authReady&&libraryReady} onDone={dismiss} onArtworkReady={artworkReady}/>}
 </View>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:'#211913'}});
