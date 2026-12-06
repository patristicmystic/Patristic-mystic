import BibleSvg,{Path as BiblePath} from 'react-native-svg';
import PatristicWisdomScreen from '../screens/PatristicWisdomScreen';
import CommunityScreen from '../screens/CommunityScreen';
import SecretPlaceScreen from '../screens/SecretPlaceScreen';
import ApostolicTimelineScreen from '../screens/ApostolicTimelineScreen';
import AncientLibraryScreen from '../screens/AncientLibraryScreen';
import ResearchLibraryScreen from '../screens/ResearchLibraryScreen';
import {NavigationGlassBackdrop} from '../theme/Appearance';
import {useAppearance,GlassBackdrop} from '../theme/Appearance';
import PersonalSanctuaryScreen from '../screens/PersonalSanctuaryScreen';
import SacredSpacesScreen from '../screens/SacredSpacesScreen';
import BibleLibraryScreen from '../screens/BibleLibraryScreen';
import BookCompanionScreen from '../screens/BookCompanionScreen';
import ResearchScreen from '../screens/ResearchScreen';
import BookmarksScreen from '../screens/BookmarksScreen';
import AdminScreen from '../screens/AdminScreen';
import StudyPathScreen from '../screens/StudyPathScreen';
// src/navigation/RootNavigator.tsx

import React from 'react';
import {BrandMark} from '../components/BrandIdentity';
import {useWindowDimensions,Platform,AccessibilityInfo,View,Text,Pressable} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Svg, { Path } from 'react-native-svg';

const iconPaths: Record<string,string> = {
  Home: 'M3 21H21 M6 21V3H18V21 M6 3L14 6V19L6 21 M11 12H12',
  Calendar: 'M4 5H20V21H4Z M4 10H20 M8 2V7 M16 2V7 M8 14H10 M14 14H16 M8 17H10',
  Lexicon: 'M12 5V21 M12 5C8 2 5 3 2 4V19C6 18 9 18 12 21C15 18 18 18 22 19V4C19 3 16 2 12 5Z',
  Liturgy: 'M3 21H21 M5 21V11L12 5L19 11V21 M12 1V5 M9 3H15 M9 21V15H15V21',
  ChatWithFathers: 'M3 3H17V14H8L3 18Z M17 8H21V19L17 16H11',
  BookTab: 'M5 3H19V21H5Z M8 3V21 M11 8H16 M11 12H16',
  AccountTab: 'M12 12A4 4 0 1 0 12 4A4 4 0 1 0 12 12 M4 22V19C4 13 20 13 20 19V22'
};

function SacredIcon({name,color,size}: {name:string;color:string;size:number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={iconPaths[name]} fill="none" stroke={color}
        strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

import GlassTabBar from './GlassTabBar';
import TabSwipeSurface from './TabSwipeSurface';
import {createChronologicalTabNavigator} from './ChronologicalTabs';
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

const Tab = createChronologicalTabNavigator();
const Stack = createNativeStackNavigator();

// The root surface owns top safe area; use a measured, in-flow header rather than
// allowing the native translucent header to overlap the nested tab scene.
function SanctuaryHeader({navigation,options,route}:any){
 const {colors:c}=useAppearance();
 return <View style={{backgroundColor:c.background,minHeight:56,paddingHorizontal:12,paddingVertical:6,flexDirection:'row',alignItems:'center',gap:8,borderBottomWidth:1,borderColor:c.border}}>
  <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={()=>navigation.goBack()} style={{width:44,minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontSize:32,lineHeight:38}}>‹</Text></Pressable>
  <Text accessibilityRole="header" style={{flex:1,textAlign:'center',color:c.text,fontSize:17,fontWeight:'600'}}>{options.title||route.name}</Text><View style={{width:44}}/>
 </View>;
}

// Home Stack Navigator
const HomeStackNavigator = () => {
  const {colors:palette}=useAppearance();
  const [reduceMotion,setReduceMotion]=React.useState(true);React.useEffect(()=>{let alive=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(alive)setReduceMotion(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{alive=false;sub.remove()}},[]);
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerTintColor: palette.text,
        headerBackTitle:'Back',
        gestureEnabled:true,
        fullScreenGestureEnabled:false,
        headerBackButtonDisplayMode:'minimal',
        headerShadowVisible:false,
        headerTransparent:false,
        header:props=><SanctuaryHeader {...props}/>,
        contentStyle:{backgroundColor:palette.background,overflow:'hidden'},
        headerStyle: {backgroundColor: palette.panel},
        animation: reduceMotion?'none':Platform.OS==='ios'?'default':'fade_from_bottom',
      }}
    >
      <Stack.Screen name="HomeTab" component={SanctuaryHome} layout={({children,navigation})=><TabSwipeSurface tab="Home" navigation={navigation.getParent()}>{children}</TabSwipeSurface>} options={{title:"Home"}} />
      <Stack.Screen name="BibleLibrary" component={BibleLibraryScreen} options={{headerShown:true,title:"Scripture Library"}} />
      <Stack.Screen name="PatristicWisdom" component={PatristicWisdomScreen} options={{headerShown:true,title:"Patristic Wisdom"}} />
      <Stack.Screen name="Community" component={CommunityScreen} options={{headerShown:true,title:"Community"}} />
      <Stack.Screen name="SecretPlace" component={SecretPlaceScreen} options={{headerShown:true,title:'The Secret Place'}} />
      <Stack.Screen name="ApostolicTimeline" component={ApostolicTimelineScreen} options={{headerShown:true,title:'Apostolic Timeline'}} />
      <Stack.Screen name="SacredSpaces" component={SacredSpacesScreen} options={{headerShown:true,title:"Sacred Spaces"}} />
      <Stack.Screen name="PersonalSanctuary" component={PersonalSanctuaryScreen} options={{headerShown:true,title:"My Sanctuary"}} />
      <Stack.Screen name="ResearchLibrary" component={ResearchLibraryScreen} options={{headerShown:true,title:"Research Library",headerTransparent:false,headerBackTitle:"Home"}} />
      <Stack.Screen name="AncientLibrary" component={AncientLibraryScreen} options={{headerShown:true,title:"Ancient Library",headerTransparent:false,headerBackTitle:"Home"}} />
      <Stack.Screen name="BookCompanion" component={BookCompanionScreen} options={{headerShown:true,title:"Book"}} />
      <Stack.Screen name="Daily" component={HomeScreen} options={{headerShown:true,title:"Daily resources"}} />
      <Stack.Screen name="Journey" component={StudyPathScreen} options={{headerShown:true,title:"The Journey"}} />
      <Stack.Screen name="Academy" component={Academy} options={{headerShown:true}} />
      <Stack.Screen name="Research" component={ResearchScreen} options={{headerShown:true,title:"Research Library"}} />
      <Stack.Screen name="Bookmarks" component={BookmarksScreen} options={{headerShown:true,title:"My Library"}} />
      <Stack.Screen name="Admin" component={AdminScreen} options={{headerShown:true,title:"Ministry Studio"}} />
      <Stack.Screen name="Teachings" component={Teachings} options={{headerShown:true,title:"Teaching Vault"}} />
      <Stack.Screen name="Shop" component={Shop} options={{headerShown:true,title:"Ministry Shop"}} />
      <Stack.Screen name="Search" component={SearchScreen} options={{headerShown:true}} />
      <Stack.Screen name="LexiconDetail" component={LexiconDetailScreen} />
      <Stack.Screen name="Psalter" component={PsalterScreen} options={{headerShown:true}} />
      <Stack.Screen name="SaintDetail" component={SaintDetailScreen} />
      <Stack.Screen name="ScriptureDetail" component={ScriptureDetailScreen} />
      <Stack.Screen name="Membership" getComponent={()=>require('../screens/MembershipScreen').default} options={{headerShown:true,title:'Invite & membership'}} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{headerShown:true,title:'Settings'}} />
    </Stack.Navigator>
  );
};

// Calendar Stack Navigator
const CalendarStackNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled:true,
        fullScreenGestureEnabled:false,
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
        gestureEnabled:true,
        fullScreenGestureEnabled:false,
      }}
    >
      <Stack.Screen name="LexiconTab" component={LexiconScreen} />
      <Stack.Screen name="LexiconDetail" component={LexiconDetailScreen} />
    </Stack.Navigator>
  );
};

// Root Navigator - Bottom Tab Navigation
export const RootNavigator = () => {
  const {colors:palette}=useAppearance();
  const {width,height,fontScale}=useWindowDimensions();
  const insets=useSafeAreaInsets();
  const [reduceMotion,setReduceMotion]=React.useState(true);
  React.useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduceMotion(v);}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduceMotion);return()=>{live=false;sub.remove();};},[]);
  const availableWidth=Math.max(0,width-insets.left-insets.right);
  const wide=availableWidth>=760;
  const compact=availableWidth<375;
  const barHeight=64+Math.min(24,Math.max(0,(fontScale-1)*24));
  const horizontalMargin=wide?Math.max(24,(availableWidth-660)/2):compact?6:12;
  return (
    <Tab.Navigator
      safeAreaInsets={{bottom:0}}
      backBehavior="fullHistory"
      tabBar={props=><GlassTabBar {...props}/>}
      screenOptions={{
        headerShown: false,
        sceneStyle:{backgroundColor:palette.background,overflow:'hidden'},
        animation:reduceMotion?'none':'fade',
        tabBarActiveTintColor: palette.gold,
        tabBarInactiveTintColor: palette.muted,
        tabBarHideOnKeyboard: true,
        tabBarLabelPosition:'below-icon',
        tabBarBackground:()=> <NavigationGlassBackdrop/>,
        tabBarStyle: {
          marginHorizontal:horizontalMargin,
          marginBottom: Math.max(insets.bottom,height<450?4:10),
          borderRadius: 30,
          borderCurve:'continuous',
          borderWidth: 1,
          borderColor: palette.border,
          borderTopWidth:1,
          shadowColor:'#000',
          shadowOpacity: .17,
          shadowRadius: 12,
          shadowOffset:{width:0,height:4},
          elevation: 0,
          backgroundColor: 'transparent',
          paddingTop: 4,
          paddingBottom: 4,
          height:barHeight,
        },
        tabBarItemStyle:{minWidth:0,borderRadius:26,marginHorizontal:compact?0:2,marginVertical:2},
        tabBarActiveBackgroundColor:palette.raised,
        tabBarAllowFontScaling:true,
        tabBarLabelStyle: {
          fontSize:Math.max(8,(wide?12:compact?9:10)/Math.max(1,fontScale/1.3)),
          fontWeight:'600',
          marginBottom: 2,
        },
      }}
    >
      {/* Home Tab */}
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{
          tabBarLabel: 'Today',
          tabBarIcon: ({ color, size }) => (
            <BrandMark size={size+4}/>
          ),
        }}
      />

      {/* Bible Tab */}
      <Tab.Screen
       name="BibleTab"
       component={BibleLibraryScreen} layout={({children,navigation})=><TabSwipeSurface tab="BibleTab" navigation={navigation}>{children}</TabSwipeSurface>}
       options={{
        title:'Bible',
        tabBarLabel:'Bible',
        tabBarIcon:({color,size})=>(
         <BibleSvg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none">
          <BiblePath
           d="M4 3h6c1.1 0 2 .9 2 2v16c0-1.1-.9-2-2-2H4V3ZM20 3h-6c-1.1 0-2 .9-2 2v16c0-1.1.9-2 2-2h6V3Z"
           stroke={color}
           strokeWidth={1.5}
           strokeLinejoin="round"
          />
         </BibleSvg>
        )
       }}
      />

      <Tab.Screen name="BookTab" component={BookCompanionScreen} layout={({children,navigation})=><TabSwipeSurface tab="BookTab" navigation={navigation}>{children}</TabSwipeSurface>} options={{title:'Book',tabBarLabel:'Book',tabBarIcon:({color,size})=><SacredIcon name="BookTab" color={color} size={size}/>}}/>

      {/* Liturgy Tab */}
      <Tab.Screen
        name="Liturgy"
        component={LiturgyScreen} layout={({children,navigation})=><TabSwipeSurface tab="Liturgy" navigation={navigation}>{children}</TabSwipeSurface>}
        options={{
          tabBarLabel: 'Prayer',
          tabBarIcon: ({ color, size }) => (
            <SacredIcon name="Liturgy" color={color} size={size}/>
          ),
        }}
      />

      {/* Chat with the Fathers Tab */}
      <Tab.Screen
        name="ChatWithFathers"
        component={ChatWithFathersScreen} layout={({children,navigation})=><TabSwipeSurface tab="ChatWithFathers" navigation={navigation}>{children}</TabSwipeSurface>}
        options={{
          tabBarLabel: 'Fathers',
          tabBarIcon: ({ color, size }) => (
            <SacredIcon name="ChatWithFathers" color={color} size={size}/>
          ),
        }}
      />

      {/* More Tab */}
      <Tab.Screen
        name="AccountTab"
        component={Account} layout={({children,navigation})=><TabSwipeSurface tab="AccountTab" navigation={navigation}>{children}</TabSwipeSurface>}
        options={{
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => (
            <SacredIcon name="AccountTab" color={color} size={size}/>
          ),
        }}
      />
      {/* Auxiliary destinations are not part of the six visible tabs. */}
      {/* Calendar Tab */}
      <Tab.Screen
        name="Calendar"
        component={CalendarStackNavigator}
        options={{
          tabBarLabel: 'Calendar',
          tabBarButton:()=>null,tabBarItemStyle:{display:'none' as const},
          tabBarIcon: ({ color, size }) => (
            <SacredIcon name="Calendar" color={color} size={size}/>
          ),
        }}
      />

      <Tab.Screen
        name="Lexicon"
        component={LexiconStackNavigator}
        options={{
          tabBarLabel: 'Greek',
          tabBarButton:()=>null,tabBarItemStyle:{display:'none' as const},
          tabBarIcon: ({ color, size }) => (
            <SacredIcon name="Lexicon" color={color} size={size}/>
          ),
        }}
      />

    </Tab.Navigator>
  );
};

export default RootNavigator;
