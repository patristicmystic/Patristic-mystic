// Client-side defense in depth; database RLS remains the authorization boundary.
export type AccountJournalEntry={id:string;user_id:string;kind:string;title:string;body:string};
export function verifiedJournalRows(value:unknown,owner:string):AccountJournalEntry[]{
 if(!owner||!Array.isArray(value))throw Error('Invalid account journal response.');
 const ids=new Set<string>();
 for(const row of value){
  if(!row||row.user_id!==owner||typeof row.id!=='string'||!row.id||ids.has(row.id)||typeof row.kind!=='string'||typeof row.title!=='string'||typeof row.body!=='string')throw Error('Invalid account journal response.');
  ids.add(row.id);
 }
 return value;
}
export function verifiedJournalDeletion(value:unknown,owner:string,id:string):boolean{
 try{const rows=verifiedJournalRows(value,owner);return rows.length===1&&rows[0].id===id;}catch{return false;}
}
