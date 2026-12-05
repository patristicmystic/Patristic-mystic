type Section={id:string;title:string;text:string};
export function findBookSections(tracks:Section[],query:string){
 const q=query.trim().replace(/\s+/g,' ').toLocaleLowerCase();
 if(q.length<2)return [];
 const hits:{id:string;title:string;excerpt:string;count:number}[]=[];
 for(const t of tracks){const flat=t.text.replace(/\s+/g,' ');const lower=flat.toLocaleLowerCase();const at=lower.indexOf(q);const title=t.title.toLocaleLowerCase().includes(q);
 if(at<0&&!title)continue;let count=0,pos=0;while((pos=lower.indexOf(q,pos))>=0){count++;pos+=q.length;}
 const start=at<0?0:Math.max(0,at-65),end=at<0?Math.min(180,flat.length):Math.min(flat.length,at+q.length+105);
 hits.push({id:t.id,title:t.title,excerpt:(start?'…':'')+flat.slice(start,end).trim()+(end<flat.length?'…':''),count});
 }return hits;
}
