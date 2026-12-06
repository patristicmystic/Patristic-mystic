// Yield during large offline searches so navigation and touch handling can run.
export type EditionHit={edition:string;book:string;chapter:string;number:string;text:string};
export const normalizeSearchText=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ς/g,'σ');
export async function searchEditionText(edition:string,books:Record<string,Record<string,string[][]>>,input:string,isCancelled:()=>boolean=()=>false,pause:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,0))):Promise<EditionHit[]|null>{
 const term=normalizeSearchText(input.trim());
 if(!term)return [];
 const found:EditionHit[]=[];
 let scanned=0;
 // Keep the original corpus order, original verse text and first-60 limit.
 for(const [book,chapters] of Object.entries(books))for(const [chapter,rows] of Object.entries(chapters))for(const [number,text] of rows){
  if(isCancelled())return null;
  if(typeof text==='string'&&normalizeSearchText(text).includes(term)){
   found.push({edition,book,chapter,number,text});
   if(found.length===60)return found;
  }
  if(++scanned%256===0){await pause();if(isCancelled())return null;}
 }
 return found;
}
