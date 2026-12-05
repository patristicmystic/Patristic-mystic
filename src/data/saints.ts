// src/data/saints.ts
// Selected saints and feasts from Eastern Christian tradition; not a complete or ecumenical calendar.

export interface Saint {
  id: string;
  name: string;
  era: 'apostle' | 'desert-father' | 'martyr' | 'theologian' | 'monk' | 'bishop' | 'other';
  biography: string;
  theosisConnection: string;
  julianDate: string;      // MM-DD
  gregorianDate: string;   // MM-DD; stored dates reflect Julian-calendar observance in the modern civil calendar; verify before use
  feastType: 'major' | 'minor' | 'saint' | 'secondary';
  color: string;
  scriptureReference?: string;
  patristicSources?: string[];
}

export const saints: Saint[] = [
  // JANUARY
  {
    id: 'circumcision-001',
    name: 'Circumcision of the Lord',
    era: 'other',
    biography: 'Christ assumes the Law of Moses on the eighth day after His birth, sanctifying human law through His submission.',
    theosisConnection: 'God assumes human flesh and submits to human customs, revealing that theosis begins with divine humility.',
    julianDate: '01-01',
    gregorianDate: '01-14',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 2:21',
    patristicSources: ['Athanasius', 'Irenaeus']
  },
  {
    id: 'antony-great-002',
    name: 'St. Anthony the Great',
    era: 'desert-father',
    biography: 'Father of Christian monasticism (251-356). Fled to the desert at age 20, establishing the ascetic life as path to theosis. Battled demons, revealed to disciples the cosmic nature of spiritual warfare.',
    theosisConnection: 'Through hesychia (inner stillness) and ascetic struggle, Anthony exemplified theotic transformation in the desert, teaching that the invisible battlefield is where deification occurs.',
    julianDate: '01-17',
    gregorianDate: '01-30',
    feastType: 'major',
    color: '#4a7c9e',
    scriptureReference: '1 Timothy 6:12',
    patristicSources: ['Athanasius', 'Desert Fathers']
  },
  {
    id: 'gregory-nazianzus-003',
    name: 'St. Gregory of Nazianzus',
    era: 'theologian',
    biography: 'Cappadocian Father (329-390). Defender of Nicene theology and Trinitarian doctrine. His Orations clarify the nature of God and humanity\'s union with the Trinity.',
    theosisConnection: 'Gregory taught that theosis is participation in the divine nature of the Trinity, making humanity sharers in God\'s eternal life through grace.',
    julianDate: '01-25',
    gregorianDate: '02-07',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: '2 Peter 1:4',
    patristicSources: ['Gregory of Nazianzus', 'Basil the Great']
  },
  {
    id: 'theophany-004',
    name: 'Theophany of Christ (Epiphany)',
    era: 'other',
    biography: 'Baptism of Christ in the Jordan River. The Trinity is revealed: Father speaks from heaven, Spirit descends as dove, Son is baptized. Divine manifestation to the world.',
    theosisConnection: 'At Christ\'s baptism, humanity is sanctified and the path to theosis is opened. His submission to baptism shows that deification begins with humility before God\'s will.',
    julianDate: '01-06',
    gregorianDate: '01-19',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Matthew 3:16-17',
    patristicSources: ['Gregory of Nyssa', 'John Chrysostom']
  },
  
  // FEBRUARY
  {
    id: 'candlemas-005',
    name: 'Candlemas (Purification of the Theotokos)',
    era: 'other',
    biography: 'Mary and Joseph present the infant Jesus in the Temple. Simeon recognizes Him as the promised Messiah. The eternal God enters the human temple.',
    theosisConnection: 'God dwells in the temple of Mary\'s womb and the temple of human hearts. Through theosis, believers become living temples of the indwelling Christ.',
    julianDate: '02-02',
    gregorianDate: '02-15',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 2:22-32',
    patristicSources: ['Cyril of Jerusalem', 'Maximus the Confessor']
  },
  {
    id: 'polycarp-006',
    name: 'St. Polycarp of Smyrna',
    era: 'martyr',
    biography: 'Disciple of St. John the Beloved (69-155). Bishop of Smyrna. Martyred by fire, praying for his persecutors. Bridge figure between apostolic and patristic ages.',
    theosisConnection: 'Polycarp\'s martyrdom manifests theosis—his joy in death reveals union with Christ who conquers mortality through love.',
    julianDate: '02-23',
    gregorianDate: '03-08',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Revelation 2:10',
    patristicSources: ['Ignatius of Antioch', 'Eusebius']
  },

  // MARCH
  {
    id: 'annunciation-007',
    name: 'Annunciation of the Theotokos',
    era: 'other',
    biography: 'Angel Gabriel announces to Mary that she will conceive and bear the Son of God. Mary\'s fiat ("Let it be done") opens the way for Incarnation.',
    theosisConnection: 'Mary\'s willing submission to God\'s will shows how theosis begins—through surrender of self-will to divine will, making space for God to dwell within.',
    julianDate: '03-25',
    gregorianDate: '04-07',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 1:26-38',
    patristicSources: ['Irenaeus', 'Athanasius']
  },
  {
    id: 'mary-egypt-008',
    name: 'St. Mary of Egypt',
    era: 'desert-father',
    biography: 'Penitent ascete (5th century). Lived 47 years in Egyptian desert in radical repentance after life of sin. Through extreme askesis, achieved theotic transformation.',
    theosisConnection: 'Mary\'s journey from deepest sin to radical theosis demonstrates that deification is available to all who repent—no one is beyond God\'s restorative grace.',
    julianDate: '04-01',
    gregorianDate: '04-14',
    feastType: 'saint',
    color: '#4a7c9e',
    scriptureReference: 'Luke 7:47-50',
    patristicSources: ['Sophronius of Jerusalem', 'Desert Fathers']
  },

  // APRIL
  {
    id: 'george-009',
    name: 'St. George the Great Martyr',
    era: 'martyr',
    biography: 'Military saint (traditionally 303 CE). Resisted Emperor Diocletian\'s pagan edicts. Known as dragon-slayer, symbolizing victory of Christ over demonic forces.',
    theosisConnection: 'George\'s martyrdom reveals theosis as spiritual warfare—the soul\'s triumph over passions (logismoi) through union with Christ.',
    julianDate: '04-23',
    gregorianDate: '05-06',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Revelation 12:7-12',
    patristicSources: ['Eusebius of Caesarea']
  },

  // MAY
  {
    id: 'holy-cross-010',
    name: 'Finding of the Holy Cross',
    era: 'other',
    biography: 'St. Helen (mother of Constantine) discovers the True Cross of Christ\'s crucifixion. The instrument of redemption revealed and venerated.',
    theosisConnection: 'The Cross is the axis of theosis—Christ\'s voluntary death on it opens the way for humanity to die to self and rise in His resurrection.',
    julianDate: '05-03',
    gregorianDate: '05-16',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: '1 Corinthians 1:18',
    patristicSources: ['Cyril of Jerusalem', 'John of Damascus']
  },
  {
    id: 'john-theologian-011',
    name: 'St. John the Theologian (Beloved Disciple)',
    era: 'apostle',
    biography: 'Youngest apostle, leaned on Christ\'s breast at Last Supper. Wrote Gospel of John, epistles, and Revelation. Lived to great age in Ephesus. High priest and theologian.',
    theosisConnection: 'John\'s Gospel is the supreme patristic text on theosis—revealing how union with Christ leads to deification of the believer.',
    julianDate: '05-08',
    gregorianDate: '05-21',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: 'John 1:1-18',
    patristicSources: ['John Behr', 'Origen']
  },
  {
    id: 'evagrius-012',
    name: 'St. Evagrius Ponticus',
    era: 'desert-father',
    biography: 'Desert theologian (345-399). Systematized mystical theology of prayer, logismoi (invasive thoughts), and hesychia. Disciple of Gregory of Nazianzus.',
    theosisConnection: 'Evagrius taught that theosis is achieved through purification of mind through watchfulness (nepsis) and combat with the eight passions.',
    julianDate: '05-14',
    gregorianDate: '05-27',
    feastType: 'saint',
    color: '#4a7c9e',
    scriptureReference: '1 Thessalonians 5:17',
    patristicSources: ['Evagrius Ponticus', 'Desert Fathers']
  },

  // JUNE
  {
    id: 'john-baptist-birth-013',
    name: 'Birth of St. John the Baptist',
    era: 'apostle',
    biography: 'Forerunner of Christ born to Zechariah and Elizabeth. Herald of redemption. His entire life prepared the way for Christ\'s coming.',
    theosisConnection: 'John exemplifies the preparatory ascetic life—emptying the self ("He must increase, I must decrease") so Christ can dwell within.',
    julianDate: '06-24',
    gregorianDate: '07-07',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 1:57-80',
    patristicSources: ['John Chrysostom']
  },
  {
    id: 'peter-paul-014',
    name: 'Sts. Peter & Paul, Apostles',
    era: 'apostle',
    biography: 'Foundational apostles. Peter: "rock of the Church." Paul: "Apostle to Gentiles." Both martyred in Rome. Leaders of the early Church and apostolic succession.',
    theosisConnection: 'Their apostolic mission of proclaiming theosis—that through Christ, humanity can become partakers of divine nature—continues in the Church.',
    julianDate: '06-29',
    gregorianDate: '07-12',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: '1 Corinthians 3:9',
    patristicSources: ['Clement of Rome', 'Ignatius']
  },

  // JULY
  {
    id: 'thomas-apostle-015',
    name: 'St. Thomas the Apostle',
    era: 'apostle',
    biography: 'Apostle who doubted Christ\'s resurrection until physical encounter. Brought Gospel to India. Union of faith and encounter in theosis.',
    theosisConnection: 'Thomas\'s journey from doubt to profound faith ("My Lord and my God") reveals how encountering the risen Christ leads to theotic union.',
    julianDate: '07-03',
    gregorianDate: '07-16',
    feastType: 'saint',
    color: '#2d5a2d',
    scriptureReference: 'John 20:24-28',
    patristicSources: ['John Chrysostom']
  },
  {
    id: 'james-greater-016',
    name: 'St. James the Greater, Apostle',
    era: 'apostle',
    biography: 'Son of Zebedee, brother of John. First apostolic martyr under Herod Agrippa (44 CE). Willingly shed blood for Christ.',
    theosisConnection: 'James\'s martyrdom manifests theosis—laying down his life in love reveals union with Christ who gave His life for all.',
    julianDate: '07-25',
    gregorianDate: '08-07',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Acts 12:1-2',
    patristicSources: ['Eusebius']
  },

  // AUGUST
  {
    id: 'transfiguration-017',
    name: 'Transfiguration of Christ',
    era: 'other',
    biography: 'Christ reveals His divine glory on Mount Tabor to Peter, James, and John. Moses and Elijah appear. Theophany of the God-man.',
    theosisConnection: 'The Transfiguration is preview of theosis—the transformation of matter by divine light, revealing humanity\'s capacity to become vessels of uncreated light.',
    julianDate: '08-06',
    gregorianDate: '08-19',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Matthew 17:1-8',
    patristicSources: ['Gregory of Nyssa', 'Gregory Palamas']
  },
  {
    id: 'dormition-018',
    name: 'Dormition (Assumption) of the Theotokos',
    era: 'other',
    biography: 'Mary\'s bodily assumption into heaven. Her death and resurrection prefigure resurrection of all flesh. Co-reigning with Christ.',
    theosisConnection: 'Mary\'s theosis is completed—her entire person (body and soul) is transformed and united with Christ in glory, showing the fullness of deification.',
    julianDate: '08-15',
    gregorianDate: '08-28',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 1:46-55',
    patristicSources: ['John of Damascus', 'Maximus']
  },

  // SEPTEMBER
  {
    id: 'indiction-019',
    name: 'Indiction (Ecclesiastical New Year)',
    era: 'other',
    biography: 'Beginning of the Orthodox Church calendar year. Day of renewal and liturgical recommitment.',
    theosisConnection: 'Each new liturgical year is opportunity for theotic renewal—beginning again the journey of transformation into Christ.',
    julianDate: '09-01',
    gregorianDate: '09-14',
    feastType: 'minor',
    color: '#7a5c4a',
    patristicSources: ['Liturgical Tradition']
  },
  {
    id: 'nativity-theotokos-020',
    name: 'Nativity of the Theotokos',
    era: 'other',
    biography: 'Birth of Mary, Mother of God. Preparation for Incarnation. One chosen from eternity to bear the eternal Word.',
    theosisConnection: 'Mary\'s birth sets stage for Incarnation—God becoming human so humans might become divine. Her willingness models theotic surrender.',
    julianDate: '09-08',
    gregorianDate: '09-21',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 1:26-27',
    patristicSources: ['Irenaeus', 'Athanasius']
  },
  {
    id: 'exaltation-cross-021',
    name: 'Exaltation of the Holy Cross',
    era: 'other',
    biography: 'Veneration and elevation of Christ\'s Cross. The instrument of redemption is honored as source of salvation.',
    theosisConnection: 'The Cross is lifted up as cosmic symbol of theosis—through Christ\'s voluntary death, resurrection, and exaltation, humanity is called to ascend into divine life.',
    julianDate: '09-14',
    gregorianDate: '09-27',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'John 3:14-15',
    patristicSources: ['Cyril of Jerusalem', 'John of Damascus']
  },

  // OCTOBER
  {
    id: 'luke-evangelist-022',
    name: 'St. Luke the Evangelist',
    era: 'apostle',
    biography: 'Physician, companion to Paul, Gospel writer. His Gospel emphasizes Christ\'s compassion and mercy to outcasts.',
    theosisConnection: 'Luke\'s Gospel reveals Christ\'s healing love—theosis as restoration of the whole person through divine compassion.',
    julianDate: '10-18',
    gregorianDate: '10-31',
    feastType: 'saint',
    color: '#7a5c4a',
    scriptureReference: 'Luke 4:18',
    patristicSources: ['Eusebius', 'Jerome']
  },

  // NOVEMBER
  {
    id: 'archangel-michael-023',
    name: 'Synaxis of Archangel Michael',
    era: 'other',
    biography: 'Celebration of Michael and all heavenly forces. Defender against Satan. God\'s justice and might.',
    theosisConnection: 'Michael\'s warfare against Satan shows the cosmic dimension of theosis—spiritual combat leading to union with divine victory.',
    julianDate: '11-08',
    gregorianDate: '11-21',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Revelation 12:7',
    patristicSources: ['Desert Fathers']
  },
  {
    id: 'entrance-theotokos-024',
    name: 'Entrance of the Theotokos into the Temple',
    era: 'other',
    biography: 'Mary enters the Temple at age three, dedicated to God. Early model of monastic commitment and virginity.',
    theosisConnection: 'Mary\'s consecration to God shows theotic dedication—offering one\'s entire self to divine purpose.',
    julianDate: '11-21',
    gregorianDate: '12-04',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 2:36-38',
    patristicSources: ['Irenaeus']
  },
  {
    id: 'catherine-alexandria-025',
    name: 'St. Catherine of Alexandria',
    era: 'martyr',
    biography: 'Martyr of wisdom (traditionally 305 CE). Resisted Emperor Maxentius. Wheel broken at her martyrdom. Bridegroom of Christ.',
    theosisConnection: 'Catherine\'s martyrdom reveals theosis through intellectual and spiritual wisdom—union with Christ the divine Wisdom.',
    julianDate: '11-25',
    gregorianDate: '12-08',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Wisdom 7:24-28',
    patristicSources: ['Gregory of Nyssa']
  },
  {
    id: 'andrew-apostle-026',
    name: 'St. Andrew the First-Called',
    era: 'apostle',
    biography: 'First apostle called by Christ. Brother of Peter. Brought Gospel to the Scythians. Martyred by crucifixion on X-shaped cross.',
    theosisConnection: 'Andrew\'s call and martyrdom show theotic journey—responding to Christ\'s voice and following unto union through sacrificial death.',
    julianDate: '11-30',
    gregorianDate: '12-13',
    feastType: 'major',
    color: '#2d5a2d',
    scriptureReference: 'John 1:35-42',
    patristicSources: ['Eusebius']
  },

  // DECEMBER
  {
    id: 'john-damascus-027',
    name: 'St. John of Damascus',
    era: 'theologian',
    biography: 'Last Father of the Syrian Church (676-754). Defender of holy icons. Systematized Orthodox theology. Physician of souls.',
    theosisConnection: 'John\'s theology emphasizes that theosis reaches its fullness in the resurrection—both soul and body are divinized, matter itself is sanctified.',
    julianDate: '12-04',
    gregorianDate: '12-17',
    feastType: 'saint',
    color: '#7a5c4a',
    scriptureReference: '2 Corinthians 4:11',
    patristicSources: ['John of Damascus']
  },
  {
    id: 'nativity-christ-028',
    name: 'Nativity of Our Lord Jesus Christ',
    era: 'other',
    biography: 'Birth of Christ in Bethlehem. Incarnation of the eternal Word. God becomes human.',
    theosisConnection: 'The ultimate foundation of theosis: "God became man so that man might become divine" (Athanasius). Incarnation makes deification possible.',
    julianDate: '12-25',
    gregorianDate: '01-07',
    feastType: 'major',
    color: '#8B0000',
    scriptureReference: 'Luke 2:1-20',
    patristicSources: ['Athanasius', 'Irenaeus', 'Maximus']
  },
  {
    id: 'stephen-protomartyr-029',
    name: 'St. Stephen, Protomartyr',
    era: 'martyr',
    biography: 'First Christian martyr (c. 35 CE). Deacon, full of grace and power. Stoned by Jerusalem mob. Had vision of heaven opening.',
    theosisConnection: 'Stephen\'s martyrdom reveals theosis as immediate union with the risen Christ—"I see the heavens opened and the Son of Man standing."',
    julianDate: '12-27',
    gregorianDate: '01-09',
    feastType: 'major',
    color: '#1a3d5c',
    scriptureReference: 'Acts 7:54-60',
    patristicSources: ['Eusebius']
  },
  {
    id: 'athanasius-030',
    name: 'St. Athanasius of Alexandria',
    era: 'theologian',
    biography: 'Defender of Nicene faith against Arianism (296-373). Exiled five times. Champion of homoousios (same essence). Father of theosis doctrine.',
    theosisConnection: 'Athanasius\'s central declaration—"God became man so that man might become divine"—is the foundation of all Orthodox theosis theology.',
    julianDate: '05-02',
    gregorianDate: '05-15',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: '1 John 3:2',
    patristicSources: ['Athanasius']
  },

  // Additional Major Theologians
  {
    id: 'basil-great-031',
    name: 'St. Basil the Great',
    era: 'theologian',
    biography: 'Cappadocian Father (330-379). Defender of Nicene theology. Founder of monastic rule. On the Holy Spirit.',
    theosisConnection: 'Basil taught theosis through the Holy Spirit—deification is work of the Spirit making us partakers of divine nature.',
    julianDate: '01-01',
    gregorianDate: '01-14',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: '2 Peter 1:4',
    patristicSources: ['Basil the Great']
  },
  {
    id: 'gregory-nyssa-032',
    name: 'St. Gregory of Nyssa',
    era: 'theologian',
    biography: 'Cappadocian Father (335-395). "Father of theosis." On the Making of Humanity. Perpetual ascent doctrine.',
    theosisConnection: 'Gregory\'s supreme contribution: humans are "growing beings" in perpetual ascent toward infinite God—theosis is endless transformation.',
    julianDate: '01-10',
    gregorianDate: '01-23',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: 'Philippians 3:12-14',
    patristicSources: ['Gregory of Nyssa']
  },
  {
    id: 'irenaeus-lyons-033',
    name: 'St. Irenaeus of Lyons',
    era: 'theologian',
    biography: 'Apostolic Father (130-202). Against Heresies. Recapitulation theology. Disciple of Polycarp.',
    theosisConnection: 'Irenaeus taught recapitulation—Christ gathers all creation into Himself, leading humanity to theosis through His incarnation and resurrection.',
    julianDate: '06-28',
    gregorianDate: '07-11',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: 'Ephesians 1:10',
    patristicSources: ['Irenaeus']
  },
  {
    id: 'maximus-confessor-034',
    name: 'St. Maximus the Confessor',
    era: 'theologian',
    biography: 'Byzantine theologian (580-662). Defender of Christ\'s two wills. Theandric synergy. Mystagogy.',
    theosisConnection: 'Maximus synthesized patristic theology of theosis: divine grace (energies) transforms human will, achieving union with God while maintaining distinction.',
    julianDate: '08-13',
    gregorianDate: '08-26',
    feastType: 'major',
    color: '#7a5c4a',
    scriptureReference: 'Philippians 2:5-11',
    patristicSources: ['Maximus the Confessor']
  },
];

export default saints;
