// Reading pages are reflowed text segments, not the printed PDF's page numbers.
// Preserve every character; prefer paragraph and word boundaries.
export function bookReadingPages(text:string,limit=1100):string[]{
 if(!Number.isInteger(limit)||limit<32)throw Error('Invalid reading page size');
 if(!text.length)return [''];
 const pages:string[]=[];
 for(let start=0;start<text.length;){
  let end=Math.min(start+limit,text.length);
  if(end<text.length){
   const piece=text.slice(start,end);
   const paragraph=piece.lastIndexOf('\n\n');
   if(paragraph>=limit*.45)end=start+paragraph+2;
   else{
    const word=piece.search(/\s+\S*$/u);
    if(word>=limit*.45)end=start+word+1;
   }
   // Never split a surrogate pair.
   if(end>start&&/[\uD800-\uDBFF]/.test(text[end-1])&&/[\uDC00-\uDFFF]/.test(text[end]))end--;
  }
  pages.push(text.slice(start,end));start=end;
 }
 return pages;
}
export function clampBookPage(page:unknown,count:number):number{
 return typeof page==='number'&&Number.isInteger(page)?Math.max(0,Math.min(Math.max(0,count-1),page)):0;
}
