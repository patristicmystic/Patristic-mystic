import React from 'react';
import {Image,Platform,Text,View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {libraryCoverSpec} from '../data/libraryCoverSpec';
import {resolveFatherPortrait} from './FatherPortraits';
const serif=Platform.OS==='ios'?'Georgia':'serif';

type Props={author:string;title:string;collection?:string;selection?:boolean;width:number;compact?:boolean};
// All artwork is bundled. Never guess a likeness using a substring of the work title.
function LibraryBookCover({author,title,collection,selection=false,width,compact=false}:Props){
 const spec=libraryCoverSpec(author,collection),source=spec.portrait?resolveFatherPortrait(spec.portrait,spec.portrait,null):undefined;
 const w=Math.max(48,Math.min(300,width)),small=compact||w<90,medallion=Math.round(w*(small?.68:.37));
 const [failedSource,setFailedSource]=React.useState<unknown>(null);
 const inset=small?3:Math.max(6,Math.round(w*.05));
 const shownTitle=title.replace(/ — selected passages?, .+$/,'');
 const authorName=author.replace(' (traditional attribution)','');
 return <View accessible={false} importantForAccessibility="no-hide-descendants" style={{width:w,aspectRatio:.70,borderRadius:4,backgroundColor:spec.background,borderWidth:1,borderColor:spec.background,shadowColor:'#000',shadowOpacity:small?.15:.22,shadowRadius:small?3:10,shadowOffset:{width:1,height:5},elevation:small?1:3}}>
  <View pointerEvents="none" style={{position:'absolute',left:0,top:0,bottom:0,width:Math.max(3,w*.042),borderTopLeftRadius:4,borderBottomLeftRadius:4,backgroundColor:'rgba(0,0,0,0.25)'}}/>
  <View style={{flex:1,margin:inset,marginLeft:inset+Math.round(w*.025),borderWidth:small?0:.6,borderColor:spec.ink,borderRadius:2,alignItems:'center',justifyContent:'center',paddingHorizontal:small?2:5,paddingVertical:small?3:5,gap:small?3:4,overflow:'hidden'}}>
   {!small&&<Text numberOfLines={1} allowFontScaling={false} style={{color:spec.ink,fontSize:Math.max(7,Math.min(10,w*.055)),letterSpacing:.7,textAlign:'center',fontWeight:'600'}}>{spec.label.toUpperCase()}</Text>}
   <View style={{width:medallion,height:medallion,borderRadius:medallion/2,borderWidth:1,borderColor:spec.ink,backgroundColor:'rgba(0,0,0,0.13)',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
    {source&&failedSource!==source?<Image source={source} resizeMode="contain" onError={()=>setFailedSource(source)} style={{width:'100%',height:'100%'}}/>:spec.monogram?<Text allowFontScaling={false} style={{fontFamily:serif,fontSize:medallion*.43,color:spec.ink}}>{spec.monogram}</Text>:<Svg width={medallion*.57} height={medallion*.57} viewBox="0 0 24 24"><Path d="M4 4H10Q12 4 12 7V21Q12 18 9 18H4Z M20 4H14Q12 4 12 7V21Q12 18 15 18H20Z" fill="none" stroke={spec.ink} strokeWidth={1.3} strokeLinejoin="round"/></Svg>}
   </View>
   {!small&&<><View style={{height:1,width:w*.24,backgroundColor:spec.ink,opacity:.68,marginVertical:2}}/>
   <Text numberOfLines={3} allowFontScaling={false} style={{fontFamily:serif,fontSize:Math.max(12,Math.min(22,w*.104)),lineHeight:Math.max(15,Math.min(25,w*.12)),color:spec.ink,textAlign:'center'}}>{shownTitle}</Text>
   <Text numberOfLines={2} allowFontScaling={false} style={{fontFamily:serif,fontSize:Math.max(10,Math.min(16,w*.075)),lineHeight:Math.max(12,Math.min(18,w*.085)),color:spec.ink,textAlign:'center'}}>{authorName}</Text>
   {selection&&<Text numberOfLines={1} allowFontScaling={false} style={{fontSize:8,color:spec.ink,letterSpacing:.5}}>SELECTION</Text>}</>}
  </View>
  <View pointerEvents="none" style={{position:'absolute',bottom:1,left:inset+3,right:4,height:2,backgroundColor:'#D9C9A9',opacity:.8,borderRadius:1}}/>
 </View>;
}
export default React.memo(LibraryBookCover);
