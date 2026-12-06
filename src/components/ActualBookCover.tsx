import React,{useState,useCallback} from 'react';
import {Image,View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {bundledBook,privateDeviceBook} from '../data/bundledBook';
import {useAuth} from '../auth/Auth';
export const deviceBookCoverKey='pm.audiobook.device.cover.v2';
export function bookCoverKey(owner:string){return 'pm.audiobook.v1.'+owner+'.cover'}
export function useImportedBookCover(){const {session}=useAuth();const owner=session?.user.id||'guest';const [saved,setSaved]=useState<{owner:string;cover:string|null}>({owner,cover:null});useFocusEffect(useCallback(()=>{let active=true;if(privateDeviceBook?.cover||bundledBook?.cover)return;AsyncStorage.getItem(deviceBookCoverKey).then(cover=>cover||AsyncStorage.getItem(bookCoverKey(owner))).then(cover=>{if(active)setSaved({owner,cover});}).catch(()=>{if(active)setSaved({owner,cover:null})});return()=>{active=false}},[owner]));return privateDeviceBook?.cover||bundledBook?.cover||(saved.owner===owner?saved.cover:null);}
function ActualBookCover({cover,width=160}:{cover?:string|null;width?:number}){if(!cover)return null;return <View style={{width,alignSelf:'center',borderRadius:8,overflow:'hidden'}}><Image source={{uri:cover}} resizeMode="contain" accessibilityLabel="Original cover of A House Not Made With Hands, by Alberto Carlesimo" style={{width,aspectRatio:1600/2319}}/></View>}

export default React.memo(ActualBookCover);
