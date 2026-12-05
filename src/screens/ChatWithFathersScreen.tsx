import {resolveFatherPortrait} from '../components/FatherPortraits';
import {openFatherWork} from '../data/FatherReading';
import {useState as useGalleryState} from 'react';
import FathersGallery,{FathersProfileFrame} from '../components/FathersGallery';
import { Linking, Alert } from 'react-native';
import profiles from '../data/fatherProfiles.json';
import React, { useState, useRef, useEffect } from 'react';
import {View,Text,TextInput,ScrollView,TouchableOpacity,KeyboardAvoidingView} from '@theme/Appearance';
import {StyleSheet,ActivityIndicator,Platform,Image} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../auth/Auth';
import type { RootState, AppDispatch } from '@store/index';
import { addMessage, clearThread, ChatMessage } from '@store/slices/chatSlice';
import {researchQuestion} from '../data/patristicResearch';

type Message = ChatMessage;
const EMPTY: Message[] = [];


const scriptureTargets: Record<string,[string,string]> = {
 'Romans 8':['ROM','8'],
 'Galatians 4':['GAL','4'],
 '2 Corinthians 3':['2CO','3'],
 'John 1':['JHN','1'],
 'John 15–17':['JHN','15'],
 'First John':['1JN','1'],
 'First Peter':['1PE','1'],
 'Second Peter':['2PE','1'],
 'The Annunciation':['LUK','1'],
 'The Incarnation':['LUK','2'],
 'Mary at Cana':['JHN','2']
};

function openStudyReading(navigation:any,title:string,url:string){
 if(!/biblegateway|bible\.com|biblehub/i.test(String(url))){
  return openFatherWork(navigation,title,url);
 }

 if(!url.includes('biblegateway.com')){
  void ((target:string)=>openFatherWork(navigation,'',target))(url).catch(
   ()=>Alert.alert('Unable to open reading')
  );
  return;
 }

 const target=scriptureTargets[title];

 if(!target){
  Alert.alert('Scripture reference unavailable');
  return;
 }

 const params={
  studyReference:{book:target[0],chapter:target[1]}
 };

 for(let n=navigation;n;n=n.getParent?.()){
  const names=n.getState?.()?.routeNames||[];

  if(names.includes('BibleLibrary')){
   n.navigate('BibleLibrary',params);
   return;
  }

  const home=names.includes('HomeTab')?'HomeTab':
   names.includes('Home')?'Home':null;

  if(home){
   n.navigate(home,{
    screen:'BibleLibrary',params
   });
   return;
  }
 }

 Alert.alert('Unable to open Scripture Library');
}

const readingLinks: Record<string,string[][]> = {"paul": [["Romans 8", "https://www.biblegateway.com/passage/?version=KJV&search=Romans+8"], ["Galatians 4", "https://www.biblegateway.com/passage/?version=KJV&search=Galatians+4"], ["2 Corinthians 3", "https://www.biblegateway.com/passage/?version=KJV&search=2+Corinthians+3"]], "john": [["John 1", "https://www.biblegateway.com/passage/?version=KJV&search=John+1"], ["John 15\u201317", "https://www.biblegateway.com/passage/?version=KJV&search=John+15-17"], ["First John", "https://www.biblegateway.com/passage/?version=KJV&search=1+John"]], "peter": [["First Peter", "https://www.biblegateway.com/passage/?version=KJV&search=1+Peter"], ["Second Peter", "https://www.biblegateway.com/passage/?version=KJV&search=2+Peter"]], "mary": [["The Annunciation", "https://www.biblegateway.com/passage/?version=KJV&search=Luke+1"], ["The Incarnation", "https://www.biblegateway.com/passage/?version=KJV&search=Luke+2"], ["Mary at Cana", "https://www.biblegateway.com/passage/?version=KJV&search=John+2"]], "ignatius": [["Letter to the Ephesians", "https://www.newadvent.org/fathers/0104.htm"]], "irenaeus": [["Against Heresies", "https://www.newadvent.org/fathers/0103.htm"], ["Union with God \u2014 Book V.1", "https://www.newadvent.org/fathers/0103501.htm"]], "athanasius": [["On the Incarnation", "https://www.newadvent.org/fathers/2802.htm"]], "basil": [["On the Holy Spirit", "https://www.newadvent.org/fathers/3203.htm"]], "gregory": [["The Life of Moses", "https://voicesofthefathers.org/library/life-of-moses"]], "cyril": [["Commentary on John", "https://adfonteslibrary.org/cyril"]], "isaac": [["Mystic Treatises", "https://www.atour.com/library/religion/20120113a.html"]], "ephrem": [["Hymns on Paradise \u2014 selections", "https://katholikon.org/ephrem-the-syrian/hymns-on-paradise"]], "maximus": [["Ambigua \u2014 edition reference", "https://books.google.com/books/about/On_Difficulties_in_the_Church_Fathers_Am.html?id=jDEZngEACAAJ"]], "chrysostom": [["Homilies on Romans", "https://www.newadvent.org/fathers/2102.htm"]]};
const historicalBackground: Record<string,string[]> = {"paul": ["First century", "Apostolic witness to Christ, adoption, resurrection and life in the Spirit."], "john": ["First century", "The Johannine tradition explores the Logos, divine life, love and abiding in Christ."], "peter": ["First century", "Apostolic witness to Christ, holiness, hope and faithful endurance."], "mary": ["First century", "Mother of Jesus and biblical witness to the incarnation and faithful discipleship."], "ignatius": ["Early second century", "Bishop of Antioch whose letters emphasize Christ, unity and martyrdom."], "irenaeus": ["Second century", "Bishop of Lyons who defended apostolic faith and humanity's restoration in Christ."], "athanasius": ["Fourth century", "Bishop of Alexandria and defender of the eternal divinity of the Son."], "basil": ["Fourth century", "Cappadocian theologian of the Holy Spirit, prayer and communal Christian life."], "gregory": ["Fourth century", "Cappadocian theologian of divine likeness and continual spiritual growth."], "cyril": ["Fifth century", "Alexandrian theologian of the incarnation and participation in Christ."], "isaac": ["Seventh century", "East Syriac ascetical writer known for prayer, contemplation and divine mercy."], "ephrem": ["Fourth century", "Syriac poet and theologian of Paradise, incarnation and sacred symbolism."], "maximus": ["Seventh century", "Theologian of the Logos, human freedom and participation in divine life."], "chrysostom": ["Fourth to fifth century", "Preacher and biblical interpreter known for his pastoral and ethical teaching."]};
const portraitSources: Record<string,string> = {"paul": "https://commons.wikimedia.org/wiki/File:Rublev_Saint_Paul.jpg", "mary": "https://commons.wikimedia.org/wiki/File:Virgin_of_Vladimir.jpg", "chrysostom": "https://commons.wikimedia.org/wiki/File:Johnchrysostom.jpg", "john": "https://commons.wikimedia.org/wiki/File:John_Evangelist.jpg", "peter": "https://commons.wikimedia.org/wiki/File:St_Peter_Icon_Sinai_7th_century.jpg", "ignatius": "https://commons.wikimedia.org/wiki/File:Ignatius_of_Antioch.jpg", "irenaeus": "https://commons.wikimedia.org/wiki/File:Saint_Irenaeus.jpg", "athanasius": "https://commons.wikimedia.org/wiki/File:Athanasius_I.jpg", "basil": "https://commons.wikimedia.org/wiki/File:Basil_of_Caesarea.jpg", "gregory": "https://commons.wikimedia.org/wiki/File:Gregory_of_Nyssa.jpg", "cyril": "https://commons.wikimedia.org/wiki/File:Cyril_of_Alexandria.jpg", "isaac": "https://commons.wikimedia.org/wiki/File:Isaac_Sirin.jpg", "ephrem": "https://commons.wikimedia.org/wiki/File:Ephrem.jpg", "maximus": "https://commons.wikimedia.org/wiki/File:Athonite_Fresco_Icon_of_Saint_Maximos_the_Confessor.jpg"};
const portraits: Record<string,number> = {paul: require("../../assets/images/fathers/paul.jpg"),john: require("../../assets/images/fathers/john.jpg"),peter: require("../../assets/images/fathers/peter.jpg"),mary: require("../../assets/images/fathers/mary.jpg"),irenaeus: require("../../assets/images/fathers/irenaeus.jpg"),athanasius: require("../../assets/images/fathers/athanasius.jpg"),basil: require("../../assets/images/fathers/basil.jpg"),gregory: require("../../assets/images/fathers/gregory.jpg"),chrysostom: require("../../assets/images/fathers/chrysostom.jpg")};
const studyLibrary: Record<string,string[]> = {
  paul: ["Sonship and adoption","Romans 8; Galatians 4; 2 Corinthians 3"],
  john: ["Abiding and divine life","John 1; John 15–17; 1 John"],
  peter: ["Holiness and participation","1 Peter; 2 Peter"],
  mary: ["Incarnation and discipleship","Luke 1–2; John 2; John 19"],
  ignatius: ["Unity and incarnation","Letters to the Ephesians and Smyrnaeans"],
  irenaeus: ["Recapitulation and restoration","Against Heresies, Books III–V"],
  athanasius: ["Incarnation and theosis","On the Incarnation"],
  basil: ["Life in the Holy Spirit","On the Holy Spirit"],
  gregory: ["Growth into divine likeness","The Life of Moses"],
  cyril: ["Union with Christ","Commentary on John"],
  isaac: ["Mercy and contemplation","Ascetical Homilies"],
  ephrem: ["Paradise and sacred symbolism","Hymns on Paradise"],
  maximus: ["The Logos and participation","Ambigua"],
  chrysostom: ["Scripture and spiritual formation","Homilies on Romans"]
};


export default function ChatWithFathersScreen({navigation}:any) {
 const [showFatherGallery,setShowFatherGallery]=useGalleryState(true);

  const dispatch = useDispatch<AppDispatch>();
  const {session}=useAuth();
  const sessionRef=useRef(session);
  sessionRef.current=session;
  const [profile,setProfile]=useState('paul');
  const [errorText,setErrorText]=useState('');
  const thread = `${session?.user.id ?? "guest"}:${profile}`;
  const storedMessages = useSelector((state: RootState) => session ? state.chat.threads[thread] ?? EMPTY : EMPTY);
  const [guestThreads,setGuestThreads]=useState<Record<string,Message[]>>({});
  const [latest,setLatest]=useState<ReturnType<typeof researchQuestion>|null>(null);
  const messages=session?storedMessages:guestThreads[profile]??EMPTY;
  useEffect(()=>{setLatest(null);setGuestThreads({});},[session?.user.id]);
  useEffect(()=>{setLatest(null);},[profile]);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;}},[]);
  useEffect(()=>{setInputText("");setErrorText("");},[session?.user.id]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || inFlight.current) return;
    inFlight.current=true;
    const token=session?.access_token; setErrorText('');

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date().toISOString(),
    };

    // Commit the exchange only after a successful response. Failed drafts remain editable.
    setLoading(true);

    try {
      const result=researchQuestion(userMessage.content,profile);
      const text=[
       'Source-based research (offline; not an AI impersonation).',
       result.verses.length?'SCRIPTURE\n'+result.verses.map(v=>v.label+' ('+v.edition+')\n'+v.text).join('\n\n'):'No matching Scripture found in the installed index.',
       result.excerpts.length?'ANCIENT CHRISTIAN WRITINGS\n'+result.excerpts.map(x=>x.author+' — '+x.title+'\n'+x.edition+' · app reading page '+(x.page+1)+'\n'+x.text+'\nEdition source: '+x.source).join('\n\n'):'No matching ancient-text excerpt found. Try a more specific term or verse.',
       'Matches are selected by topic and wording; they are not necessarily direct commentaries on each verse. Read the surrounding context.'
      ].join('\n\n');
      const response={text,sources:'Installed Scripture and Ancient Library'};

      // Add father's response
      const fatherMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'father',
        content: response.text,
        timestamp: new Date().toISOString(),
        source: response.sources,
      };

      if(mounted.current && sessionRef.current?.access_token===token) {
        if(session){dispatch(addMessage({thread,message:userMessage}));dispatch(addMessage({thread,message:fatherMessage}));}
        else setGuestThreads(old=>({...old,[profile]:[...(old[profile]||[]),userMessage,fatherMessage]}));
        setLatest(result);
        setInputText("");
      }
    } catch (error) {
      if(mounted.current && sessionRef.current?.access_token===token) setErrorText(error instanceof Error ? error.message : 'Unable to answer.');
    } finally {
      inFlight.current=false;
      if(mounted.current) setLoading(false);
    }
  };

  const handleClearChat = () => {
    if(session)dispatch(clearThread(thread));else setGuestThreads(old=>({...old,[profile]:[]}));
    setLatest(null);
  };

  return showFatherGallery ? <FathersGallery profiles={profiles} portraits={portraits} onSelect={(id:string)=>{setProfile(id as any);setShowFatherGallery(false);}} /> : <FathersProfileFrame profiles={profiles} profile={profile} onBack={()=>setShowFatherGallery(true)}>{((
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Chat with the Fathers</Text>
        <Text style={styles.subtitle}>
          Scripture and ancient writings · offline source search
        </Text>
        {messages.length > 0 && (
          <TouchableOpacity disabled={loading} onPress={handleClearChat} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Clear this conversation</Text>
          </TouchableOpacity>
        )}
      </View>

      
      <Text style={{padding:10,color:'#dbb578'}}>Study perspective: {profiles.find(p=>p.id===profile)?.name} · source preference</Text>
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            

{resolveFatherPortrait(profile,profile,portraits) ? (
  <Image source={resolveFatherPortrait(profile,profile,portraits)}
    resizeMode="contain"
    style={{width:150,height:205,borderRadius:18,
      marginBottom:16,backgroundColor:'#24211d'}}/>
) : (
  <View style={{width:80,height:80,borderRadius:40,
    borderWidth:1,borderColor:'#dbb578',
    alignItems:'center',justifyContent:'center',marginBottom:16}}>
    <Text style={{fontSize:30,color:'#dbb578'}}>
      {profiles.find(p=>p.id===profile)?.name.charAt(0)}
    </Text>
  </View>
)}
<Text style={{color:'#c5a36a',letterSpacing:2,
marginBottom:14}}>
{historicalBackground[profile]?.[0]}
</Text>
{resolveFatherPortrait(profile,profile,portraits)&&(
 <TouchableOpacity accessibilityRole="link"
  onPress={()=>((target:string)=>openFatherWork(navigation,'',target))(portraitSources[profile]).catch(
   ()=>Alert.alert("Unable to open artwork source")
  )}>
  <Text style={{fontSize:12,color:'#c5a36a',
    marginBottom:12,textAlign:'center'}}>
   Traditional depiction · Artwork source ↗
  </Text>
 </TouchableOpacity>
)}

<Text style={{color:'#f0e4d1',fontSize:15,
lineHeight:23,textAlign:'center',marginBottom:18}}>
{historicalBackground[profile]?.[1]}
</Text>

<Text style={{fontSize:12,letterSpacing:3,
color:'#dbb578',marginBottom:12}}>
HISTORICAL STUDY
</Text>
<Text style={{fontSize:26,color:'#dbb578',
fontFamily:'Georgia',textAlign:'center'}}>
{profiles.find(p=>p.id===profile)?.name}
</Text>
<Text style={{fontSize:17,color:'#dbb578',
marginVertical:15,textAlign:'center'}}>
{studyLibrary[profile]?.[0]}
</Text>
<Text style={{color:'#f0e4d1',textAlign:'center',
lineHeight:24}}>
{profiles.find(p=>p.id===profile)?.style}
</Text>
<View style={{width:'100%',padding:20,
marginTop:24,borderRadius:22,borderWidth:1,
borderColor:'#534735',backgroundColor:'#24211d'}}>
<Text style={{color:'#dbb578',fontWeight:'600',
letterSpacing:2,marginBottom:12}}>
PRIMARY SOURCES
</Text>
<Text style={{color:'#f0e4d1',fontSize:16,lineHeight:25}}>
{studyLibrary[profile]?.[1]}
</Text>
{(readingLinks[profile] || []).map(([title,url])=>(
  <TouchableOpacity key={url}
    accessibilityRole="link"
    onPress={()=>openStudyReading(navigation,title,url)}
    style={{padding:15,marginTop:10,
      borderRadius:14,borderWidth:1,
      borderColor:'#534735',
      backgroundColor:'#302820'}}>
    <Text style={{color:'#dbb578',
      fontWeight:'600',fontSize:15}}>
      {title} ↗
    </Text>
    <Text style={{color:'#b8a88f',fontSize:12,
      marginTop:5}}>{url.includes('biblegateway.com')?'Read in Scripture Library':'Open external source'}</Text>
  </TouchableOpacity>
))}

</View>
<Text style={{color:'#b8a88f',marginTop:22,
textAlign:'center',lineHeight:22}}>
Explore these historical writings without an account.
Ask a question to search Scripture and authentic installed writings.
</Text>
</View>
        ) : (
          messages.map((msg, index) => (
            <View
              key={msg.id}
              style={[styles.messageWrapper, msg.role === 'user' && styles.userWrapper]}
            >
              <View
                style={[
                  styles.messageBubble,
                  msg.role === 'user' ? styles.userMessage : styles.fatherMessage,
                ]}
              >
                <Text style={[styles.messageText, msg.role === 'user' && styles.userText]}>
                  {msg.content}
                </Text>
                {msg.source && (
                  <Text style={styles.sourceText}>
                    {'\n'}— {msg.source}
                  </Text>
                )}
              </View>
            </View>
          ))
        )}
        {latest&&<View style={{padding:12,gap:10}}>
          {latest.verses.map(v=><TouchableOpacity key={v.label} accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'BibleLibrary',params:{studyReference:{edition:v.edition,book:v.book,chapter:v.chapter,verse:v.verse}}})}><Text style={{color:'#dbb578',paddingVertical:7}}>Read {v.label} in Bible ›</Text></TouchableOpacity>)}
          {latest.excerpts.map(x=><TouchableOpacity key={x.workId} accessibilityRole="button" onPress={()=>navigation.navigate('Home',{screen:'AncientLibrary',params:{workId:x.workId,readingPage:x.page,query:'',collection:'Christian'}})}><Text style={{color:'#dbb578',paddingVertical:7}}>{x.author} · {x.title} ›</Text></TouchableOpacity>)}
        </View>}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6B4423" />
            <Text style={styles.loadingText}>Researching your question…</Text>
          </View>
        )}
      </ScrollView>

      
      {!!errorText&&<Text style={{padding:12,color:'#eea49b'}}>{errorText}</Text>}
      {<View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ask about sonship, union or the Fathers..."
          placeholderTextColor="#999"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={2000}
          editable={!loading}
        />
        <TouchableOpacity
          style={[styles.sendButton, loading && styles.sendButtonDisabled]}
          onPress={handleSendMessage}
          disabled={loading || !inputText.trim()}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>}
    </KeyboardAvoidingView>
  ))}</FathersProfileFrame>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171410',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#29231d',
    borderBottomWidth: 1,
    borderBottomColor: '#E8DDD8',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f0e4d1',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#c4b49b',
    marginBottom: 8,
  },
  clearButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#FFE8E0',
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#C85A28',
    fontWeight: '600',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  emptyState: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f0e4d1',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 14,
    color: '#c4b49b',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  exampleLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B4423',
    marginTop: 12,
    marginBottom: 8,
  },
  example: {
    fontSize: 13,
    color: '#c4b49b',
    marginVertical: 4,
    lineHeight: 18,
  },
  messageWrapper: {
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  userWrapper: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '85%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  fatherMessage: {
    backgroundColor: '#302820',
    borderLeftWidth: 3,
    borderLeftColor: '#6B4423',
  },
  userMessage: {
    backgroundColor: '#423524',
    borderRightWidth: 3,
    borderRightColor: '#6B4423',
  },
  messageText: {
    fontSize: 14,
    color: '#f0e4d1',
    lineHeight: 20,
  },
  userText: {
    color: '#f0e4d1',
  },
  sourceText: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 6,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: '#c4b49b',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#29231d',
    borderTopWidth: 1,
    borderTopColor: '#E8DDD8',
    gap: 8,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#211d19',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E8DDD8',
    fontSize: 14,
    color: '#f0e4d1',
    maxHeight: 100,
  },
  sendButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#6B4423',
    borderRadius: 8,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#D4C4B9',
    opacity: 0.6,
  },
  sendButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
