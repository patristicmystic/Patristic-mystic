import React from 'react';
import {createNavigatorFactory,TabRouter,useNavigationBuilder,type TabRouterOptions,type TabNavigationState,type TabActionHelpers,type ParamListBase} from '@react-navigation/native';
import {createBottomTabNavigator,BottomTabView,type BottomTabNavigationOptions,type BottomTabNavigationEventMap} from '@react-navigation/bottom-tabs';
import {recordVisit} from './visitHistory';

// Use React Navigation's own tab actions and native tab view. Only change
// visit recording: the v6 history behavior deduplicates earlier visits.
function ChronologicalRouter(options:TabRouterOptions){
 const base=TabRouter({...options,backBehavior:'history'});
 type State=ReturnType<typeof base.getInitialState>;
 function visited(previous:{history?:State['history']},next:State):State{
  return {...next,history:recordVisit(previous.history??[],next.routes[next.index].key,next.routes.map(r=>r.key))};
 }
 return {...base,
  getStateForAction(...args:Parameters<typeof base.getStateForAction>){
   const [state,action]=args;const next=base.getStateForAction(...args);
   if(!next)return next;
   return action.type==='NAVIGATE'||action.type==='JUMP_TO'?visited(state,next):next;
  },
  getStateForRouteFocus(...args:Parameters<typeof base.getStateForRouteFocus>){
   const next=base.getStateForRouteFocus(...args);
   return next===args[0]?next:visited(args[0],next);
  },
  getRehydratedState(...args:Parameters<typeof base.getRehydratedState>){
   const next=base.getRehydratedState(...args);
   const old=args[0].history;
   if(!old)return next;
   return {...next,history:recordVisit(old.filter((e):e is {type:'route';key:string}=>e.type==='route'&&typeof e.key==='string'),next.routes[next.index].key,next.routes.map(r=>r.key))};
  },
 };
}
type Props=React.ComponentProps<ReturnType<typeof createBottomTabNavigator>['Navigator']>;
function ChronologicalTabs({id,initialRouteName,children,screenListeners,screenOptions,backBehavior:_,...viewProps}:Props){
 const {state,navigation,descriptors,NavigationContent}=useNavigationBuilder<TabNavigationState<ParamListBase>,TabRouterOptions,TabActionHelpers<ParamListBase>,BottomTabNavigationOptions,BottomTabNavigationEventMap>(ChronologicalRouter,{id,initialRouteName,children,screenListeners,screenOptions,backBehavior:'history'});
 return <NavigationContent><BottomTabView {...viewProps} state={state} navigation={navigation} descriptors={descriptors}/></NavigationContent>;
}
export const createChronologicalTabNavigator=createNavigatorFactory<TabNavigationState<ParamListBase>,BottomTabNavigationOptions,BottomTabNavigationEventMap,typeof ChronologicalTabs>(ChronologicalTabs);
