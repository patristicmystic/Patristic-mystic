import {resolveBook,bibleBookName} from './scriptureBooks';
import {scriptureCorpus as corpus,preferredNT,TVT,hasTVT} from './scriptureCorpus';
import {bundledBook,privateDeviceBook,isCompleteBook} from './bundledBook';
import type {Audiobook} from './audiobook';
import wisdom from './dailyWisdom.json';
const refs=[['JHN','8','12'],['ROM','8','14'],['GAL','4','6'],['2CO','3','18'],['2PE','1','4'],['JHN','17','23'],['EPH','2','22'],['1CO','3','16'],['HEB','10','19'],['1JN','3','1'],['JHN','15','4'],['ROM','8','15'],['EXO','25','8'],['GEN','1','26']];
export function dailyScripture(date=new Date(),publicOnly=false){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 const choices=!publicOnly&&hasTVT?refs.filter(r=>!['EXO','GEN'].includes(r[0])):refs;
 const idx=((day%choices.length)+choices.length)%choices.length;
 const lookup=(code:string,chapter:string,verse:string,edition:string)=>{
  const library=corpus[edition];const book=library?resolveBook(library,code):undefined;
  const text=book?library[book]?.[chapter]?.find(row=>String(row[0])===verse)?.[1]:undefined;
  return {book:book||code,chapter,verse,edition,label:bibleBookName(code)+' '+chapter+':'+verse,text:typeof text==='string'?text:''};
 };
 // Keep the intended reference and use a named, available edition. Never
 // manufacture text or silently combine different translations.
 const [code,chapter,verse]=choices[idx];
 const editions=['EXO','GEN'].includes(code)?['Brenton']:publicOnly?['KJV Reference']:[preferredNT,'KJV Reference'];
 for(const edition of new Set(editions)){const item=lookup(code,chapter,verse,edition);if(item.text.trim())return item;}
 return lookup(code,chapter,verse,editions[0]);
}

const dayIndex=(date:Date)=>Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
const mod=(n:number,d:number)=>((n%d)+d)%d;
const norm=(s:string)=>s.replace(/\s+/g,' ').trim();
type BookWord={kind:'book';text:string;label:string;trackId:string;source:string};
const verifiedWordsCache=new WeakMap<Audiobook,{tracks:Audiobook['tracks'];words:BookWord[]}>();
export function verifiedBookWords(book:Audiobook|null):BookWord[]{if(!isCompleteBook(book))return [];const cached=verifiedWordsCache.get(book);if(cached&&cached.tracks.length===book.tracks.length&&cached.tracks.every((t,i)=>t.id===book.tracks[i].id&&t.title===book.tracks[i].title&&t.text===book.tracks[i].text))return cached.words;const tracks=book.tracks.map(track=>({track,text:norm(track.text)}));const words=wisdom.flatMap(q=>{
 const match=tracks.find(t=>t.text.includes(norm(q.quote)));
 return match?[{kind:'book' as const,text:q.quote,label:match.track.title+' · A House Not Made With Hands',trackId:match.track.id,source:'A House Not Made With Hands'}]:[];
});verifiedWordsCache.set(book,{tracks:book.tracks.map(t=>({...t})),words});return words;}
function selectScripture(edition:string,choices:string[][],index:number){
 if(!choices.length||!corpus[edition])return null;
 for(let i=0;i<choices.length;i++){
  const [code,chapter,verse]=choices[mod(index+i,choices.length)];
  const book=resolveBook(corpus[edition],code);
  const text=book?corpus[edition][book]?.[chapter]?.find(row=>String(row[0])===verse)?.[1]:undefined;
  if(book&&text)return {kind:'scripture' as const,text,label:bibleBookName(code)+' '+chapter+':'+verse,book,chapter,verse,edition,source:edition==='Brenton'?'Septuagint · Brenton':edition};
 }
 return null;
}
export function wordOfDay(date=new Date(),bookWords=verifiedBookWords(privateDeviceBook||bundledBook)){
 const day=dayIndex(date);
 const nt=refs.filter(r=>!['EXO','GEN'].includes(r[0])),ot=[['EXO','25','8'],['GEN','1','26'],['PSA','26','4'],['PSA','33','9'],['ISA','6','3'],['WIS','7','26'],['PSA','83','2'],['ISA','40','31']];
 const sources=[
  (i:number)=>bookWords.length?bookWords[mod(i,bookWords.length)]:null,
  (i:number)=>selectScripture(TVT,nt,i),
  (i:number)=>selectScripture('NASB',nt,i),
  (i:number)=>selectScripture('Brenton',ot,i)
 ].filter(select=>select(0)!==null);
 if(sources.length){const chosen=sources[mod(day,sources.length)](Math.floor(day/sources.length));if(chosen)return chosen;}
 const fallback=dailyScripture(date);return {...fallback,kind:'scripture' as const,source:fallback.edition};
}
