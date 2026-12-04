import BookCompanionScreen from '../screens/BookCompanionScreen';
import ResearchScreen from '../screens/ResearchScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import AdminScreen from '../screens/AdminScreen';
import StudyPathScreen from '../screens/StudyPathScreen';
// src/navigation/RootNavigator.tsx

import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '@screens/HomeScreen';
import CalendarScreen from '@screens/CalendarScreen';
import LexiconScreen from '@screens/LexiconScreen';
import LiturgyScreen from '@screens/LiturgyScreen';
import PsalterScreen from '@screens/PsalterScreen';
import SearchScreen from '@screens/SearchScreen';
import SettingsScreen from '@screens/SettingsScreen';
import SaintDetailScreen from '@screens/SaintDetailScreen';
import ScriptureDetailScreen from '@screens/ScriptureDetailScreen';
import LexiconDetailScreen from '@screens/LexiconDetailScreen';
import ChatWithFathersScreen from '@screens/ChatWithFathersScreen';

import { palette } from '../config/ministry';
import { SanctuaryHome, Academy, Teachings, Account, Shop } from '../screens/MinistryScreens';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Home Stack Navigator
const HomeStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerTintColor: palette.text,
        headerStyle: {backgroundColor: palette.panel},
        animation: 'default',
      }}
    >
      <Stack.Screen name="HomeTab" component={SanctuaryHome} />
      <Stack.Screen name="BookCompanion" component={BookCompanionScreen} options={{headerShown:true,title:"From Adam to Christ"}} />
      <Stack.Screen name="Daily" component={HomeScreen} options={{headerShown:true,title:"Daily resources"}} />
      <Stack.Screen name="Journey" component={StudyPathScreen} options={{headerShown:true,title:"The Journey"}} />
      <Stack.Screen name="Academy" component={Academy} options={{headerShown:true}} />
      <Stack.Screen name="Research" component={ResearchScreen} options={{headerShown:true,title:"Research Library"}} />
      <Stack.Screen name="Bookmarks" component={BookmarksScreen} options={{headerShown:true,title:"Saved Research"}} />
      <Stack.Screen name="Admin" component={AdminScreen} options={{headerShown:true,title:"Ministry Studio"}} />
      <Stack.Screen name="Teachings" component={Teachings} options={{headerShown:true,title:"Teaching Vault"}} />
      <Stack.Screen name="Shop" component={Shop} options={{headerShown:true}} />
      <Stack.Screen name="Search" component={SearchScreen} options={{headerShown:true}} />
      <Stack.Screen name="LexiconDetail" component={LexiconDetailScreen} />
      <Stack.Screen name="Psalter" component={PsalterScreen} options={{headerShown:true}} />
      <Stack.Screen name="SaintDetail" component={SaintDetailScreen} />
      <Stack.Screen name="ScriptureDetail" component={ScriptureDetailScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
};

// Calendar Stack Navigator
const CalendarStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="CalendarTab" component={CalendarScreen} />
      <Stack.Screen name="SaintDetail" component={SaintDetailScreen} />
    </Stack.Navigator>
  );
};

// Lexicon Stack Navigator
const LexiconStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="LexiconTab" component={LexiconScreen} />
      <Stack.Screen name="LexiconDetail" component={LexiconDetailScreen} />
    </Stack.Navigator>
  );
};

// Root Navigator - Bottom Tab Navigation
export const RootNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: palette.gold,
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: palette.panel,
          borderTopColor: palette.border,
          borderTopWidth: 1,
          paddingBottom: 7,
          paddingTop: 6,
          minHeight: 66,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          marginBottom: 4,
        },
      }}
    >
      {/* Home Tab */}
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>⌂</Text>
          ),
        }}
      />

      {/* Calendar Tab */}
      <Tab.Screen
        name="Calendar"
        component={CalendarStackNavigator}
        options={{
          tabBarLabel: 'Calendar',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>▦</Text>
          ),
        }}
      />

      {/* Lexicon Tab */}
      <Tab.Screen
        name="Lexicon"
        component={LexiconStackNavigator}
        options={{
          tabBarLabel: 'Ελληνικά',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>Α</Text>
          ),
        }}
      />

      {/* Liturgy Tab */}
      <Tab.Screen
        name="Liturgy"
        component={LiturgyScreen}
        options={{
          tabBarLabel: 'Hours',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>✝</Text>
          ),
        }}
      />

      {/* Chat with the Fathers Tab */}
      <Tab.Screen
        name="ChatWithFathers"
        component={ChatWithFathersScreen}
        options={{
          tabBarLabel: 'Fathers',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>◇</Text>
          ),
        }}
      />

      {/* More Tab */}
      <Tab.Screen
        name="AccountTab"
        component={Account}
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => (
            <Text style={{ fontSize: size, color }}>◉</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default RootNavigator;
