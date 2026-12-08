export type BookQueueTrack = {
  id: string;
  title: string;
  source: number | string;
  storageKey: string;
};

// The next recorded section must be the next manuscript section in the listening order.
export function bookPlaybackQueue(
  order: readonly string[],
  selected: string,
  resolve: (id: string) => BookQueueTrack | undefined,
) {
  const start = order.indexOf(selected);
  if (start < 0) return [];
  const tracks: BookQueueTrack[] = [];
  for (let index = start; index < order.length; index++) {
    const track = resolve(order[index]);
    if (!track) break;
    tracks.push(track);
  }
  return tracks;
}

export function bookRecordingKey(owner: string, identity: string, localSource?: string) {
  return 'pm.book.recording.v3.' + owner + '.' + identity
    + (localSource ? '.' + localSource.split('/').pop() : '');
}

export function savedBookSeconds(raw: string | null, duration: number) {
  const seconds = Number(raw);
  return Number.isFinite(seconds) && seconds > 0 && seconds < duration - 0.5 ? seconds : 0;
}

type ResolvedRecording = { uri?: string; name?: string };
type MutableBookQueue = {
  currentIndex:number;
  trackCount:number;
  remove:(index:number)=>void;
  add:(source:ResolvedRecording)=>void;
};

export function updateBookQueue(
  player: MutableBookQueue,
  sources: readonly ResolvedRecording[],
  advance: boolean,
) {
  const {currentIndex,trackCount}=player;
  if(currentIndex<0||currentIndex>=trackCount)return;
  const limit=advance?sources.length:currentIndex+1;
  const additions=sources.slice(trackCount,limit);
  if(additions.some(source=>!source?.uri))throw Error('A queued recording is unavailable.');
  // Removing only upcoming items avoids rebuilding the active native item.
  for(let index=trackCount-1;index>=limit;index--)player.remove(index);
  for(const source of additions)player.add(source);
}

export const bookPlaybackRates:readonly number[]=[.75,1,1.25,1.5,1.75,2];
export type BookPlaybackPreferences={background:boolean;rate:number};

export function readBookPlaybackPreferences(raw:string|null):BookPlaybackPreferences{
  try{
    const value=raw===null?null:JSON.parse(raw);
    return {background:value?.background===true,rate:bookPlaybackRates.includes(value?.rate)?value.rate:1};
  }catch{
    return {background:false,rate:1};
  }
}
