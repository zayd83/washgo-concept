/* Alle bedrijfsgegevens van Wash & Go op één plek. Elke pagina leest dit bestand.
   Prijzen: "Prijzenlijst Wash&Go racing black.pdf", gestuurd door de eigenaar op 25 december 2026.
   Iets wijzigen: pas het hier aan en draai bouw.js. Staat iets op null, dan is het niet bekend en zegt de site er niets over. */
(function(){
var WG=(typeof window!=='undefined'?window:globalThis).WG={
  naam:'Wash & Go',
  leus:['We don’t wash cars.','We upgrade them.'],
  telefoon:'+31639318851', telefoonTekst:'06 39 31 88 51',
  email:'poetsbedrijf.washgo@hotmail.com',
  adres:{straat:'Aelbrechtskade 12B',postcode:'3022 HK',plaats:'Rotterdam'},
  bedrijf:{kvk:null,btw:null,privacy:null},
  tiktok:{naam:'@washandgo.nl',url:'https://www.tiktok.com/@washandgo.nl',volgers:'ruim 20.000',peil:'19 december 2026'},
  reviews:{url:'https://www.google.com/maps/search/?api=1&query=Wash+%26+Go+Aelbrechtskade+12B+Rotterdam',cijfer:'4,9',aantal:39,peil:'25 december 2026',
    /* Echte Google-reviews, letterlijk. (…) = ingekort. */
    citaten:{
      mark:['Ik herkende mijn eigen auto niet meer toen ze er klaar mee waren. (…) Vooral de vrije inloop maakt het extra fijn.','Mark1996'],
      zaaks:['Babystoeltje wordt zelfs gedaan en tijdens het wachten voorzien van verse muntthee. Bij deze een vaste klant erbij!','Zaaks 010'],
      ed:['Een top poets bedrijf met echte vakmensen aan het werk en altijd in voor een goed advies.','Ed Van Den Berg'],
      abt:['Terwijl ik mijn auto liet wassen kreeg ik een lekker theetje tijdens het wachten. Super vriendelijk en het resultaat was echt perfect.','ABT'],
      agga:['Top bedrijf goeie gasten! Auto was vies. Ze hebben het netjes achtergelaten! Zeker een aanrader!','Agga 070']}},
  route:'https://www.google.com/maps/dir/?api=1&destination=Aelbrechtskade+12B+3022+HK+Rotterdam',
  groet:'Hoi',
  reactie:null, /* hoe snel antwoorden jullie op WhatsApp? */

  /* 0 = zondag, uren als getal (19.5 is 19:30). Zo staat het op Google en op washanddgo.nl. WhatsApp noemt andere tijden, zie bevestigen.js */
  tijden:{0:[10,18],1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19.5],6:[9,19]},
  /* [van, tot], 'dicht', of null als het nog niet bekend is */
  feestdagen:{'2026-12-25':{naam:'Eerste Kerstdag',uren:null},'2026-12-26':{naam:'Tweede Kerstdag',uren:null},'2027-01-01':{naam:'Nieuwjaarsdag',uren:null},
    '2027-03-28':{naam:'Eerste Paasdag',uren:null},'2027-03-29':{naam:'Tweede Paasdag',uren:null},'2027-04-27':{naam:'Koningsdag',uren:null},'2027-05-06':{naam:'Hemelvaartsdag',uren:null},'2027-05-16':{naam:'Eerste Pinksterdag',uren:null},'2027-05-17':{naam:'Tweede Pinksterdag',uren:null},'2027-12-25':{naam:'Eerste Kerstdag',uren:null},'2027-12-26':{naam:'Tweede Kerstdag',uren:null},'2028-01-01':{naam:'Nieuwjaarsdag',uren:null}},

  /* Wash & Go Treatment: vanafprijs per klasse */
  klassen:{
    city:{naam:'City',vb:['Kia Picanto','VW up!'],buiten:30,binnen:40,combi:60},
    compact:{naam:'Compact',vb:['VW Golf','Audi A3'],buiten:35,binnen:40,combi:65},
    suv:{naam:'SUV',vb:['Audi Q5','VW Tiguan'],buiten:40,binnen:40,combi:70},
    xl:{naam:'XL SUV',vb:['Audi Q8','VW Touareg'],buiten:50,binnen:45,combi:85},
    van:{naam:'Van',vb:['Mercedes-Benz Vito'],buiten:50,binnen:55,combi:95}
  },
  wastijd:'45 tot 60 minuten',

  /* De vier pakketten, elk bouwt voort op het vorige */
  treatments:{
    quick:{naam:'Quick Treatment',korter:'Quick',kort:'Binnen en buiten',prijs:60,erbij:['Handwas met waxshampoo','Grondig stofzuigen','Dashboard verzorgen','Ramen streeploos'],voor:'je auto gewoon vies is.'},
    shine:{naam:'Shine Treatment',korter:'Shine',kort:'Extra glans en finish',prijs:90,vorige:'quick',erbij:['Glanslaag aanbrengen','Bandengel op 4 banden'],voor:'je wilt dat hij weer glimt.'},
    deep:{naam:'Deep Treatment',korter:'Deep',kort:'Dieptereiniging',prijs:249,vorige:'shine',erbij:['Stoffen stoelen diep reinigen','4 vloermatten diep reinigen'],voor:'er vlekken in de stoelen of matten zitten.'},
    showroom:{naam:'Showroom Treatment',korter:'Showroom',kort:'Showroomklaar',prijs:549,vorige:'deep',erbij:['Motorruimte reinigen en verzorgen','1-staps polijsten'],voor:'de lak dof is of vol waskringen zit.'}
  },

  /* Detailing en upgrades. in = vanaf dit pakket zit het erbij. per: null = hele auto */
  upgrades:[
    {id:'glanslaag',naam:'Glanslaag',zeg:['een glanslaag'],prijs:30,wat:'Extra glans op de lak',waar:'buiten',in:'shine'},
    {id:'bandengel',naam:'Bandengel, 4 banden',zeg:['bandengel'],prijs:5,wat:'Geeft de banden een donkere glans',waar:'buiten',in:'shine'},
    {id:'motor',naam:'Motorruimte',zeg:['de motorruimte'],prijs:50,wat:'Reinigen, en matte delen verzorgen voor glans',waar:'buiten',in:'showroom'},
    {id:'stickers',naam:'Stickers verwijderen',zeg:['stickers verwijderen'],prijs:60,per:'uur',wat:'We rekenen per heel uur',waar:'buiten'},
    {id:'stoelen',naam:'Stoelen, stoffen bekleding',zeg:['alle stoffen bekleding diep reinigen'],prijs:150,wat:'Dieptereiniging en vlekbehandeling',waar:'binnen',in:'deep'},
    {id:'stoel',naam:'Stoel afzonderlijk',zeg:['één stoel diep reinigen','stoelen diep reinigen'],prijs:40,per:'stoel',wat:'Per stoel, dieptereiniging',waar:'binnen',in:'deep'},
    {id:'mat',naam:'Vloermat dieptereinigen',zeg:['één vloermat diep reinigen','vloermatten diep reinigen'],prijs:15,per:'mat',wat:'Per mat, bij modder of koffie',waar:'binnen',in:'deep'},
    {id:'leer',naam:'Leerbehandeling',zeg:['een leerbehandeling'],prijs:130,wat:'Reiniging en verzorging',waar:'binnen'},
    {id:'alcantara',naam:'Alcantarabehandeling',zeg:['een alcantarabehandeling'],prijs:60,wat:'Voor het stuur van alcantara, zoals bij AMG en RS',waar:'binnen'},
    {id:'ozon',naam:'Ozonbehandeling',zeg:['een ozonbehandeling','uur ozonbehandeling'],prijs:60,per:'uur',wat:'Tegen geur, onder andere van rook en vis',waar:'binnen'}
  ],
  toeslag:'ongeveer 25%',

  /* Alleen op offerte. De eigenaar wil hier nog geen prijzen (25-12-2026) */
  offerte:{
    coating:{naam:'Keramische coating',merk:null,beschermingsduur:null,behandelduur:null,uitharding:null,garantie:null},
    ppf:{naam:'PPF',merk:null,beschermingsduur:null,behandelduur:null,garantie:null}
  },
  /* Echte voor-en-nafoto's: {voor:'img/x-voor.webp',na:'img/x-na.webp',auto:'Audi RS3',wat:'Showroom Treatment'}. Leeg = het blok staat niet op de site. */
  voorna:[]
};
WG.rang=['quick','shine','deep','showroom'];
WG.euro=function(n){return'€'+n};
WG.zitin=function(u,t){return!!(u.in&&WG.rang.indexOf(t)>=WG.rang.indexOf(u.in))};
WG.wa=function(t){return'https://wa.me/'+WG.telefoon.replace('+','')+'?text='+encodeURIComponent(t)};
})();
