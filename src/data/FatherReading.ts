
import {Alert,Linking} from 'react-native';

import catalog from './libraryCatalog.json';
// Bibliographic navigation requires only catalog metadata, not every full text.
const works=catalog;

function normalize(value:string){
 return String(value).toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ')
  .trim();
}

export async function openFatherWork(
 navigation:any,title:string,url:string
){
 const openLibrary=(params:any)=>{
  if(navigation.getState()?.routeNames?.includes('AncientLibrary'))navigation.navigate('AncientLibrary',params);
  else navigation.navigate('Home',{screen:'AncientLibrary',params});
 };
 const t=normalize(title);
 const u=String(url);

 const exactTitles:Record<string,string>={
  'letter to the ephesians':'ignatius-eph',
  'epistle to the ephesians':'ignatius-eph',
  'letter to the romans':'ignatius-rom',
  'epistle to the romans':'ignatius-rom',
  'letter to the smyrnaeans':'ignatius-smy',
  'epistle to the smyrnaeans':'ignatius-smy'
 };
 let id=Object.prototype.hasOwnProperty.call(exactTitles,t)?exactTitles[t]:'';

 if(/\/2802\.htm/i.test(u)||
    t==='on the incarnation'||
    t==='on the incarnation of the word'){
  id='athanasius-inc';
 }

 if(t==='life of antony'||
    t==='life of anthony'){
  id='athanasius-antony';
 }

 if(t==='on the holy spirit'){
  id='basil-spirit';
 }

 const christian=works.filter(
  w=>(w.collection||'Christian')==='Christian'
 );

 const exact=christian.find(w=>
  (id&&w.id===id)||
  (t&&normalize(w.title)===t)
 );

 if(exact){
  openLibrary({
   workId:exact.id,
   readingPage:0,
   query:'',
   collection:'Christian'
  });
  return;
 }

 const matches=christian.filter(w=>
  t.length>4&&
  normalize(w.title).includes(t)
 );

 if(matches.length){
  // Preserve excerpt labels: a selected passage is not the entire work.
  if(matches.length===1&&matches[0].selection){Alert.alert('Selected passage available','The installed library includes a selected passage, not the complete work.',[{text:'Cancel',style:'cancel'},{text:'Open selection',onPress:()=>openLibrary({workId:matches[0].id,readingPage:0,query:'',collection:'Christian'})},...(/^https:\/\//i.test(u)?[{text:'Open full source online',onPress:()=>{void Linking.openURL(u).catch(()=>Alert.alert('Unable to open source'));}}]:[])]);return;}
  openLibrary({
   workId:null,
   query:title,
   collection:'Christian'
  });
  return;
 }

 if(/^https:\/\//i.test(u)){
  try{await Linking.openURL(u);return;}catch{Alert.alert('Unable to open source','Check your connection and try again.');return;}
 }
 Alert.alert('Reading unavailable','Browse the installed ancient library for available sources.',[{text:'OK',style:'cancel'},{text:'Browse writings',onPress:()=>openLibrary({workId:null,query:'',collection:'Christian'})}]);
}
