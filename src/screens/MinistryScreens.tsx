import {AppearancePicker,DashboardWidgets} from '../theme/Appearance';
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
export const S=StyleSheet.create({page:{flex:1,backgroundColor:p.background},wrap:{padding:20,maxWidth:1100,width:'100%',alignSelf:'center',gap:14},title:{fontSize:32,fontWeight:'600',color:p.gold,fontFamily:'serif'},eyebrow:{color:p.gold,fontSize:12,letterSpacing:2},body:{color:p.text,fontSize:16,lineHeight:24},muted:{color:p.muted,fontSize:14,lineHeight:21},card:{backgroundColor:'rgba(219,190,135,0.065)',borderColor:'rgba(219,190,135,0.24)',borderWidth:1,borderRadius:28,padding:24,gap:9,shadowColor:"#000",shadowOpacity:.32,shadowRadius:22,shadowOffset:{width:0,height:6},elevation:2},button:{backgroundColor:p.gold,borderRadius:18,padding:15,alignItems:'center'},buttonText:{color:p.background,fontWeight:'700',fontSize:15},input:{backgroundColor:p.panel,color:p.text,borderColor:p.border,borderWidth:1,padding:12,borderRadius:9,fontSize:16},heading:{color:p.gold,fontSize:20,fontWeight:'600'}});
export function Page({children}:{children:React.ReactNode}){return <ScrollView style={S.page} contentContainerStyle={S.wrap} keyboardShouldPersistTaps="handled">{children}</ScrollView>}
export function Button({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[S.button,disabled&&{opacity:.5}]}><Text style={S.buttonText}>{label}</Text></Pressable>}
export function Card({title,body,onPress}:{title:string;body:string;onPress?:()=>void}){return <Pressable accessibilityRole={onPress?'button':undefined} disabled={!onPress} onPress={onPress} style={S.card}><Text style={S.heading}>{title}{onPress?'  ›':''}</Text><Text style={S.muted}>{body}</Text></Pressable>}
const lessons=[{title:'Sonship',description:'Adoption, inheritance and identity in Christ.',reading:'Romans 8:14–17; Galatians 4:4–7; John 1:12–13',reflection:'Christ is Son by nature; we receive adoption by grace. How does the Spirit bear witness to our adoption?'},{title:'Union with God',description:'Communion with the Father through the Son in the Holy Spirit.',reading:'John 17:20–26; 2 Peter 1:3–4; 2 Corinthians 3:18',reflection:'Participation in God’s life does not erase the Creator–creature distinction. What does transformation in Christ mean in practice?'},{title:'Church Fathers',description:'Read the ancient Christian witnesses in context.',reading:'Irenaeus, Against Heresies III.19.1; Athanasius, On the Incarnation 54.3; Ignatius, Ephesians 9',reflection:'Compare each author’s argument in context. How does incarnation shape Christian salvation?'},{title:'Living Spirit',description:'Prayer, spiritual gifts, hearing God and discernment.',reading:'1 Corinthians 12–14; 1 Thessalonians 5:19–22; 1 John 4:1',reflection:'Practice prayer and humility. Test impressions rather than treating them as automatically divine; seek wise counsel.'},{title:'Living Temple',description:'Humanity as dwelling place, priest and son.',reading:'Exodus 25:8; John 2:19–21; 1 Corinthians 3:16–17; 6:19–20',reflection:'Distinguish Christ as temple, the corporate Church as temple, and the body as temple in their respective contexts.'}];
export function SanctuaryHome({navigation}:any){const {width}=useWindowDimensions();const wide=width>=760;const now=new Date();const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);const daily=wisdom[day%wisdom.length];return <Page><View style={{alignItems:'center',gap:9,paddingVertical:18}}><Image source={logo} style={{width:76,height:76,borderRadius:22}} accessibilityLabel="Torn Veil Ministries gold door"/><Text style={S.eyebrow}>TORN VEIL MINISTRIES</Text><Text style={[S.title,{textAlign:'center'}]}>Patristic Mystic</Text><Text style={S.muted}>Face to Face with God</Text></View><Image source={banner} resizeMode="cover" style={{width:"100%",height:145,borderRadius:28}} accessibilityLabel="Torn Veil Ministries official YouTube banner"/><AppearancePicker/><DashboardWidgets navigation={navigation}/><Pressable accessibilityRole="button" onPress={()=>navigation.navigate("BookCompanion")} style={[S.card,{borderColor:p.gold}]}><Text style={S.eyebrow}>DAILY WISDOM · FROM ADAM TO CHRIST</Text><Text style={[S.title,{fontSize:25}]}>“{daily.quote}”</Text><Text style={S.muted}>Alberto Carlesimo · A House Not Made With Hands · {daily.chapter}, p. {daily.page}</Text><Text style={S.eyebrow}>EXPLORE THE BOOK  ›</Text></Pressable><Text style={[S.eyebrow,{marginTop:14}]}>EXPLORE THE MYSTERY</Text><View style={{flexDirection:wide?"row":"column",flexWrap:"wrap",gap:12}}>{lessons.slice(0,3).map(x=><View key={x.title} style={{width:wide?"48%":"100%"}}><Card key={x.title} title={x.title} body={x.description} onPress={()=>navigation.navigate('Academy',{pillar:x.title})}/></View>)}</View><Card title="My Sanctuary" body="Prayer journals, encounters and personal reflections" onPress={()=>navigation.navigate("PersonalSanctuary")}/><Card title="Sacred Scriptures" body="English and Greek Scripture library" onPress={()=>navigation.navigate("BibleLibrary")}/><Card title="From Adam to Christ" body="A 19-chapter companion to your book" onPress={()=>navigation.navigate('BookCompanion')}/><Card title="Sacred Spaces" body="Explore Eden, the Tabernacle, the Jewish Temple and Christian sanctuary" onPress={()=>navigation.navigate("SacredSpaces")}/><Card title="The Living Temple" body="Humanity as God’s dwelling, priest and son" onPress={()=>navigation.navigate('Academy',{pillar:'Living Temple'})}/><Card title="The Journey" body="Ten guided lessons across the five study paths" onPress={()=>navigation.navigate('Journey',{id:undefined})}/><Card title="Mystic Academy" body="Explore all five starter study paths" onPress={()=>navigation.navigate('Academy',{pillar:null})}/><Card title="Teaching Vault" body="Curated ministry teachings and Scripture connections" onPress={()=>navigation.navigate('Teachings')}/><Card title="Living Spirit" body="Prayer, spiritual gifts and discernment" onPress={()=>navigation.navigate('Academy',{pillar:'Living Spirit'})}/><Card title="My Sanctuary" body="Your account, journals and study notes" onPress={()=>navigation.navigate('AccountTab')}/><Card title="Research Library" body="Scripture, Greek vocabulary and patristic connections" onPress={()=>navigation.navigate('Research')}/><Card title="Saved Research" body="Your personal research bookmarks" onPress={()=>navigation.navigate('Bookmarks')}/><Card title="Ministry Studio" body="Authorized administrators only" onPress={()=>navigation.navigate('Admin')}/><Card title="Search" body="Search the bundled library" onPress={()=>navigation.navigate("Search")}/><Card title="Daily resources" body="Calendar, Scripture and prayer" onPress={()=>navigation.navigate('Daily')}/><Card title="Patristic Mystic Shop" body="Books and ministry apparel" onPress={()=>navigation.navigate('Shop')}/></Page>}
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

export function Teachings({navigation}:any){const [items,setItems]=useState<Teaching[]>([]);const [filter,setFilter]=useState('All');const [status,setStatus]=useState('');useEffect(()=>{if(!configured){setStatus('Explore the study collections below. The individually curated video catalog is awaiting configuration.');return;}let alive=true;setStatus('Loading…');api('/rest/v1/teachings?select=*&published=eq.true&order=featured.desc').then(x=>{if(alive){setItems(x);setStatus(x.length?'':'No published teachings yet.');}}).catch(e=>{if(alive)setStatus(String(e));});return()=>{alive=false;};},[]);return <Page><Text style={S.title}>Teaching Vault</Text><Text style={S.muted}>The ministry’s selected teachings, organized around its theological pillars.</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['All',...ministryCollections.map(x=>x.title)].map(x=><Pressable key={x} onPress={()=>setFilter(x)} style={[S.card,filter===x&&{borderColor:p.gold}]}><Text style={S.muted}>{x}</Text></Pressable>)}</View>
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
export function Account(){const {session,signIn,signOut}=useAuth();const dispatch=useDispatch();const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [msg,setMsg]=useState('');const [busy,setBusy]=useState(false);const [entries,setEntries]=useState<Entry[]>([]);const [kind,setKind]=useState('study');const [title,setTitle]=useState('');const [body,setBody]=useState('');
 useEffect(()=>{let alive=true;setEntries([]);setTitle('');setBody('');if(session)api('/rest/v1/sanctuary_entries?select=*&order=created_at.desc','GET',undefined,session.access_token).then(x=>{if(alive)setEntries(x);}).catch(e=>{if(alive)setMsg(String(e));});return()=>{alive=false;};},[session]);
 async function login(register:boolean){if(!email.trim()||password.length<8){setMsg('Enter an email and a password of at least 8 characters.');return;}setBusy(true);try{setMsg(await signIn(email.trim(),password,register));setPassword('');dispatch(clearChat());}catch(e){setMsg(String(e));}finally{setBusy(false);}}
 async function save(){if(!session||!title.trim())return;setBusy(true);try{const x=await api('/rest/v1/sanctuary_entries','POST',{kind,title:title.trim(),body},session.access_token);setEntries(old=>[x[0],...old]);setTitle('');setBody('');setMsg('Saved.');}catch(e){setMsg(String(e));}finally{setBusy(false);}}
 return <Page><AppearancePicker/><Text style={S.title}>My Sanctuary</Text>{!session?<><Text style={S.body}>Create your personal account for private study notes, prayer and encounter journals, bookmarks and progress.</Text><TextInput style={S.input} placeholder="Email" placeholderTextColor={p.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/><TextInput style={S.input} placeholder="Password" placeholderTextColor={p.muted} secureTextEntry value={password} onChangeText={setPassword}/><Button label="Sign in" disabled={busy||!configured} onPress={()=>void login(false)}/><Button label="Create account" disabled={busy||!configured} onPress={()=>void login(true)}/>{!configured&&<Text style={S.muted}>Account service has not been configured.</Text>}</>:<><Text style={S.body}>{session.user.email}</Text><Text style={S.muted}>Entries are stored in your account with database access controls. Not end-to-end encrypted; avoid highly sensitive information.</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{['study','prayer','encounter','bookmark'].map(x=><Pressable key={x} onPress={()=>setKind(x)} style={[S.card,kind===x&&{borderColor:p.gold}]}><Text style={S.muted}>{x}</Text></Pressable>)}</View><TextInput style={S.input} placeholder="Title" placeholderTextColor={p.muted} value={title} onChangeText={setTitle} maxLength={200}/><TextInput style={[S.input,{minHeight:110}]} placeholder="Private reflection" placeholderTextColor={p.muted} value={body} onChangeText={setBody} multiline maxLength={20000}/><Button label="Save entry" disabled={busy||!title.trim()} onPress={()=>void save()}/>{entries.map(e=><View key={e.id} style={S.card}><Text style={S.eyebrow}>{e.kind}</Text><Text style={S.heading}>{e.title}</Text><Text style={S.body}>{e.body}</Text><Button label="Delete entry" disabled={busy} onPress={async()=>{setBusy(true);try{await api('/rest/v1/sanctuary_entries?id=eq.'+e.id,'DELETE',undefined,session.access_token);setEntries(old=>old.filter(x=>x.id!==e.id));}catch(err){setMsg(String(err));}finally{setBusy(false);}}}/></View>)}<Button label="Sign out" disabled={busy} onPress={()=>{dispatch(clearChat());setEntries([]);setMsg('');signOut();}}/></>}<Text style={S.muted}>{msg}</Text></Page>}
