
import {Alert} from 'react-native';

const works:any[]=
 require('./ancient-library.json');

function normalize(value:string){
 return String(value).toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ')
  .trim();
}

export async function openFatherWork(
 navigation:any,title:string,url:string
){
 const openLibrary=(params:any)=>navigation.navigate('Home',{screen:'AncientLibrary',params});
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

 Alert.alert(
  'Not yet in the offline library',
  'This work has not been imported into Patristic Mystic yet.',
  [
   {text:'OK',style:'cancel'},
   {
    text:'Browse installed writings',
    onPress:()=>openLibrary({
      workId:null,
      query:'',
      collection:'Christian'
     }
    )
   }
  ]
 );
}
