import {useCallback,useEffect,useRef,type RefObject,type ComponentRef} from 'react';
import {AppState,ScrollView,type NativeScrollEvent,type NativeSyntheticEvent} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
type Position={key:string;offset:number;ready:boolean;lastWrite:number;desired:number|null|undefined;frame:number|null};
export function useBookScrollPosition(scroll:RefObject<ComponentRef<typeof ScrollView>|null>,owner:string){
 const current=useRef<Position|null>(null);
 const save=useCallback((p:Position)=>{if(p.ready)void AsyncStorage.setItem(p.key,String(Math.max(0,p.offset))).catch(()=>{});},[]);
 const release=useCallback(()=>{const p=current.current;current.current=null;if(!p)return;if(p.frame!==null)cancelAnimationFrame(p.frame);save(p);},[save]);
 const restore=useCallback((p:Position)=>{if(current.current!==p||typeof p.desired!=='number'||p.frame!==null)return;p.frame=requestAnimationFrame(()=>{p.frame=null;if(current.current!==p||typeof p.desired!=='number'||!scroll.current)return;const y=p.desired;p.desired=null;p.offset=y;scroll.current.scrollTo({y,animated:false});p.frame=requestAnimationFrame(()=>{p.frame=null;if(current.current===p){p.ready=true;p.lastWrite=Date.now();}});});},[scroll]);
 const register=useCallback((id:string)=>{release();const p:Position={key:'pm.book.offset.v1.'+owner+'.'+id,offset:0,ready:false,lastWrite:0,desired:undefined,frame:null};current.current=p;void AsyncStorage.getItem(p.key).then(raw=>{if(current.current!==p||p.desired!==undefined)return;const n=Number(raw||0);p.desired=Number.isFinite(n)&&n>=0?n:0;restore(p);}).catch(()=>{if(current.current===p&&p.desired===undefined){p.desired=0;restore(p);}});return()=>{if(current.current===p)release();};},[owner,release,restore]);
 const onScroll=useCallback((e:NativeSyntheticEvent<NativeScrollEvent>)=>{const p=current.current;if(!p?.ready)return;const y=e.nativeEvent.contentOffset.y;if(!Number.isFinite(y))return;p.offset=Math.max(0,y);if(Date.now()-p.lastWrite>=1000){p.lastWrite=Date.now();save(p);}},[save]);
 const onContentSizeChange=useCallback(()=>{const p=current.current;if(p)restore(p);},[restore]);
 // A navigation jump resets the viewport, not the saved offset of the departing page.
 const jumpToTop=useCallback(()=>{const p=current.current;if(p){save(p);if(p.frame!==null)cancelAnimationFrame(p.frame);p.frame=null;p.desired=null;p.ready=false;p.frame=requestAnimationFrame(()=>{p.frame=null;if(current.current===p){p.ready=true;p.lastWrite=Date.now();}});}scroll.current?.scrollTo({y:0,animated:false});},[save,scroll]);
 useEffect(()=>{const sub=AppState.addEventListener('change',state=>{const p=current.current;if(state!=='active'&&p)save(p);});return()=>{sub.remove();release();};},[save,release]);
 return {register,onScroll,onContentSizeChange,jumpToTop};
}
