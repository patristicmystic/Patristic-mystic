import {TabRouter,type TabRouterOptions} from '@react-navigation/native';
// Keep repeated tab visits rather than deduplicating them as v6 "history" does.
export function chronologicalRouter(options:TabRouterOptions){
 const base=TabRouter({...options,backBehavior:'history'});
 type State=ReturnType<typeof base.getInitialState>;
 function record(previous:{history?:readonly {type:string;key?:string}[]},next:State):State{
  const keys=new Set(next.routes.map(r=>r.key));
  const history:State['history']=[];
  for(const entry of previous.history??[]){
   if(entry.type==='route'&&entry.key&&keys.has(entry.key)&&history[history.length-1]?.key!==entry.key)history.push({type:'route',key:entry.key});
  }
  const key=next.routes[next.index].key;
  if(history[history.length-1]?.key!==key)history.push({type:'route',key});
  return {...next,history};
 }
 return {...base,
  getStateForAction(...args:Parameters<typeof base.getStateForAction>){
   const [state,action]=args;
   if(action.type==='GO_BACK'&&state.stale===false){
    // Pop the actual prior visit explicitly, without an initial-route fallback.
    const history=record(state,state).history.slice(0,-1);
    if(!history.length)return null;
    const index=state.routes.findIndex(r=>r.key===history[history.length-1].key);
    if(index<0)return null;
    return {...state,index,history};
   }
   const next=base.getStateForAction(...args);
   if(next?.stale===false&&(action.type==='NAVIGATE'||action.type==='JUMP_TO'))return record(state,next);
   return next;
  },
  getStateForRouteFocus(...args:Parameters<typeof base.getStateForRouteFocus>){
   const next=base.getStateForRouteFocus(...args);
   return next.stale===false&&next!==args[0]?record(args[0],next):next;
  },
  getRehydratedState(...args:Parameters<typeof base.getRehydratedState>){
   const next=base.getRehydratedState(...args);
   return record(args[0],next);
  },
 };
}
