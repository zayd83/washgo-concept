/* Alle bedrijfsgegevens van Wash & Go op één plek. Elke pagina leest dit bestand.
   Iets wijzigen: pas het hier aan en draai bouw.js. Prijzen, tijden en teksten veranderen dan overal mee.
   Staat iets op null, dan is het nog niet bekend en toont de site er niets over. */
(function(){
var WG=(typeof window!=='undefined'?window:globalThis).WG={
  naam:'Wash & Go',
  telefoon:'+31639318851', telefoonTekst:'06 39 31 88 51',
  email:'Poetsbedrijf.washgo@hotmail.com',
  adres:{straat:'Aelbrechtskade 12B',postcode:'3022 HK',plaats:'Rotterdam'},
  bedrijf:{kvk:null,btw:null,voorwaarden:null,privacy:null},
  tiktok:{naam:'@washandgo.nl',url:'https://www.tiktok.com/@washandgo.nl',volgers:'ruim 20.000',peil:'19 december 2026'},
  instagram:null,
  reviews:{url:'https://www.google.com/maps/search/?api=1&query=Wash+%26+Go+Aelbrechtskade+12B+Rotterdam',cijfer:'4,9',aantal:39,peil:'december 2026',
    /* Echte Google-reviews, letterlijk. (…) = ingekort. */
    citaten:{
      mark:['Ik herkende mijn eigen auto niet meer toen ze er klaar mee waren. (…) Vooral de vrije inloop maakt het extra fijn.','Mark1996'],
      zaaks:['Babystoeltje wordt zelfs gedaan en tijdens het wachten voorzien van verse muntthee. Bij deze een vaste klant erbij!','Zaaks 010'],
      ed:['Een top poets bedrijf met echte vakmensen aan het werk en altijd in voor een goed advies.','Ed Van Den Berg'],
      abt:['Terwijl ik mijn auto liet wassen kreeg ik een lekker theetje tijdens het wachten. Super vriendelijk en het resultaat was echt perfect.','ABT'],
      agga:['Top bedrijf goeie gasten! Auto was vies. Ze hebben het netjes achtergelaten! Zeker een aanrader!','Agga 070']}},
  route:'https://www.google.com/maps/dir/?api=1&destination=Aelbrechtskade+12B+3022+HK+Rotterdam',
  groet:'Hoi',
  /* Hoe snel krijgt iemand antwoord op WhatsApp? Bijvoorbeeld 'binnen een uur tijdens openingstijden'. null = staat er niet. */
  reactie:null,
  /* Meet je de lakdikte voor het polijsten? true zet het op de site, null laat het weg. */
  meten:null,

  /* 0 = zondag, uren als getal (19.5 is 19:30) */
  tijden:{0:[10,18],1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19.5],6:[9,19]},
  laatsteAankomst:null,
  /* [van, tot], 'dicht', of null als het nog niet bekend is */
  feestdagen:{
    '2026-12-25':{naam:'Eerste Kerstdag',uren:null},
    '2026-12-26':{naam:'Tweede Kerstdag',uren:null},
    '2027-01-01':{naam:'Nieuwjaarsdag',uren:null}
  },

  types:{auto:'Personenauto',suv:'SUV of jeep',bus:'Bus'},

  /* De vijf behandelingen. pakket = de naam die Wash & Go er nu zelf aan geeft. */
  diensten:{
    handwas:{naam:'Handwas',kort:'Handwas',pakket:'Quick Service',pagina:'handwas-interieur/',
      uitleg:'Buiten met de hand gewassen en gedroogd. Binnen gestofzuigd, ramen en dashboard schoon.',
      prijs:{auto:50,suv:70,bus:90},vanaf:true,tijd:'45 tot 60 minuten',tijdPer:{suv:'60 tot 75 minuten',bus:'60 tot 75 minuten'},afspraak:false},
    plus:{naam:'Handwas plus',kort:'Handwas plus',pakket:'Brons',pagina:'handwas-interieur/',
      uitleg:'De handwas, met meer tijd voor je interieur, wax op de lak en zwarte banden.',
      prijs:{auto:90,suv:null,bus:null},vanaf:true,tijd:'1,5 tot 2 uur',afspraak:true,vraag:'laten doen met de handwas plus (Brons)'},
    interieur:{naam:'Grondig interieur',kort:'Interieur',pakket:'Zilver',pagina:'handwas-interieur/',
      uitleg:'De handwas, en binnen stoelen, bank, vloer en dashboard grondig schoon. De bekleding wordt diep gereinigd.',
      prijs:{auto:250,suv:null,bus:null},vanaf:true,tijd:'2 tot 3 uur',afspraak:true,vraag:'grondig van binnen laten doen (Zilver)'},
    polijsten:{naam:'Polijsten',kort:'Polijsten',pakket:'Goud',pagina:'polijsten/',
      uitleg:'Haalt waskringen en fijne krasjes uit de bovenste laag van je lak. Daarna komt er wax op.',
      prijs:{auto:500,suv:null,bus:null},vanaf:true,tijd:'4 tot 5 uur',afspraak:true,vraag:'laten polijsten (Goud)'},
    coating:{naam:'Keramische coating',kort:'Coating',pakket:'Diamant',pagina:'keramische-coating/',
      uitleg:'Een dunne, harde laag over gepolijste lak. Water parelt en vuil laat makkelijker los. Polijsten zit erbij.',
      prijs:{auto:500,suv:null,bus:null},vanaf:true,tijd:'6 tot 8 uur',afspraak:true,vraag:'laten voorzien van een keramische coating (Diamant)'},
    advies:{naam:'Eerst advies',kort:'Advies',pakket:null,pagina:'contact/',
      uitleg:'Stuur een paar foto’s. Dan zeggen we wat je auto nodig heeft, en wat niet.',
      prijs:null,tijd:null,afspraak:true}
  },

  /* Los bij te boeken. per: null = hele auto */
  extra:[
    {id:'glans',naam:'Glanslaag',zeg:['een glanslaag'],prijs:25,wat:'Extra glans op de lak na de handwas.',plek:'buiten'},
    {id:'motor',naam:'Motorruimte reinigen',zeg:['de motorruimte reinigen'],prijs:30,wat:'Stof en vet uit de motorruimte.',plek:'buiten',plannen:true},
    {id:'koplamp',naam:'Koplampen polijsten',zeg:['de koplampen polijsten'],prijs:20,wat:'Voor doffe of vergeelde koplampen.',plek:'buiten'},
    {id:'stoel',naam:'Bekleding per stoel',zeg:['één stoel diep reinigen','stoelen diep reinigen'],prijs:35,per:'stoel',wat:'Voor één vlek of één vieze stoel.',plek:'binnen',plannen:true},
    {id:'bekleding',naam:'Alle bekleding',zeg:['alle bekleding diep reinigen'],prijs:130,wat:'Alle stoelen en de bank diep gereinigd.',plek:'binnen',plannen:true},
    /* prijs null = eerst een foto, dan een bedrag */
    {id:'haar',naam:'Dierenharen weghalen',zeg:['dierenharen weghalen'],prijs:null,wat:'Haren die vastzitten in de stof of het tapijt.',plek:'binnen',plannen:true},
    {id:'plafond',naam:'Plafond',zeg:['het plafond reinigen'],prijs:60,wat:'De hemel van je auto, bijvoorbeeld na roken.',plek:'binnen',plannen:true},
    {id:'leer',naam:'Leer behandelen',zeg:['het leer behandelen'],prijs:100,wat:'Reinigen en verzorgen van leren bekleding.',plek:'binnen',plannen:true},
    {id:'alcantara',naam:'Alcantarastuur',zeg:['het alcantarastuur reinigen'],prijs:40,wat:'Maakt een glad en vettig stuur weer zacht.',plek:'binnen',plannen:true},
    {id:'mat',naam:'Vloermat',zeg:['één vloermat reinigen','vloermatten reinigen'],prijs:15,per:'mat',wat:'Voor matten die met stofzuigen niet schoon worden.',plek:'binnen',plannen:true},
    {id:'ozon',naam:'Ozon tegen geur',zeg:['ozon tegen geur','uur ozon tegen geur'],prijs:50,per:'uur',wat:'Tegen rook en dierenlucht. Hoeveel uur nodig is hoor je vooraf.',plek:'binnen',plannen:true}
  ],
  /* Alleen buiten of alleen binnen, zonder de rest */
  alleen:{buiten:{auto:30,suv:35,bus:null},binnen:{auto:30,suv:35,bus:null}},
  stickers:'prijs op aanvraag',
  halen:{prijsHeen:15,prijsTerug:15,km:15,vanaf:'Grondig interieur',gratisBij:'Keramische coating'},

  coating:{merk:null,product:null,lagen:null,garantie:null,wachttijdWassen:null,controle:null,
    levensduur:'1 tot 2 jaar',opfrissen:150,opfrissenWat:null},
  /* Echte voor-en-nafoto's: {voor:'img/x-voor.webp',na:'img/x-na.webp',auto:'Audi RS3',wat:'Polijsten',datum:'2027-01'}. Leeg = het blok staat niet op de site. */
  voorna:[]
};
var P=function(n){return '€\u202f'+n};
WG.euro=P;
WG.prijs=function(d,type){var x=WG.diensten[d];if(!x)return'';if(d==='advies')return'gratis advies';var p=x.prijs&&x.prijs[type||'auto'];return p==null?'op aanvraag':(x.vanaf?'v.a. ':'')+P(p)};
WG.tijd=function(d,type){var x=WG.diensten[d];if(!x)return'';if(type&&type!=='auto'&&x.prijs&&x.prijs[type]==null)return'de duur hoor je bij de prijs';return(x.tijdPer&&x.tijdPer[type])||x.tijd||''};
/* Beginnen polijsten en coating bij hetzelfde bedrag, dan legt de site dat uit. Kloppen de prijzen, dan verdwijnt die uitleg vanzelf. */
WG.zelfdePrijs=WG.diensten.polijsten.prijs.auto===WG.diensten.coating.prijs.auto;
WG.wa=function(t){return'https://wa.me/'+WG.telefoon.replace('+','')+'?text='+encodeURIComponent(t)};
})();
