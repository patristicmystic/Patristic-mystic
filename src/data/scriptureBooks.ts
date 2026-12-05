import books from './scriptureBooks.json';
const labels:Record<string,string>=books.labels;
const aliases:Record<string,string>=books.aliases;
const ntCodes=new Set(books.nt);
export const canonicalBook=(id:string)=>aliases[String(id).toUpperCase()]||String(id).toUpperCase();
export const bibleBookName=(id:string)=>labels[canonicalBook(id)]||id;
export const isNewTestament=(id:string)=>ntCodes.has(canonicalBook(id));
export const sameBook=(a:string,b:string)=>canonicalBook(a)===canonicalBook(b);
export function resolveBook<T>(edition:Record<string,T>,id:string){return Object.keys(edition).find(k=>sameBook(k,id));}
export function findBook(input:string){const q=input.trim().toLowerCase();const id=Object.keys(labels).find(k=>labels[k].toLowerCase()===q||k.toLowerCase()===q);return id||aliases[q.toUpperCase()];}
