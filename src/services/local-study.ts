import {resolveBook} from '../data/scriptureBooks';
// Device-only source lookup. This is retrieval, NOT a generative model.
type Work={id:string;author:string;title:string;edition:string;collection?:string;pages:string[]};
export type StudyEvidence={label:string;excerpt:string};
type Result={text:string;sources?:string};
type Topic={pattern:RegExp;label:string;refs:[string,string,string,string][]};
const topics:Topic[]=[
 {pattern:/hear|voice|discern|prophe|revelation|vision|dream|encounter/i,label:'Hearing God and discernment',refs:[['Romans','ROM','8','16'],['1 Thessalonians','1TH','5','21'],['1 Corinthians','1CO','14','29'],['1 John','1JN','4','1'],['John','JHN','10','27']]},
 {pattern:/sonship|adopt|sons? of god|father.s love|inheritance/i,label:'Adoption and inheritance',refs:[['Romans','ROM','8','15'],['Romans','ROM','8','16'],['Galatians','GAL','4','6'],['Galatians','GAL','4','7'],['John','JHN','1','12']]},
 {pattern:/union|theosis|deif|participat|abid|divine nature/i,label:'Union and divine participation',refs:[['John','JHN','15','5'],['John','JHN','17','23'],['2 Peter','2PE','1','4'],['2 Corinthians','2CO','3','18'],['Galatians','GAL','2','20']]},
 {pattern:/temple|sanctuary|veil|priest/i,label:'Temple and priesthood',refs:[['1 Corinthians','1CO','3','16'],['1 Corinthians','1CO','6','19'],['John','JHN','2','21'],['Hebrews','HEB','10','19'],['1 Peter','1PE','2','5']]},
 {pattern:/resurrect|immortal|death|glorif/i,label:'Resurrection and hope',refs:[['Romans','ROM','8','23'],['1 Corinthians','1CO','15','53'],['Philippians','PHP','3','21']]},
 {pattern:/grace|salvation|sin|justif|faith|works/i,label:'Grace and life in Christ',refs:[['Romans','ROM','6','11'],['Romans','ROM','5','1'],['Galatians','GAL','2','16'],['Ephesians','EPH','2','8']]}
];
export function collectStudyEvidence(question:string,profile:string,author:string|undefined,previous:string[]):StudyEvidence[]{
 const q=question.trim();
 const corpus=require('../data/scriptureLibrary.json') as Record<string,Record<string,Record<string,string[][]>>>;
 const bible=corpus['Greek NT']||{};
 const topic=topics.find(t=>t.pattern.test(q))||(/^(why|how|explain|tell me more|what about|can you)/i.test(q)?topics.find(t=>previous.some(p=>t.pattern.test(p))):undefined);
 const evidence:StudyEvidence[]=[];
 const ownEvidence:StudyEvidence[]=[];
 if(topic){
  for(const [name,code,ch,v] of topic.refs){
   const book=resolveBook(bible,code);
   const verse=book?bible[book]?.[ch]?.find(row=>String(row[0])===v)?.[1]:undefined;
   if(verse){evidence.push({label:name+' '+ch+':'+v+' (Greek NT · original text)',excerpt:verse.slice(0,1000)});}
  }
 }
 const words=Array.from(new Set((q+' '+previous.slice(-2).join(' ')).toLowerCase().match(/[a-z]{4,}/g)||[])).filter(w=>!['what','does','about','that','this','have','with','from','would','could','should','which','tell','explain','teach','think','writings','question'].includes(w)).slice(0,6);
 if(words.length){
  const aliases:Record<string,string>={irenaeus:'Irenaeus',athanasius:'Athanasius',ignatius:'Ignatius of Antioch',basil:'Basil the Great'};
  const selected=aliases[profile]||author;
  const jewishContext=/temple|priest|sanctuary|creation|eden|second temple|tabernacle/i.test(q);
  const works=(require('../data/ancient-library.json') as Work[]).filter(w=>w.author===selected&&!['irenaeus-1','irenaeus-2'].includes(w.id));
  const best:{score:number;work:Work;page:number;excerpt:string}[]=[];
  for(const work of works)for(let page=0;page<work.pages.length;page++){
   const raw=work.pages[page];const lower=raw.toLowerCase();
   const hits=words.map(w=>lower.indexOf(w)).filter(i=>i>=0);
   if(!hits.length)continue;
   const at=Math.min(...hits);
   const score=hits.length+(work.author===selected?2:0);
   if(score<2&&words.length>1)continue;
   best.push({score,work,page,excerpt:raw.slice(Math.max(0,at-110),Math.min(raw.length,at+410)).trim()});
   best.sort((a,b)=>b.score-a.score);if(best.length>3)best.pop();
  }
  for(const hit of best){const cite=hit.work.author+', '+hit.work.title+', app reading page '+(hit.page+1);ownEvidence.push({label:cite+' · '+hit.work.edition+(hit.work.author==='Irenaeus'?' · polemical context: may report opponents’ views':''),excerpt:hit.excerpt});}
 }
 return [...ownEvidence,...evidence].slice(0,8);
}
export function localStudy(question:string,profile:string,author:string|undefined,previous:string[]):Result{
 const evidence=collectStudyEvidence(question,profile,author,previous);
 const own=evidence.some(x=>x.label.includes('app reading page'));
 const prefix='Library reference search, not a generated conversation. '+(own?'':'No matching primary writing from this selected teacher was retrieved. Any Scripture below is general study material, not the teacher’s own words. ');
 if(!evidence.length)return {text:prefix+'No sufficiently relevant passage was found in the installed sources. Open Primary Sources or ask a different question.'};
 return {text:prefix+'Read these passages in context.\n\n'+evidence.map(x=>x.label+'\n'+x.excerpt).join('\n\n'),sources:evidence.map(x=>x.label).join('; ')};
}
