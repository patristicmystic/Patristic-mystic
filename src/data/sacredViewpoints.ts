import type {SanctuaryEra} from '../components/holyPlaceHtml';
export type SacredViewpoint={action:string;label:string;note:string};
// These are camera positions in illustrative models, not archaeological coordinates.
const viewpoints:Record<SanctuaryEra,Record<string,SacredViewpoint>>={
 eden:{
 'Entrance':{action:'reset',label:'Garden entrance',note:'An illustrative entrance, not a known geographical location.'},
 'River':{action:'river',label:'River viewpoint',note:'The river is an artistic interpretation of Genesis.'},
 'Human vocation':{action:'garden',label:'Garden path',note:'Reflect on the human vocation to work and keep the garden.'},
 'Tree of life':{action:'tree',label:'Tree of life',note:'A symbolic rendering, not an identified tree.'}
 },
 tabernacle:{
 'Menorah':{action:'lamp',label:'Lampstand',note:'View the seven-branched lampstand from the central aisle.'},
 'Bread of the Presence':{action:'bread',label:'Bread table',note:'Two groups of six loaves represent Leviticus 24:5–9.'},
 'Altar of incense':{action:'incense',label:'Incense altar',note:'The altar stands before the inner veil.'},
 'Veil':{action:'veil',label:'Closed veil',note:'View the veil from the Holy Place, without entering the innermost sanctuary.'}
 },
 solomon:{
 'Holy place':{action:'reset',label:'Holy Place',note:'View the hall and its illustrative furnishings.'},
 'Holy of Holies':{action:'veil',label:'Closed inner doors',note:'View from the main hall; the inner chamber is not modeled.'}
 },
 herodian:{
 'Temple sanctuary':{action:'reset',label:'Holy Place',note:'View the sanctuary furnishings described by Josephus.'},
 'Holy of Holies':{action:'veil',label:'Closed inner veil',note:'View from the Holy Place; no Ark or inner chamber is modeled.'}
 },
 church:{
 'Nave':{action:'nave',label:'Nave',note:'A representative Christian worship space.'},
 'Royal Doors':{action:'doors',label:'Closed Royal Doors',note:'View from the nave, not inside the altar area.'}
 }
};
export function sacredViewpoint(era:SanctuaryEra,station:string):SacredViewpoint|undefined{
 const map=viewpoints[era];return map&&Object.prototype.hasOwnProperty.call(map,station)?map[station]:undefined;
}

export function sacredTour(era:SanctuaryEra){
 return Object.entries(viewpoints[era]).map(([station,view])=>({station,...view}));
}
