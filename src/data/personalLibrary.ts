export type LibraryVerse={edition:string;book:string;chapter:string;verse:string;text:string;bookmark:boolean;highlight:boolean;note:string};
type Corpus=Record<string,Record<string,Record<string,string[][]>>>;
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x);
export function libraryVerses(bookmarks:unknown,annotations:unknown,corpus:Corpus){
 const rows=new Map<string,LibraryVerse>();let unavailable=0;
 function add(edition:string,book:string,chapter:string,verse:string,bookmark:boolean,annotation:Record<string,unknown>={}){
  const key=[edition,book,chapter,verse].join(':');
  const text=corpus[edition]?.[book]?.[chapter]?.find(r=>String(r[0])===verse)?.[1];
  if(typeof text!=='string'){unavailable++;return;}
  const prev=rows.get(key);
  rows.set(key,{edition,book,chapter,verse,text,bookmark:bookmark||!!prev?.bookmark,highlight:annotation.highlight===true||!!prev?.highlight,note:typeof annotation.note==='string'?annotation.note:prev?.note||''});
 }
 if(Array.isArray(bookmarks))for(const r of bookmarks){if(object(r)&&typeof r.edition==='string'&&typeof r.book==='string'&&typeof r.chapter==='string'&&typeof r.number==='string')add(r.edition,r.book,r.chapter,r.number,true);}
 if(object(annotations))for(const [key,a] of Object.entries(annotations)){if(!object(a)||!(a.highlight===true||typeof a.note==='string'&&a.note.trim()))continue;const parts=key.split(':');if(parts.length===4)add(parts[0],parts[1],parts[2],parts[3],false,a);}
 return {rows:[...rows.values()],unavailable};
}
