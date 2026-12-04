// src/App.tsx
// Root application component

import React, { useEffect, useState } from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import * as SplashScreen from 'expo-splash-screen';

import { store, persistor } from '@store/index';
import { lightTheme, darkTheme } from '@theme/theme';
import { AuthProvider } from './auth/Auth';
import RootNavigator from '@navigation/RootNavigator';

// Loading screen
const LoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: lightTheme.colors.background }}>
    <StatusBar barStyle="dark-content" backgroundColor={lightTheme.colors.background} />
  </View>
);

// Keep the splash screen visible while we fetch resources
void SplashScreen.preventAutoHideAsync().catch(()=>{});

export default function App() {
  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      try {
        // Simulate initial data loading
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (e) {
        console.warn(e);
      } finally {
        setIsAppReady(true);
      }
    };

    prepare();
  }, []);

  useEffect(() => {
    if (isAppReady) {
      void SplashScreen.hideAsync().catch(()=>{});
    }
  }, [isAppReady]);

  if (!isAppReady) {
    return null;
  }

  return (
    <ReduxProvider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <SafeAreaProvider>
          <NavigationContainer theme={{...DefaultTheme,colors:{...DefaultTheme.colors,primary:"#8c652e",background:"#211913",card:"#30251c",text:"#f0e4d1",border:"#59462f"}}}>
            <StatusBar 
              barStyle="light-content" 
              backgroundColor="#211913" 
            />
            <AuthProvider><SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:'#211913'}}><RootNavigator /></SafeAreaView></AuthProvider>
          </NavigationContainer>
        </SafeAreaProvider>
      </PersistGate>
    </ReduxProvider>
  );
}
