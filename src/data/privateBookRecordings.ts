import {narrationStorageIdentity,type Audiobook,type Track} from './audiobook';
export type LocalRecording={identity:string;filename:string;size:number};
export const MAX_RECORDING_BYTES=256*1024*1024;
const safeId=/^[a-z0-9-]+$/;
export function pickedRecordingId(name:string,tracks:Track[]):string|null{
 const match=/^([a-z0-9-]+)\.mp3$/i.exec(name);
 if(!match)return null;
 const id=match[1].toLowerCase();
 return safeId.test(id)&&tracks.some(t=>t.id===id)?id:null;
}
export function orderedRecordedSections(tracks:Track[],core:string[],recorded:string[]){
 const ids=new Set([...core,...recorded]);return tracks.filter(t=>ids.has(t.id)).map(t=>t.id);
}
export function readLocalRecordings(raw:string|null,book:Audiobook):Record<string,LocalRecording>{
 if(!raw)return {};
 const parsed=JSON.parse(raw);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid local audiobook inventory');
 const result:Record<string,LocalRecording>={};
 for(const t of book.tracks){
  if(!safeId.test(t.id)||!Object.prototype.hasOwnProperty.call(parsed,t.id))continue;
  const row=parsed[t.id],identity=narrationStorageIdentity(book.edition,t);
  if(row?.identity!==identity||typeof row.filename!=='string'||!/^pm-local-audio-[a-z0-9-]+\.mp3$/.test(row.filename)||!Number.isSafeInteger(row.size)||row.size<=1024||row.size>MAX_RECORDING_BYTES)continue;
  result[t.id]={identity,filename:row.filename,size:row.size};
 }
 return result;
}
