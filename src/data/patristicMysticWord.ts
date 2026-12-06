// Short author excerpts checked against A House Not Made with Hands.epub.
// Father excerpts are from the bundled historical ANF/NPNF translations.
// Reflections, practices and prayers below are original editorial material.
export type DailyWord={title:string;bookQuote:string;chapter:string;father:{quote:string;author:string;reference:string;workId:string;page:number};why:string;practice:string;prayer:string};
const athanasius={quote:'For He was made man that we might be made God',author:'Athanasius',reference:'On the Incarnation, §54.3 (NPNF II)',workId:'athanasius-inc',page:16};
const irenaeus={quote:'For the glory of God is a living man; and the life of man consists in beholding God.',author:'Irenaeus',reference:'Against Heresies IV.20.7 (ANF I)',workId:'irenaeus-4',page:18};
const ignatius={quote:'breaking one and the same bread, which is the medicine of immortality',author:'Ignatius of Antioch',reference:'Letter to the Ephesians 20 (shorter recension, ANF I)',workId:'ignatius-eph',page:4};
export const dailyWords:DailyWord[]=[
 {title:'Become a Dwelling',bookQuote:'God made the human being to be His dwelling place, and He will not rest until He has one.',chapter:'The Boy at the Window',father:athanasius,why:'In Christ, communion with God is a gift. We share His life by grace, not by becoming divine in essence.',practice:'Spend a few minutes in quiet prayer. Remember that God calls you to communion with Himself.',prayer:'Lord Jesus Christ, make my heart a dwelling place of Your love.'},
 {title:'Receive the Breath',bookQuote:'Dust cannot breathe for itself. The breath has to be given.',chapter:'Dust and Breath',father:irenaeus,why:'Life is received from God, not possessed independently of Him. Gratitude opens our attention to the Giver.',practice:'Before your next task, offer a brief prayer of thanksgiving for the life you have received.',prayer:'Holy Spirit, teach me to receive life with gratitude.'},
 {title:'Walk with God',bookQuote:'We were not made to run the world. We were made to walk with God in it.',chapter:'The Garden-Temple',father:irenaeus,why:'The life of faith is more than achieving results. It is a daily relationship with the living God.',practice:'Take an unhurried walk or sit quietly. Offer your concerns to God and attend to your neighbor with love.',prayer:'Father, teach me to walk with You in every ordinary moment.'},
 {title:'Made for Communion',bookQuote:'Every human being is a work of the whole Trinity.',chapter:'Dust and Breath',father:athanasius,why:'The Father creates through the Son in the Holy Spirit. Our dignity is received as creatures made in God’s image.',practice:'Treat someone you encounter today as a person made in God’s image, with patience and kindness.',prayer:'Father, Son and Holy Spirit, let Your love shape the way I see others.'},
 {title:'Become a Blessing',bookQuote:'The authority of a priest is the authority to bless.',chapter:'The Garden-Temple',father:ignatius,why:'Communion with Christ calls us to love and serve one another, not to seek power over others.',practice:'Encourage someone today, pray for them and offer a concrete act of kindness.',prayer:'Lord, let my words and actions become a blessing to others.'}
];
export function localDayKey(date:Date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function patristicMysticWord(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 return dailyWords[((day%dailyWords.length)+dailyWords.length)%dailyWords.length];
}

// Locate the actual excerpt in the installed edition, not a separate quote list.
export function findDailyWordTrack(book:import('./audiobook').Audiobook|null,word:DailyWord){
 const normalize=(s:string)=>s.replace(/\s+/g,' ').trim();
 const quote=normalize(word.bookQuote);
 if(!book||!quote)return undefined;
 return book.tracks.find(t=>normalize(t.text).includes(quote))?.id;
}
