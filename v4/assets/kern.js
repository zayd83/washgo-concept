/* Gedeeld door A, B en C: open of dicht, prijzen, WhatsApp, aanvraag, menu, actiebalk. Geen afhankelijkheden. */
(function(){
  var G=window.WG,D=document,$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
  WG.rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* open of dicht staat in klok.js, die laadt bovenaan zodat de eerste tekst meteen klopt */
  /* per soort moment: de slotvraag in het bericht, en de knop die daarbij hoort */
  var V={open:['Is het nu druk?','Vraag of het nu druk is'],laat:['Lukt dat vandaag nog?','Vraag of het nog lukt'],straks:['Is het vandaag druk?','Vraag of het vandaag druk is'],
    morgen:['Is het morgen druk?','Vraag of het morgen druk is'],onbekend:['Zijn jullie vandaag open?','Vraag of we open zijn'],morgenonbekend:['Zijn jullie morgen open?','Vraag of we morgen open zijn'],dicht:['Wanneer kan ik terecht?','Vraag wanneer je terecht kunt']},
    kort={laat:'Lukt het nog?',onbekend:'Zijn we open?',morgenonbekend:'Zijn we open?',dicht:'Wanneer open?'};
  var laatste;
  function stand(){var s=WG.stand(),t=WG.deel(WG.nu()),nieuw=laatste!==s.soort;WG.soort=laatste=s.soort;
    $('[data-open]').forEach(function(e){e.textContent=e.dataset.open==='kort'?s.kort:s.tekst;e.classList.toggle('is-open',s.open)});
    /* openingstijden: de komende zeven dagen, met feestdagen erin */
    $('[data-dag]').forEach(function(e){var d=+e.dataset.dag,u=e.querySelector('[data-uren]'),x=WG.urenVan(WG.deel(new Date(WG.nu().getTime()+((d-t.dag+7)%7)*864e5))),n=e.querySelector('dt');
      e.classList.toggle('vandaag',d===t.dag);if(!n.dataset.naam)n.dataset.naam=n.textContent;n.textContent=n.dataset.naam+(x.feest?', '+x.feest:'');
      u.textContent=x.uren===null?'app even':x.uren==='dicht'?'gesloten':WG.uur(x.uren[0])+' tot '+WG.uur(x.uren[1])});
    if(!nieuw)return;D.documentElement.dataset.dag=s.soort;
    /* is het de vraag of we open zijn, dan is vragen de hoofdknop en niet de route */
    var vraag=/onbekend|dicht|laat/.test(s.soort);
    $('[data-nu]').forEach(function(a){if(!a.dataset.nu)a.dataset.nu=a.textContent.trim();a.textContent=vraag?V[s.soort][1]:a.dataset.nu;a.href=vraag?WG.wa(WG.bericht({dienst:'handwas'})):G.route;a.target='_blank';a.rel='noopener'});
    $('[data-balk] [data-route]').forEach(function(a){if(!a.dataset.kort)a.dataset.kort=a.textContent;a.textContent=vraag?kort[s.soort]:a.dataset.kort;a.href=vraag?WG.wa(WG.bericht({dienst:'handwas'})):G.route});
    $('[data-weg]').forEach(function(e){e.hidden=vraag});
    $('[data-kan]').forEach(function(e){if(!e.dataset.kan)e.dataset.kan=e.textContent.trim();e.textContent=s.soort==='open'?e.dataset.kan:s.soort==='laat'?'Geen afspraak nodig, maar app even of het vandaag nog lukt.':vraag?'Geen afspraak nodig. '+(s.soort==='onbekend'?'App wel even of we vandaag open zijn.':s.soort==='dicht'?'App even wanneer we weer open zijn.':'App wel even of we morgen open zijn.'):'Geen afspraak nodig. '+s.tekst+'.'});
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
  $('[data-reviews]').forEach(function(a){a.href=G.reviews;a.target='_blank';a.rel='noopener'});
  $('[data-route]').forEach(function(a){a.href=G.route;a.target='_blank';a.rel='noopener'});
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
      uit('uitleg').forEach(function(e){e.textContent=d.uitleg||''});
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
