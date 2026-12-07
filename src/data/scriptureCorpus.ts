import raw from './scriptureLibrary.json';
import tvt from './generated/tvt.json';
import detail from './generated/tvtDetails.json';
import nasb from './generated/nasb.json';
import nasbCreditRaw from './generated/nasbCredit.json';
import {canonicalBook} from './scriptureBooks';
export type Corpus=Record<string,Record<string,Record<string,string[][]>>>;
export const TVT='TVT';
export let hasTVT=!!tvt;
export let usesImportedTVT=false;
export const nasbCredit=String(nasbCreditRaw||'');
export const scriptureCorpus={...(tvt?{TVT:tvt}:{}),...(nasb?{NASB:nasb}:{}),...raw} as unknown as Corpus;
export let preferredNT=hasTVT?TVT:'KJV Reference';
type Segment={text?:string;red?:boolean|null;italic?:boolean|null;ot_quote?:boolean|null;note?:string|null};
// The original export uses null for absent optional metadata. Preserve those values.
export type TVTDetail={heading?:string|null;paragraph_start?:boolean|null;passage_note?:string|null;segments?:Segment[];notes?:{key:string;text:string;text_markdown?:string|null}[]|null;xrefs?:string[]|null;xrefs_display?:string|string[]|null};
let activeDetails:Record<string,TVTDetail>=detail;
export function installPrivateTVT(verses:Corpus[string],details:Record<string,TVTDetail>){scriptureCorpus.TVT=verses;activeDetails=details;hasTVT=true;preferredNT=TVT;usesImportedTVT=true;}
export function tvtDetail(book:string,chapter:string,verse:string):TVTDetail|undefined{return activeDetails[canonicalBook(book)+':'+chapter+':'+verse];}
