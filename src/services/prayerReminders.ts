import type {ReminderTimes} from '../data/prayerReminders';
export async function reminderStatus():Promise<{supported:boolean;count:number;permitted:boolean}>{return {supported:false,count:0,permitted:false};}
export async function enablePrayerReminders(_times:ReminderTimes):Promise<number>{throw Error('System notifications are not available on this platform.');}
export async function disablePrayerReminders():Promise<void>{}
