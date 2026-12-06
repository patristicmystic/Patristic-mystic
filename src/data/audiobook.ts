export type Track={id:string;title:string;text:string};
export type Audiobook={format:'pm-audiobook-v1';title:string;edition:string;cover?:string;narrationTrackIds?:string[];tracks:Track[]};
export function parseAudiobook(raw:string):Audiobook{
 if(raw.length>1500000)throw Error('Choose an audiobook file smaller than 1.5 MB.');
 const b=JSON.parse(raw);
 if(b?.format!=='pm-audiobook-v1'||typeof b.title!=='string'||!b.title.trim()||typeof b.edition!=='string'||!b.edition.trim()||!Array.isArray(b.tracks)||!b.tracks.length||b.tracks.length>150)throw Error('Choose a valid Patristic Mystic audiobook JSON file.');
 if(b.cover!==undefined&&(typeof b.cover!=='string'||b.cover.length>1000000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(b.cover)))throw Error('Invalid book cover.');
 const ids=new Set<string>();let length=0;
 for(const t of b.tracks){if(!t||typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.title!=='string'||!t.title.trim()||typeof t.text!=='string'||!t.text.trim())throw Error('The audiobook contains an invalid chapter.');ids.add(t.id);length+=t.text.length;}
 if(length>1200000)throw Error('The audiobook is too large.');
 if(b.narrationTrackIds!==undefined&&(!Array.isArray(b.narrationTrackIds)||new Set(b.narrationTrackIds).size!==b.narrationTrackIds.length||!b.narrationTrackIds.every((id:unknown)=>typeof id==='string'&&ids.has(id))))throw Error('Invalid narration contents.');
 return {format:'pm-audiobook-v1',title:b.title,edition:b.edition,...(b.cover?{cover:b.cover}:{}),...(b.narrationTrackIds?{narrationTrackIds:b.narrationTrackIds}:{}),tracks:b.tracks.map((t:Track)=>({id:t.id,title:t.title,text:t.text}))};
}
export function splitNarration(text:string,max=1200):string[]{
 if(!Number.isFinite(max)||max<1)throw Error('Invalid narration chunk size.');
 max=Math.floor(max);
 const chunks:string[]=[];let rest=text.trim();
 while(rest){let cut=rest.length<=max?rest.length:rest.lastIndexOf(' ',max);if(rest.length>max){const end=rest.slice(0,max).match(/.*[.!?](?=\s)/s);if(end&&end[0].length>max/2)cut=end[0].length;}if(cut<1)cut=Math.min(max,rest.length);chunks.push(rest.slice(0,cut));rest=rest.slice(cut).trimStart();}
 return chunks;
}

export function isCompleteBook(book:Audiobook|null):book is Audiobook{
 return !!book&&book.tracks.length===36&&Array.from({length:19},(_,i)=>'chapter-'+(i+1)).every(id=>book.tracks.some(t=>t.id===id&&t.text.length>1000))&&['title-page','section-1','section-2','section-3','section-4','part-1','part-2','part-3','part-4','part-5','section-10','section-11','section-12','section-13','section-14','section-15','section-16'].every(id=>book.tracks.some(t=>t.id===id&&t.text.trim()))&&book.narrationTrackIds?.length===29;
}

// Distinguish edited text even when an author reuses an edition label.
// Non-cryptographic storage identity only; not an authenticity or security hash.
export function narrationStorageIdentity(edition:string,track:Track):string{
 let a=2166136261,b=5381;
 for(let i=0;i<track.text.length;i++){const n=track.text.charCodeAt(i);a=Math.imul(a^n,16777619);b=(Math.imul(b,33)^n)>>>0;}
 return encodeURIComponent(edition)+'.'+encodeURIComponent(track.id)+'.'+track.text.length+'.'+(a>>>0).toString(16)+'.'+b.toString(16);
}
