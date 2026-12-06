// Original replica photographs, displayed unmodified and credited on screen.
export type StationView={uri:string;file:string;credit:string;kind:string;license?:string;caption:string};
const timna=(path:string,file:string,caption:string):StationView=>({uri:'https://upload.wikimedia.org/wikipedia/commons/'+path+'/'+file, file,credit:'Ori229 · Timna Tabernacle replica, 2009 · CC BY-SA 3.0',kind:'Modern replica photograph',license:'https://creativecommons.org/licenses/by-sa/3.0/',caption});
const holy=timna('2/20','Timna_Tabernacle_3.jpg','View inside the modern replica; figures and furnishings are modern interpretive displays.');
const views:Record<string,StationView>={
 'Entrance':timna('4/4a','Timna_Tabernacle_1.jpg','Entrance to the replica tent itself, not the outer courtyard gate.'),
 'Menorah':holy,
 'Bread of the Presence':timna('c/c1','Timna_Tabernacle_Table_of_Showbread.jpg','The replica table with two groups of bread.'),
 'Altar of incense':timna('2/25','Timna_Tabernacle_Incense_altar.jpg','Replica golden altar before the curtain.'),
 'Veil':holy,
 'Ark of the Covenant':timna('2/28','Timna_Tabernacle_inside_Ark_of_the_Covenant.jpg','A modern interpretive display of the ark contents, not the original ark.')
};
export function stationView(space:number,station:string):StationView|undefined{return space===1&&Object.prototype.hasOwnProperty.call(views,station)?views[station]:undefined;}
