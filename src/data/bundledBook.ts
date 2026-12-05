import type {Audiobook} from './audiobook';
import raw from './generated/book.json';
export const bundledBook=raw as unknown as Audiobook|null;
export {bookAudio} from './generated/bookAudio';
export function isCompleteBook(book:Audiobook|null):book is Audiobook{
 return !!book&&Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>book.tracks.some(t=>t.id===id));
}
export function narrativeIds(book:Audiobook){return book.narrationTrackIds||book.tracks.filter(t=>/^(chapter-|part-)/.test(t.id)||['section-2','section-3','section-4','section-10','section-11'].includes(t.id)).map(t=>t.id);}
