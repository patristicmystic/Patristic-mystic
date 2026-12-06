export const wisdomFavoritesKey=(owner:string)=>'pm.wisdom.favorites.v1.'+owner;
export function parseWisdomFavorites(raw:string|null):string[]{
 if(!raw)return [];
 const rows:unknown=JSON.parse(raw);
 if(!Array.isArray(rows))throw Error('Invalid saved wisdom');
 return [...new Set(rows.filter((x):x is string=>typeof x==='string'&&x.length>0&&x.length<=1200))];
}
export function toggleWisdomFavorite(ids:string[],id:string){return ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];}
