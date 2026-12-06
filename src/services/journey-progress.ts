import AsyncStorage from '@react-native-async-storage/async-storage';
import {api,type Session} from '../auth/Auth';
import {mergeJourneyProgress} from '../data/journeyProgress';
const queues=new Map<string,Promise<unknown>>();
const syncs=new Map<string,Promise<string[]>>();
const key=(owner:string)=>'pm.journey.progress.v2.'+owner;
export async function readProgress(owner:string){const raw=await AsyncStorage.getItem(key(owner));return mergeJourneyProgress(raw?JSON.parse(raw):[]);}
export function saveProgress(owner:string,ids:string[]){
 const previous=queues.get(owner)||Promise.resolve();
 const operation=previous.catch(()=>{}).then(async()=>{const next=mergeJourneyProgress(await readProgress(owner),ids);await AsyncStorage.setItem(key(owner),JSON.stringify(next));return next;});
 queues.set(owner,operation);void operation.finally(()=>{if(queues.get(owner)===operation)queues.delete(owner);}).catch(()=>{});
 return operation;
}
export function syncProgress(session:Session){
 const owner=session.user.id,token=session.access_token;
 const previous=syncs.get(owner)||Promise.resolve([]);
 const op=previous.catch(()=>[]).then(async()=>{
  const rows=await api('/rest/v1/study_progress?select=lesson_id&user_id=eq.'+encodeURIComponent(owner),'GET',undefined,token);
  if(!Array.isArray(rows))throw Error('Invalid progress response');
  const remote=mergeJourneyProgress(rows.map(r=>r.lesson_id));
  const merged=await saveProgress(owner,remote);
  for(const id of merged.filter(id=>!remote.includes(id))){
   try{await api('/rest/v1/study_progress','POST',{user_id:owner,lesson_id:id},token);}catch(e){if((e as {status?:number}).status!==409)throw e;}
  }
  return merged;
 });
 syncs.set(owner,op);void op.finally(()=>{if(syncs.get(owner)===op)syncs.delete(owner);}).catch(()=>{});
 return op;
}
