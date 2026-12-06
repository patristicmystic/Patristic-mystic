import React from 'react';
import {createNavigatorFactory,useNavigationBuilder,type TabRouterOptions,type TabNavigationState,type TabActionHelpers,type ParamListBase} from '@react-navigation/native';
import {createBottomTabNavigator,BottomTabView,type BottomTabNavigationOptions,type BottomTabNavigationEventMap} from '@react-navigation/bottom-tabs';
import {chronologicalRouter} from './chronologicalRouter';
type Props=React.ComponentProps<ReturnType<typeof createBottomTabNavigator>['Navigator']>;
function ChronologicalTabs({id,initialRouteName,children,screenListeners,screenOptions,backBehavior:_,...viewProps}:Props){
 const {state,navigation,descriptors,NavigationContent}=useNavigationBuilder<TabNavigationState<ParamListBase>,TabRouterOptions,TabActionHelpers<ParamListBase>,BottomTabNavigationOptions,BottomTabNavigationEventMap>(chronologicalRouter,{id,initialRouteName,children,screenListeners,screenOptions,backBehavior:'history'});
 return <NavigationContent><BottomTabView {...viewProps} state={state} navigation={navigation} descriptors={descriptors}/></NavigationContent>;
}
export const createChronologicalTabNavigator=createNavigatorFactory<TabNavigationState<ParamListBase>,BottomTabNavigationOptions,BottomTabNavigationEventMap,typeof ChronologicalTabs>(ChronologicalTabs);
