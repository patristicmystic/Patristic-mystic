import type {Audiobook} from './audiobook';
import raw from './generated/book.json';
export const bundledBook=raw as unknown as Audiobook|null;
export let privateDeviceBook:Audiobook|null=null;
export function setPrivateDeviceBook(book:Audiobook){privateDeviceBook=book;}
export {bookAudio} from './generated/bookAudio';
export function isCompleteBook(book:Audiobook|null):book is Audiobook{
 return !!book&&!!book.cover&&book.tracks.length===36&&Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>book.tracks.some(t=>t.id===id&&t.text.length>1000))&&['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16'].every(id=>book.tracks.some(t=>t.id===id&&t.text.trim()))&&book.narrationTrackIds?.length===29;
}
export function narrativeIds(book:Audiobook){return book.narrationTrackIds||book.tracks.filter(t=>/^(chapter-|part-)/.test(t.id)||['section-2','section-3','section-4','section-10','section-11'].includes(t.id)).map(t=>t.id);}
