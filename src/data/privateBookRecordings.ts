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
// Retain the original account key and chapter entries so old installs can
// still be read. New imports are indexed by text revision within that inventory.
export function recordingInventory(raw:string|null):Record<string,unknown>{
 const parsed:unknown=raw?JSON.parse(raw):{};
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error('Invalid local audiobook inventory');
 return parsed as Record<string,unknown>;
}
export function recordingRevisionKey(identity:string){return 'revision:'+identity;}

function isLocalRecording(row:unknown,identity:string):row is LocalRecording{
 if(!row||typeof row!=='object')return false;
 const value=row as Partial<LocalRecording>;
 return value.identity===identity&&typeof value.filename==='string'&&/^pm-local-audio-[a-z0-9-]+\.mp3$/.test(value.filename)
  &&typeof value.size==='number'&&Number.isSafeInteger(value.size)&&value.size>1024&&value.size<=MAX_RECORDING_BYTES;
}

export function readLocalRecordings(raw:string|null,book:Audiobook):Record<string,LocalRecording>{
 const inventory=recordingInventory(raw);
 const result:Record<string,LocalRecording>={};
 for(const track of book.tracks){
  if(!safeId.test(track.id))continue;
  const identity=narrationStorageIdentity(book.edition,track);
  const revised=inventory[recordingRevisionKey(identity)];
  const legacy=Object.prototype.hasOwnProperty.call(inventory,track.id)?inventory[track.id]:undefined;
  if(isLocalRecording(revised,identity))result[track.id]=revised;
  else if(isLocalRecording(legacy,identity))result[track.id]=legacy;
 }
 return result;
}
