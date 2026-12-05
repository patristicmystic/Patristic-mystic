import {resolveBook,bibleBookName} from './scriptureBooks';
import {scriptureCorpus as corpus,preferredNT,TVT,hasTVT} from './scriptureCorpus';
import {bundledBook} from './bundledBook';
import wisdom from './dailyWisdom.json';
const refs=[['JHN','8','12'],['ROM','8','14'],['GAL','4','6'],['2CO','3','18'],['2PE','1','4'],['JHN','17','23'],['EPH','2','22'],['1CO','3','16'],['HEB','10','19'],['1JN','3','1'],['JHN','15','4'],['ROM','8','15'],['EXO','25','8'],['GEN','1','26']];
export function dailyScripture(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 const [code,chapter,verse]=refs[((day%refs.length)+refs.length)%refs.length];
 const edition=['EXO','GEN'].includes(code)?'Brenton':preferredNT;
 const book=resolveBook(corpus[edition],code);
 const text=book?corpus[edition][book]?.[chapter]?.find(row=>String(row[0])===verse)?.[1]:undefined;
 return {book:book||code,chapter,verse,edition,label:bibleBookName(code)+' '+chapter+':'+verse,text:text||''};
}

const dayIndex=(date:Date)=>Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
const mod=(n:number,d:number)=>((n%d)+d)%d;
const norm=(s:string)=>s.replace(/\s+/g,' ').trim();
const bookWords=wisdom.flatMap(q=>{
 const track=bundledBook?.tracks.find(t=>norm(t.text).includes(norm(q.quote)));
 return track?[{kind:'book' as const,text:q.quote,label:q.chapter+' · A House Not Made With Hands',trackId:track.id,source:'A House Not Made With Hands'}]:[];
});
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
export function wordOfDay(date=new Date()){
 const day=dayIndex(date),cycle=Math.floor(day/4),slot=mod(day,4);
 const nt=refs.filter(r=>!['EXO','GEN'].includes(r[0])),ot=[['EXO','25','8'],['GEN','1','26'],['PSA','26','4'],['PSA','33','9'],['ISA','6','3'],['WIS','7','26'],['PSA','83','2'],['ISA','40','31']];
 const tvt=selectScripture(TVT,nt,cycle),nasb=selectScripture('NASB',nt,cycle),lxx=selectScripture('Brenton',ot,cycle);
 const quote=bookWords.length?bookWords[mod(cycle,bookWords.length)]:null;
 const chosen=[quote,tvt,nasb,lxx][slot]||[tvt,lxx,quote,nasb].find(Boolean);
 if(chosen)return chosen;
 const fallback=dailyScripture(date);return {...fallback,kind:'scripture' as const,source:fallback.edition};
}
