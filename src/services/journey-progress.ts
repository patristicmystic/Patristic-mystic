import AsyncStorage from '@react-native-async-storage/async-storage';
import {api,type Session} from '../auth/Auth';
import {mergeJourneyProgress} from '../data/journeyProgress';
const queues=new Map<string,Promise<unknown>>();
const syncs=new Map<string,Promise<string[]>>();
const key=(owner:string)=>'pm.journey.progress.v2.'+owner;
export async function readProgress(owner:string){const raw=await AsyncStorage.getItem(key(owner));if(raw===null)return [];const parsed=JSON.parse(raw);if(!Array.isArray(parsed)||parsed.some(v=>typeof v!=='string')||mergeJourneyProgress(parsed).length!==new Set(parsed).size)throw Error('Invalid saved formation progress');return mergeJourneyProgress(parsed);}
export function saveProgress(owner:string,ids:string[]){
 const previous=queues.get(owner)||Promise.resolve();
 const operation=previous.catch(()=>{}).then(async()=>{const next=mergeJourneyProgress(await readProgress(owner),ids);const snapshot=JSON.stringify(next);await AsyncStorage.setItem(key(owner),snapshot);if(await AsyncStorage.getItem(key(owner))!==snapshot)throw Error('Formation progress write not confirmed');return next;});
 queues.set(owner,operation);void operation.finally(()=>{if(queues.get(owner)===operation)queues.delete(owner);}).catch(()=>{});
 return operation;
}
export function syncProgress(session:Session){
 const owner=session.user.id,token=session.access_token;
 const previous=syncs.get(owner)||Promise.resolve([]);
 const op=previous.catch(()=>[]).then(async()=>{
  const rows=await api('/rest/v1/study_progress?select=lesson_id,user_id&user_id=eq.'+encodeURIComponent(owner),'GET',undefined,token);
  if(!Array.isArray(rows)||rows.some(r=>!r||r.user_id!==owner||typeof r.lesson_id!=='string'))throw Error('Invalid progress response');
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
