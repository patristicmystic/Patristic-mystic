import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View,Text,TextInput,Pressable,Alert} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {api,activeUserId,type Session} from '../auth/Auth';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {circleIds,postKinds,reportReasons,parseMemberships,parseFeed,createPostInput,type CircleId,type PostKind,type CommunityPost,type ReportReason} from '../data/communityBeta';
const titles:Record<CircleId,string>={sonship:'Sonship & union',prayer:'Prayer & the Secret Place',fathers:'The ancient witnesses',temple:'The living temple'};
const kinds:Record<PostKind,string>={discussion:'Discussion',prayer:'Prayer request',testimony:'Testimony'};
export default function CommunityBeta({session}:{session:Session}){
 const {colors:c}=useAppearance(),owner=session.user.id,token=session.access_token;
 const [memberships,setMemberships]=useState<CircleId[]>([]),[circle,setCircle]=useState<CircleId|null>(null),[posts,setPosts]=useState<CommunityPost[]>([]);
 const [kind,setKind]=useState<PostKind>('discussion'),[body,setBody]=useState(''),[compose,setCompose]=useState(false),[ready,setReady]=useState(false),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0);
 const lock=useRef(false),mounted=useRef(true),writeContext=useRef<object|null>(null);
 const viewContext=writeContext.current;
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 useFocusEffect(useCallback(()=>{let live=true;writeContext.current=null;setReady(false);setPosts([]);
  void(async()=>{try{
   const rows=await api('/rest/v1/pm_circle_memberships?select=circle_id,user_id,active&user_id=eq.'+encodeURIComponent(owner),'GET',undefined,token);
   const allowed=parseMemberships(rows,owner);if(!live||activeUserId()!==owner)return;setMemberships(allowed);
   if(circle&&!allowed.includes(circle)){setCircle(null);return;}
   if(circle){const result=await api('/rest/v1/pm_circle_posts?select=id,circle_id,author_id,kind,body,status,created_at&circle_id=eq.'+circle+'&order=created_at.desc&limit=50','GET',undefined,token);if(live&&activeUserId()===owner){const feed=parseFeed(result,circle,owner);writeContext.current={};setPosts(feed);}}
  }catch{if(live){setMemberships([]);setNotice('Community is unavailable. Please refresh.');}}finally{if(live)setReady(true);}})();
  return()=>{live=false;writeContext.current=null;};
 },[owner,token,circle,revision]));
 async function action(operation:()=>Promise<unknown>,success:string,after?:()=>void){
  if(lock.current||!ready||!circle||!memberships.includes(circle)||viewContext===null||writeContext.current!==viewContext||activeUserId()!==owner)return;lock.current=true;setBusy(true);setNotice('');
  try{await operation();if(mounted.current&&activeUserId()===owner&&writeContext.current===viewContext){writeContext.current=null;after?.();setNotice(success);setRevision(v=>v+1);}}
  catch{if(mounted.current&&writeContext.current===viewContext){writeContext.current=null;setReady(false);setPosts([]);setMemberships([]);setNotice('Unable to confirm the action. Refresh before trying again.');}}
  finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 function submit(){
  if(!circle||!memberships.includes(circle))return;let input:ReturnType<typeof createPostInput>;
  try{input=createPostInput(circle,kind,body);}catch(e){setNotice(e instanceof Error?e.message:'Invalid message.');return;}
  Alert.alert('Submit for moderation?','Approved circle members may see this after review. Do not include private journal entries, addresses, health details about others, or identifying information without permission.',[{text:'Keep editing',style:'cancel'},{text:'Submit',onPress:()=>void action(()=>api('/rest/v1/pm_circle_posts','POST',input,token),'Submitted for review.',()=>{setBody('');setCompose(false);})}]);
 }
 function report(post:CommunityPost,reason:ReportReason){void action(()=>api('/rest/v1/pm_circle_reports','POST',{post_id:post.id,reason},token),'Report submitted.');}
 const button=(label:string,fn:()=>void,selected=false,disabled=busy)=><Pressable accessibilityRole="button" accessibilityState={{selected,disabled}} disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:12,paddingVertical:8,borderRadius:20,borderWidth:1,borderColor:c.border,backgroundColor:selected?c.gold:c.panel,justifyContent:'center',opacity:disabled?.5:1}}><Text style={{color:selected?c.inverse:c.text,fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{gap:12}}>
 <Text style={{...d.type.section,color:c.text}}>Invite-only Community beta</Text>
 <Text style={{...d.type.supporting,color:c.muted}}>Only approved members can participate. Every post is reviewed before it appears to other members. Your private journal is separate.</Text>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{button('Refresh',()=>{setNotice('');setRevision(v=>v+1)})}{memberships.map(id=><React.Fragment key={id}>{button(titles[id],()=>{if(body.trim()){Alert.alert('Keep your draft?','Finish or discard your message before changing circles.');return;}setCircle(id);setCompose(false);},circle===id)}</React.Fragment>)}</View>
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
 {!ready?<Text style={{color:c.muted}}>{notice?'Refresh to reconnect.':'Opening fellowship…'}</Text>:!memberships.length?<Text style={{color:c.muted}}>No approved circle memberships are available for this account.</Text>:!circle?<Text style={{color:c.muted}}>Choose a circle to read its discussions.</Text>:<>
 {button('Restore hidden members',()=>Alert.alert('Restore all hidden members?','Their approved posts may appear in your feed again.',[{text:'Cancel',style:'cancel'},{text:'Restore',onPress:()=>void action(()=>api('/rest/v1/pm_circle_blocks?user_id=eq.'+encodeURIComponent(owner),'DELETE',undefined,token),'Hidden members restored.')}]))}
 {button(compose?'Close composer':'Share with the circle',()=>{if(compose&&body.trim()){Alert.alert('Discard draft?','Your message has not been submitted.',[{text:'Keep editing',style:'cancel'},{text:'Discard',style:'destructive',onPress:()=>{setBody('');setCompose(false)}}]);}else setCompose(v=>!v);})}
 {compose&&<View style={{gap:8,padding:12,backgroundColor:c.panel,borderRadius:18}}><View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{postKinds.map(k=><React.Fragment key={k}>{button(kinds[k],()=>setKind(k),kind===k)}</React.Fragment>)}</View><TextInput accessibilityLabel="Community message" multiline editable={!busy} value={body} onChangeText={setBody} maxLength={1500} placeholder="Write something to share…" placeholderTextColor={c.muted} style={{color:c.text,fontSize:16,minHeight:96,textAlignVertical:'top'}}/>{button('Submit for review',submit,false,busy||!body.trim())}</View>}
 {posts.map(post=><View key={post.id} style={{padding:14,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,gap:8}}><Text style={{...d.type.eyebrow,color:c.gold}}>{kinds[post.kind]} · {post.author_id===owner?'You':'Circle member'}</Text><Text style={{...d.type.body,color:c.text}}>{post.body}</Text><Text style={{...d.type.supporting,color:c.muted}}>{post.status==='approved'?'Published':post.status==='pending'?'Awaiting review':'Not approved'} · {new Date(post.created_at).toLocaleDateString()}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
 {post.author_id===owner?button('Withdraw',()=>Alert.alert('Withdraw this post?','It will be removed from the circle.',[{text:'Cancel',style:'cancel'},{text:'Withdraw',style:'destructive',onPress:()=>void action(()=>api('/rest/v1/pm_circle_posts?id=eq.'+post.id+'&author_id=eq.'+encodeURIComponent(owner),'DELETE',undefined,token),'Post withdrawn.')}])):<>{button('Report',()=>Alert.alert('Why report this post?','Choose a reason.',[{text:'Cancel',style:'cancel'},...reportReasons.slice(0,2).map(reason=>({text:reason,onPress:()=>report(post,reason)})),{text:'Other safety concern',onPress:()=>report(post,'other')}]))}{button('Hide this member',()=>Alert.alert('Hide this member?','Their posts will no longer appear in your feed.',[{text:'Cancel',style:'cancel'},{text:'Hide',onPress:()=>void action(()=>api('/rest/v1/pm_circle_blocks','POST',{blocked_user:post.author_id},token),'Member hidden.')}]))}</>}
 </View></View>)}
 {!posts.length&&<Text style={{color:c.muted}}>No posts are available in this circle yet.</Text>}
 </>}
 </View>;
}
