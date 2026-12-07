import {findBook} from './scriptureBooks';

// Sacred-space citations are curated text. Preserve their displayed range and
// open its starting chapter/verse. Never interpret an unknown historical source as Scripture.
export function sacredScriptureReadings(input:string){
 const result:{book:string;chapter:string;verse:string;label:string}[]=[];
 for(const part of input.split(';')){
  const label=part.trim();
  const m=/^((?:[123]\s+)?[A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+)(?::(\d+)(?:[–-](\d+))?|[–-](\d+))?$/.exec(label);
  if(!m)continue;
  const book=findBook(m[1]);if(!book||Number(m[2])<1||Number(m[3]||1)<1||Number(m[4]||m[3]||1)<Number(m[3]||1)||Number(m[5]||m[2])<Number(m[2]))continue;
  result.push({book,chapter:m[2],verse:m[3]||'1',label});
 }
 return result;
}
