import Constants,{ExecutionEnvironment} from 'expo-constants';
import {scriptureWidgetTimeline} from '../data/widgetTimeline';
let last='';
export async function refreshScriptureWidget():Promise<boolean>{
 if(Constants.executionEnvironment===ExecutionEnvironment.StoreClient)return false;
 const now=new Date(),key=[now.getFullYear(),now.getMonth(),now.getDate(),now.getTimezoneOffset()].join(':');if(key===last)return true;
 try{const {default:widget}=await import('../widgets/DailyScriptureWidget');await Promise.resolve(widget.updateTimeline(scriptureWidgetTimeline(now)));last=key;return true;}catch{return false;}
}
