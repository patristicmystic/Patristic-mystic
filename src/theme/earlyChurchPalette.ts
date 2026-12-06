// Approved sanctuary palette: deep olive, luminous antique gold and warm ivory.
// Retain the existing semantic keys so all readers inherit the same design.
export const earlyChurchPalettes={
 dark:{
  background:'#15170E',panel:'#23251A',gold:'#F4CB70',text:'#FFF5DF',
  muted:'#D1C4A8',border:'#655737',inverse:'#201A0D',raised:'#38321E',quiet:'#1C1F13',
  onHero:'#FFF5DF',hero:'#252617',heroLine:'#B88B43',
  lapis:'#EED19A',lapisWash:'#37301F',emerald:'#C2D1A1',emeraldWash:'#313D25',
  porphyry:'#E4C4A1',porphyryWash:'#443323',crimson:'#F2B6A2',crimsonWash:'#472D23',
  amber:'#F4CB70',amberWash:'#40331D',
 },
 light:{
  background:'#F5EBD8',panel:'#FFFAEF',gold:'#805015',text:'#2C281B',
  muted:'#655840',border:'#CEB68E',inverse:'#FFFFFF',raised:'#E8D4AE',quiet:'#F0E4CD',
  onHero:'#FFF5DF',hero:'#252617',heroLine:'#B88B43',
  lapis:'#76501E',lapisWash:'#EFE0C4',emerald:'#435925',emeraldWash:'#E6ECD4',
  porphyry:'#76472D',porphyryWash:'#F1E1CF',crimson:'#873C2B',crimsonWash:'#F7E3D7',
  amber:'#805015',amberWash:'#F1DFB9',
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
