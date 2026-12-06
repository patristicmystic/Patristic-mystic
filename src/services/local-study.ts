import ignatiusReviewed from '../data/ignatiusReviewed.json';
import {scriptureCorpus,preferredNT} from '../data/scriptureCorpus';
import {resolveBook,studyReferences,isNewTestament,bibleBookName,canonicalBook} from '../data/scriptureBooks';
// Device-only source lookup. This is retrieval, NOT a generative model.
type Work={id:string;author:string;title:string;edition:string;collection?:string;pages:string[]};
export type StudyLink={kind:'scripture';book:string;chapter:string;verse:string;edition:string;label:string}|{kind:'work';workId:string;page:number;label:string;collection?:'Christian'|'Jewish'};
export type StudyEvidence={label:string;excerpt:string;link?:StudyLink};
type Result={text:string;sources?:string;links?:StudyLink[]};
type Topic={pattern:RegExp;label:string;refs:[string,string,string,string][]};
const topics:Topic[]=[
 {pattern:/adam|recapitulat|incarnat|become human|creation|restore|logos|paradise|receive the word/i,label:'Creation and restoration in Christ',refs:[['Genesis','GEN','1','26'],['John','JHN','1','14'],['Romans','ROM','5','18'],['1 Corinthians','1CO','15','45'],['Colossians','COL','1','16']]},
 {pattern:/pray|silence|mercy|compassion|quiet|darkness|seek god|contemplat/i,label:'Prayer and mercy',refs:[['Matthew','MAT','6','6'],['Luke','LUK','6','36'],['Romans','ROM','8','26'],['1 Thessalonians','1TH','5','17']]},
 {pattern:/unity|suffer|faithful|virtue|holiness|gospel daily|endurance/i,label:'Faithfulness and life together',refs:[['John','JHN','17','21'],['Ephesians','EPH','4','3'],['1 Peter','1PE','2','21'],['Galatians','GAL','5','22']]},
 {pattern:/hear(?:ing|s|d)?\b|voice|discern|prophe|revelation|vision|dream|encounter/i,label:'Hearing God and discernment',refs:[['Romans','ROM','8','16'],['1 Thessalonians','1TH','5','21'],['1 Corinthians','1CO','14','29'],['1 John','1JN','4','1'],['John','JHN','10','27']]},
 {pattern:/sonship|adopt|sons? of god|son of god|father.s love|inheritance/i,label:'Adoption and inheritance',refs:[['Romans','ROM','8','15'],['Romans','ROM','8','16'],['Galatians','GAL','4','6'],['Galatians','GAL','4','7'],['John','JHN','1','12']]},
 {pattern:/union|theosis|deif|participat|abid|divine nature|divine life|likeness|spiritual growth/i,label:'Union and divine participation',refs:[['John','JHN','15','5'],['John','JHN','17','23'],['2 Peter','2PE','1','4'],['2 Corinthians','2CO','3','18'],['Galatians','GAL','2','20']]},
 {pattern:/temple|sanctuary|veil|priest/i,label:'Temple and priesthood',refs:[['1 Corinthians','1CO','3','16'],['1 Corinthians','1CO','6','19'],['John','JHN','2','21'],['Hebrews','HEB','10','19'],['1 Peter','1PE','2','5']]},
 {pattern:/resurrect|immortal|death|glorif/i,label:'Resurrection and hope',refs:[['Romans','ROM','8','23'],['1 Corinthians','1CO','15','53'],['Philippians','PHP','3','21']]},
 {pattern:/grace|salvation|sin(?:s|ful|ning|ner(?:s)?)?\b|justif|faith|works/i,label:'Grace and life in Christ',refs:[['Romans','ROM','6','11'],['Romans','ROM','5','1'],['Galatians','GAL','2','16'],['Ephesians','EPH','2','8']]}
];
function rankTopics(q:string){
 const emphasis:Record<string,RegExp>={'Creation and restoration in Christ':/\b(adam|recapitulation|incarnation|logos|creation|restore|restoration|paradise)\b/gi,'Prayer and mercy':/\b(prayer|pray|mercy|compassion|silence|contemplation)\b/gi,'Faithfulness and life together':/\b(unity|suffering|endurance|virtue|holiness|faithfulness)\b/gi,'Hearing God and discernment':/\b(voice|hearing|hear|discernment|discern|prophecy|visions?|dreams?|encounters?)\b/gi,'Adoption and inheritance':/\b(sonship|adoption|inheritance|sons? of god|children of god)\b/gi,'Union and divine participation':/\b(union|theosis|deification|participation|abiding|divine nature|divine life)\b/gi,'Temple and priesthood':/\b(temple|priesthood|sanctuary|veil|tabernacle|priest)\b/gi,'Resurrection and hope':/\b(resurrection|immortality|immortal|death|glorification)\b/gi,'Grace and life in Christ':/\b(grace|salvation|justification|faith|works|sin)\b/gi};
 return topics.map(t=>{const strong=q.match(emphasis[t.label])?.length||0;const weak=new RegExp('\\b(?:'+t.pattern.source+')[a-z]*\\b','i').test(q)?1:0;return {t,score:strong*4+weak};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.t);
}
function inheritedTopic(question:string){return /^(?:why(?: is that| so)?|how(?: so| does that work)?|explain(?: that| this| more)?|tell me more|what does that mean|can you elaborate|could you elaborate)[?.!\s]*$/i.test(question.trim());}
export function collectStudyEvidence(question:string,profile:string,author:string|undefined,previous:string[]):StudyEvidence[]{
 const q=question.trim();
 const corpus=scriptureCorpus;
 const bible=corpus['Greek NT']||{};
 const old=corpus['Brenton']||{};
 const english=corpus[preferredNT]||{};
 const directTopics=rankTopics(q);
 const matches=directTopics.length?directTopics:inheritedTopic(q)?rankTopics(previous.slice(-1).join(' ')):[];
 const topic=matches[0];
 const evidence:StudyEvidence[]=[];const verseKeys=new Set<string>();
 const ownEvidence:StudyEvidence[]=[];
 function addVerse(code:string,ch:string,v:string){
  const nt=isNewTestament(code);const edition=nt?bible:old;
  const book=resolveBook(edition,code);const verse=book?edition[book]?.[ch]?.find(row=>String(row[0])===v)?.[1]:undefined;
  if(!verse)return;
  const canonical=canonicalBook(code);const paul=profile.toLowerCase()==='paul'&&['ROM','1CO','2CO','GAL','PHI','1TH','PHM','EPH','COL','2TH','1TI','2TI','TIT'].includes(canonical);const disputed=['EPH','COL','2TH','1TI','2TI','TIT'].includes(canonical);const label=bibleBookName(code)+' '+ch+':'+v+(paul?(disputed?' · Pauline tradition (authorship debated; Greek NT)':' · Pauline letter (Greek NT) '):nt?' · New Testament (Greek NT)':' · Brenton LXX');
  const englishBook=nt?resolveBook(english,code):undefined;
  const englishText=englishBook?english[englishBook]?.[ch]?.find(row=>String(row[0])===v)?.[1]:undefined;
  const key=bibleBookName(code)+':'+ch+':'+v;if(verseKeys.has(key))return;verseKeys.add(key);evidence.push({label,excerpt:englishText?preferredNT+': '+englishText+'\nGreek: '+verse:verse,link:{kind:'scripture',book:code,chapter:ch,verse:v,edition:nt&&englishText?preferredNT:nt?'Greek NT':'Brenton',label:bibleBookName(code)+' '+ch+':'+v}});
 }
 // Explicit references take priority over topical matches; resolve book names against installed metadata.
 const references=studyReferences(q);
 const explicit=references.length?references:inheritedTopic(q)?studyReferences(previous.slice(-1).join(' ')):[];
 // Bound offline retrieval while preserving the requested book and chapter.
 for(const ref of explicit.slice(0,5)){
  const first=Number(ref.verse),last=Math.min(first+4,Number(ref.endVerse));
  for(let n=first;n<=last;n++)addVerse(ref.book,ref.chapter,String(n));
 }
 if(!explicit.length&&evidence.length<5)for(const match of matches.slice(0,1))for(const [,code,ch,v] of match.refs)addVerse(code,ch,v);
 const words=Array.from(new Set((q+(!directTopics.length&&inheritedTopic(q)?' '+previous.slice(-1).join(' '):'')).toLowerCase().match(/[a-z]{4,}/g)||[])).filter(w=>!['what','does','about','that','this','have','with','from','would','could','should','which','tell','explain','teach','think','writings','question','please','more','meaning','said','says','according','father','fathers','teacher','christian'].includes(w)).slice(0,6);
 if(words.length){
  const aliases:Record<string,string>={irenaeus:'Irenaeus',athanasius:'Athanasius',ignatius:'Ignatius of Antioch',basil:'Basil the Great'};
  const selected=aliases[profile]||author;
  const themeWords=topic?.label.toLowerCase().match(/[a-z]{4,}/g)||[];
  const terms=Array.from(new Set([...words,...themeWords,...(matches.some(t=>t.label.includes('participation'))?['partaker','deification','divine nature','likeness','participation']:[]),...(matches.some(t=>t.label.includes('Adoption'))?['adoption','inheritance','sons of god','children of god']:[])].filter(w=>!['christ','life','with','from','what','mean'].includes(w))));
  const jewishContext=/temple|priest|sanctuary|eden|tabernacle|josephus|philo|second temple/i.test(q);
  const works=([...require('../data/ancient-library.json'), ...require('../data/ancient-selections.json')] as Work[]).filter(w=>((w.collection||'Christian')==='Christian'||(jewishContext&&w.collection==='Jewish'))&&!['irenaeus-1','irenaeus-2'].includes(w.id)&&!w.id.startsWith('ignatius-'));
  type Hit={score:number;work:Work;page:number;excerpt:string};
  const bestByWork=new Map<string,Hit>();
  const patterns=terms.map(term=>({term,pattern:new RegExp('\\b'+term+'[a-z]*\\b','i')}));
  for(const work of works)for(let page=0;page<work.pages.length;page++){
   const raw=work.pages[page];const lower=raw.toLowerCase();
   const hits=patterns.map(({term,pattern})=>({term,at:lower.search(pattern)})).filter(h=>h.at>=0);
   if(!hits.length)continue;
   const own=work.author===selected;
   const at=hits.sort((a,b)=>b.term.length-a.term.length)[0].at;
   const relevance=hits.reduce((n,h)=>n+(h.term.includes(' ')?4:1),0);
   if(relevance<2&&words.length>1)continue;
   const direct=hits.filter(h=>words.includes(h.term)).length;const score=relevance+direct*3+(own?4:0);
   if(score>(bestByWork.get(work.id)?.score??-1))bestByWork.set(work.id,{score,work,page,excerpt:(at>110?'…':'')+raw.slice(Math.max(0,at-110),Math.min(raw.length,at+410)).trim()+(at+410<raw.length?'…':'')});
  }
  // Mixed-recension pages are excluded from automatic retrieval. Only explicitly reviewed middle-recension excerpts are eligible.
  for(const row of ignatiusReviewed){const work=(require('../data/ancient-library.json') as Work[]).find(w=>w.id===row.workId);if(!work)continue;const hits=patterns.filter(({pattern})=>pattern.test(row.excerpt));if(!hits.length)continue;const score=hits.length*3+(selected===work.author?4:0);const key=work.id+':'+row.section;bestByWork.set(key,{score,work,page:row.page,excerpt:row.excerpt});}
  const distinct=Array.from(bestByWork.values()).sort((a,b)=>b.score-a.score);
  const unique=distinct.slice(0,3);const ownHit=distinct.find(x=>x.work.author===selected);if(ownHit&&!unique.some(x=>x.work.author===selected)){if(unique.length===3)unique[2]=ownHit;else unique.push(ownHit);}
  if(jewishContext&&!unique.some(x=>x.work.collection==='Jewish')){const context=distinct.find(x=>x.work.collection==='Jewish');if(context){if(unique.length===3){const replace=unique.map(x=>x.work.author===selected).lastIndexOf(false);if(replace>=0)unique[replace]=context;else unique.push(context);}else unique.push(context);}}
  for(const hit of unique){const attribution=hit.work.id==='clement'?'Clement of Rome (traditional attribution)':hit.work.author;const cite=attribution+', '+hit.work.title+', app reading page '+(hit.page+1);const own=hit.work.author===selected;ownEvidence.push({label:cite+' · '+hit.work.edition+(own?' · selected teacher':hit.work.collection==='Jewish'?' · Jewish historical context, not Christian commentary':' · related Christian author')+(hit.work.author==='Irenaeus'?' · polemical context: may report opponents’ views':hit.work.id.startsWith('ignatius-')?' · reviewed shorter recension (original chapter '+(ignatiusReviewed.find(r=>r.excerpt===hit.excerpt)?.section||'')+')':''),excerpt:hit.excerpt,link:{kind:'work',workId:hit.work.id,page:hit.page,label:cite,collection:hit.work.collection==='Jewish'?'Jewish':'Christian'}});}
 }
 return [...evidence.slice(0,5),...ownEvidence].slice(0,8);
}
export function localStudy(question:string,profile:string,author:string|undefined,previous:string[]):Result{
 const evidence=collectStudyEvidence(question,profile,author,previous);
 const own=evidence.some(x=>x.label.includes(' · selected teacher'));
 const paul=profile.toLowerCase()==='paul';const topic=rankTopics(question)[0]||(inheritedTopic(question)?rankTopics(previous.slice(-1).join(' '))[0]:undefined);const sonship=topic?.label==='Adoption and inheritance';const syntheses:Record<string,string>={
 'Creation and restoration in Christ':'Read creation and redemption together without collapsing them. Genesis 1:26 presents humanity in God’s image; John 1:14 announces the Word becoming flesh. Romans 5:18 and 1 Corinthians 15:45 place Christ in relation to Adam. In Christian interpretation, the incarnate Son restores humanity through his death and resurrection. Restoration does not mean humanity becomes the uncreated divine essence.',
 'Prayer and mercy':'Prayer is a relationship with the Father, not a performance for others (Matthew 6:6). Romans 8:26 describes the Spirit helping our weakness. Luke 6:36 connects the life of prayer with mercy toward others. Continual prayer in 1 Thessalonians 5:17 is a posture of dependence and communion, not a requirement to maintain uninterrupted verbal speech.',
 'Faithfulness and life together':'John 17:21 and Ephesians 4:3 connect Christian unity to Christ and the Spirit. Unity is not the erasure of personal distinction, nor a license to ignore truth. Galatians 5:22 describes the Spirit’s fruit; 1 Peter 2:21 presents Christ as the pattern of faithful endurance.',
 'Hearing God and discernment':'Romans 8:16 describes the Spirit bearing witness with our spirit. The apostolic instruction to test everything (1 Thessalonians 5:21), weigh prophetic speech (1 Corinthians 14:29), and test the spirits (1 John 4:1) places discernment within Christian life. Spiritual impressions are not automatically authoritative; evaluate them through Scripture, the character of Christ and wise communal discernment.',
 'Adoption and inheritance':'John 1:12 and Romans 8:15 identify becoming God’s children with faith and the Spirit of adoption. Galatians 4:6–7 relates sonship to the sending of the Spirit and inheritance. Christ’s sonship is unique; believers participate in his life by grace, not by becoming additional divine persons.',
 'Union and divine participation':'John 15 describes abiding in Christ as dependence on the vine. John 17:23 connects union with communion and love; 2 Peter 1:4 speaks of participation in divine nature. In 2 Corinthians 3:18, transformation is the work of the Spirit. Read these as participation by grace without confusing the Creator with the creature. Galatians 2:20 describes a transformed personal life, not the destruction of personal identity.',
 'Temple and priesthood':'John 2:21 identifies the temple with Christ’s body. In 1 Corinthians 3:16 the community is God’s temple; 1 Corinthians 6:19 concerns the believer’s body in an ethical argument. Hebrews 10:19 describes access to God through Jesus. First Peter 2:5 portrays believers as a spiritual house and holy priesthood. These are related images, but their distinct contexts matter.',
 'Resurrection and hope':'Romans 8:23 describes the redemption of the body as still awaited. In 1 Corinthians 15:53, mortality puts on immortality at the resurrection. Philippians 3:21 grounds this hope in Christ’s transforming power. Present participation in eternal life is not a guarantee that bodily death has already been abolished for an individual.',
 'Grace and life in Christ':'Ephesians 2:8 grounds salvation in grace received through faith; Galatians 2:16 denies justification by works of the law. Romans 5:1 speaks of peace with God and Romans 6:11 calls believers to live to God in Christ. Read these together: obedience is the fruit of grace, not an independent basis of salvation. Different Christian traditions explain the relation of justification and transformation differently.'};
 const explicitRefs=studyReferences(question).length?studyReferences(question):inheritedTopic(question)?studyReferences(previous.slice(-1).join(' ')):[];
 const prefix=sonship&&paul&&!explicitRefs.length?'Living as a child of God\n\nPaul describes adoption as a gift received in Christ through the Spirit, not an identity earned by religious performance. Romans 8 connects adoption with life in the Spirit, suffering with Christ and the hope of bodily redemption. Galatians 4 connects it with the sending of the Son and the Spirit, and inheritance. These passages invite prayer, trust, obedience and love as the fruit of grace. This is an editorial study synthesis, not a quotation or a simulated message from Paul.':paul?'Study Paul’s letters in context. Related passages and later Christian writings are identified separately.':own?'Explore the selected teacher’s writings and related Scripture.':'No matching primary writing from the selected teacher was retrieved. Related Scripture and Christian writings follow.';
 const referenceNotice=explicitRefs.length?'\n\nRequested references are retrieved from installed editions (Old Testament: Brenton LXX numbering; New Testament: Greek NT and installed English text when available). This view shows at most five verse excerpts. '+(evidence.some(e=>e.link?.kind==='scripture')?'Open the linked Bible chapter for the complete context.':'No requested verse was found in the installed edition; no unrelated verse was substituted.') : '';
 const explanation=topic&&syntheses[topic.label]&&!(sonship&&paul)&&!explicitRefs.length&&! /\d+:\d+/.test(question)?topic.label+'\n\n'+syntheses[topic.label]+'\n\nEditorial study synthesis, not a quotation or a simulated message. '+prefix:prefix;
 if(!evidence.length)return {text:explanation+referenceNotice+'\n\nNo sufficiently relevant passage was found in the installed sources. Open Primary Sources or ask a different question.'};
 const groups=[{heading:'SCRIPTURE IN CONTEXT',rows:evidence.filter(x=>x.link?.kind==='scripture')},{heading:'PRIMARY WRITINGS OF THE SELECTED TEACHER',rows:evidence.filter(x=>x.link?.kind==='work'&&x.label.includes(' · selected teacher'))},{heading:'RELATED CHRISTIAN WRITINGS',rows:evidence.filter(x=>x.link?.kind==='work'&&x.link.collection!=='Jewish'&&!x.label.includes(' · selected teacher'))},{heading:'JEWISH HISTORICAL CONTEXT',rows:evidence.filter(x=>x.link?.kind==='work'&&x.link.collection==='Jewish')}];
 return {text:explanation+referenceNotice+'\n\n'+groups.filter(g=>g.rows.length).map(g=>g.heading+'\n\n'+g.rows.map(x=>x.label+'\n'+x.excerpt).join('\n\n')).join('\n\n'),sources:evidence.map(x=>x.label).join('; '),links:evidence.flatMap(x=>x.link?[x.link]:[])};
}
