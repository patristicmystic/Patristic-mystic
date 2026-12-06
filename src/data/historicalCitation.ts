export type HistoricalWork={id:string;author:string;title:string;edition:string;source:string;note:string;pages:string[];collection?:string;pageReferences?:string[]};
export function historicalCitation(work:HistoricalWork,page:number){
 const locus=work.pageReferences?.[page];
 return work.author+', '+work.title+' · '+(locus?locus+' · ':'')+work.edition+' · app reading page '+(page+1)+'\n'+work.source;
}
const notes:Record<string,string>={
 clement:'The letter is anonymous, written by the church at Rome to Corinth; attribution to Clement is traditional. The historical edition and its chapter headings are retained.',
 diognetus:'The author and exact date are uncertain. The historical designation Mathetes (disciple) does not establish an author’s identity.',
 'ignatius-eph':'This edition prints both recensions. The shorter version in this edition is the seven-letter middle recension generally received as authentic; the longer version contains later expansions. Do not cite the longer recension as the original Ignatian text.',
 'ignatius-rom':'This edition prints both recensions. Use the shorter (middle) recension for the commonly accepted Ignatian letters; the longer recension contains later expansions.',
 'ignatius-smy':'This edition prints both recensions. Use the shorter (middle) recension for the commonly accepted Ignatian letters; the longer recension contains later expansions.',
 'josephus-antiquities':'A first-century Jewish historical account, not Christian Scripture. Whiston’s English translation and editorial notes are historical editions, not a modern critical edition.',
 'josephus-war':'A first-century Jewish account of the revolt and Jerusalem’s destruction. Josephus writes from his own historical perspective; his descriptions are evidence, not an exhaustive reconstruction.',
 'josephus-apion':'A Jewish apologetic work defending Judaism in its ancient context; distinguish Josephus’s arguments from modern historical consensus.',
 'philo-creation':'A Jewish philosophical interpretation of Genesis from the early Roman period. Philo’s allegorical readings are comparative historical evidence, not direct proof of apostolic teaching.'
};
export function annotateHistoricalWork(work:HistoricalWork):HistoricalWork{
 const note=notes[work.id];
 return {...work,author:work.id==='clement'?'Clement of Rome (traditional attribution)':work.author,note:note?work.note+' '+note:work.note};
}
const normalize=(text:string)=>text.replace(/\s+/g,' ').trim();
export function containsHistoricalQuote(work:HistoricalWork|undefined,page:number,text:string){
 const q=normalize(text);
 return !!q&&Number.isInteger(page)&&page>=0&&typeof work?.pages[page]==='string'&&normalize(work.pages[page]).includes(q);
}

/** Keep only devotional entries whose quoted text occurs in the designated bundled source page. */
// Cache verification for stable, immutable bundled source arrays only. Callers
// with imported or editable arrays must use verifiedDailyFatherWords directly.
const bundledVerification=new WeakMap<object,WeakMap<object,ReadonlySet<unknown>>>();
export function verifiedDailyFatherWords<T extends {father:{workId:string;page:number;quote:string}}>(words:readonly T[],library:readonly HistoricalWork[]):ReadonlySet<T>{
 const works=new Map(library.map(work=>[work.id,work]));
 return new Set(words.filter(word=>containsHistoricalQuote(works.get(word.father.workId),word.father.page,word.father.quote)));
}
export function verifiedBundledDailyFatherWords<T extends {father:{workId:string;page:number;quote:string}}>(words:readonly T[],library:readonly HistoricalWork[]):ReadonlySet<T>{
 let byWords=bundledVerification.get(library);if(!byWords){byWords=new WeakMap();bundledVerification.set(library,byWords);}
 const cached=byWords.get(words);if(cached)return cached as ReadonlySet<T>;
 const checked=verifiedDailyFatherWords(words,library);byWords.set(words,checked);return checked;
}
