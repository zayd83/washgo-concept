/* Alle bedrijfsgegevens van Wash & Go op één plek. A, B en C lezen dit bestand.
   Wat nog niet bevestigd is door de eigenaar staat op null. Dan toont de site er niets over. */
window.WG = {
  telefoon: '+31639318851',
  route: 'https://www.google.com/maps/dir/?api=1&destination=Aelbrechtskade+12B+3022+HK+Rotterdam',
  reviews: 'https://www.google.com/maps/search/?api=1&query=Wash+%26+Go+Aelbrechtskade+12B+Rotterdam',
  // Eerste woord van elk WhatsApp-bericht. De klant verstuurt het onder zijn eigen naam.
  groet: 'Hoi',
  // 0 = zondag, uren als getal (19.5 is 19:30)
  tijden: { 0: [10, 18], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19.5], 6: [9, 19] },
  // Feestdagen: [van, tot], 'dicht', of null als het nog niet bekend is. Dan staat er dat je even moet appen.
  feestdagen: {
    '2026-12-25': { naam: 'Eerste Kerstdag', uren: null },
    '2026-12-26': { naam: 'Tweede Kerstdag', uren: null },
    '2027-01-01': { naam: 'Nieuwjaarsdag', uren: null }
  },
  // Bron: washanddgo.nl, 23-12-2026. De nieuwe prijslijst volgt van de eigenaar.
  diensten: {
    handwas:   { naam: 'Handwas', uitleg: 'Buiten met de hand, binnen gestofzuigd, ramen en dashboard schoon.', prijs: { auto: 'v.a. €50', suv: 'v.a. €70', bus: 'v.a. €90' }, tijd: '45 tot 60 minuten', afspraak: false },
    // Voor SUV en bus staat er op de huidige site geen prijs bij Brons en Zilver. Tot de eigenaar die geeft: op aanvraag.
    brons:     { naam: 'Interieur basis', uitleg: 'De handwas, met de basis van het interieur, wax op de lak en zwarte banden.', prijs: { auto: 'v.a. €90', suv: 'prijs op aanvraag', bus: 'prijs op aanvraag' }, tijd: '1,5 tot 2 uur', afspraak: true, vraag: 'laten doen met Brons, de handwas met interieur en wax' },
    zilver:    { naam: 'Interieur grondig', uitleg: 'De handwas, met een grondig interieur en diep gereinigde bekleding.', prijs: { auto: 'v.a. €250', suv: 'prijs op aanvraag', bus: 'prijs op aanvraag' }, tijd: '2 tot 3 uur', afspraak: true, vraag: 'laten doen met Zilver, het grondige interieur' },
    polijsten: { naam: 'Polijsten', uitleg: 'Haalt kringen en fijne krasjes uit je lak. We kijken eerst samen, dan hoor je de prijs.', prijs: 'prijs na bekijken', tijd: null, afspraak: true, vraag: 'laten bekijken voor polijsten' },
    coating:   { naam: 'Keramische coating', uitleg: 'Een beschermlaag op gepolijste lak. Vuil laat makkelijker los. We kijken eerst samen.', prijs: 'prijs na bekijken', tijd: null, afspraak: true, vraag: 'laten bekijken voor een keramische coating' },
    advies:    { naam: 'Weet ik nog niet', uitleg: 'Stuur een paar foto’s. Dan zeggen we wat je auto nodig heeft.', prijs: 'advies kost niets', tijd: null, afspraak: true }
  }
};
