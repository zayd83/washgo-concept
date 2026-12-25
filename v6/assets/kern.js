/* Gedeeld door alle pagina's: open of dicht, klasse, WhatsApp-berichten, menu, actiebalk. Geen afhankelijkheden. */
(function(){
var W=window.WG,D=document,$=W.$=function(s,r){return[].slice.call((r||D).querySelectorAll(s))};
W.rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- moment van de dag: [slotvraag in het bericht, knop] ---------- */
var V={open:['Is het nu druk?','Vraag of het nu druk is'],laat:['Lukt dat vandaag nog?','Vraag of het nog lukt'],straks:['Is het vandaag druk?','Vraag of het vandaag druk is'],morgen:['Is het morgen druk?','Vraag of het morgen druk is'],
  onbekend:['Zijn jullie vandaag open?','Vraag of we open zijn'],morgenonbekend:['Zijn jullie morgen open?','Vraag of we morgen open zijn'],dicht:['Wanneer kan ik terecht?','Vraag wanneer je terecht kunt']},
  kort={laat:'Lukt het nog?',onbekend:'Zijn we open?',morgenonbekend:'Zijn we open?',dicht:'Wanneer open?'},laatste;
W.vraagEerst=function(){return/onbekend|dicht|laat/.test(W.soort)};
function buiten(a){a.target='_blank';a.rel='noopener'}
function stand(){
  var s=W.stand(),t=W.deel(W.nu()),nieuw=laatste!==s.soort;W.soort=laatste=s.soort;W.nustand=s;
  $('[data-open]').forEach(function(e){e.textContent=e.dataset.open==='kort'?s.kort:s.tekst;e.classList.toggle('is-open',s.open)});
  $('[data-dag]').forEach(function(e){var d=+e.dataset.dag,u=e.querySelector('[data-uren]'),x=W.urenVan(W.deel(new Date(W.nu().getTime()+((d-t.dag+7)%7)*864e5))),n=e.querySelector('dt');
    e.classList.toggle('vandaag',d===t.dag);if(!n.dataset.naam)n.dataset.naam=n.textContent;n.textContent=n.dataset.naam+(x.feest?', '+x.feest:'');
    u.textContent=x.uren===null?'app even':x.uren==='dicht'?'gesloten':W.uur(x.uren[0])+' tot '+W.uur(x.uren[1])});
  if(!nieuw)return;
  var vraag=W.vraagEerst();
  $('[data-nu]').forEach(function(a){if(!a.dataset.nu)a.dataset.nu=a.textContent.trim();a.textContent=vraag?V[s.soort][1]:s.soort==='morgen'?'Route voor morgen':a.dataset.nu;a.href=vraag?W.wa(W.bericht({soort:'quick'})):W.route;buiten(a)});
  $('[data-balk] [data-route]:not([data-vast])').forEach(function(a){if(!a.dataset.kort)a.dataset.kort=a.textContent;a.textContent=vraag?kort[s.soort]:a.dataset.kort;a.href=vraag?W.wa(W.bericht({soort:'quick'})):W.route});
  /* is de eerste knop een vraag via WhatsApp, dan staat er Route naast in plaats van nog een keer WhatsApp */
  $('[data-balkroute]').forEach(function(a){a.hidden=!vraag;a.previousElementSibling.hidden=vraag});
  $('[data-kan]').forEach(function(e){if(!e.dataset.kan)e.dataset.kan=e.textContent.trim();e.textContent=s.soort==='open'?e.dataset.kan:s.soort==='laat'?'Geen afspraak nodig, maar app even of het vandaag nog lukt.':vraag?'Geen afspraak nodig. App wel even of we '+(s.soort==='morgenonbekend'?'morgen':'vandaag')+' open zijn.':'Geen afspraak nodig. '+s.tekst+'.'});
  D.dispatchEvent(new Event('moment'));
}

/* ---------- berichten ---------- */
function ding(o){var k=W.klassen[o.klasse||W.klasse],m=(o.model||'').replace(/\s+/g,' ').trim();return m||(k?'auto ('+k.naam+')':'auto')}
W.zeg=function(e){var x=W.upgrades.find(function(y){return y.id===e.id})||e;return e.aantal>1?e.aantal+' '+(x.zeg[1]||x.zeg[0]):x.zeg[0]};
var LAK={polijsten:'polijsten',coating:'een keramische coating',ppf:'PPF',beide:'PPF en een keramische coating'};
W.bericht=function(o){
  if(!o||!o.soort)return W.groet+', ik heb een vraag over mijn auto.';
  var d=ding(o),ex=(o.extra||[]).map(W.zeg),bij=ex.length?' Graag met: '+ex.join(', ')+'.':'',ook=o.let?' Let op: '+o.let+(/[?!.]$/.test(o.let)?'':'.'):'',wan=o.wanneer?' Het liefst '+o.wanneer+'.':'',som=o.som?' Op de site kom ik uit op v.a. '+W.euro(o.som).replace('\u202f',' ')+'.':'',t;
  if(o.soort==='vraag')return W.groet+', ik heb een vraag'+(o.over?' over '+(LAK[o.over]||o.over):' over mijn auto')+'.';
  if(o.soort==='foto')return W.groet+', ik wil weten of de lak van mijn '+d+' gepolijst moet worden. Ik stuur er foto\u2019s bij.'+ook;
  if(o.soort==='twijfel')return W.groet+', ik twijfel tussen coating en PPF voor mijn '+d+(o.jaar?' uit '+o.jaar:'')+'.'+(o.staat?' De lak: '+o.staat+'.':'')+' Kan ik een paar foto\u2019s sturen voor advies?';
  if(o.soort==='advies')return W.groet+', ik weet nog niet wat mijn '+d+' nodig heeft.'+ook+' Kan ik een paar foto\u2019s sturen voor advies?';
  if(LAK[o.soort]){t=W.groet+', ik wil graag een offerte voor '+LAK[o.soort]+' op mijn '+d+(o.jaar?' uit '+o.jaar:'')+'.';if(o.deel)t+=' Het gaat om: '+o.deel+'.';if(o.staat)t+=' De lak: '+o.staat+'.';return t+ook+wan+' Wanneer kan ik hem laten bekijken?'}
  if(/^(quick|buiten|binnen)$/.test(o.soort)){t=W.groet+', ik wil langskomen voor '+(o.soort==='quick'?'een Quick Treatment':'alleen '+(o.soort==='buiten'?'de buitenkant':'de binnenkant'))+' met mijn '+d+'.'+bij+ook+som;
    return t+wan+(ex.length||o.wanneer?' Wanneer kan ik komen?':' '+V[W.soort||'open'][0])}
  return W.groet+', ik wil graag een '+W.treatments[o.soort].naam+' Treatment voor mijn '+d+'.'+bij+ook+som+wan+' Wat wordt de prijs, en wanneer kan ik komen?';
};
W.gekozen=null;
W.losse=function(){$('[data-wa]').forEach(function(a){var x=a.dataset.wa;a.href=W.wa(W.bericht(x?{soort:x,over:a.dataset.over}:W.gekozen||(D.body.dataset.over?{soort:'vraag',over:D.body.dataset.over}:null)));buiten(a)})};
$('[data-reviews]').forEach(function(a){a.href=W.reviews.url;buiten(a)});
$('[data-route]').forEach(function(a){a.href=W.route+(a.dataset.route?'&travelmode='+a.dataset.route:'');buiten(a)});

/* ---------- klasse van de auto: één keuze, onthouden voor de hele site ---------- */
W.klasse=null;
W.zetKlasse=function(k){W.klasse=W.klassen[k]?k:null;try{sessionStorage.setItem('wg-klasse',W.klasse||'')}catch(e){}
  $('[data-klassekeuze] input').forEach(function(i){i.checked=i.value===W.klasse});W.losse();D.dispatchEvent(new Event('klasse'))};
$('[data-klassekeuze]').forEach(function(f){f.addEventListener('change',function(e){W.zetKlasse(e.target.value)})});

stand();var eerder='';try{eerder=sessionStorage.getItem('wg-klasse')||''}catch(e){}if(W.klassen[eerder])setTimeout(function(){W.zetKlasse(eerder)},0);else W.losse();setInterval(stand,60000);D.addEventListener('moment',W.losse);

/* ---------- keuzemenu in de kop ---------- */
$('.uitklap').forEach(function(u){var k=u.querySelector('button'),s=u.querySelector('.sub'),dicht;
  function zet(open){clearTimeout(dicht);k.setAttribute('aria-expanded',open);s.hidden=!open}
  var muis=matchMedia('(hover:hover) and (pointer:fine)').matches;
  /* een muis opent al bij het aanwijzen, klikken houdt hem dan open. Toetsenbord en vinger wisselen gewoon. */
  k.addEventListener('click',function(e){zet(muis&&e.detail>0?true:k.getAttribute('aria-expanded')!=='true')});
  if(muis){u.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')zet(true)});u.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')dicht=setTimeout(function(){if(!u.contains(D.activeElement)||D.activeElement===k)zet(false)},180)})}
  u.addEventListener('keydown',function(e){if(e.key==='Escape'){zet(false);k.focus()}});
  u.addEventListener('focusout',function(e){if(e.relatedTarget&&!u.contains(e.relatedTarget))zet(false)});
  D.addEventListener('pointerdown',function(e){if(!u.contains(e.target))zet(false)});
  s.addEventListener('click',function(e){if(e.target.closest('a'))zet(false)})});

/* ---------- vensters (dialog) ---------- */
W.venster=function(d){var vorige;
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-sluit]'))d.close()});
  d.addEventListener('close',function(){D.documentElement.classList.remove('vast');if(vorige&&vorige.focus)vorige.focus({preventScroll:true})});
  return function(){vorige=D.activeElement;D.documentElement.classList.add('vast');d.showModal()}};
var menu=D.getElementById('menu');
if(menu&&menu.showModal){var open=W.venster(menu);$('[data-menu]').forEach(function(k){k.addEventListener('click',open)});menu.addEventListener('click',function(e){if(e.target.closest('a'))menu.close()})}

/* ---------- actiebalk op de telefoon: zodra de knoppen bovenaan weg zijn ---------- */
var balk=D.querySelector('[data-balk]'),eerst=D.querySelector('[data-eerste-knoppen]'),laatst=D.querySelector('[data-laatste-knoppen]');
if(balk&&'IntersectionObserver' in window){var z=new Map();if(eerst)z.set(eerst,true);if(laatst)z.set(laatst,false);balk.inert=true;
  $('[data-geenbalk]').forEach(function(e){z.set(e,false)});
  function balkstand(){var a=true;z.forEach(function(x){if(x)a=false});balk.classList.toggle('aan',a);balk.inert=!a}
  var infilm=false,io=new IntersectionObserver(function(es){es.forEach(function(e){z.set(e.target,e.isIntersecting&&!(infilm&&e.target===eerst))});balkstand()});
  /* de knoppen in de film blijven op hun plek staan, ook als je ze niet meer ziet */
  D.addEventListener('film',function(e){infilm=e.detail;if(eerst)z.set(eerst,!infilm);balkstand()});
  z.forEach(function(_,e){io.observe(e)})}

/* klein scherm: de kop gaat weg als je leest en komt terug zodra je omhoog veegt */
var kop=D.querySelector('.kop'),laag=matchMedia('(max-width:899px) and (max-height:620px)'),yOud=scrollY;
addEventListener('scroll',function(){var y=scrollY;if(!laag.matches){kop.classList.remove('omhoog');return}if(Math.abs(y-yOud)<6)return;if(D.querySelector('.film.loopt')&&y<D.querySelector('.film').offsetHeight-300){kop.classList.remove('omhoog');yOud=y;return}kop.classList.toggle('omhoog',y>yOud&&y>140);yOud=y},{passive:true});kop.addEventListener('focusin',function(){kop.classList.remove('omhoog')});

/* pas afspelen als hij in beeld is, en nooit met geluid */
if('IntersectionObserver' in window){var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&!W.rustig){if(!v.src&&v.dataset.src)v.src=v.dataset.src;var p=v.play();if(p)p.catch(function(){v.controls=true})}else v.pause()})},{rootMargin:'120px'});$('video[data-lus]').forEach(function(v){vio.observe(v)});if(W.rustig)$('video[data-lus]').forEach(function(v){v.src=v.dataset.src;v.controls=true})}
/* anker met een vraag erin: open hem */
function ankervraag(){var e=location.hash&&D.getElementById(decodeURIComponent(location.hash.slice(1)));if(e&&e.tagName==='DETAILS')e.open=true}
ankervraag();addEventListener('hashchange',ankervraag);
/* in de preview: ?nu= en ?controle= gaan mee naar de volgende pagina */
var mee=(location.search.match(/(?:nu|controle)=[^&]*/g)||[]).join('&');if(mee)$('a[href^="/"]').forEach(function(a){var h=a.getAttribute('href').split('#');a.setAttribute('href',h[0]+(h[0].indexOf('?')>-1?'&':'?')+mee+(h[1]?'#'+h[1]:''))});
/* controlestand: ?controle=1 laat zien wat de eigenaar nog moet bevestigen */
if(/[?&]controle/.test(location.search)){var bas=D.querySelector('link[rel=stylesheet]').href.replace(/stijl\.css.*/,'');['controle-lijst.js','controle.js'].forEach(function(f){var s=D.createElement('script');s.src=bas+f;s.async=false;D.body.appendChild(s)})}
})();
