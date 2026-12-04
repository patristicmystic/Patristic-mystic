
import React,{useState} from 'react';
import {
 Modal,View,Text,TextInput,
 Pressable,ScrollView,Platform,
 useWindowDimensions
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAppearance} from '../theme/Appearance';
import {bibleBookName} from '../data/scriptureSearch';

const library=require('../data/scriptureLibrary.json');

function pairs(value:any):[string,any][]{
 if(Array.isArray(value)){
  if(value.every(v=>
   Array.isArray(v)&&v.length===2
  )){
   return value.map(v=>[String(v[0]),v[1]]);
  }
  return value.map((v,i)=>[String(i+1),v]);
 }

 return Object.entries(value||{});
}

export default function BiblePassagePicker({
 edition,book,chapter,onSelect,onClose
}:any){

 const {colors:c}=useAppearance();
 const {fontScale}=useWindowDimensions();

 const [selected,setSelected]=useState(String(book));
 const [stage,setStage]=useState('Books');
 const [query,setQuery]=useState('');

 const books=pairs(library[edition]);
 const chosen=books.find(b=>b[0]===selected);

 const chapters=pairs(chosen?.[1])
  .map(v=>v[0])
  .filter(v=>/^\d+$/.test(v))
  .sort((a,b)=>Number(a)-Number(b));

 const serif=Platform.OS==='ios'?'Georgia':'serif';

 function action(label:string,fn:()=>void){
  return <Pressable
   accessibilityRole="button"
   onPress={fn}
   style={{
    backgroundColor:c.panel,
    padding:14,borderRadius:16,
    minHeight:44
   }}>
   <Text style={{
    color:c.gold,fontSize:15,
    fontWeight:'600',textAlign:'center'
   }}>{label}</Text>
  </Pressable>;
 }

 return <Modal
  visible
  animationType="slide"
  presentationStyle={
   Platform.OS==='ios'?'pageSheet':'fullScreen'
  }
  onRequestClose={onClose}>

  <SafeAreaView style={{
   flex:1,backgroundColor:c.background
  }}>

   <View style={{
    padding:20,gap:14,width:'100%',
    maxWidth:850,alignSelf:'center'
   }}>

    <View style={{
     flexDirection:'row',
     justifyContent:'space-between',
     alignItems:'center',gap:12
    }}>
     <Text style={{
      flex:1,color:c.text,
      fontFamily:serif,fontSize:27
     }}>Choose passage</Text>

     {action('Done',onClose)}
    </View>

    <Text style={{
     color:c.muted,fontSize:14
    }}>{edition}</Text>

    <View style={{
     flexDirection:'row',gap:8
    }}>
     {['Books','Chapters'].map(item=>
      <Pressable key={item}
       accessibilityRole="button"
       accessibilityState={{
        selected:stage===item
       }}
       onPress={()=>setStage(item)}
       style={{
        flex:1,padding:14,
        borderRadius:20,
        backgroundColor:
         stage===item?c.gold:c.panel
       }}>
       <Text style={{
        textAlign:'center',
        fontWeight:'600',
        color:stage===item?c.inverse:c.text
       }}>{item}</Text>
      </Pressable>
     )}
    </View>

    {stage==='Books'&&
     <TextInput
      value={query}
      onChangeText={setQuery}
      placeholder="Find a biblical book"
      placeholderTextColor={c.muted}
      style={{
       backgroundColor:c.panel,
       color:c.text,fontSize:16,
       padding:15,borderRadius:16
      }}/>
    }
   </View>

   <ScrollView
    key={stage}
    keyboardShouldPersistTaps="handled"
    contentContainerStyle={{
     paddingHorizontal:20,
     paddingBottom:35,
     gap:16,width:'100%',
     maxWidth:850,alignSelf:'center'
    }}>

    {stage==='Books'?<>

     <View style={{
      flexDirection:'row',
      flexWrap:'wrap',gap:10
     }}>

      {books.filter(([id])=>
       (bibleBookName(id)+' '+id)
        .toLowerCase()
        .includes(query.toLowerCase().trim())
      ).map(([id])=>
       <Pressable key={id}
        accessibilityRole="button"
        onPress={()=>{
         setSelected(id);
         setStage('Chapters');
        }}
        style={{
         width:fontScale>1.2?'100%':'48%',
         flexGrow:1,minHeight:52,
         justifyContent:'center',
         padding:13,borderRadius:16,
         backgroundColor:
          id===selected?c.gold:c.panel
        }}>
        <Text style={{
         fontSize:16,lineHeight:23,
         color:id===selected?c.inverse:c.text
        }}>{bibleBookName(id)}</Text>
       </Pressable>
      )}
     </View>

    </>:<>

     <Text style={{
      color:c.text,fontFamily:serif,
      fontSize:30,lineHeight:40
     }}>{bibleBookName(selected)}</Text>

     <Text style={{
      color:c.muted,fontSize:14
     }}>Select a chapter to begin reading.</Text>

     <View style={{
      flexDirection:'row',
      flexWrap:'wrap',gap:8
     }}>
      {chapters.map(n=>{
       const active=
        selected===String(book)&&
        n===String(chapter);

       return <Pressable key={n}
        accessibilityRole="button"
        accessibilityLabel={'Chapter '+n}
        onPress={()=>onSelect(selected,n)}
        style={{
         minWidth:46,minHeight:48,
         padding:12,borderRadius:14,
         alignItems:'center',
         justifyContent:'center',
         backgroundColor:
          active?c.gold:c.panel
        }}>
        <Text style={{
         fontSize:16,
         color:active?c.inverse:c.text
        }}>{n}</Text>
       </Pressable>;
      })}
     </View>

     {action('Choose another book',()=>
      setStage('Books')
     )}

    </>}

   </ScrollView>
  </SafeAreaView>
 </Modal>;
}
