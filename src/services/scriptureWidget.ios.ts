import Constants,{ExecutionEnvironment} from 'expo-constants';
import {scriptureWidgetTimeline} from '../data/widgetTimeline';
let last='';
let queue:Promise<unknown>=Promise.resolve();
export function refreshScriptureWidget(force=false):Promise<boolean>{
 if(Constants.executionEnvironment===ExecutionEnvironment.StoreClient)return Promise.resolve(false);
 const operation=queue.then(async()=>{
  const now=new Date(),key=[now.getFullYear(),now.getMonth(),now.getDate(),now.getTimezoneOffset()].join(':');
  if(!force&&key===last)return true;
  try{
   const {default:widget}=await import('../widgets/DailyScriptureWidget');
   await Promise.resolve(widget.updateTimeline(scriptureWidgetTimeline(now)));
   last=key;return true;
  }catch{return false;}
 });
 queue=operation.catch(()=>{});
 return operation;
}
