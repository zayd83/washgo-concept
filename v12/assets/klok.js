/* Open of dicht, in Nederlandse tijd. Geen DOM. */
(function(){
  var WG=window.WG,G=WG;
  /* ---------- open of dicht, in Nederlandse tijd ---------- */
  function deel(dt){var o={};new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(dt).forEach(function(p){o[p.type]=p.value});
    return{dag:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),uur:(+o.hour%24)+(+o.minute)/60,datum:o.year+'-'+o.month+'-'+o.day}}
  function uur(u){var h=Math.floor(u),m=Math.round((u-h)*60);return('0'+h).slice(-2)+':'+('0'+m).slice(-2)}
  function urenVan(t){var f=G.feestdagen[t.datum];return f?{feest:f.naam,uren:f.uren}:{uren:G.tijden[t.dag]}}
  /* ?nu=2026-12-28T14:00 achter het adres zet de klok, om een ander moment te bekijken */
  var proef=(location.search.match(/[?&]nu=([^&]+)/)||[])[1];
  WG.nu=function(){return proef?new Date(decodeURIComponent(proef)):new Date()};
  /* tekst = korte regel voor in de balk, lang = met uitleg erbij */
  /* feestdag met gewone tijden: open, met het verzoek om vooraf een bericht te sturen (eigenaar, 30-12-2026) */
  WG.stand=function(dt){var s=stand0(dt),t=deel(dt||WG.nu()),v=urenVan(t),w=urenVan(deel(new Date((dt||WG.nu()).getTime()+864e5)));
    if(v.feest&&v.uren&&v.uren!=='dicht'&&(s.open||s.soort==='straks'))s.lang=s.lang.replace(/\.$/,'')+'. Het is '+v.feest+': stuur ons vooraf even een bericht.';
    else if(s.soort==='morgen'&&w.feest)s.lang+=' Morgen is het '+w.feest+': stuur ons vooraf even een bericht.';
    return s};
  function stand0(dt){
    dt=dt||WG.nu();var t=deel(dt),v=urenVan(t),w=urenVan(deel(new Date(dt.getTime()+864e5))),r=v.uren;
    if(v.feest&&r===null)return{soort:'onbekend',open:false,tekst:'Tijden op aanvraag',lang:v.feest+': stuur ons een bericht voor de openingstijden'};
    if(r&&r!=='dicht'){
      if(t.uur>=r[0]&&t.uur<r[1]){var laat=t.uur>=r[1]-1;return{soort:laat?'laat':'open',open:true,tekst:'Open tot '+uur(r[1]),lang:laat?'Open tot '+uur(r[1])+'. Neem contact op of je nog terecht kunt.':'Nu open tot '+uur(r[1])}}
      if(t.uur<r[0])return{soort:'straks',open:false,tekst:'Open vanaf '+uur(r[0]),lang:'Vandaag open vanaf '+uur(r[0])};
    }
    if(w.feest&&w.uren===null)return{soort:'morgenonbekend',open:false,tekst:'Nu gesloten',lang:'Nu gesloten. Morgen is het '+w.feest+'. Stuur ons een bericht voor de openingstijden.'};
    if(w.uren==='dicht')return{soort:'dicht',open:false,tekst:'Nu gesloten',lang:'Nu gesloten'};
    return{soort:'morgen',open:false,tekst:'Morgen vanaf '+uur(w.uren[0]),lang:'Nu gesloten. Morgen open vanaf '+uur(w.uren[0])+'.'};
  };
  WG.deel=deel;WG.uur=uur;WG.urenVan=urenVan;WG.soort=WG.stand().soort;
})();
