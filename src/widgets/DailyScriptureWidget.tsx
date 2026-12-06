import {Text,VStack} from '@expo/ui/swift-ui';
import {containerBackground,font,foregroundColor} from '@expo/ui/swift-ui/modifiers';
import {createWidget,type WidgetEnvironment} from 'expo-widgets';
export type ScriptureWidgetProps={label:string;verse:string;edition:string;day:string};
const DailyScriptureWidget=(props:ScriptureWidgetProps,environment:WidgetEnvironment)=>{
 'widget';
 const family=environment.widgetFamily;
 if(family==='accessoryInline')return <Text>{props.label||'Daily Scripture'}</Text>;
 if(family==='accessoryRectangular')return <VStack spacing={3} modifiers={[containerBackground('clear','widget')]}><Text modifiers={[font({size:12,weight:'semibold'})]}>PATRISTIC MYSTIC</Text><Text modifiers={[font({size:17,weight:'bold'})]}>{props.label||'Daily Scripture'}</Text><Text modifiers={[font({size:11})]}>{props.edition||'Open the app'}</Text></VStack>;
 const full=environment.widgetRenderingMode==='fullColor',dark=environment.colorScheme==='dark';
 const bg=dark?'#202318':'#F5EBD8',ink=dark?'#FFF5DF':'#2C281B',gold=dark?'#F4CB70':'#805015';
 const max=family==='systemSmall'?105:family==='systemMedium'?220:420;
 return <VStack spacing={8} modifiers={[containerBackground(full?bg:'clear','widget')]}><Text modifiers={[font({size:11,weight:'semibold'}),...(full?[foregroundColor(gold)]:[])]}>PATRISTIC MYSTIC</Text><Text modifiers={[font({size:family==='systemSmall'?19:23,weight:'bold'}),...(full?[foregroundColor(gold)]:[])]}>{props.label||'Daily Scripture'}</Text><Text modifiers={[font({size:family==='systemSmall'?13:16}),...(full?[foregroundColor(ink)]:[])]}>{props.verse&&props.verse.length<=max?props.verse:'Open the app to read Scripture.'}</Text>{!!props.edition&&<Text modifiers={[font({size:10}),...(full?[foregroundColor(gold)]:[])]}>{props.edition}</Text>}</VStack>;
};
export default createWidget('DailyScriptureWidget',DailyScriptureWidget,{label:'Daily Scripture',verse:'',edition:'',day:''});
