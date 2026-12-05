// Offline, source-based research. No generated quotations or network credentials.
type Reference={book:string;chapter:string;verse:string;label:string};
type Hit=Reference&{edition:string;text:string};
type Work={id:string;author:string;title:string;edition:string;source:string;collection?:string;pages:string[]};
const bible=require('./scriptureLibrary.json') as Record<string,Record<string,Record<string,[string,string][]>>>;
const works=require('./ancient-library.json') as Work[];
const books:Record<string,string[]>={MRK:['Mark','MRK','MAR','MARK'],REV:['Revelation','REV'],DEU:['Deuteronomy','DEU','DEUT'],NUM:['Numbers','NUM'],LEV:['Leviticus','LEV'],JOS:['Joshua','JOS','JOSH'],JDG:['Judges','JDG'],RUT:['Ruth','RUT'],'1SA':['1 Samuel','1SA'],'2SA':['2 Samuel','2SA'],'1KI':['1 Kings','1KI'],'2KI':['2 Kings','2KI'],'1CH':['1 Chronicles','1CH'],'2CH':['2 Chronicles','2CH'],EZR:['Ezra','EZR'],NEH:['Nehemiah','NEH'],EST:['Esther','EST'],JOB:['Job','JOB'],PRO:['Proverbs','PRO','PROV'],ECC:['Ecclesiastes','ECC'],SNG:['Song of Songs','SNG'],JER:['Jeremiah','JER'],LAM:['Lamentations','LAM'],EZK:['Ezekiel','EZK'],DAN:['Daniel','DAN'],HOS:['Hosea','HOS'],JOL:['Joel','JOL'],AMO:['Amos','AMO'],OBA:['Obadiah','OBA'],JON:['Jonah','JON'],MIC:['Micah','MIC'],NAM:['Nahum','NAM'],HAB:['Habakkuk','HAB'],ZEP:['Zephaniah','ZEP'],HAG:['Haggai','HAG'],ZEC:['Zechariah','ZEC'],MAL:['Malachi','MAL'],'2TH':['2 Thessalonians','2TH'],'1TI':['1 Timothy','1TI'],TIT:['Titus','TIT'],PHM:['Philemon','PHM'],'2JN':['2 John','2JN','2JO'],'3JN':['3 John','3JN','3JO'],JUD:['Jude','JUD'],TOB:['Tobit','TOB'],JDT:['Judith','JDT'],WIS:['Wisdom','WIS'],SIR:['Sirach','SIR'],BAR:['Baruch','BAR'],JHN:['John','JOH','JHN'],ROM:['Romans','ROM'],GAL:['Galatians','GAL'],'2CO':['2 Corinthians','2CO','2COR'],'1CO':['1 Corinthians','1CO','1COR'],'2PE':['2 Peter','2PE','2PET'],'1PE':['1 Peter','1PE','1PET'],'1JN':['1 John','1JN','1JO'],EPH:['Ephesians','EPH'],HEB:['Hebrews','HEB'],LUK:['Luke','LUK'],MAT:['Matthew','MAT','MATT'],PHP:['Philippians','PHP'],COL:['Colossians','COL'],ACT:['Acts','ACT'],PSA:['Psalms','PSA','PS'],EXO:['Exodus','EXO','EXOD'],GEN:['Genesis','GEN'],ISA:['Isaiah','ISA'],JAS:['James','JAS'],'1TH':['1 Thessalonians','1TH'],'2TI':['2 Timothy','2TI']};
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function ref(book:string,chapter:string,verse:string):Reference{return {book,chapter,verse,label:(books[book]?.[0]||book)+' '+chapter+':'+verse};}
export function getVerse(r:Reference):Hit|undefined{
 const aliases=(books[r.book]||[r.book]).map(norm);
 for(const edition of ['KJV Reference','Brenton']){
  const collection=bible[edition];if(!collection)continue;
  const key=Object.keys(collection).find(k=>aliases.includes(norm(k)));
  if(!key)continue;
  const rows=collection[key][r.chapter];
  if(!rows)continue;
  const row=rows.find(v=>String(v[0])===r.verse);
  if(row)return {...r,book:key.toUpperCase(),edition,text:row[1]};
 }
}
const dailyRefs=[ref('JHN','17','23'),ref('ROM','8','15'),ref('GAL','4','6'),ref('2CO','3','18'),ref('JHN','15','4'),ref('2PE','1','4'),ref('EPH','2','22'),ref('HEB','10','19'),ref('1JN','3','1'),ref('ROM','8','14'),ref('JHN','14','23'),ref('1CO','3','16')];
export function scriptureOfDay(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 const r=dailyRefs[((day%dailyRefs.length)+dailyRefs.length)%dailyRefs.length];
 return getVerse(r)||{...r,edition:'KJV Reference',text:''};
}
const topics=[
 {keys:['sonship','adoption','sons of god','children of god','inheritance','heir'],refs:[ref('ROM','8','15'),ref('GAL','4','6'),ref('JHN','1','12'),ref('1JN','3','1')],terms:['adoption','sons of god','children of god','inheritance']},
 {keys:['union','theosis','deification','divine nature','partakers','abide','abiding'],refs:[ref('JHN','17','23'),ref('2PE','1','4'),ref('JHN','15','4'),ref('2CO','3','18')],terms:['divine nature','union','partakers','deification','become god']},
 {keys:['temple','sanctuary','veil','dwelling','priesthood'],refs:[ref('1CO','3','16'),ref('EPH','2','22'),ref('HEB','10','19'),ref('JHN','2','21')],terms:['temple','sanctuary','priesthood','tabernacle']},
 {keys:['spirit','hearing god','discernment','gifts','prophecy'],refs:[ref('ROM','8','14'),ref('1TH','5','21'),ref('1JN','4','1'),ref('1CO','12','7')],terms:['holy spirit','discernment','prophecy','spiritual gifts']},
 {keys:['prayer','pray','contemplation','intercession'],refs:[ref('MAT','6','6'),ref('1TH','5','17'),ref('JHN','15','7')],terms:['prayer','pray','contemplation']},
 {keys:['salvation','grace','faith','works','justification'],refs:[ref('EPH','2','8'),ref('EPH','2','10'),ref('ROM','5','1'),ref('JAS','2','17')],terms:['salvation','grace','faith','righteousness']},
 {keys:['incarnation','logos','word made flesh','christology'],refs:[ref('JHN','1','14'),ref('PHP','2','7'),ref('COL','1','15')],terms:['incarnation','word became','word made flesh','human nature']},
 {keys:['resurrection','immortality','eternal life'],refs:[ref('JHN','11','25'),ref('ROM','8','11'),ref('1CO','15','53')],terms:['resurrection','immortality','eternal life']}
];
const stop=new Set('what does did the and are was were how why who with about from that this have has had can could would should you your say says tell explain mean meaning teach teaching christian father fathers scripture bible according please there into for not but god christ jesus'.split(' '));
const profiles:Record<string,string>={ignatius:'ignatius',irenaeus:'irenaeus',athanasius:'athanasius',basil:'basil',gregory:'gregory of nyssa',cyril:'cyril',isaac:'isaac',ephrem:'ephrem',maximus:'maximus',chrysostom:'chrysostom'};
export function researchQuestion(question:string,profile:string){
 const q=norm(question);
 const matched=topics.filter(t=>t.keys.some(k=>(' '+q+' ').includes(' '+k+' ')));
 const terms=Array.from(new Set([...matched.flatMap(t=>t.terms),...q.split(' ').filter(t=>t.length>2&&!stop.has(t)&&!/^\d+$/.test(t))])).slice(0,16);
 const refs:Reference[]=[];
 for(const [code,aliases] of Object.entries(books)){
  const name=aliases[0].replace(/ /g,'\\s+');
  const re=new RegExp('(?<![0-9]\\s)\\b'+name+'\\s+(\\d+):(\\d+)(?:\\s*[-–]\\s*(\\d+))?','gi');
  for(const m of question.matchAll(re)){
   const end=Math.min(Number(m[3]||m[2]),Number(m[2])+8);
   for(let n=Number(m[2]);n<=end;n++)refs.push(ref(code,m[1],String(n)));
  }
 }
 refs.push(...matched.flatMap(t=>t.refs));
 const verses:Hit[]=[];const seen=new Set<string>();
 for(const r of refs){if(seen.has(r.label))continue;seen.add(r.label);const hit=getVerse(r);if(hit)verses.push(hit);if(verses.length>=8)break;}
 if(!verses.length&&terms.length){
  const collection=bible['KJV Reference']||{};
  const ranked:{hit:Hit;score:number}[]=[];
  for(const [book,chapters] of Object.entries(collection))for(const [chapter,rows] of Object.entries(chapters))for(const [verse,text] of rows){
   const hay=' '+norm(text)+' ';const score=terms.reduce((n,t)=>n+(hay.includes(' '+t+' ')?(t.includes(' ')?4:1):0),0);
   if(score>0){const code=Object.keys(books).find(k=>books[k].map(norm).includes(norm(book)))||book.toUpperCase();ranked.push({score,hit:{...ref(code,chapter,String(verse)),book:book.toUpperCase(),edition:'KJV Reference',text}});}
  }
  ranked.sort((a,b)=>b.score-a.score);verses.push(...ranked.slice(0,4).map(x=>x.hit));
 }
 const excerpts:{workId:string;author:string;title:string;edition:string;page:number;text:string;source:string;score:number}[]=[];
 if(terms.length)for(const w of works){
  if((w.collection||'Christian')!=='Christian')continue;
  for(let page=0;page<w.pages.length;page++){
   const raw=w.pages[page];const hay=' '+norm(raw)+' ';let score=0;
   for(const t of terms)if(hay.includes(' '+t+' '))score+=t.includes(' ')?5:1;
   if(!score)continue;
   if(profiles[profile]&&norm(w.author).includes(profiles[profile]))score+=2;
   const lower=raw.toLowerCase();const term=terms.find(t=>lower.includes(t));const at=term?lower.indexOf(term):0;
   const start=Math.max(0,at-100),end=Math.min(raw.length,at+270);
   excerpts.push({workId:w.id,author:w.author,title:w.title,edition:w.edition,page,text:(start?'…':'')+raw.slice(start,end)+(end<raw.length?'…':''),source:w.source,score});
  }
 }
 excerpts.sort((a,b)=>b.score-a.score);
 const chosen=excerpts.filter((x,i,a)=>a.findIndex(y=>y.workId===x.workId)===i).slice(0,3);
 return {verses,excerpts:chosen,matched:matched.length>0};
}
