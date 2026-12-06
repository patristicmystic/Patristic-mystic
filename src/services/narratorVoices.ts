export type NarratorVoice={identifier:string;name:string;language:string;quality:string};
const localeOf=(value:string)=>value.toLowerCase().replace(/_/g,'-');
export function rankNarrators<T extends NarratorVoice>(all:readonly T[],language:string):T[]{
 const locale=localeOf(language),base=locale.split('-')[0];
 const score=(v:T)=>{
  const name=(v.identifier+' '+v.name).toLowerCase();
  const quality=/premium/.test(name)?40:v.quality==='Enhanced'||/enhanced/.test(name)?30:0;
  const localeScore=localeOf(v.language)===locale?12:0;
  // Prefer natural speaking voices over novelty characters, even if local.
  const novelty=/novelty|bells|boing|bubbles|cellos|whisper|trinoids|bad news|good news|hysterical|zarvox/.test(name)?80:0;
  return quality+localeScore-novelty-(/compact|eloquence/.test(name)?5:0);
 };
 const ranked=all.filter(v=>localeOf(v.language).split('-')[0]===base).slice().sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));
 const seen=new Set<string>();return ranked.filter(v=>{if(!v.identifier||seen.has(v.identifier))return false;seen.add(v.identifier);return true;});
}
export function selectNarrator<T extends NarratorVoice>(voices:readonly T[],language:string,preferred:string):T|undefined{
 const ranked=rankNarrators(voices,language);
 return ranked.find(v=>v.identifier===preferred)||ranked[0];
}
