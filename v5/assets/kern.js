/* Gedeeld door alle pagina's: open of dicht, prijzen, WhatsApp, menu, actiebalk, ledbord. Geen afhankelijkheden. */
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
  $('[data-nu]').forEach(function(a){if(!a.dataset.nu)a.dataset.nu=a.textContent.trim();a.textContent=vraag?V[s.soort][1]:s.soort==='morgen'?'Route voor morgen':a.dataset.nu;a.href=vraag?W.wa(W.bericht({dienst:'handwas'})):W.route;buiten(a)});
  $('[data-balk] [data-route]:not([data-vast])').forEach(function(a){if(!a.dataset.kort)a.dataset.kort=a.textContent;a.textContent=vraag?kort[s.soort]:a.dataset.kort;a.href=vraag?W.wa(W.bericht({dienst:'handwas'})):W.route});
  /* is de eerste knop een vraag via WhatsApp, dan staat er Route naast in plaats van nog een keer WhatsApp */
  $('[data-balkroute]').forEach(function(a){a.hidden=!vraag;a.previousElementSibling.hidden=vraag});
  $('[data-kan]').forEach(function(e){if(!e.dataset.kan)e.dataset.kan=e.textContent.trim();e.textContent=s.soort==='open'?e.dataset.kan:s.soort==='laat'?'Geen afspraak nodig, maar app even of het vandaag nog lukt.':vraag?'Geen afspraak nodig. App wel even of we '+(s.soort==='morgenonbekend'?'morgen':'vandaag')+' open zijn.':'Geen afspraak nodig. '+s.tekst+'.'});
  D.dispatchEvent(new Event('moment'));
}

/* ---------- berichten ---------- */
W.zeg=function(e){var x=W.extra.find(function(y){return y.id===e.id})||e,z=x.zeg||[x.naam.toLowerCase()];return e.aantal>1?e.aantal+' '+(z[1]||z[0]):z[0]};
W.bericht=function(o){
  if(!o||!(o.dienst||o.vorm))return W.groet+', ik heb een vraag over mijn auto.';
  var d=W.diensten[o.dienst],model=(o.model||'').replace(/\s+/g,' ').trim(),soort={auto:'auto',suv:'SUV',bus:'bus'}[o.type||'auto'],ding=model?model+(o.type&&o.type!=='auto'?' ('+soort+')':''):soort,
      ex=(o.extra||[]).map(W.zeg),bij=ex.length?' Graag met: '+ex.join(', ')+'.'+((o.extra||[]).some(function(e){return e.id==='haar'})?' Ik stuur een foto van de haren mee.':''):'',ook=o.let?' Let op: '+o.let+(/[?!]$/.test(o.let)?'':'.'):'';
  /* eerst kijken of eerst een foto: dan bestel je nog niets */
  if(o.vorm==='vraag')return W.groet+', ik heb een vraag over '+({polijsten:'polijsten',coating:'een keramische coating',handwas:'een handwas of het interieur'}[o.dienst]||'mijn auto')+'.';
  if(o.vorm==='kijk')return W.groet+(o.dienst==='coating'?', ik denk aan een keramische coating voor mijn '+ding+'. Wanneer kan ik mijn lak laten bekijken?':', ik wil de lak van mijn '+ding+' laten bekijken, om te zien of polijsten zin heeft. Wanneer kan ik langskomen?');
  if(o.vorm==='foto')return W.groet+', ik wil weten of de lak van mijn '+ding+' gepolijst moet worden. Ik stuur er foto’s bij.'+ook;
  if(o.vorm==='prijs')return W.groet+', ik wil graag een prijs weten voor mijn '+ding+(d?': '+d.naam.toLowerCase():'')+'. Mijn merk en model: ';
  if(o.dienst==='handwas'&&!ex.length&&!ook)return W.groet+', ik wil langskomen voor een handwas met mijn '+ding+'. '+V[W.soort||'open'][0];
  if(o.dienst==='handwas')return W.groet+', ik wil een handwas voor mijn '+ding+'.'+bij+ook+((o.extra||[]).some(function(e){return e.plannen})?' Wanneer zou ik langs kunnen komen?':' Kan ik daarvoor zo langskomen?');
  if(o.dienst==='advies')return W.groet+', ik weet nog niet wat mijn '+ding+' nodig heeft.'+ook+' Kan ik een paar foto’s sturen voor advies?';
  return W.groet+', ik wil graag mijn '+ding+' '+d.vraag+'.'+bij+ook+(d.prijs&&d.prijs[o.type||'auto']==null?' Wat gaat dat kosten, en wanneer zou ik langs kunnen komen?':' Wanneer zou ik langs kunnen komen?');
};
W.gekozen=null;
W.losse=function(){$('[data-prijsvraag]').forEach(function(a){var x=a.dataset.prijsvraag;a.href=W.wa(W.bericht({vorm:'prijs',dienst:x||null,type:W.type}));if(x)a.hidden=!W.diensten[x].prijs||W.diensten[x].prijs[W.type]!=null;buiten(a)});$('[data-wa]').forEach(function(a){var x=a.dataset.wa;a.href=W.wa(W.bericht(x?{dienst:x,type:W.type,vorm:a.dataset.vorm}:a.dataset.vorm==='vraag'?{dienst:D.body.dataset.dienst,vorm:'vraag'}:W.gekozen||(D.body.dataset.dienst?{dienst:D.body.dataset.dienst,vorm:'vraag'}:null)));buiten(a)})};
$('[data-reviews]').forEach(function(a){a.href=W.reviews.url;buiten(a)});
$('[data-route]').forEach(function(a){a.href=W.route+(a.dataset.route?'&travelmode='+a.dataset.route:'');buiten(a)});

/* ---------- soort auto: één keuze, alle prijzen in dat vak schuiven mee ---------- */
W.type='auto';
W.zetType=function(t){W.type=t;try{sessionStorage.setItem('wg-type',t)}catch(e){}
  $('[data-prijs]').forEach(function(e){var a=e.dataset.prijs.split('.');if(a[1])return;e.textContent=W.prijs(a[0],e.closest('[data-typevak]')?t:'auto')});
  $('[data-tijd]').forEach(function(e){if(e.closest('[data-typevak]'))e.textContent=W.tijd(e.dataset.tijd,t)});
  $('[data-typekeuze] input').forEach(function(i){i.checked=i.value===t});
  $('[data-alsaanvraag]').forEach(function(e){e.hidden=t==='auto'});
  W.losse();D.dispatchEvent(new Event('type'))};
/* vakjes met de prijs voor een personenauto: kwam je met een SUV of bus, dan zeggen we wat daarvoor geldt */
W.soortprijs=function(){$('[data-soortprijs]').forEach(function(e){if(!e.dataset.auto)e.dataset.auto=e.textContent;var x=W.diensten[e.dataset.soortprijs];e.textContent=W.type==='auto'||x.prijs[W.type]!=null?e.dataset.auto:'Dit is voor een personenauto. Voor een '+{suv:'SUV of jeep',bus:'bus'}[W.type]+' hoor je het bedrag na het bekijken.'})};
$('[data-typekeuze]').forEach(function(f){f.addEventListener('change',function(e){W.zetType(e.target.value)})});

/* ---------- ledbord: 112 x 40 lampjes, zoals het bord aan de gevel ---------- */
var B=112,H=40,P=12,grond,aan,af;
function bol(k,g){var s=D.createElement('canvas');s.width=s.height=P;var c=s.getContext('2d');c.fillStyle=k;c.beginPath();c.arc(P/2,P/2,g?4.5:3.1,0,7);c.fill();if(g){c.fillStyle=g;c.beginPath();c.arc(P/2,P/2,2,0,7);c.fill()}return s}
function bereid(){if(grond)return;aan=bol('#ff2d20','#ff9a86');af=bol('#2a1212');grond=D.createElement('canvas');grond.width=B*P;grond.height=H*P;var g=grond.getContext('2d');g.fillStyle='#0d0a0a';g.fillRect(0,0,B*P,H*P);for(var j=0;j<H;j++)for(var i=0;i<B;i++)g.drawImage((i===0||j===0||i===B-1||j===H-1)&&((i+j)%2===0)?aan:af,i*P,j*P)}
function maak(r){var s=D.createElement('canvas');s.width=B;s.height=H;var g=s.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
  var h=[15,19],f=function(p){return'bold '+p+'px Arial, Helvetica, sans-serif'};
  r.forEach(function(t,n){var p=h[n];g.font=f(p);while(g.measureText(t).width>B-10&&p>8){p--;g.font=f(p)}g.fillText(t,B/2,n===0?15:35)});
  var d=g.getImageData(0,0,B,H).data,o=new Uint8Array(B*H);for(var i=0;i<B*H;i++)o[i]=d[i*4+3]>118?1:0;return o}
W.led=function(c){bereid();var x=c.getContext('2d'),raster=null,sleutel='',anim=0;
  function teken(r,s){x.drawImage(grond,0,0);if(!r)return;for(var j=1;j<H-1;j++)for(var i=1;i<B-1;i++){var y=j+s;if(y>=0&&y<H&&r[y*B+i])x.drawImage(aan,i*P,j*P)}}
  /* oude tekst schuift weg, bord is even leeg, dan pas de nieuwe */
  function zet(a,b){a=String(a).replace(/\u202f/g,' ');b=String(b).replace(/\u202f/g,' ');if(sleutel===a+'|'+b)return;sleutel=a+'|'+b;var n=maak([a,b]),o=raster;raster=n;clearInterval(anim);if(!o||W.rustig){teken(n,0);return}var s=0,fase=0;anim=setInterval(function(){if(!fase){s+=8;teken(o,s);if(s>=H){fase=1;s=-H}}else{s=Math.min(0,s+8);teken(n,s);if(!s)clearInterval(anim)}},30)}
  var t=(c.dataset.led||'').split('|');zet(t[0]||'',t[1]||'');c.zet=zet;return zet};
$('canvas[data-led]').forEach(W.led);
/* het bord in de opening vertelt of we open zijn */
function welkom(){$('canvas[data-ledstand]').forEach(function(c){var s=W.nustand,m={open:['Welkom','Nu open'],laat:['Nog open',s.kort.replace('Open ','')],straks:['Vandaag open','vanaf '+s.kort.replace('Open vanaf ','')],morgen:['Nu gesloten',s.kort.replace('Morgen vanaf','Morgen')],onbekend:['Feestdag','App even'],morgenonbekend:['Nu gesloten','App voor morgen'],dicht:['Nu gesloten','App even']}[s.soort];c.zet(m[0],m[1])})}
D.addEventListener('moment',welkom);D.addEventListener('bord',welkom);

stand();var eerder='auto';try{eerder=sessionStorage.getItem('wg-type')||'auto'}catch(e){}if(W.types[eerder]&&eerder!=='auto')W.zetType(eerder);else W.losse();setInterval(stand,60000);D.addEventListener('moment',W.losse);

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
  var io=new IntersectionObserver(function(es){es.forEach(function(e){z.set(e.target,e.isIntersecting)});var a=true;z.forEach(function(x){if(x)a=false});balk.classList.toggle('aan',a);balk.inert=!a});
  z.forEach(function(_,e){io.observe(e)})}

/* klein scherm: de kop gaat weg als je leest en komt terug zodra je omhoog veegt */
var kop=D.querySelector('.kop'),laag=matchMedia('(max-width:899px) and (max-height:620px)'),yOud=scrollY;
addEventListener('scroll',function(){var y=scrollY;if(!laag.matches){kop.classList.remove('omhoog');return}if(Math.abs(y-yOud)<6)return;kop.classList.toggle('omhoog',y>yOud&&y>140);yOud=y},{passive:true});kop.addEventListener('focusin',function(){kop.classList.remove('omhoog')});

/* foto's die pas nodig zijn als je ze kiest */
W.laadFoto=function(x){if(x&&x.dataset.set){x.srcset=x.dataset.set;x.src=x.dataset.src;x.removeAttribute('data-set')}return x&&x.decode?x.decode().catch(function(){}):Promise.resolve()};
/* van stand wisselen zonder leeg beeld: de oude foto blijft liggen tot de nieuwe klaar is */
W.wissel=function(vak,n){var im=$('img',vak).filter(function(x){return x.hasAttribute('data-beeld')}),x=im.find(function(i){return i.dataset.beeld===n});if(!x)return Promise.resolve();vak.dataset.wil=n;
  return W.laadFoto(x).then(function(){if(vak.dataset.wil!==n)return;var oud=im.filter(function(i){return i.classList.contains('op')&&i!==x});oud.forEach(function(i){i.classList.add('onder')});x.classList.remove('onder');x.classList.add('op');im.forEach(function(i){if(i!==x)i.classList.remove('op')});setTimeout(function(){oud.forEach(function(i){i.classList.remove('onder')})},170)})};
/* anker met een vraag erin: open hem */
function ankervraag(){var e=location.hash&&D.getElementById(decodeURIComponent(location.hash.slice(1)));if(e&&e.tagName==='DETAILS')e.open=true}
ankervraag();addEventListener('hashchange',ankervraag);
/* in de preview: ?nu= en ?controle= gaan mee naar de volgende pagina */
var mee=(location.search.match(/(?:nu|controle)=[^&]*/g)||[]).join('&');if(mee)$('a[href^="/"]').forEach(function(a){var h=a.getAttribute('href').split('#');a.setAttribute('href',h[0]+(h[0].indexOf('?')>-1?'&':'?')+mee+(h[1]?'#'+h[1]:''))});
/* controlestand: ?controle=1 laat zien wat de eigenaar nog moet bevestigen */
if(/[?&]controle/.test(location.search)){var bas=D.querySelector('link[rel=stylesheet]').href.replace(/stijl\.css.*/,'');['controle-lijst.js','controle.js'].forEach(function(f){var s=D.createElement('script');s.src=bas+f;s.async=false;D.body.appendChild(s)})}
})();
