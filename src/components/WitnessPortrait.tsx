import React from 'react';
import {Image,View,Text} from 'react-native';
import {resolveFatherPortrait} from './FatherPortraits';
import {BrandMark} from './BrandIdentity';
import {useAppearance} from '../theme/Appearance';
import Svg,{Path} from 'react-native-svg';
// Only use a named, bundled icon when it belongs to this witness.
function WitnessPortrait({name,id='',size=60,book=false}:{name:string;id?:string;size?:number;book?:boolean}){
 const {colors:c}=useAppearance();
 const ambiguous=/Cyril of Jerusalem|Anonymous|Diognetus|Didache|First Clement|Polycarp|Justin Martyr|Jesus/i.test(name);
 const source=ambiguous?undefined:resolveFatherPortrait(id,name,null);
 const [failedSource,setFailedSource]=React.useState<unknown>(null);
 return <View style={{width:size,height:size,borderRadius:size*.22,borderWidth:1,borderColor:c.heroLine,backgroundColor:c.quiet,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
 {book?<BrandMark size={size-2}/>:source&&failedSource!==source?<Image source={source} onError={()=>setFailedSource(source)} resizeMode="contain" style={{width:'100%',height:'100%'}} accessibilityLabel={'Traditional icon of '+name}/>:<Svg width={size*.6} height={size*.6} viewBox="0 0 24 24" accessible={false}><Path d="M4 4H10Q12 4 12 7V21Q12 18 9 18H4Z M20 4H14Q12 4 12 7V21Q12 18 15 18H20Z" stroke={c.gold} strokeWidth={1.5} fill="none" strokeLinejoin="round"/></Svg>}
 </View>;
}

// Timeline expansion and carousel selection do not change portrait props.
export default React.memo(WitnessPortrait);
