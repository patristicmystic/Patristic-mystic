import React from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';
export default class AppErrorBoundary extends React.Component<{children:React.ReactNode},{failed:boolean;attempt:number}>{
 state={failed:false,attempt:0};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error,info:React.ErrorInfo){if(__DEV__)console.error('Patristic Mystic render error',error.message,info.componentStack);}
 render(){if(this.state.failed)return <View style={styles.root}><Text style={styles.title}>Patristic Mystic</Text><Text style={styles.body}>This screen could not open. Your saved data has not been cleared.</Text><Pressable accessibilityRole="button" onPress={()=>this.setState(s=>({failed:false,attempt:s.attempt+1}))} style={styles.button}><Text style={styles.buttonText}>Try again</Text></Pressable></View>;return <React.Fragment key={this.state.attempt}>{this.props.children}</React.Fragment>;}
}
const styles=StyleSheet.create({root:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#101113',padding:30,gap:20},title:{fontSize:28,color:'#DFC18A',textAlign:'center'},body:{fontSize:16,lineHeight:24,color:'#F4F0E8',textAlign:'center'},button:{padding:16,borderRadius:24,backgroundColor:'#DFC18A'},buttonText:{color:'#101113',fontSize:16,fontWeight:'600'}});
