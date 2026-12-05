import {resolveBook,findBook,isNewTestament,bibleBookName} from '../data/scriptureBooks';
// Device-only source lookup. This is retrieval, NOT a generative model.
type Work={id:string;author:string;title:string;edition:string;collection?:string;pages:string[]};
export type StudyLink={kind:'scripture';book:string;chapter:string;verse:string;edition:string;label:string}|{kind:'work';workId:string;page:number;label:string};
export type StudyEvidence={label:string;excerpt:string;link?:StudyLink};
type Result={text:string;sources?:string;links?:StudyLink[]};
type Topic={pattern:RegExp;label:string;refs:[string,string,string,string][]};
const topics:Topic[]=[
 {pattern:/adam|recapitulat|incarnat|become human|creation|restore|logos|paradise|receive the word/i,label:'Creation and restoration in Christ',refs:[['Genesis','GEN','1','26'],['John','JHN','1','14'],['Romans','ROM','5','18'],['1 Corinthians','1CO','15','45'],['Colossians','COL','1','16']]},
 {pattern:/pray|silence|mercy|compassion|quiet|darkness|seek god/i,label:'Prayer and mercy',refs:[['Matthew','MAT','6','6'],['Luke','LUK','6','36'],['Romans','ROM','8','26'],['1 Thessalonians','1TH','5','17']]},
 {pattern:/unity|suffer|faithful|virtue|holiness|gospel daily|endurance/i,label:'Faithfulness and life together',refs:[['John','JHN','17','21'],['Ephesians','EPH','4','3'],['1 Peter','1PE','2','21'],['Galatians','GAL','5','22']]},
 {pattern:/hear|voice|discern|prophe|revelation|vision|dream|encounter/i,label:'Hearing God and discernment',refs:[['Romans','ROM','8','16'],['1 Thessalonians','1TH','5','21'],['1 Corinthians','1CO','14','29'],['1 John','1JN','4','1'],['John','JHN','10','27']]},
 {pattern:/sonship|adopt|sons? of god|son of god|father.s love|inheritance/i,label:'Adoption and inheritance',refs:[['Romans','ROM','8','15'],['Romans','ROM','8','16'],['Galatians','GAL','4','6'],['Galatians','GAL','4','7'],['John','JHN','1','12']]},
 {pattern:/union|theosis|deif|participat|abid|divine nature|divine life|likeness|spiritual growth/i,label:'Union and divine participation',refs:[['John','JHN','15','5'],['John','JHN','17','23'],['2 Peter','2PE','1','4'],['2 Corinthians','2CO','3','18'],['Galatians','GAL','2','20']]},
 {pattern:/temple|sanctuary|veil|priest/i,label:'Temple and priesthood',refs:[['1 Corinthians','1CO','3','16'],['1 Corinthians','1CO','6','19'],['John','JHN','2','21'],['Hebrews','HEB','10','19'],['1 Peter','1PE','2','5']]},
 {pattern:/resurrect|immortal|death|glorif/i,label:'Resurrection and hope',refs:[['Romans','ROM','8','23'],['1 Corinthians','1CO','15','53'],['Philippians','PHP','3','21']]},
 {pattern:/grace|salvation|sin|justif|faith|works/i,label:'Grace and life in Christ',refs:[['Romans','ROM','6','11'],['Romans','ROM','5','1'],['Galatians','GAL','2','16'],['Ephesians','EPH','2','8']]}
];
export function collectStudyEvidence(question:string,profile:string,author:string|undefined,previous:string[]):StudyEvidence[]{
 const q=question.trim();
 const corpus=require('../data/scriptureLibrary.json') as Record<string,Record<string,Record<string,string[][]>>>;
 const bible=corpus['Greek NT']||{};
 const old=corpus['Brenton']||{};
 const english=corpus['KJV Reference']||{};
 const directTopics=topics.filter(t=>t.pattern.test(q));
 const matches=directTopics.length?directTopics:/^(why|how|explain|tell me more|what about|can you)/i.test(q)?topics.filter(t=>previous.slice(-2).some(p=>t.pattern.test(p))):[];
 const topic=matches[0];
 const evidence:StudyEvidence[]=[];
 const ownEvidence:StudyEvidence[]=[];
 function addVerse(code:string,ch:string,v:string){
  const nt=isNewTestament(code);const edition=nt?bible:old;
  const book=resolveBook(edition,code);const verse=book?edition[book]?.[ch]?.find(row=>String(row[0])===v)?.[1]:undefined;
  if(!verse)return;
  const paul=profile.toLowerCase()==='paul'&&['ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM'].includes(code);const label=bibleBookName(code)+' '+ch+':'+v+(paul?' · Pauline letter (Greek NT) ':nt?' · New Testament (Greek NT)':' · Brenton LXX');
  const englishBook=nt?resolveBook(english,code):undefined;
  const englishText=englishBook?english[englishBook]?.[ch]?.find(row=>String(row[0])===v)?.[1]:undefined;
  if(!evidence.some(x=>x.label===label))evidence.push({label,excerpt:englishText?'KJV reference: '+englishText+'\nGreek: '+verse:verse,link:{kind:'scripture',book:code,chapter:ch,verse:v,edition:nt&&englishText?'KJV Reference':nt?'Greek NT':'Brenton',label:bibleBookName(code)+' '+ch+':'+v}});
 }
 // Explicit references take priority over topical matches; resolve book names against installed metadata.
 const references=q.matchAll(/\b((?:[123]\s*)?[A-Za-z]+(?:\s+[A-Za-z]+){0,2})\s+(\d{1,3}):(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g);
 for(const match of references){
  const parts=match[1].trim().split(/\s+/);let code:string|undefined;
  for(let i=0;i<parts.length&&!code;i++)code=findBook(parts.slice(i).join(' '));
  if(!code)continue;
  const first=Number(match[3]),last=Math.min(first+4,Number(match[4]||first));
  for(let n=first;n<=last;n++)addVerse(code,match[2],String(n));
 }
 for(const match of matches)for(const [,code,ch,v] of match.refs)addVerse(code,ch,v);
 const words=Array.from(new Set((q+' '+previous.slice(-2).join(' ')).toLowerCase().match(/[a-z]{4,}/g)||[])).filter(w=>!['what','does','about','that','this','have','with','from','would','could','should','which','tell','explain','teach','think','writings','question'].includes(w)).slice(0,6);
 if(words.length){
  const aliases:Record<string,string>={irenaeus:'Irenaeus',athanasius:'Athanasius',ignatius:'Ignatius of Antioch',basil:'Basil the Great'};
  const selected=aliases[profile]||author;
  const themeWords=topic?.label.toLowerCase().match(/[a-z]{4,}/g)||[];
  const terms=Array.from(new Set([...words,...themeWords,...(matches.some(t=>t.label.includes('participation'))?['partaker','deification','divine nature','likeness','participation']:[]),...(matches.some(t=>t.label.includes('Adoption'))?['adoption','inheritance','sons of god','children of god']:[])].filter(w=>!['christ','life','with','from','what','mean'].includes(w))));
  const jewishContext=/temple|priest|sanctuary|creation|eden|second temple|tabernacle/i.test(q);
  const works=(require('../data/ancient-library.json') as Work[]).filter(w=>(w.collection||'Christian')==='Christian'&&!['irenaeus-1','irenaeus-2'].includes(w.id));
  const best:{score:number;work:Work;page:number;excerpt:string}[]=[];
  for(const work of works)for(let page=0;page<work.pages.length;page++){
   const raw=work.pages[page];const lower=raw.toLowerCase();
   const hits=terms.map(w=>({term:w,at:lower.indexOf(w)})).filter(h=>h.at>=0);
   if(!hits.length)continue;
   const own=work.author===selected;
   const at=hits.sort((a,b)=>b.term.length-a.term.length)[0].at;
   const score=hits.reduce((n,h)=>n+(h.term.includes(' ')?4:1),0)+(own?5:0);
   if(score<2&&words.length>1)continue;
   best.push({score,work,page,excerpt:raw.slice(Math.max(0,at-110),Math.min(raw.length,at+410)).trim()});
   best.sort((a,b)=>b.score-a.score);if(best.length>12)best.pop();
  }
  const unique=best.filter((x,i,a)=>a.findIndex(y=>y.work.id===x.work.id)===i).slice(0,3);
  for(const hit of unique){const cite=hit.work.author+', '+hit.work.title+', app reading page '+(hit.page+1);const own=hit.work.author===selected;ownEvidence.push({label:cite+' · '+hit.work.edition+(own?' · selected teacher':' · related Christian author')+(hit.work.author==='Irenaeus'?' · polemical context: may report opponents’ views':''),excerpt:hit.excerpt,link:{kind:'work',workId:hit.work.id,page:hit.page,label:cite}});}
 }
 return [...evidence.slice(0,5),...ownEvidence].slice(0,8);
}
export function localStudy(question:string,profile:string,author:string|undefined,previous:string[]):Result{
 const evidence=collectStudyEvidence(question,profile,author,previous);
 const own=evidence.some(x=>x.label.includes(' · selected teacher'));
 const paul=profile.toLowerCase()==='paul';const topic=topics.find(t=>t.pattern.test(question));const sonship=topic?.label==='Adoption and inheritance';const prefix=sonship&&paul?'Living as a child of God\n\nPaul describes adoption as a gift received in Christ through the Spirit, not an identity earned by religious performance. Romans 8 connects adoption with life in the Spirit, suffering with Christ and the hope of bodily redemption. Galatians 4 connects it with the sending of the Son and the Spirit, and inheritance. These passages invite prayer, trust, obedience and love as the fruit of grace. This is an editorial study synthesis, not a quotation or a simulated message from Paul.':paul?'Study Paul’s letters in context. Related passages and later Christian writings are identified separately.':own?'Explore the selected teacher’s writings and related Scripture.':'No matching primary writing from the selected teacher was retrieved. Related Scripture and Christian writings follow.';
 if(!evidence.length)return {text:prefix+'\n\nNo sufficiently relevant passage was found in the installed sources. Open Primary Sources or ask a different question.'};
 return {text:prefix+'\n\n'+evidence.map(x=>x.label+'\n'+x.excerpt).join('\n\n'),sources:evidence.map(x=>x.label).join('; '),links:evidence.flatMap(x=>x.link?[x.link]:[])};
}
