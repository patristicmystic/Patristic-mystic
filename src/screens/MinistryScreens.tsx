import TodayDashboard from './TodayDashboard';
import {AppearancePicker,DashboardWidgets,sanctuaryDesign as d} from '../theme/Appearance';
import wisdom from '../data/dailyWisdom.json';
import React,{useEffect,useState} from 'react';
import {View,Text,ScrollView,Pressable,TextInput} from '@theme/Appearance';
import {Image,Linking,StyleSheet,Alert,useWindowDimensions} from 'react-native';
import {api,configured,useAuth} from '../auth/Auth';
import {ministry,palette as p} from '../config/ministry';
import {useDispatch} from 'react-redux';
import {clearChat} from '../store/slices/chatSlice';
const banner=require('../../assets/images/original-banner.webp');
const logo=require('../../assets/images/original-door.webp');
export const S=StyleSheet.create({
 page:{flex:1,backgroundColor:p.background},
 wrap:{padding:d.space.edge,paddingBottom:d.space.xxl,maxWidth:1100,width:'100%',alignSelf:'center',gap:d.space.base},
 title:{...d.type.title,color:p.text},
 eyebrow:{...d.type.eyebrow,color:p.gold},
 body:{...d.type.body,color:p.text},
 muted:{...d.type.supporting,color:p.muted},
 card:{backgroundColor:p.panel,borderColor:p.border,borderWidth:1,borderRadius:d.radius.panel,borderCurve:'continuous',padding:d.space.edge,gap:d.space.md},
 button:{backgroundColor:p.gold,borderRadius:d.radius.control,borderCurve:'continuous',paddingVertical:13,paddingHorizontal:16,minHeight:48,justifyContent:'center',alignItems:'center'},
 buttonText:{color:p.background,fontWeight:'600',fontSize:16,lineHeight:22,textAlign:'center'},
 input:{backgroundColor:p.background,color:p.text,borderColor:p.border,borderWidth:1,padding:14,borderRadius:d.radius.control,borderCurve:'continuous',fontSize:16,minHeight:48},
 heading:{...d.type.section,color:p.gold},
 chip:{backgroundColor:p.panel,borderColor:p.border,borderWidth:1,borderRadius:d.radius.pill,minHeight:44,paddingVertical:10,paddingHorizontal:14,justifyContent:'center',alignItems:'center'}
});
export function Page({children}:{children:React.ReactNode}){return <ScrollView style={S.page} contentContainerStyle={S.wrap} keyboardShouldPersistTaps="handled">{children}</ScrollView>}
export function Button({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[S.button,{opacity:disabled?.45:pressed?.75:1}]}><Text style={S.buttonText}>{label}</Text></Pressable>}
export function Card({title,body,onPress}:{title:string;body:string;onPress?:()=>void}){return <Pressable accessibilityRole={onPress?'button':undefined} disabled={!onPress} onPress={onPress} style={({pressed})=>[S.card,{opacity:pressed?.75:1}]}><Text style={S.heading}>{title}{onPress?'  ›':''}</Text><Text style={S.muted}>{body}</Text></Pressable>}
const lessons=[{title:'Sonship',description:'Adoption, inheritance and identity in Christ.',reading:'Romans 8:14–17; Galatians 4:4–7; John 1:12–13',reflection:'Christ is Son by nature; we receive adoption by grace. How does the Spirit bear witness to our adoption?'},{title:'Union with God',description:'Communion with the Father through the Son in the Holy Spirit.',reading:'John 17:20–26; 2 Peter 1:3–4; 2 Corinthians 3:18',reflection:'Participation in God’s life does not erase the Creator–creature distinction. What does transformation in Christ mean in practice?'},{title:'Church Fathers',description:'Read the ancient Christian witnesses in context.',reading:'Irenaeus, Against Heresies III.19.1; Athanasius, On the Incarnation 54.3; Ignatius, Ephesians 9',reflection:'Compare each author’s argument in context. How does incarnation shape Christian salvation?'},{title:'Living Spirit',description:'Prayer, spiritual gifts, hearing God and discernment.',reading:'1 Corinthians 12–14; 1 Thessalonians 5:19–22; 1 John 4:1',reflection:'Practice prayer and humility. Test impressions rather than treating them as automatically divine; seek wise counsel.'},{title:'Living Temple',description:'Humanity as dwelling place, priest and son.',reading:'Exodus 25:8; John 2:19–21; 1 Corinthians 3:16–17; 6:19–20',reflection:'Distinguish Christ as temple, the corporate Church as temple, and the body as temple in their respective contexts.'}];
export function SanctuaryHome({navigation}:any){return <TodayDashboard navigation={navigation}/>;}
export function Academy({route,navigation}:any){const {session}=useAuth();const [msg,setMsg]=useState('');return <Page><Text style={S.title}>Mystic Academy</Text><Text style={S.muted}>Starter study paths — editorial summaries, not direct patristic quotations.</Text>{lessons.filter(x=>!route.params?.pillar||x.title===route.params.pillar).map(x=><View key={x.title} style={S.card}><Text style={S.heading}>{x.title}</Text><Text style={S.body}>{x.description}</Text><Text style={S.muted}>{x.reading}</Text><Text style={S.body}>{x.reflection}</Text><Button label="Save study progress" onPress={async()=>{if(!session){navigation.navigate('AccountTab');return;}try{await api('/rest/v1/sanctuary_entries','POST',{kind:'progress',title:x.title,body:'Completed starter reflection'},session.access_token);setMsg('Progress saved.');}catch(e){setMsg(String(e));}}}/></View>)}<Text style={S.muted}>{msg}</Text></Page>}
async function openLink(url:string){if(!/^https:\/\//i.test(url)){Alert.alert('Not configured','The ministry must provide the official link.');return;}try{await Linking.openURL(url);}catch{Alert.alert('Unable to open link');}}
export function Shop(){return <Page><Text style={S.title}>Patristic Mystic Shop</Text><Text style={S.body}>Explore ministry merchandise and publications through the official storefront.</Text><Button label="Open official shop" disabled={!ministry.shop} onPress={()=>void openLink(ministry.shop)}/>{!ministry.shop&&<Text style={S.muted}>Store URL pending ministry configuration.</Text>}<Card title="A House Not Made With Hands" body="Explore the book and its themes of dwelling, priesthood and sonship." onPress={()=>void openLink(ministry.book)}/></Page>}
type Teaching={id:string;title:string;description:string;pillar:string;youtube_url:string;featured:boolean};

const ministryCollections=[
 {
 title:'Sonship',
 subtitle:'Identity, adoption and inheritance',
 query:'sonship',
 scripture:'Romans 8:14–17; Galatians 4:4–7',
 description:'Explore humanity’s calling to sonship through Christ and life in the Holy Spirit.'
 },
 {
 title:'Union with God',
 subtitle:'Participation in divine life',
 query:'union with God',
 scripture:'John 17:20–26; 2 Peter 1:4',
 description:'Study communion with the Father through the Son in the Holy Spirit.'
 },
 {
 title:'Church Fathers',
 subtitle:'The ancient Christian witnesses',
 query:'church fathers',
 scripture:'2 Thessalonians 2:15; Hebrews 12:1',
 description:'Explore the early Christian tradition and its relationship to apostolic theology.'
 },
 {
 title:'Living Temple',
 subtitle:'From Eden to the dwelling of God',
 query:'temple',
 scripture:'John 2:19–21; Ephesians 2:19–22',
 description:'Explore sacred space, priesthood and humanity as God’s dwelling.'
 },
 {
 title:'Living Spirit',
 subtitle:'Prayer, encounters and discernment',
 query:'hearing God',
 scripture:'1 Corinthians 12–14; 1 John 4:1',
 description:'Study spiritual gifts, prayer and discernment in the Christian life.'
 }
];

export function Teachings({navigation}:any){const [items,setItems]=useState<Teaching[]>([]);const [filter,setFilter]=useState('All');const [status,setStatus]=useState('');useEffect(()=>{if(!configured){setStatus('Explore the study collections below. The individually curated video catalog is awaiting configuration.');return;}let alive=true;setStatus('Loading…');api('/rest/v1/teachings?select=*&published=eq.true&order=featured.desc').then(x=>{if(alive){setItems(x);setStatus(x.length?'':'No published teachings yet.');}}).catch(e=>{if(alive)setStatus(String(e));});return()=>{alive=false;};},[]);return <Page><Text style={S.title}>Teaching Vault</Text><Text style={S.muted}>The ministry’s selected teachings, organized around its theological pillars.</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['All',...ministryCollections.map(x=>x.title)].map(x=><Pressable key={x} onPress={()=>setFilter(x)} style={[S.chip,filter===x&&{borderColor:p.gold}]}><Text style={S.muted}>{x}</Text></Pressable>)}</View>
{ministryCollections.filter(x=>filter==='All'||x.title===filter).map(x=>
 <View key={x.title} style={S.card}>
  <Text style={S.eyebrow}>TEACHING COLLECTION</Text>
  <Text style={S.title}>{x.title}</Text>
  <Text style={S.heading}>{x.subtitle}</Text>
  <Text style={S.body}>{x.description}</Text>
  <Text style={S.muted}>{x.scripture}</Text>
  <Button label="Explore teachings on YouTube"
   onPress={()=>void openLink(
    ministry.youtube+'/search?query='+encodeURIComponent(x.query)
   )}/>
  <Card title="Related study path"
   body="Explore Scripture and theological reflection"
   onPress={()=>navigation.navigate('Academy',{pillar:x.title})}/>
 </View>
)}
<View style={S.card}>
 <Text style={S.eyebrow}>FROM ADAM TO CHRIST</Text>
 <Text style={S.heading}>A House Not Made With Hands</Text>
 <Button label="Open book study companion"
  onPress={()=>navigation.navigate('BookCompanion')}/>
 <Button label="Visit official book page"
  onPress={()=>void openLink(ministry.book)}/>
 <Button label="Explore Sacred Scriptures"
  onPress={()=>navigation.navigate('BibleLibrary')}/>
</View>
{items.filter(x=>filter==='All'||x.pillar===filter).map(x=><Card key={x.id} title={x.title} body={x.pillar+' · '+x.description} onPress={()=>void openLink(x.youtube_url)}/>)}<Text style={S.muted}>{status}</Text><Button label="Visit Torn Veil Ministries on YouTube" disabled={!ministry.youtube} onPress={()=>void openLink(ministry.youtube)}/></Page>}
type Entry={id:string;kind:string;title:string;body:string};

function PasswordRecovery({initialEmail,onClose,onDone}:{
 initialEmail:string;
 onClose:()=>void;
 onDone:()=>void;
}){
 const [email,setEmail]=useState(initialEmail);
 const [code,setCode]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [sent,setSent]=useState(false);
 const [token,setToken]=useState<string|null>(null);
 const [busy,setBusy]=useState(false);
 const [msg,setMsg]=useState('');

 async function request(){
  if(!email.trim()||!email.includes('@')){
   setMsg('Enter a valid email address.');
   return;
  }
  setBusy(true);
  try{
   await api('/auth/v1/recover','POST',{email:email.trim()});
   setSent(true);
   setMsg('If an account exists, check your email for a recovery code.');
  }catch{
   setMsg('Unable to request a code. Please try again later.');
  }finally{setBusy(false);}
 }

 async function reset(){
  if(password.length<8||password!==confirm){
   setMsg('Passwords must match and contain at least 8 characters.');
   return;
  }
  if(!token&&!/^\d{6,10}$/.test(code.trim())){
   setMsg('Enter the verification code from your email.');
   return;
  }
  setBusy(true);
  let recoveryToken=token;
  try{
   if(!recoveryToken){
    const result=await api('/auth/v1/verify','POST',{
     email:email.trim(),
     token:code.trim(),
     type:'recovery'
    });
    if(!result?.access_token)throw new Error('Invalid recovery session.');
    recoveryToken=result.access_token as string;
    setToken(recoveryToken);
   }
   await api('/auth/v1/user','PUT',{password},recoveryToken);
   await api('/auth/v1/logout?scope=local','POST',undefined,recoveryToken).catch(()=>{});
   setToken(null);
   setPassword('');
   setConfirm('');
   onDone();
  }catch{
   setMsg('Unable to reset your password. Check the code or password, or start again.');
  }finally{setBusy(false);}
 }

 function cancel(){
  if(token)void api('/auth/v1/logout?scope=local','POST',undefined,token).catch(()=>{});
  onClose();
 }

 return <View style={S.card}>
  <Text style={S.eyebrow}>ACCOUNT SECURITY</Text>
  <Text style={S.heading}>Recover your password</Text>
  <Text style={S.body}>Restore access to your personal sanctuary.</Text>
  <TextInput style={S.input} placeholder="Email address"
   placeholderTextColor={p.muted} autoCapitalize="none"
   keyboardType="email-address" value={email}
   editable={!busy&&!sent} onChangeText={setEmail}/>
  {!sent?<Button label="Send recovery code"
   disabled={busy||!configured} onPress={()=>void request()}/>:<>
   {!token&&<TextInput style={S.input}
    placeholder="Email verification code"
    placeholderTextColor={p.muted}
    keyboardType="number-pad" maxLength={10}
    editable={!busy} value={code} onChangeText={setCode}/>}
   <TextInput style={S.input} placeholder="New password"
    placeholderTextColor={p.muted} secureTextEntry
    editable={!busy} value={password} onChangeText={setPassword}/>
   <TextInput style={S.input} placeholder="Confirm new password"
    placeholderTextColor={p.muted} secureTextEntry
    editable={!busy} value={confirm} onChangeText={setConfirm}/>
   <Button label="Reset password" disabled={busy}
    onPress={()=>void reset()}/>
   {!token&&<Button label="Resend code" disabled={busy}
    onPress={()=>void request()}/>}
  </>}
  <Text style={S.muted}>{msg}</Text>
  <Button label="Back to sign in" disabled={busy} onPress={cancel}/>
 </View>;
}

// Personal profile metadata is for display only, never authorization.
function AccountProfile({session}:{session:{access_token:string;user:{id:string;email?:string}}}){
 const [name,setName]=useState('');
 const [savedName,setSavedName]=useState('');
 const [editing,setEditing]=useState(false);
 const [privacy,setPrivacy]=useState(false);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [loaded,setLoaded]=useState(false);

 async function load(){
  setLoading(true);
  setError('');
  try{
   const data=await api('/auth/v1/user','GET',undefined,session.access_token);
   const value=typeof data?.user_metadata?.display_name==='string'
    ?data.user_metadata.display_name.slice(0,80):'';
   setName(value);
   setSavedName(value);
   setLoaded(true);
  }catch{
   setError('Unable to load your profile. Please try again.');
  }finally{setLoading(false);}
 }
 useEffect(()=>{void load();},[session.user.id]);

 async function saveProfile(){
  if(busy||!loaded)return;
  const value=name.trim();
  if(value.length>80){setError('Use a display name of up to 80 characters.');return;}
  setBusy(true);
  setError('');
  try{
   await api('/auth/v1/user','PUT',{data:{display_name:value}},session.access_token);
   setSavedName(value);
   setName(value);
   setEditing(false);
  }catch{
   setError('Unable to save your profile. Your previous name is unchanged.');
  }finally{setBusy(false);}
 }

 const initials=savedName.trim().split(/\s+/).filter(Boolean).slice(0,2)
  .map(word=>Array.from(word)[0]?.toUpperCase()).join('')||'PM';
 return <View style={S.card}>
  <Text style={S.eyebrow}>PERSONAL PROFILE</Text>
  <View style={{flexDirection:'row',alignItems:'center',gap:14}}>
   <View style={{width:64,height:64,borderRadius:32,borderWidth:1,borderColor:p.gold,backgroundColor:p.panel,alignItems:'center',justifyContent:'center'}}>
    <Text style={[S.heading,{fontSize:23}]} accessibilityLabel="Profile initials">{initials}</Text>
   </View>
   <View style={{flex:1,gap:4}}>
    <Text style={S.heading}>{savedName||'My Sanctuary'}</Text>
    <Text style={S.muted}>{session.user.email}</Text>
   </View>
  </View>
  {loading?<Text style={S.muted}>Loading profile…</Text>:!loaded?
   <Button label="Retry profile" onPress={()=>void load()}/>:editing?<>
   <Text style={S.body}>Display name</Text>
   <TextInput style={S.input} placeholder="Your name" placeholderTextColor={p.muted}
    accessibilityLabel="Display name" autoCapitalize="words" maxLength={80}
    value={name} editable={!busy} onChangeText={setName}/>
   <Button label="Save profile" disabled={busy} onPress={()=>void saveProfile()}/>
   <Button label="Cancel" disabled={busy} onPress={()=>{setName(savedName);setEditing(false);setError('');}}/>
  </>:<Button label="Edit profile" onPress={()=>{setName(savedName);setEditing(true);setError('');}}/>}
  {!!error&&<Text style={S.muted} accessibilityLiveRegion="polite">{error}</Text>}
  <Button label={privacy?'Hide privacy & security':'Privacy & security'} onPress={()=>setPrivacy(v=>!v)}/>
  {privacy&&<View style={{gap:8}}>
   <Text style={S.heading}>Your account</Text>
   <Text style={S.body}>Your display name is stored with your signed-in account. It is not published to a member directory.</Text>
   <Text style={S.muted}>Journal entries use account-level access controls. They are not end-to-end encrypted. Avoid storing highly sensitive information.</Text>
   <Text style={S.body}>To change your password, sign out and use Forgot password? to receive a recovery code.</Text>
   <Text style={S.muted}>You can delete individual journal entries below.</Text>
  </View>}
 </View>;
}

export function Account(){const {session,signIn,signOut}=useAuth();const dispatch=useDispatch();const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);const [entries,setEntries]=useState<Entry[]>([]);const [recovering,setRecovering]=useState(false);const [kind,setKind]=useState('study');const [title,setTitle]=useState('');const [body,setBody]=useState('');
 useEffect(()=>{let alive=true;setEntries([]);setTitle('');setBody('');if(session)api('/rest/v1/sanctuary_entries?select=*&order=created_at.desc','GET',undefined,session.access_token).then(x=>{if(alive)setEntries(x);}).catch(e=>{if(alive)setMsg(String(e));});return()=>{alive=false;};},[session]);
 async function login(register:boolean){if(!email.trim()||password.length<8){setMsg('Enter an email and a password of at least 8 characters.');return;}setBusy(true);try{setMsg(await signIn(email.trim(),password,register));setPassword('');dispatch(clearChat());}catch(e){setMsg(String(e));}finally{setBusy(false);}}
 async function save(){if(!session||!title.trim())return;setBusy(true);try{const x=await api('/rest/v1/sanctuary_entries','POST',{kind,title:title.trim(),body},session.access_token);setEntries(old=>[x[0],...old]);setTitle('');setBody('');setMsg('Saved.');}catch(e){setMsg(String(e));}finally{setBusy(false);}}
 return <Page><AppearancePicker/><Text style={S.title}>My Sanctuary</Text>{!session&&recovering?
 <PasswordRecovery initialEmail={email}
 onClose={()=>setRecovering(false)}
 onDone={()=>{setRecovering(false);setPassword('');setMsg('Password updated. Sign in with your new password.');}}/>
 :!session?<><Text style={S.body}>Create your personal account for private study notes, prayer and encounter journals, bookmarks and progress.</Text><TextInput style={S.input} placeholder="Email" placeholderTextColor={p.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/><TextInput style={S.input} placeholder="Password" placeholderTextColor={p.muted} secureTextEntry value={password} onChangeText={setPassword}/><Button label="Sign in" disabled={busy||!configured} onPress={()=>void login(false)}/><Button label="Forgot password?" disabled={busy||!configured} onPress={()=>{setMsg("");setPassword("");setRecovering(true);}}/><Button label="Create account" disabled={busy||!configured} onPress={()=>void login(true)}/>{!configured&&<Text style={S.muted}>Account service has not been configured.</Text>}</>:<><AccountProfile key={session.user.id} session={session}/><Text style={S.eyebrow}>PRIVATE JOURNAL</Text><Text style={S.muted}>Entries are stored in your account with database access controls. Not end-to-end encrypted; avoid highly sensitive information.</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['study','prayer','encounter','bookmark'].map(x=><Pressable key={x} onPress={()=>setKind(x)} style={[S.chip,kind===x&&{borderColor:p.gold}]}><Text style={S.muted}>{x}</Text></Pressable>)}</View><TextInput style={S.input} placeholder="Title" placeholderTextColor={p.muted} value={title} onChangeText={setTitle} maxLength={200}/><TextInput style={[S.input,{minHeight:110}]} placeholder="Private reflection" placeholderTextColor={p.muted} value={body} onChangeText={setBody} multiline maxLength={20000}/><Button label="Save entry" disabled={busy||!title.trim()} onPress={()=>void save()}/>{entries.map(e=><View key={e.id} style={S.card}><Text style={S.eyebrow}>{e.kind}</Text><Text style={S.heading}>{e.title}</Text><Text style={S.body}>{e.body}</Text><Button label="Delete entry" disabled={busy} onPress={async()=>{setBusy(true);try{await api('/rest/v1/sanctuary_entries?id=eq.'+e.id,'DELETE',undefined,session.access_token);setEntries(old=>old.filter(x=>x.id!==e.id));}catch(err){setMsg(String(err));}finally{setBusy(false);}}}/></View>)}<Button label="Sign out" disabled={busy} onPress={()=>{dispatch(clearChat());setEntries([]);setMsg('');signOut();}}/></>}<Text style={S.muted}>{msg}</Text></Page>}
