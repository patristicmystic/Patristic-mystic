import type {Audiobook} from './audiobook';
import raw from './generated/book.json';
export const bundledBook=raw as unknown as Audiobook|null;
export let privateDeviceBook:Audiobook|null=null;
export function setPrivateDeviceBook(book:Audiobook){privateDeviceBook=book;}
import {bookAudio} from './generated/bookAudio';
export {bookAudio};
export {isCompleteBook} from './audiobook';
export function narrativeIds(book:Audiobook){if(book===bundledBook&&book.tracks.every(t=>bookAudio[t.id]!==undefined))return book.tracks.map(t=>t.id);return book.narrationTrackIds||book.tracks.filter(t=>/^(chapter-|part-)/.test(t.id)||['section-2','section-3','section-4','section-10','section-11'].includes(t.id)).map(t=>t.id);}
