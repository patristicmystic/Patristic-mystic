import raw from './scriptureLibrary.json';
import tvt from './generated/tvt.json';
import detail from './generated/tvtDetails.json';
import nasb from './generated/nasb.json';
import nasbCreditRaw from './generated/nasbCredit.json';
import {canonicalBook} from './scriptureBooks';
export type Corpus=Record<string,Record<string,Record<string,string[][]>>>;
export const TVT='TVT';
export const hasTVT=!!tvt;
export const nasbCredit=String(nasbCreditRaw||'');
export const scriptureCorpus={...(tvt?{TVT:tvt}:{}),...(nasb?{NASB:nasb}:{}),...raw} as unknown as Corpus;
export const preferredNT=hasTVT?TVT:'KJV Reference';
type Segment={text?:string;red?:boolean;italic?:boolean;ot_quote?:boolean;note?:string};
export type TVTDetail={heading?:string;paragraph_start?:boolean;passage_note?:string;segments?:Segment[];notes?:{key:string;text:string;text_markdown?:string}[];xrefs?:string[];xrefs_display?:string|string[]};
export function tvtDetail(book:string,chapter:string,verse:string):TVTDetail|undefined{return (detail as Record<string,TVTDetail>)[canonicalBook(book)+':'+chapter+':'+verse];}
