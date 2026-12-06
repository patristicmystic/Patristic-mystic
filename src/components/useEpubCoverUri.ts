import {useState,useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {File,Paths} from 'expo-file-system';

// The reader verifies and writes artwork before activating its EPUB slot.
// Dashboard previews only read the active local artwork; no archive extraction.
export function useEpubCoverUri(){
 const [uri,setUri]=useState<string|null>(null);
 useFocusEffect(useCallback(()=>{
  let live=true;
  void AsyncStorage.getItem('pm.epub.slot.v1').then(slot=>{
   if(!live)return;
   if(slot!=='a'&&slot!=='b'){setUri(null);return;}
   const cover=new File(Paths.document,'pm-author-ebook-'+slot+'.jpg');
   const epub=new File(Paths.document,'pm-author-ebook-'+slot+'.epub');
   setUri(cover.exists&&cover.size>0&&epub.exists?cover.uri:null);
  }).catch(()=>{if(live)setUri(null);});
  return()=>{live=false;};
 },[]));
 return uri;
}
