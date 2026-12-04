import {AppearanceProvider,NavigationAppearance} from './theme/Appearance';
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
    <StatusBar barStyle="dark-content" />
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
          <AppearanceProvider><NavigationAppearance>
            
            <AuthProvider><SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:'transparent'}}><RootNavigator /></SafeAreaView></AuthProvider>
          </NavigationAppearance></AppearanceProvider>
        </SafeAreaProvider>
      </PersistGate>
    </ReduxProvider>
  );
}
