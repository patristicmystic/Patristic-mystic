import {CommonActions} from '@react-navigation/native';
type TabNavigation={getState:()=>{key:string;type:string;history?:readonly {key?:string}[]};dispatch:(action:ReturnType<typeof CommonActions.goBack>&{target:string})=>void};
export function canPopTab(n:TabNavigation|undefined){const s=n?.getState();return s?.type==='tab'&&(s.history?.length??0)>1;}
export function popTab(n:TabNavigation|undefined){
 if(!n||!canPopTab(n))return false;
 n.dispatch({...CommonActions.goBack(),target:n.getState().key});
 return true;
}
