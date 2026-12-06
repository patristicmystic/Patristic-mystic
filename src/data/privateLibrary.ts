import {parseAudiobook,type Audiobook} from './audiobook';
import {isCompleteBook} from './bundledBook';
import {canonicalBook,isNewTestament} from './scriptureBooks';
import type {Corpus,TVTDetail} from './scriptureCorpus';

export type PrivateLibrary={book:Audiobook;verses:Corpus[string];details:Record<string,TVTDetail>};
export function parsePrivateLibrary(raw:string):PrivateLibrary{
 if(raw.length>12000000)throw Error('Private library file is too large.');
 const data=JSON.parse(raw);
 if(data?.format!=='pm-private-library-v1')throw Error('Choose Patristic_Mystic_Private_Library.json.');
 const book=parseAudiobook(JSON.stringify(data.book));
 if(!isCompleteBook(book))throw Error('The manuscript is incomplete.');
 const t=data.tvt;
 if(t?.meta?.abbreviation!=='TVT'||t.books?.length!==27||t.verses?.length!==7953)throw Error('The complete TVT New Testament is required.');
 const verses:Corpus[string]={},details:Record<string,TVTDetail>={};
 const byOsis=new Map<string,{code:string;chapters:number}>();
 for(const b of t.books){
  const code=canonicalBook(b.usfm);
  if(!isNewTestament(code)||verses[code]||byOsis.has(b.osis)||!Number.isInteger(b.chapters)||b.chapters<1)throw Error('Invalid TVT book.');
  verses[code]={};byOsis.set(b.osis,{code,chapters:b.chapters});
 }
 const ids=new Set<string>();
 for(const v of t.verses){
  const b=byOsis.get(v.osis);
  if(!b||!Number.isInteger(v.chapter)||v.chapter<1||v.chapter>b.chapters||!Number.isInteger(v.verse)||v.verse<1||v.id!==v.osis+'.'+v.chapter+'.'+v.verse||ids.has(v.id)||typeof v.text!=='string'||!v.text.trim())throw Error('Invalid TVT verse: '+v.id);
  if(!Array.isArray(v.segments)||v.segments.map((s:any)=>typeof s.text==='string'?s.text:'').join('')!==v.text)throw Error('TVT formatting mismatch: '+v.id);
  ids.add(v.id);(verses[b.code][v.chapter]||=[]).push([String(v.verse),v.text]);
  details[b.code+':'+v.chapter+':'+v.verse]=v;
 }
 let count=0;
 for(const {code,chapters} of byOsis.values())for(let i=1;i<=chapters;i++){const rows=verses[code][i];if(!rows?.length)throw Error('Missing TVT chapter.');rows.sort((a,b)=>Number(a[0])-Number(b[0]));count++;}
 if(count!==260)throw Error('Incomplete TVT chapter count.');
 return {book,verses,details};
}
