import {Inflate} from 'fflate';
import {pickedRecordingId,MAX_RECORDING_BYTES} from './privateBookRecordings';
import type {Track} from './audiobook';

export const MAX_ARCHIVE_BYTES=800*1024*1024;
export function resolveArchiveLength(handle:unknown,file:unknown,picker:unknown):number{
 const valid=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=22;
 // An open descriptor is the authoritative byte length; picker metadata can be stale.
 const size=valid(handle)?handle:valid(file)?file:valid(picker)?picker:null;
 if(size===null)throw Error('The selected ZIP is empty or its size is unavailable. Save it locally in Files and try again. Detected bytes: '+[handle,file,picker].map(v=>String(v??'unknown')).join(' / ')+'.');
 if(size>MAX_ARCHIVE_BYTES)throw Error('This ZIP is '+(size/1048576).toFixed(1)+' MiB; the limit is 800 MiB.');
 return size;
}
const CHUNK=64*1024;
type ReadAt=(offset:number,length:number)=>Promise<Uint8Array>;
type Entry={id:string;name:string;method:number;offset:number;compressed:number;size:number;crc:number};
const view=(b:Uint8Array)=>new DataView(b.buffer,b.byteOffset,b.byteLength);
const u16=(v:DataView,p:number)=>v.getUint16(p,true);
const u32=(v:DataView,p:number)=>v.getUint32(p,true);
const ascii=(b:Uint8Array)=>String.fromCharCode(...b);
const invalid=()=>Error('Invalid or unsupported audiobook ZIP. Choose the prepared archive containing named MP3 files.');
async function exact(read:ReadAt,offset:number,length:number){const b=await read(offset,length);if(b.length!==length)throw invalid();return b;}
// Standard single-volume ZIP only. Read the small central directory, not the archive into JS memory.
export async function audiobookZipIndex(read:ReadAt,length:number,tracks:Track[]):Promise<Entry[]>{
 resolveArchiveLength(length,undefined,undefined);
 const tailOffset=Math.max(0,length-65557),tail=await exact(read,tailOffset,length-tailOffset),v=view(tail);
 let end=-1;
 for(let i=tail.length-22;i>=0;i--)if(u32(v,i)===0x06054b50&&i+22+u16(v,i+20)===tail.length){end=i;break;}
 if(end<0||u16(v,end+4)||u16(v,end+6))throw invalid();
 const count=u16(v,end+10),centralSize=u32(v,end+12),centralOffset=u32(v,end+16);
 if(count<1||count>tracks.length||u16(v,end+8)!==count||centralSize>1024*1024||centralOffset+centralSize!==tailOffset+end)throw invalid();
 const central=await exact(read,centralOffset,centralSize),c=view(central),ids=new Set<string>(),entries:Entry[]=[];
 let p=0,total=0;
 for(let i=0;i<count;i++){
  if(p+46>central.length||u32(c,p)!==0x02014b50)throw invalid();
  const flags=u16(c,p+8),method=u16(c,p+10),crc=u32(c,p+16),compressed=u32(c,p+20),size=u32(c,p+24),n=u16(c,p+28),extra=u16(c,p+30),comment=u16(c,p+32),disk=u16(c,p+34),local=u32(c,p+42),next=p+46+n+extra+comment;
  if(next>central.length||n<1||n>128||disk||(flags&~0x0806)!==0||(method!==0&&method!==8)||size<=1024||size>MAX_RECORDING_BYTES||compressed<1||compressed>MAX_RECORDING_BYTES||local+30>centralOffset)throw invalid();
  const name=ascii(central.subarray(p+46,p+46+n)),id=pickedRecordingId(name,tracks);
  if(!id||ids.has(id))throw Error('ZIP contains an unmatched or duplicate recording: '+name);
  ids.add(id);total+=size;if(total>MAX_ARCHIVE_BYTES)throw invalid();
  const head=await exact(read,local,30),h=view(head);
  if(u32(h,0)!==0x04034b50||u16(h,6)!==flags||u16(h,8)!==method||u32(h,14)!==crc||u32(h,18)!==compressed||u32(h,22)!==size||u16(h,26)!==n)throw invalid();
  const offset=local+30+n+u16(h,28);
  if(offset+compressed>centralOffset||ascii(await exact(read,local+30,n))!==name||(method===0&&compressed!==size))throw invalid();
  entries.push({id,name,method,offset,compressed,size,crc});p=next;
 }
 if(p!==central.length)throw invalid();
 const sorted=[...entries].sort((a,b)=>a.offset-b.offset);
 if(sorted.some((e,i)=>i>0&&sorted[i-1].offset+sorted[i-1].compressed>e.offset))throw invalid();
 return entries;
}
const table=Array.from({length:256},(_,n)=>{let c=n;for(let i=0;i<8;i++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
// Bounded streaming inflation and CRC verification before making the recording available.
export async function extractAudiobookEntry(read:ReadAt,e:Entry,write:(data:Uint8Array)=>Promise<void>,alive:()=>boolean=()=>true){
 let size=0,crc=0xffffffff,finished=false;
 let pending:Uint8Array[]=[];
 const receive=(chunk:Uint8Array,final:boolean)=>{
  size+=chunk.length;if(size>e.size)throw invalid();
  for(let i=0;i<chunk.length;i++)crc=table[(crc^chunk[i])&255]^(crc>>>8);
  if(chunk.length)pending.push(chunk);if(final)finished=true;
 };
 const inflater=e.method===8?new Inflate(receive):null;
 for(let p=0;p<e.compressed;){
  if(!alive())throw Error('Import was interrupted.');
  const n=Math.min(CHUNK,e.compressed-p),bytes=await exact(read,e.offset+p,n);p+=n;
  if(inflater)inflater.push(bytes,p===e.compressed);else receive(bytes,p===e.compressed);
  for(const data of pending)await write(data);
  pending=[];
 }
 if(!finished||size!==e.size||((crc^0xffffffff)>>>0)!==e.crc)throw Error('Recording failed the ZIP integrity check: '+e.name);
}
