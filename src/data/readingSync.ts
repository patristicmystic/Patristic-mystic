export type ReadingRef={edition:string;book:string;chapter:string;number:string};
export type ReadingAnnotation={highlight?:boolean;highlightColor?:string;note?:string};
export type ReadingPosition={edition:string;book:string;chapter:string;verse?:string};
export type ReadingSnapshot={bookmarks:ReadingRef[];annotations:Record<string,ReadingAnnotation>;position:ReadingPosition|null};
export type SyncPreference='device'|'account';
const editions=new Set(['TVT','NASB','KJV Reference','Brenton','Greek NT','Greek LXX']);
const colors=new Set(['Gold','Emerald','Rose','Amber','Lapis','Porphyry']);
const plain=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validBook=(v:unknown):v is string=>typeof v==='string'&&/^[A-Z0-9]{2,8}$/.test(v);
const validNumber=(v:unknown):v is string=>typeof v==='string'&&/^\d{1,3}$/.test(v);
const validEdition=(v:unknown):v is string=>typeof v==='string'&&editions.has(v);
export const readingRefKey=(r:ReadingRef)=>[r.edition,r.book,r.chapter,r.number].join(':');
function parseRef(v:unknown):ReadingRef{if(!plain(v)||!validEdition(v.edition)||!validBook(v.book)||!validNumber(v.chapter)||!validNumber(v.number))throw Error('Invalid reading reference.');return {edition:v.edition,book:v.book,chapter:v.chapter,number:v.number};}
function parseAnnotationKey(k:string){const [edition,book,chapter,number,...extra]=k.split(':');if(extra.length)throw Error('Invalid note reference.');return parseRef({edition,book,chapter,number});}
function annotation(v:unknown):ReadingAnnotation{if(!plain(v))throw Error('Invalid annotation.');if(v.highlight!==undefined&&typeof v.highlight!=='boolean'||v.highlightColor!==undefined&&(typeof v.highlightColor!=='string'||!colors.has(v.highlightColor))||v.note!==undefined&&(typeof v.note!=='string'||v.note.length>10000))throw Error('Invalid annotation values.');return {...(v.highlight?{highlight:true}:{}),...(typeof v.highlightColor==='string'&&v.highlight?{highlightColor:v.highlightColor}:{}),...(typeof v.note==='string'&&v.note?{note:v.note}:{})};}
export function parseReadingSnapshot(v:unknown):ReadingSnapshot{
 if(!plain(v)||!Array.isArray(v.bookmarks)||v.bookmarks.length>3000||!plain(v.annotations)||Object.keys(v.annotations).length>3000)throw Error('Invalid reading snapshot.');
 const marks=new Map<string,ReadingRef>();for(const item of v.bookmarks){const r=parseRef(item);marks.set(readingRefKey(r),r);}
 const entries=Object.entries(v.annotations).map(([k,a])=>[readingRefKey(parseAnnotationKey(k)),annotation(a)] as const).filter(([,a])=>a.highlight||a.note).sort(([a],[b])=>a.localeCompare(b));
 let position:ReadingPosition|null=null;
 if(v.position!==null){const p=v.position;if(!plain(p)||!validEdition(p.edition)||!validBook(p.book)||!validNumber(p.chapter)||(p.verse!==undefined&&!validNumber(p.verse)))throw Error('Invalid reading position.');position={edition:p.edition,book:p.book,chapter:p.chapter,...(p.verse?{verse:p.verse}:{})};}
 const result={bookmarks:[...marks.values()].sort((a,b)=>readingRefKey(a).localeCompare(readingRefKey(b))),annotations:Object.fromEntries(entries),position};
 if(JSON.stringify(result).length>250000)throw Error('Reading data is too large to synchronize safely.');return result;
}
export const emptyReadingSnapshot=():ReadingSnapshot=>({bookmarks:[],annotations:{},position:null});
const equal=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
function combine<T>(base:T,local:T,remote:T,conflict:string,conflicts:string[],preference?:SyncPreference):T{
 if(equal(local,remote))return local;if(equal(local,base))return remote;if(equal(remote,base))return local;
 conflicts.push(conflict);return preference==='account'?remote:local;
}
function keyed<T>(values:Record<string,T>,base:Record<string,T>,remote:Record<string,T>,label:string,conflicts:string[],preference?:SyncPreference){
 const result:Record<string,T>={};for(const k of new Set([...Object.keys(values),...Object.keys(base),...Object.keys(remote)])){const chosen=combine<T|undefined>(base[k],values[k],remote[k],label+' '+k,conflicts,preference);if(chosen!==undefined)result[k]=chosen;}return result;
}
export function mergeReadingSnapshots(base:ReadingSnapshot|null,local:ReadingSnapshot,remote:ReadingSnapshot,preference?:SyncPreference){
 const b=base||emptyReadingSnapshot(),conflicts:string[]=[];
 const marks=(s:ReadingSnapshot)=>Object.fromEntries(s.bookmarks.map(r=>[readingRefKey(r),r]));
 const bookmarks=Object.values(keyed(marks(local),marks(b),marks(remote),'Bookmark',conflicts,preference));
 const annotations=keyed(local.annotations,b.annotations,remote.annotations,'Annotation',conflicts,preference);
 const position=combine(b.position,local.position,remote.position,'Reading position',conflicts,preference);
 return {snapshot:parseReadingSnapshot({bookmarks,annotations,position}),conflicts};
}
