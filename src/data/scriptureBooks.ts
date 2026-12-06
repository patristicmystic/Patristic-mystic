import books from './scriptureBooks.json';
const labels:Record<string,string>=books.labels;
const aliases:Record<string,string>=books.aliases;
const ntCodes=new Set(books.nt);
// Canonical chapter distribution, independent of the supplied export metadata.
const ntChapterCounts:Record<string,number>={MAT:28,MAR:16,LUK:24,JOH:21,ACT:28,ROM:16,'1CO':16,'2CO':13,GAL:6,EPH:6,PHI:4,COL:4,'1TH':5,'2TH':3,'1TI':6,'2TI':4,TIT:3,PHM:1,HEB:13,JAM:5,'1PE':5,'2PE':3,'1JO':5,'2JO':1,'3JO':1,JUD:1,REV:22};
export const ntChapterCount=(code:string)=>ntChapterCounts[canonicalBook(code)];
export const canonicalBook=(id:string)=>aliases[String(id).toUpperCase()]||String(id).toUpperCase();
export const bibleBookName=(id:string)=>labels[canonicalBook(id)]||id;
export const isNewTestament=(id:string)=>ntCodes.has(canonicalBook(id));
export const sameBook=(a:string,b:string)=>canonicalBook(a)===canonicalBook(b);
export function resolveBook<T>(edition:Record<string,T>,id:string){return Object.keys(edition).find(k=>sameBook(k,id));}
export function findBook(input:string){const q=input.trim().toLowerCase();const id=Object.keys(labels).find(k=>labels[k].toLowerCase()===q||k.toLowerCase()===q);return id||aliases[q.toUpperCase()];}

const ntOsis:Record<string,string>={Matt:'MAT',Mark:'MAR',Luke:'LUK',John:'JOH',Acts:'ACT',Rom:'ROM','1Cor':'1CO','2Cor':'2CO',Gal:'GAL',Eph:'EPH',Phil:'PHI',Col:'COL','1Thess':'1TH','2Thess':'2TH','1Tim':'1TI','2Tim':'2TI',Titus:'TIT',Phlm:'PHM',Heb:'HEB',Jas:'JAM','1Pet':'1PE','2Pet':'2PE','1John':'1JO','2John':'2JO','3John':'3JO',Jude:'JUD',Rev:'REV'};
// Accept standard OSIS names or recognized canonical USFM identifiers; never guess a book identity.
export function ntOsisBook(id:string):string|undefined{const code=Object.prototype.hasOwnProperty.call(ntOsis,id)?ntOsis[id]:canonicalBook(id);return isNewTestament(code)?code:undefined;}
// TVT cross references use KJV/OSIS numbering. Do not silently interpret an
// Old Testament OSIS verse as a Brenton Septuagint verse with the same number.
export function ntCrossReference(reference:string){
 const match=/^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)(?:-([1-3]?[A-Za-z]+)\.(\d+)\.(\d+))?$/.exec(reference);
 if(!match||!Object.prototype.hasOwnProperty.call(ntOsis,match[1]))return null;
 const [,osis,chapter,verse,endBook,endChapter,endVerse]=match,book=ntOsis[osis];
 if(Number(chapter)<1||Number(chapter)>ntChapterCount(book)||Number(verse)<1)return null;
 if(endBook){if(!Object.prototype.hasOwnProperty.call(ntOsis,endBook)||Number(endChapter)<1||Number(endChapter)>ntChapterCount(ntOsis[endBook])||Number(endVerse)<1)return null;const firstIndex=books.nt.indexOf(book),lastIndex=books.nt.indexOf(ntOsis[endBook]);if(lastIndex<firstIndex||(lastIndex===firstIndex&&(Number(endChapter)<Number(chapter)||(Number(endChapter)===Number(chapter)&&Number(endVerse)<Number(verse)))))return null;}
 const label=bibleBookName(book)+' '+chapter+':'+verse+(endBook?endBook===osis&&endChapter===chapter?'–'+endVerse:' – '+bibleBookName(ntOsis[endBook]||endBook)+' '+endChapter+':'+endVerse:'');
 return {book,chapter,verse,label};
}


// Parse explicit chapter:verse references from trusted book names, preserving a
// numbered book and semicolon shorthand (e.g. Hebrews 9:11–14; 10:19–25).
export type StudyReference={book:string;chapter:string;verse:string;endVerse:string};
export function studyReferences(input:string):StudyReference[]{
 const names=[...new Set([...Object.values(labels),...Object.keys(labels),...Object.keys(aliases)])].sort((a,b)=>b.length-a.length);
 const named=new RegExp('\\b('+names.map(n=>n.replace(/ +/g,'\\s+')).join('|')+')\\s+(\\d{1,3}):(\\d{1,3})(?:\\s*[-–—]\\s*(\\d{1,3}))?\\b','gi');
 const result:StudyReference[]=[];
 let previousBook:string|undefined;
 for(const segment of input.split(';')){
  const hits=Array.from(segment.matchAll(named));
  if(hits.length){
   for(const m of hits){const book=findBook(m[1].replace(/\s+/g,' '));if(!book)continue;previousBook=book;const last=m[4]||m[3];if(Number(m[2])<1||Number(m[3])<1||Number(last)<Number(m[3]))continue;result.push({book,chapter:m[2],verse:m[3],endVerse:last});}
  }else{
   const m=segment.trim().match(/^(\d{1,3}):(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?$/);
   if(m&&previousBook&&Number(m[1])>0&&Number(m[2])>0&&Number(m[3]||m[2])>=Number(m[2]))result.push({book:previousBook,chapter:m[1],verse:m[2],endVerse:m[3]||m[2]});
   else previousBook=undefined;
  }
 }
 return result;
}
