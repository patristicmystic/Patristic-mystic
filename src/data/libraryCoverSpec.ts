// Cover art is an app-designed binding, not an original publication cover.
export type LibraryCoverSpec={background:string;ink:string;portrait?:'ignatius'|'irenaeus'|'athanasius'|'basil'|'chrysostom';monogram:string;label:string};
const authors:Record<string,LibraryCoverSpec>={
 'Clement of Rome':{background:'#354234',ink:'#E8D0A0',monogram:'CR',label:'Apostolic Fathers'},
 'Anonymous':{background:'#3D3932',ink:'#E9D2A2',monogram:'',label:'Early Christian writings'},
 'Polycarp':{background:'#53343A',ink:'#F0D4A4',monogram:'P',label:'Apostolic Fathers'},
 'Ignatius of Antioch':{background:'#493139',ink:'#EBD0A1',portrait:'ignatius',monogram:'IA',label:'Apostolic Fathers'},
 'Justin Martyr':{background:'#344659',ink:'#E7D0A2',monogram:'JM',label:'Early Christian writings'},
 'Irenaeus':{background:'#354534',ink:'#EAD19F',portrait:'irenaeus',monogram:'I',label:'Early Christian writings'},
 'Athanasius':{background:'#343D51',ink:'#EBD0A0',portrait:'athanasius',monogram:'A',label:'Patristic writings'},
 'Basil the Great':{background:'#4D3632',ink:'#F1D5A4',portrait:'basil',monogram:'B',label:'Patristic writings'},
 'Flavius Josephus':{background:'#604D32',ink:'#F4DCA9',monogram:'FJ',label:'Jewish historical writings'},
 'Philo of Alexandria':{background:'#52513B',ink:'#F1D8A3',monogram:'PA',label:'Jewish philosophical writings'},
 'Anonymous (Didache)':{background:'#3D3932',ink:'#E9D2A2',monogram:'',label:'Early Christian writings'},
 'John Chrysostom':{background:'#514031',ink:'#F2D8A9',portrait:'chrysostom',monogram:'JC',label:'Patristic writings'},
 'Gregory of Nyssa':{background:'#433A51',ink:'#E9D4AF',monogram:'GN',label:'Patristic writings'},
 'Cyril of Alexandria':{background:'#304841',ink:'#E8D2A4',monogram:'CA',label:'Patristic writings'},
 'Ephrem the Syrian':{background:'#4C3B31',ink:'#F0D8A5',monogram:'ES',label:'Syriac patristic writings'},
 'Isaac of Nineveh':{background:'#34473F',ink:'#EBD0A1',monogram:'IN',label:'Syriac patristic writings'},
 'Maximus the Confessor':{background:'#433A51',ink:'#E9D4AF',monogram:'MC',label:'Patristic writings'},
 'Cyril of Jerusalem (traditional attribution)':{background:'#483B4F',ink:'#E9D0A3',monogram:'CJ',label:'Patristic writings'}
};
export function libraryCoverSpec(author:string,collection?:string):LibraryCoverSpec{
 const name=author==='Clement of Rome (traditional attribution)'?'Clement of Rome':author;
 const spec=Object.prototype.hasOwnProperty.call(authors,name)?authors[name]:undefined;
 return spec||{background:collection==='Jewish'?'#604D32':'#3D3932',ink:'#EBD0A1',monogram:'',label:collection==='Jewish'?'Jewish writings':'Historical writings'};
}
