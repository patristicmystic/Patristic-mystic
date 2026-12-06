type Section={id:string;title:string;text:string};
type IndexedSection={text:string;title:string;flat:string;lower:string;lowerTitle:string};
const index=new WeakMap<Section,IndexedSection>();
function indexed(t:Section){
 const existing=index.get(t);
 if(existing&&existing.text===t.text&&existing.title===t.title)return existing;
 const flat=t.text.replace(/\s+/g,' '),entry={text:t.text,title:t.title,flat,lower:flat.toLocaleLowerCase(),lowerTitle:t.title.toLocaleLowerCase()};
 index.set(t,entry);return entry;
}
export function findBookSections(tracks:Section[],query:string){
 const q=query.trim().replace(/\s+/g,' ').toLocaleLowerCase();
 if(q.length<2)return [];
 const hits:{id:string;title:string;excerpt:string;count:number}[]=[];
 for(const t of tracks){const {flat,lower,lowerTitle}=indexed(t);const at=lower.indexOf(q);const title=lowerTitle.includes(q);
 if(at<0&&!title)continue;let count=0,pos=0;while((pos=lower.indexOf(q,pos))>=0){count++;pos+=q.length;}
 const start=at<0?0:Math.max(0,at-65),end=at<0?Math.min(180,flat.length):Math.min(flat.length,at+q.length+105);
 hits.push({id:t.id,title:t.title,excerpt:(start?'…':'')+flat.slice(start,end).trim()+(end<flat.length?'…':''),count});
 }return hits;
}
