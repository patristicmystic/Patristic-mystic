import type {Audiobook} from './audiobook';
import raw from './generated/book.json';
export const bundledBook=raw as unknown as Audiobook|null;
export let privateDeviceBook:Audiobook|null=null;
export function setPrivateDeviceBook(book:Audiobook){privateDeviceBook=book;}
import {bookAudio} from './generated/bookAudio';
export {bookAudio};
export {isCompleteBook} from './audiobook';
// The manuscript may include intentionally silent pages. Preserve the core listening
// sequence, adding any extra reviewed recordings in original manuscript order.
export function narrativeIds(book:Audiobook){
 const core=book.narrationTrackIds||book.tracks.filter(t=>/^(chapter-|part-)/.test(t.id)||['section-2','section-3','section-4','section-10','section-11'].includes(t.id)).map(t=>t.id);
 if(book!==bundledBook)return core;
 const included=new Set(core);
 return book.tracks.filter(t=>included.has(t.id)||bookAudio[t.id]!==undefined).map(t=>t.id);
}
