/* Alle bedrijfsgegevens van Wash & Go op één plek.
   Pas ze hier aan en concept A, B en C nemen het over.
   Alles wat nog niet bevestigd is, staat op null of false. */
window.WG = {
  naam: 'Wash & Go',
  telefoon: '+31639318851',
  adres: 'Aelbrechtskade 12B, 3022 HK Rotterdam',
  route: 'https://www.google.com/maps/dir/?api=1&destination=Aelbrechtskade+12B+3022+HK+Rotterdam',
  // 0 = zondag, uren als getal (19.5 = 19:30)
  tijden: { 0: [10, 18], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19.5], 6: [9, 19] },
  // Bron: washanddgo.nl, 23-12-2026. De nieuwe prijslijst volgt van de eigenaar.
  prijzen: {
    quick: 'v.a. €50',
    quickSuv: 'v.a. €70',
    quickBus: 'v.a. €90',
    brons: 'v.a. €90',
    zilver: 'v.a. €250',
    polijsten: 'na bekijken',
    coating: 'na bekijken'
  },
  // Nog te bevestigen door de eigenaar. Vul in en de site laat het zien.
  coating: { merk: null, levensduur: null, garantie: null },
  studioOpen: false // box 12A: zet op true als hij echt open is
};
