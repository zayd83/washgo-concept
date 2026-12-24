/* Gedeeld door A, B en C: open of dicht, prijzen, WhatsApp, aanvraag, menu, actiebalk. Geen afhankelijkheden. */
(function(){
  var G=window.WG,D=document,$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
  WG.rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- open of dicht, in Nederlandse tijd ---------- */
  function deel(dt){var o={};new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(dt).forEach(function(p){o[p.type]=p.value});
    return{dag:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),uur:(+o.hour%24)+(+o.minute)/60,datum:o.year+'-'+o.month+'-'+o.day}}
  function uur(u){var h=Math.floor(u),m=Math.round((u-h)*60);return('0'+h).slice(-2)+':'+('0'+m).slice(-2)}
  function urenVan(t){var f=G.feestdagen[t.datum];return f?{feest:f.naam,uren:f.uren}:{uren:G.tijden[t.dag]}}
  /* ?nu=2026-12-28T14:00 achter het adres zet de klok, om een ander moment te bekijken */
  var proef=(location.search.match(/[?&]nu=([^&]+)/)||[])[1];
  WG.nu=function(){return proef?new Date(decodeURIComponent(proef)):new Date()};
  WG.stand=function(dt){
    dt=dt||WG.nu();var t=deel(dt),v=urenVan(t),m=deel(new Date(dt.getTime()+864e5)),w=urenVan(m),r=v.uren;
    if(v.feest&&r===null)return{soort:'onbekend',open:false,tekst:v.feest+': app even of we open zijn',kort:'App even of we open zijn'};
    if(r&&r!=='dicht'){
      if(t.uur>=r[1]-1&&t.uur<r[1])return{soort:'laat',open:true,tekst:'Open tot '+uur(r[1])+', app even of het nog lukt',kort:'Open tot '+uur(r[1])};
      if(t.uur>=r[0]&&t.uur<r[1])return{soort:'open',open:true,tekst:'Nu open tot '+uur(r[1]),kort:'Open tot '+uur(r[1])};
      if(t.uur<r[0])return{soort:'straks',open:false,tekst:'Vandaag open vanaf '+uur(r[0]),kort:'Open vanaf '+uur(r[0])};
    }
    if(w.feest&&w.uren===null)return{soort:'morgenonbekend',open:false,tekst:'Nu gesloten, morgen is het '+w.feest,kort:'Nu gesloten'};
    if(w.uren==='dicht')return{soort:'dicht',open:false,tekst:'Nu gesloten',kort:'Nu gesloten'};
    return{soort:'morgen',open:false,tekst:'Morgen open vanaf '+uur(w.uren[0]),kort:'Morgen vanaf '+uur(w.uren[0])};
  };
  /* per soort moment: de slotvraag in het bericht, en de knop die daarbij hoort */
  var V={open:['Is het nu druk?','Vraag of het nu druk is'],laat:['Lukt dat vandaag nog?','Vraag of het nog lukt'],straks:['Is het vandaag druk?','Vraag of het vandaag druk is'],
    morgen:['Is het morgen druk?','Vraag of het morgen druk is'],onbekend:['Zijn jullie vandaag open?','Vraag of we open zijn'],morgenonbekend:['Zijn jullie morgen open?','Vraag of we morgen open zijn'],dicht:['Wanneer kan ik terecht?','Vraag wanneer je terecht kunt']};
  function stand(){var s=WG.stand(),t=deel(WG.nu()),nieuw=WG.soort!==s.soort;WG.soort=s.soort;
    $('[data-open]').forEach(function(e){e.textContent=e.dataset.open==='kort'?s.kort:s.tekst;e.classList.toggle('is-open',s.open)});
    $('[data-dag]').forEach(function(e){var d=+e.dataset.dag,u=e.querySelector('[data-uren]');e.classList.toggle('vandaag',d===t.dag);if(u)u.textContent=uur(G.tijden[d][0])+' tot '+uur(G.tijden[d][1])});
    if(!nieuw)return;D.documentElement.dataset.dag=s.soort;
    /* is het de vraag of we open zijn, dan is vragen de hoofdknop en niet de route */
    var vraag=/onbekend|dicht|laat/.test(s.soort);
    $('[data-nu]').forEach(function(a){if(!a.dataset.nu)a.dataset.nu=a.textContent.trim();a.textContent=vraag?V[s.soort][1]:a.dataset.nu;a.href=vraag?WG.wa(WG.bericht({dienst:'handwas'})):G.route;a.target='_blank';a.rel='noopener'});
    $('[data-druk]').forEach(function(e){e.textContent=V[s.soort][1];e.hidden=vraag});
    D.dispatchEvent(new Event('moment'));
  }

  /* ---------- prijzen en links ---------- */
  WG.prijs=function(d,type){if(!d)return'';var p=G.diensten[d].prijs;return typeof p==='string'?p:p[type||'auto']};
  $('[data-prijs]').forEach(function(e){var a=e.dataset.prijs.split('.');e.textContent=WG.prijs(a[0],a[1])});
  WG.wa=function(t){return'https://wa.me/'+G.telefoon.replace('+','')+'?text='+encodeURIComponent(t)};
  WG.bericht=function(o){
    if(!o||!o.dienst)return G.groet+', ik heb een vraag over mijn auto.';
    var d=G.diensten[o.dienst],model=(o.model||'').replace(/\s+/g,' ').trim(),soort={auto:'auto',suv:'SUV',bus:'bus'}[o.type||'auto'],
        ding=model?model+(o.type&&o.type!=='auto'?' ('+soort+')':''):soort;
    if(o.dienst==='handwas')return G.groet+', ik wil langskomen voor een handwas met mijn '+ding+'. '+V[WG.soort||'open'][0];
    if(o.dienst==='advies')return G.groet+', ik weet nog niet wat mijn '+ding+' nodig heeft. Kan ik een paar foto’s sturen voor advies?';
    return G.groet+', ik wil graag mijn '+ding+' '+d.vraag+'. Wanneer zou ik langs kunnen komen?';
  };
  $('[data-route]').forEach(function(a){a.href=G.route;a.target='_blank';a.rel='noopener'});
  $('[data-reviews]').forEach(function(a){a.href=G.reviews;a.target='_blank';a.rel='noopener'});
  /* algemene WhatsApp-knop: neemt je keuze mee als je er een gemaakt hebt */
  WG.gekozen=null;function losse(){$('[data-wa]').forEach(function(a){a.href=WG.wa(WG.bericht(WG.gekozen));a.target='_blank';a.rel='noopener'})}
  stand();losse();setInterval(stand,60000);D.addEventListener('moment',losse);

  /* ---------- aanvraag: één logica, elk concept zijn eigen vorm ---------- */
  WG.formulier=function(f,bij){
    var uit=function(n){return $('[data-uit="'+n+'"]',f)};
    function lees(){var d=f.querySelector('[name=dienst]:checked'),t=f.querySelector('[name=type]:checked'),m=f.querySelector('[name=model]');return{dienst:d?d.value:null,type:t?t.value:'auto',model:m?m.value:''}}
    function toon(){
      var s=lees(),d=G.diensten[s.dienst]||{naam:'',tijd:null,afspraak:true},leeg=!s.dienst,tekst=leeg?'':WG.bericht(s);
      f.dataset.dienst=s.dienst||'geen';f.dataset.afspraak=d.afspraak?'ja':'nee';
      uit('naam').forEach(function(e){e.textContent=d.naam});
      uit('prijs').forEach(function(e){e.textContent=leeg?'Kies eerst een behandeling':WG.prijs(s.dienst,s.type)});
      uit('tijd').forEach(function(e){e.textContent=d.tijd||'';e.hidden=!d.tijd});
      uit('bericht').forEach(function(e){e.textContent=tekst});
      uit('wa').forEach(function(e){e.href=WG.wa(tekst);e.classList.toggle('nogniet',leeg);leeg?e.setAttribute('aria-disabled','true'):e.removeAttribute('aria-disabled')});
      if(bij)bij(s,d);
    }
    uit('wa').forEach(function(e){e.target='_blank';e.rel='noopener';e.addEventListener('click',function(v){if(!lees().dienst){v.preventDefault();f.querySelector('[name=dienst]').focus()}})});
    f.addEventListener('change',function(){toon();var s=lees();if(s.dienst){WG.gekozen=s;losse()}});D.addEventListener('moment',toon);f.addEventListener('input',toon);f.addEventListener('submit',function(e){e.preventDefault()});
    toon();
    return{kies:function(d,t){var x=f.querySelector(d?'[name=dienst][value="'+d+'"]':'[name=dienst]:checked');if(x)x.checked=!!d;if(t){x=f.querySelector('[name=type][value="'+t+'"]');if(x)x.checked=true}toon()}};
  };

  /* ---------- venster (dialog): achtergrond tikken sluit, scroll staat stil ---------- */
  WG.venster=function(d){
    var vorige;
    d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-sluit]'))d.close()});
    d.addEventListener('close',function(){D.documentElement.classList.remove('vast');if(vorige&&vorige.focus)vorige.focus({preventScroll:true})});
    return function(){vorige=D.activeElement;D.documentElement.classList.add('vast');d.showModal()};
  };
  var menu=D.getElementById('menu');
  if(menu&&menu.showModal){var openMenu=WG.venster(menu);$('[data-menu]').forEach(function(k){k.addEventListener('click',openMenu)});menu.addEventListener('click',function(e){if(e.target.closest('a'))menu.close()})}

  /* ---------- actiebalk op de telefoon: zodra de knoppen bovenaan weg zijn ---------- */
  var balk=D.querySelector('[data-balk]'),knoppen=D.querySelector('[data-eerste-knoppen]'),adres=D.querySelector('[data-laatste-knoppen]');
  if(balk&&knoppen&&'IntersectionObserver' in window){var z=new Map([[knoppen,true]]);if(adres)z.set(adres,false);balk.inert=true;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){z.set(e.target,e.isIntersecting)});var aan=true;z.forEach(function(v){if(v)aan=false});balk.classList.toggle('aan',aan);balk.inert=!aan});
    z.forEach(function(_,e){io.observe(e)})}
})();
