import AsyncStorage from '@react-native-async-storage/async-storage';
import {api,activeUserId,type Session} from '../auth/Auth';
import {scriptureCorpus} from '../data/scriptureCorpus';
import {resolveBook,bibleBookName} from '../data/scriptureBooks';
import {parseReadingSnapshot,mergeReadingSnapshots,emptyReadingSnapshot,type ReadingSnapshot,type SyncPreference,type ReadingRef} from '../data/readingSync';
const keys=(owner:string)=>['pm.scripture.bookmarks.v2.','pm.scripture.annotations.v2.','pm.reading.progress.v2.'].map(k=>k+owner);
const baseline=(owner:string)=>'pm.reading.sync.base.v1.'+owner;
const recovery=(owner:string)=>'pm.reading.sync.recovery.v1.'+owner;
const queue=new Set<string>();
function ensure(owner:string){if(activeUserId()!==owner)throw Error('Account changed. No further changes were made.');}
function parse(raw:string|null,fallback:unknown){return raw===null?fallback:JSON.parse(raw);}
function localSnapshot(raw:readonly [string,string|null][]){const [marks,notes,position]=raw.map(x=>x[1]);return parseReadingSnapshot({bookmarks:parse(marks,[]),annotations:parse(notes,{}),position:parse(position,null)});}
function verse(r:ReadingRef){const ed=scriptureCorpus[r.edition],b=ed&&resolveBook(ed,r.book);const text=b?ed[b]?.[r.chapter]?.find(row=>String(row[0])===r.number)?.[1]:undefined;if(!b||!text)throw Error('Install the matching Scripture edition before syncing '+r.edition+' '+r.book+' '+r.chapter+':'+r.number+'.');return {...r,book:b,text};}
function prepareDeviceValues(snapshot:ReadingSnapshot,owner:string):[string,string][]{
 const marks=snapshot.bookmarks.map(verse);const annotations:Record<string,unknown>={};
 for(const [k,a] of Object.entries(snapshot.annotations)){const [edition,book,chapter,number]=k.split(':');const r=verse({edition,book,chapter,number});annotations[[r.edition,r.book,r.chapter,r.number].join(':')]=a;}
 let position:null|Record<string,unknown>=null;
 if(snapshot.position){const p=snapshot.position,ed=scriptureCorpus[p.edition],b=ed&&resolveBook(ed,p.book);if(!b||!ed[b]?.[p.chapter]||(p.verse&&!ed[b][p.chapter].some(row=>String(row[0])===p.verse)))throw Error('Install the matching Scripture edition before restoring your reading position.');position={...p,book:b,label:bibleBookName(b)+' '+p.chapter+(p.verse?':'+p.verse:'')};}
 const [a,b,c]=keys(owner);return [[a,JSON.stringify(marks)],[b,JSON.stringify(annotations)],[c,JSON.stringify(position)]];
}
async function readRemote(session:Session){
 const rows=await api('/rest/v1/reading_sync?select=revision,payload&user_id=eq.'+encodeURIComponent(session.user.id),'GET',undefined,session.access_token);
 if(!Array.isArray(rows)||rows.length>1)throw Error('Invalid account sync response.');
 if(!rows.length)return {revision:0,payload:emptyReadingSnapshot()};
 const revision=Number(rows[0].revision);if(!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid account revision.');
 return {revision,payload:parseReadingSnapshot(rows[0].payload)};
}
export async function synchronizeReading(session:Session,preference?:SyncPreference,expectedConflict?:string):Promise<{conflicts:string[];applied:boolean;conflictToken?:string}>{
 const owner=session.user.id;if(queue.has(owner))throw Error('A reading sync is already running.');queue.add(owner);
 try{
  ensure(owner);const raw=await AsyncStorage.multiGet(keys(owner));const local=localSnapshot(raw);
  const previous=await AsyncStorage.getItem(baseline(owner));const base=previous===null?null:parseReadingSnapshot(JSON.parse(previous));
  const remote=await readRemote(session);ensure(owner);
  const merged=mergeReadingSnapshots(base,local,remote.payload,preference);
  // A choice applies only to the exact snapshots shown when consent was requested.
  // Never reuse a choice if the other device or local notes have changed.
  const conflictToken=JSON.stringify([owner,base,local,remote.revision,remote.payload]);
  if(merged.conflicts.length&&(!preference||expectedConflict!==conflictToken))return {conflicts:merged.conflicts,applied:false,conflictToken};
  const device=prepareDeviceValues(merged.snapshot,owner);const payload=merged.snapshot;
  if(JSON.stringify(raw)!==JSON.stringify(await AsyncStorage.multiGet(keys(owner))))throw Error('Device reading data changed. Retry the sync.');
  ensure(owner);await AsyncStorage.setItem(recovery(owner),JSON.stringify(raw));ensure(owner);
  if(JSON.stringify(payload)!==JSON.stringify(remote.payload)||remote.revision===0){
   const path='/rest/v1/reading_sync'+(remote.revision?'?user_id=eq.'+encodeURIComponent(owner)+'&revision=eq.'+remote.revision:'');
   const body={revision:remote.revision+1,payload,...(!remote.revision?{user_id:owner}:{})};
   const saved=await api(path,remote.revision?'PATCH':'POST',body,session.access_token);
   if(!Array.isArray(saved)||saved.length!==1||Number(saved[0].revision)!==remote.revision+1)throw Error('Another device updated the account. Retry the sync.');
  }
  ensure(owner);if(JSON.stringify(raw)!==JSON.stringify(await AsyncStorage.multiGet(keys(owner))))throw Error('Account data was saved, but this device changed. Retry before restoring.');
  try{await AsyncStorage.multiSet(device);await AsyncStorage.setItem(baseline(owner),JSON.stringify(payload));}
  catch(e){try{await AsyncStorage.multiSet(raw.filter((x):x is [string,string]=>x[1]!==null).map(([k,v])=>[k,v]));await AsyncStorage.multiRemove(raw.filter(x=>x[1]===null).map(x=>x[0]));}catch{}throw Error('Device restore was not confirmed. A local recovery copy has been retained.');}
  return {conflicts:merged.conflicts,applied:true};
 }finally{queue.delete(owner);}
}
