import {bibleBookName,findBook,sameBook} from './scriptureBooks';
export {bibleBookName};

type BibleHit={
 edition:string;
 book:string;
 chapter:string;
 verse:string;
 text:string;
};

import {scriptureCorpus as database} from './scriptureCorpus';


function normalize(value:string){
 return value.normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'')
 .toLowerCase().replace(/ς/g,'σ').trim();
}

function pairs(value:any):[string,any][]{
 if(Array.isArray(value)){
  if(value.every(v=>
   Array.isArray(v)&&v.length===2&&
   ['string','number'].includes(typeof v[0])
  )){
   return value.map(v=>[String(v[0]),v[1]]);
  }
  return value.map((v,i)=>[String(i+1),v]);
 }
 return Object.entries(value||{});
}

export function searchScripture(input:string){
 const q=normalize(input);

 if(!q)return {count:0,hits:[] as BibleHit[]};

 const reference=q.match(
  /^(.+?)\s+(\d+)(?::(\d+))?$/
 );

 const referenceBook=reference?findBook(reference[1]):undefined;

 let count=0;

 const hits:BibleHit[]=[];

 for(const [edition,books] of pairs(database)){
  let editionCount=0;

  for(const [book,chapters] of pairs(books)){
   if(referenceBook&&!sameBook(book,referenceBook))
    continue;

   for(const [chapter,verses] of pairs(chapters)){
    if(referenceBook&&
     Number(chapter)!==Number(reference?.[2]))
     continue;

    for(const [verse,text] of pairs(verses)){
     if(typeof text!=='string')continue;

     const found=referenceBook
      ?(!reference?.[3]||
       Number(verse)===Number(reference[3]))
      :normalize(text).includes(q);

     if(found){
      count++;
      editionCount++;

      if(editionCount<=60){
       hits.push({
        edition,book,chapter,verse,text
       });
      }
     }
    }
   }
  }
 }

 return {count,hits};
}
