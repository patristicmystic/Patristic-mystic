import {resolveBook,bibleBookName} from './scriptureBooks';
type Corpus=Record<string,Record<string,Record<string,string[][]>>>;
const corpus=require('./scriptureLibrary.json') as Corpus;
const refs=[['JHN','8','12'],['ROM','8','14'],['GAL','4','6'],['2CO','3','18'],['2PE','1','4'],['JHN','17','23'],['EPH','2','22'],['1CO','3','16'],['HEB','10','19'],['1JN','3','1'],['JHN','15','4'],['ROM','8','15'],['EXO','25','8'],['GEN','1','26']];
export function dailyScripture(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 const [code,chapter,verse]=refs[((day%refs.length)+refs.length)%refs.length];
 const edition=['EXO','GEN'].includes(code)?'Brenton':'KJV Reference';
 const book=resolveBook(corpus[edition],code);
 const text=book?corpus[edition][book]?.[chapter]?.find(row=>String(row[0])===verse)?.[1]:undefined;
 return {book:book||code,chapter,verse,edition,label:bibleBookName(code)+' '+chapter+':'+verse,text:text||''};
}
