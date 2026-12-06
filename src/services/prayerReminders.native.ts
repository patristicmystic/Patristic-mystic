import * as Notifications from 'expo-notifications';
import {Platform} from 'react-native';
import {PRAYER_REMINDER_KIND,prayerReminderTimes,type ReminderTimes} from '../data/prayerReminders';
const channel='prayer-reminders';
const own=async()=>(await Notifications.getAllScheduledNotificationsAsync()).filter(n=>n.content.data?.kind===PRAYER_REMINDER_KIND);
async function permitted(){const p=await Notifications.getPermissionsAsync();return p.granted||p.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL;}
export async function reminderStatus(){return {supported:true,count:(await own()).length,permitted:await permitted()};}
export async function disablePrayerReminders(){for(const n of await own())await Notifications.cancelScheduledNotificationAsync(n.identifier);}
export async function enablePrayerReminders(times:ReminderTimes){
 const slots=prayerReminderTimes(times);
 if(Platform.OS==='android')await Notifications.setNotificationChannelAsync(channel,{name:'Prayer reminders',importance:Notifications.AndroidImportance.DEFAULT});
 if(!await permitted())await Notifications.requestPermissionsAsync();
 if(!await permitted())throw Error('Notification permission was not granted. You can change this in system Settings.');
 // Only cancel our own generic reminders; do not touch other app notifications.
 await disablePrayerReminders();
 try{for(const s of slots)await Notifications.scheduleNotificationAsync({identifier:'pm-prayer-'+s.slot,content:{title:'Patristic Mystic · '+s.title,body:'Take an unhurried moment of prayer.',data:{kind:PRAYER_REMINDER_KIND},sound:false},trigger:{type:Notifications.SchedulableTriggerInputTypes.DAILY,hour:s.hour,minute:s.minute,...(Platform.OS==='android'?{channelId:channel}:{})}});}
 catch(e){await disablePrayerReminders().catch(()=>{});throw e;}
 const count=(await own()).length;if(count!==slots.length){await disablePrayerReminders();throw Error('The complete reminder schedule could not be confirmed.');}return count;
}
