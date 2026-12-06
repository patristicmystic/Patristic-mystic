// Contemporary design inspired by the jewel tones of early Christian art.
// The original ministry door and historical artwork are not recolored.
export const earlyChurchPalettes={
 dark:{
  background:'#101D39',panel:'#192D50',
  gold:'#FFD479',text:'#FFF9ED',
  muted:'#C5D5ED',border:'#405C89',
  inverse:'#17233A',raised:'#28426D',quiet:'#142541',
  onHero:'#FFF9ED',hero:'#133B7A',heroLine:'#E7BB59',
  lapis:'#8EC5FF',lapisWash:'#234D82',
  emerald:'#78E5C6',emeraldWash:'#174D48',
  porphyry:'#D6B8FF',porphyryWash:'#443463',
  crimson:'#FFB1BA',crimsonWash:'#633444',
  amber:'#FFD479',amberWash:'#534326',
 },
 light:{
  background:'#F5F8FF',panel:'#FFFFFF',
  gold:'#825000',text:'#172A4B',
  muted:'#4C6284',border:'#D4E0F2',
  inverse:'#FFFFFF',raised:'#E1EDFF',quiet:'#EEF4FF',
  onHero:'#FFF9ED',hero:'#133B7A',heroLine:'#E7BB59',
  lapis:'#174C9A',lapisWash:'#DFECFF',
  emerald:'#086B58',emeraldWash:'#D8F5EC',
  porphyry:'#643697',porphyryWash:'#F0E5FF',
  crimson:'#A82E49',crimsonWash:'#FFE6E9',
  amber:'#825000',amberWash:'#FFF0C9',
 }
};
export type ChurchColors=typeof earlyChurchPalettes.dark;
export type ChurchTone='lapis'|'emerald'|'porphyry'|'crimson'|'amber';
export const sectionTones:Record<string,ChurchTone>={
 Home:'amber',BibleTab:'lapis',BibleLibrary:'lapis',BookTab:'crimson',BookCompanion:'crimson',
 Liturgy:'emerald',ChatWithFathers:'porphyry',AccountTab:'lapis',PersonalSanctuary:'porphyry',
 SacredSpaces:'amber',Journey:'emerald',Academy:'emerald',ResearchLibrary:'lapis',AncientLibrary:'porphyry',
 Teachings:'crimson',Shop:'amber',Calendar:'lapis',Lexicon:'lapis'
};
export function sectionColor(colors:ChurchColors,route:string){
 const tone=sectionTones[route]||'amber';
 return {ink:colors[tone],wash:colors[(tone+'Wash') as `${ChurchTone}Wash`]};
}
