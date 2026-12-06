import React,{useCallback,useRef,useState} from 'react';
import {Alert,Pressable,Text,TextInput,View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {api,activeUserId,useAuth,type Session} from '../auth/Auth';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {fellowshipEnabled,fellowshipKinds,fellowshipId,parseFellowshipFeed,prepareFellowshipPost,type FellowshipKind,type FellowshipPost,type ReportReason} from '../data/fellowship';
const labels={prayer:'Prayer request',testimony:'Testimony',discussion:'Discussion'};
const reasons:[ReportReason,string][]=[['harassment','Harassment'],['privacy','Private information'],['spam','Spam'],['unsafe','Unsafe content'],['other','Other concern']];
export default function FellowshipBeta({navigation}:any){
 const {session}=useAuth(),{colors:c}=useAppearance();
 if(!fellowshipEnabled)return null;
 if(!session)return <View style={{gap:8,paddingVertical:12}}><Text style={{...d.type.section,color:c.text}}>Fellowship</Text><Text style={{color:c.muted}}>Sign in to participate in the moderated community beta.</Text><Pressable accessibilityRole="button" onPress={()=>navigation.getParent()?.navigate('AccountTab')} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Sign in ›</Text></Pressable></View>;
 return <Fellowship key={session.user.id} session={session}/>;
}
function Fellowship({session}:{session:Session}){
 const {colors:c}=useAppearance(),owner=session.user.id;
 const [posts,setPosts]=useState<FellowshipPost[]>([]),[blocks,setBlocks]=useState<string[]>([]),[notice,setNotice]=useState(''),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[compose,setCompose]=useState(false),[kind,setKind]=useState<FellowshipKind>('prayer'),[body,setBody]=useState(''),[name,setName]=useState(''),[showBlocks,setShowBlocks]=useState(false),[reporting,setReporting]=useState<string|null>(null);
 const lock=useRef(false),generation=useRef(0),writeGeneration=useRef<number|null>(null);
 const viewGeneration=writeGeneration.current;
 function ensure(){if(activeUserId()!==owner)throw Error('Account changed');}
 async function load(id:number){
  writeGeneration.current=null;
  ensure();
  const membership=await api('/rest/v1/pm_fellowship_members?select=enabled&limit=1','GET',undefined,session.access_token);
  ensure();if(generation.current!==id)return;
  if(!Array.isArray(membership)||membership.length!==1||membership[0]?.enabled!==true){setReady(false);setPosts([]);setBlocks([]);setNotice('Fellowship is currently available only to enrolled beta members.');return;}
  const [rows,blocked]=await Promise.all([api('/rest/v1/pm_fellowship_posts?select=id,author_id,kind,body,display_name,status,created_at&order=created_at.desc&limit=50','GET',undefined,session.access_token),api('/rest/v1/pm_fellowship_blocks?select=blocked_id&limit=100','GET',undefined,session.access_token)]);
  ensure();const parsed=parseFellowshipFeed(rows,owner);
  if(!Array.isArray(blocked)||blocked.length>100)throw Error('Invalid block list');
  const ids=[...new Set<string>(blocked.map(b=>fellowshipId(b.blocked_id)))];
  if(generation.current===id){setPosts(parsed.filter(p=>!ids.includes(p.author_id)));setBlocks(ids);writeGeneration.current=id;setReady(true);setNotice('');}
 }
 useFocusEffect(useCallback(()=>{const id=++generation.current;setReady(false);setPosts([]);setBlocks([]);setNotice('');void load(id).catch(()=>{if(generation.current===id)setNotice('Fellowship is unavailable. No private journal data was shared.');});return()=>{writeGeneration.current=null;generation.current++;};},[owner,session.access_token]));
 async function mutate(path:string,method:string,payload?:unknown,after?:()=>void){
  if(lock.current||!ready||viewGeneration===null||writeGeneration.current!==viewGeneration||generation.current!==viewGeneration)return;
  const id=generation.current;lock.current=true;setBusy(true);
  try{ensure();await api(path,method,payload,session.access_token);ensure();if(generation.current!==id)return;after?.();try{await load(id);}catch{if(generation.current===id){setReady(false);setPosts([]);setNotice('Request completed, but the feed could not refresh. Reopen Fellowship.');}}}
  catch{if(generation.current===id){writeGeneration.current=null;setReady(false);setPosts([]);setBlocks([]);setNotice('Unable to confirm this request. Refresh before trying again.');}}
  finally{lock.current=false;setBusy(false);}
 }
 function submit(){let data;try{data=prepareFellowshipPost(kind,body,name);}catch(e){setNotice(e instanceof Error?e.message:'Enter a message.');return;}Alert.alert('Submit for moderation?','Your display name and message will be sent to moderators. If approved, signed-in members can read them. Do not include private information about yourself or others. Your journal is not included.',[{text:'Cancel',style:'cancel'},{text:'Submit',onPress:()=>void mutate('/rest/v1/pm_fellowship_posts','POST',data,()=>{setBody('');setCompose(false);})}]);}
 function report(post:FellowshipPost,reason:ReportReason){Alert.alert('Send this report?','The report is visible to moderators, not other members.',[{text:'Cancel',style:'cancel'},{text:'Send',onPress:()=>void mutate('/rest/v1/pm_fellowship_reports','POST',{post_id:post.id,reason},()=>{setReporting(null);Alert.alert('Report sent','Thank you for helping keep the community safe.');})}]);}
 const button=(title:string,action:()=>void,disabled=false)=><Pressable accessibilityRole="button" disabled={disabled||busy} accessibilityState={{disabled:disabled||busy}} onPress={action} style={{minHeight:44,justifyContent:'center',paddingHorizontal:8,opacity:disabled||busy?.45:1}}><Text style={{color:c.gold,fontWeight:'600'}}>{title}</Text></Pressable>;
 const panel={backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:18,padding:16,gap:10};
 const input={color:c.text,backgroundColor:c.background,borderColor:c.border,borderWidth:1,borderRadius:14,padding:12,fontSize:16};
 return <View style={{gap:12}}>
 <Text style={{...d.type.section,color:c.text}}>Fellowship · private beta</Text><Text style={{...d.type.supporting,color:c.muted}}>Share encouragement and pray together. All new posts require moderation. No direct messages or private journal sharing.</Text>
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
 {button('Refresh fellowship',()=>{const id=++generation.current;setReady(false);setPosts([]);void load(id).catch(()=>{if(generation.current===id)setNotice('Fellowship is unavailable.');});})}
 {ready&&<>{button(compose?'Close composer':'Share with the community',()=>setCompose(v=>!v))}
 {compose&&<View style={panel}><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{fellowshipKinds.map(k=><Pressable key={k} accessibilityRole="button" accessibilityState={{selected:k===kind}} onPress={()=>setKind(k)} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',borderRadius:22,backgroundColor:k===kind?c.amberWash:c.background}}><Text style={{color:c.text}}>{labels[k]}</Text></Pressable>)}</View>
 <TextInput accessibilityLabel="Public display name" placeholder="Display name (public to members)" placeholderTextColor={c.muted} value={name} onChangeText={setName} editable={!busy} maxLength={40} style={input}/>
 <TextInput accessibilityLabel="Community message" placeholder="Share an encouragement, request or reflection…" placeholderTextColor={c.muted} multiline value={body} onChangeText={setBody} editable={!busy} maxLength={2000} style={[input,{minHeight:120,textAlignVertical:'top'}]}/>
 <Text style={{...d.type.supporting,color:c.muted}}>Only share information you have permission to share. Prayer requests are not confidential.</Text>{button('Submit for review',submit,!body.trim()||!name.trim())}</View>}
 {posts.map(post=><View key={post.id} style={panel}><Text style={{...d.type.eyebrow,color:c.gold}}>{labels[post.kind]}{post.author_id===owner&&post.status!=='approved'?' · '+(post.status==='pending'?'Awaiting review':'Not approved'):''}</Text><Text style={{...d.type.headline,color:c.text}}>{post.display_name}</Text><Text selectable style={{...d.type.body,color:c.text}}>{post.body}</Text><Text style={{...d.type.supporting,color:c.muted}}>{new Date(post.created_at).toLocaleDateString()}</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>
 {post.author_id===owner?button('Withdraw',()=>Alert.alert('Withdraw your post?','It will be removed from the community.',[{text:'Cancel',style:'cancel'},{text:'Withdraw',style:'destructive',onPress:()=>void mutate('/rest/v1/pm_fellowship_posts?id=eq.'+post.id,'DELETE')}])):<>{button('Report',()=>setReporting(old=>old===post.id?null:post.id))}{button('Block author',()=>Alert.alert('Block this member?','Their posts will no longer appear in your feed.',[{text:'Cancel',style:'cancel'},{text:'Block',onPress:()=>void mutate('/rest/v1/pm_fellowship_blocks','POST',{blocked_id:post.author_id})}]))}</>}
 </View>{reporting===post.id&&post.author_id!==owner&&<View style={{gap:4}}><Text style={{color:c.muted}}>Choose a reason</Text>{reasons.map(([reason,label])=><React.Fragment key={reason}>{button(label,()=>report(post,reason))}</React.Fragment>)}</View>}</View>)}
 {!posts.length&&<Text style={{...d.type.supporting,color:c.muted}}>No posts are available yet.</Text>}
 {button(showBlocks?'Hide blocked accounts':'Blocked accounts ('+blocks.length+')',()=>setShowBlocks(v=>!v))}
 {showBlocks&&blocks.map((id,i)=><View key={id} style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:c.muted}}>Blocked account {i+1}</Text>{button('Unblock',()=>void mutate('/rest/v1/pm_fellowship_blocks?blocked_id=eq.'+id,'DELETE'))}</View>)}
 </>}
 </View>;
}
