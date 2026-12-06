export const reminderSlots=['morning','noon','evening'] as const;
export type ReminderSlot=typeof reminderSlots[number];
export type ReminderTimes=Record<ReminderSlot,string>;
export const reminderTitles:Record<ReminderSlot,string>={morning:'Morning prayer',noon:'Midday prayer',evening:'Evening prayer'};
export function prayerReminderTimes(times:ReminderTimes){return reminderSlots.map(slot=>{const value=times[slot];if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('Use 24-hour HH:MM times.');const [hour,minute]=value.split(':').map(Number);return {slot,hour,minute,title:reminderTitles[slot]};});}
export const PRAYER_REMINDER_KIND='patristic-mystic-prayer-v1';
