
import {Alert,Linking} from 'react-native';

const works:any[]=
 [...require('./ancient-library.json'), ...require('./ancient-selections.json')];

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

 let id='';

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
