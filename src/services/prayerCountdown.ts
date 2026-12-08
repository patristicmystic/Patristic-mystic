export function prayerSecondsRemaining(deadline:number,now:number){
 return Math.max(0,Math.ceil((deadline-now)/1000));
}
