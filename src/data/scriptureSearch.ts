
type BibleHit={
 edition:string;
 book:string;
 chapter:string;
 verse:string;
 text:string;
};

const database=require('./scriptureLibrary.json');

const names:Record<string,string>={
 GEN:'Genesis',EXO:'Exodus',LEV:'Leviticus',
 NUM:'Numbers',DEU:'Deuteronomy',
 JOS:'Joshua',JDG:'Judges',RUT:'Ruth',
 '1SA':'1 Samuel','2SA':'2 Samuel',
 '1KI':'1 Kings','2KI':'2 Kings',
 '1CH':'1 Chronicles','2CH':'2 Chronicles',
 EZR:'Ezra',NEH:'Nehemiah',EST:'Esther',
 JOB:'Job',PSA:'Psalms',PRO:'Proverbs',
 ECC:'Ecclesiastes',SNG:'Song of Songs',
 ISA:'Isaiah',JER:'Jeremiah',LAM:'Lamentations',
 EZK:'Ezekiel',DAN:'Daniel',HOS:'Hosea',
 JOL:'Joel',AMO:'Amos',OBA:'Obadiah',
 JON:'Jonah',MIC:'Micah',NAM:'Nahum',
 HAB:'Habakkuk',ZEP:'Zephaniah',HAG:'Haggai',
 ZEC:'Zechariah',MAL:'Malachi',
 MAT:'Matthew',MRK:'Mark',LUK:'Luke',
 JHN:'John',ACT:'Acts',ROM:'Romans',
 '1CO':'1 Corinthians','2CO':'2 Corinthians',
 GAL:'Galatians',EPH:'Ephesians',
 PHP:'Philippians',COL:'Colossians',
 '1TH':'1 Thessalonians',
 '2TH':'2 Thessalonians',
 '1TI':'1 Timothy','2TI':'2 Timothy',
 TIT:'Titus',PHM:'Philemon',HEB:'Hebrews',
 JAS:'James','1PE':'1 Peter','2PE':'2 Peter',
 '1JN':'1 John','2JN':'2 John','3JN':'3 John',
 JUD:'Jude',REV:'Revelation',
 TOB:'Tobit',JDT:'Judith',WIS:'Wisdom',
 SIR:'Sirach',BAR:'Baruch',
 '1MA':'1 Maccabees','2MA':'2 Maccabees',
 '3MA':'3 Maccabees','4MA':'4 Maccabees'
};

export function bibleBookName(book:string){
 return names[book]||book;
}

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

 const referenceBook=reference
  ?Object.keys(names).find(k=>
   normalize(names[k])===reference[1]||
   normalize(k)===reference[1]
  ):undefined;

 let count=0;

 const hits:BibleHit[]=[];

 for(const [edition,books] of pairs(database)){
  let editionCount=0;

  for(const [book,chapters] of pairs(books)){
   if(referenceBook&&book!==referenceBook)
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
