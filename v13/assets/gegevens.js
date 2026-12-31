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
  bedrijf:{kvk:'42194604',btw:'NL005572259B03',privacyAkkoord:true},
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
  groet:'Hallo',
  reactie:null, /* hoe snel antwoorden jullie op WhatsApp? */

  /* 0 = zondag, uren als getal (8.5 is 08:30). Uit de feedback-pdf van de eigenaar van 29-12-2026: ma t/m za 08:30 tot 19:00, zo 10:00 tot 19:00.
     Bevestiging is gevraagd. Google noemde op 25-12 nog andere tijden (ma t/m do en za 09:00 tot 19:00, vr tot 19:30, zo 10:00 tot 18:00). */
  tijden:{0:[10,19],1:[8.5,19],2:[8.5,19],3:[8.5,19],4:[8.5,19],5:[8.5,19],6:[8.5,19]},
  /* [van, tot], 'dicht', of null als het nog niet bekend is */
  feestdagen:{'2026-12-25':{naam:'Eerste Kerstdag',uren:null},'2026-12-26':{naam:'Tweede Kerstdag',uren:null},'2026-12-31':{naam:'Oudjaarsdag',uren:[8.5,19]},'2027-01-01':{naam:'Nieuwjaarsdag',uren:[8.5,19]},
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
    quick:{naam:'Quick Treatment',korter:'Quick',kort:'Interieur en exterieur',prijs:60,erbij:['Handwas met waxshampoo','Interieur grondig stofzuigen','Dashboard reinigen en verzorgen','Ramen streeploos reinigen'],voor:'Voor de regelmatige verzorging van je auto.'},
    shine:{naam:'Shine Treatment',korter:'Shine',kort:'Extra glans en finish',prijs:90,vorige:'quick',erbij:['Glanslaag op de lak','Professionele bandenverzorging'],voor:'Voor een diepere lakglans en een hoogwaardige bandenafwerking.'},
    deep:{naam:'Deep Treatment',korter:'Deep',kort:'Dieptereiniging interieur',prijs:249,vorige:'shine',erbij:['Dieptereiniging van stoffen stoelen','Dieptereiniging van 4 vloermatten'],voor:'Voor vlekken en hardnekkig vuil in stoffen bekleding en vloermatten.'},
    showroom:{naam:'Showroom Treatment',korter:'Showroom',kort:'Showroomwaardig resultaat',prijs:549,vorige:'deep',erbij:['Motorruimte reinigen en verzorgen','1-staps polijsten van de hele auto'],voor:'Voor doffe lak en waskringen. Wij herstellen de glans en uitstraling van de lak.'}
  },

  /* Detailing en upgrades. in = vanaf dit pakket zit het erbij. per: null = hele auto */
  upgrades:[
    {id:'glanslaag',naam:'Glanslaag',zeg:['een glanslaag'],prijs:30,wat:'Extra glans op de lak',waar:'buiten',in:'shine'},
    {id:'bandengel',naam:'Bandenverzorging, 4 banden',zeg:['bandenverzorging'],prijs:5,wat:'Met bandengel, voor een donkere glans',waar:'buiten',in:'shine'},
    {id:'motor',naam:'Motorruimte reinigen',zeg:['de motorruimte'],prijs:50,wat:'Kunststofdelen reinigen en verzorgen met behoud van de originele afwerking',waar:'buiten',in:'showroom'},
    {id:'stickers',naam:'Stickers verwijderen',zeg:['stickers verwijderen'],prijs:60,per:'uur',wat:'Uurtarief',waar:'buiten'},
    {id:'stoelen',naam:'Stoelen, stoffen bekleding',zeg:['alle stoffen bekleding diep reinigen'],prijs:150,wat:'Dieptereiniging en vlekbehandeling',waar:'binnen',in:'deep'},
    {id:'stoel',naam:'Dieptereiniging per stoel',zeg:['één stoel diep reinigen','stoelen diep reinigen'],prijs:40,per:'stoel',wat:'Voor stoffen bekleding',waar:'binnen',in:'deep'},
    {id:'mat',naam:'Dieptereiniging van vloermatten',zeg:['één vloermat diep reinigen','vloermatten diep reinigen'],prijs:15,per:'mat',wat:'Per mat, bij vlekken of hardnekkig vuil',waar:'binnen',in:'deep'},
    {id:'leer',naam:'Leerbehandeling',zeg:['een leerbehandeling'],prijs:130,wat:'Reiniging en verzorging',waar:'binnen'},
    {id:'alcantara',naam:'Alcantarabehandeling',zeg:['een alcantarabehandeling'],prijs:60,wat:'Voor het stuur van alcantara, zoals bij AMG en RS',waar:'binnen'},
    {id:'ozon',naam:'Ozonbehandeling',zeg:['een ozonbehandeling','uur ozonbehandeling'],prijs:60,per:'uur',wat:'Tegen hardnekkige geuren, zoals rook of vis',waar:'binnen'},
    {id:'koplamp',naam:'Koplampen polijsten',zeg:['één koplamp polijsten','koplampen polijsten'],prijs:40,per:'koplamp',wat:'Per koplamp',waar:'buiten'},
    {id:'cabriodak',naam:'Cabriodak reinigen of coaten',zeg:['het cabriodak reinigen of coaten'],prijs:null,wat:'Neem contact op via WhatsApp',waar:'buiten'}
  ],
  /* Los polijsten, per polijststap (Bilal, 30-12-2026) */
  polijststap:250,
  toeslag:'25% of meer',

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
