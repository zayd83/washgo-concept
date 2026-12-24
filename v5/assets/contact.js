(function(){
var W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)};
/* aanvraag: het bericht groeit mee, versturen doet de klant zelf */
var f=el('aanvraagform'),knop=el('verstuur');
var wil=(location.search.match(/[?&]dienst=(\w+)/)||[])[1];if(wil&&W.diensten[wil])f.querySelector('[name=dienst][value='+wil+']').checked=true;
function toon(){
  var d=f.querySelector('[name=dienst]:checked'),w=f.querySelector('[name=wanneer]:checked'),let_=f.elements['let'].value.replace(/\s+/g,' ').trim().replace(/[.\s]+$/,'');
  if(!d){knop.classList.add('nogniet');knop.setAttribute('aria-disabled','true');knop.href=W.wa(W.bericht());return}
  var o={dienst:d.value,type:W.type,model:f.elements.model.value,let:let_},t=W.bericht(o);if(w&&w.value)t=t.replace(/( (?:Wat gaat dat kosten, en w|W)anneer zou ik langs kunnen komen\?)$/,(w.value==='zo snel mogelijk'?' Het liefst zo snel mogelijk.':' Het liefst '+(w.value==='doordeweeks'?'doordeweeks':'op '+w.value)+'.')+'$1');
  if(w&&!w.value)w=null;
  /* handwas op een andere dag: dan vraag je niet of het nu druk is */
  if(w&&w.value!=='zo snel mogelijk'&&d.value==='handwas'&&!let_)t=t.replace(/langskomen voor een handwas( met [^.]*\.).*$/,(w.value==='doordeweeks'?'doordeweeks':'op '+w.value)+' langskomen voor een handwas$1 '+(w.value==='doordeweeks'?'Wanneer is het rustig?':'Is het dan druk?'));
  else if(w&&w.value!=='zo snel mogelijk'&&/^(handwas|advies)$/.test(d.value))t+=' '+(d.value==='handwas'?'Ik wil het liefst ':'Langskomen kan ik het liefst ')+(w.value==='doordeweeks'?'doordeweeks':'op '+w.value)+(d.value==='handwas'?' komen.':'.');
  el('brief').textContent=t;knop.classList.remove('nogniet');knop.removeAttribute('aria-disabled');knop.href=W.wa(t);el('mailen').href='mailto:'+W.email+'?subject='+encodeURIComponent(W.diensten[d.value].naam)+'&body='+encodeURIComponent(t);
  el('geldregel').textContent=d.value==='advies'?'Advies kost niets.':W.diensten[d.value].naam+': '+W.prijs(d.value,W.type)+(W.tijd(d.value,W.type)?', '+W.tijd(d.value,W.type):'')+'.';
  W.gekozen=o;W.losse();
}
f.addEventListener('change',toon);f.addEventListener('input',toon);D.addEventListener('type',toon);D.addEventListener('moment',toon);f.addEventListener('submit',function(e){e.preventDefault()});
knop.addEventListener('click',function(e){if(knop.hasAttribute('aria-disabled')){e.preventDefault();f.querySelector('[name=dienst]').focus()}});toon();addEventListener('pageshow',function(){setTimeout(toon,0)});
/* vragen: onderwerp en zoeken */
var lijst=$('#lijst details'),zoek=el('zoek'),alles=false;
var stil=/^(hoe|is|een|wat|kan|kun|kunnen|ik|je|jij|jullie|mijn|me|de|het|voor|met|of|te|van|en|moet|mag|krijg|krijgen|er|in|op|bij|naar|zo|dat|die|dit|zijn|hebben|heb|heeft|doen|doe|wil|graag|auto|waar|wie|ook|nog|al)$/;
var gelijk={route:'adres',klacht:'misgaat',klagen:'misgaat',kinderstoel:'kinderzitje',babystoel:'kinderzitje',autostoel:'kinderzitje',openingstijden:'openingstijden',openingstijd:'openingstijden',open:'openingstijden',dicht:'openingstijden',adres:'adres',nummer:'telefoonnummer',telefoon:'telefoonnummer',bellen:'telefoonnummer',filmpje:'tiktok',video:'tiktok',instagram:'tiktok',duur:'prijs kosten',kosten:'prijs',vlek:'vlek vlekken',koffie:'vlek vlekken',haar:'hondenharen dier',haren:'hondenharen dier',brons:'handwas plus',zilver:'grondig interieur',goud:'polijsten goud',diamant:'coating diamant',suv:'suv jeep',kerst:'kerst feestdagen',nieuwjaar:'nieuwjaarsdag',verzekerd:'schade misgaat',merk:'product aanbieder',hond:'hondenharen dier kat poes',regen:'nat weer water',goedkoop:'prijs kosten geld',garantie:'garantie schade',creditcard:'betalen pinnen ideal contant tikkie',tesla:'elektrische',elektrisch:'elektrische',hybride:'elektrische',camper:'camper caravan bus',kras:'krassen krasje swirl',stank:'geur lucht rook',roken:'rook geur',busje:'bus bedrijfsauto',glascoating:'keramische coating',folie:'folie ppf wrap',tijd:'duurt lang uur laat',parkeren:'parkeren kade'};
function schoon(t){return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
lijst.forEach(function(d){d.zoek=schoon(d.textContent);d.kopzoek=schoon(d.querySelector('summary').textContent)});
/* eerst waar het woord in de vraag staat, dan in het antwoord. Woorden die hetzelfde betekenen tellen pas als niets letterlijk past. */
function letterlijk(d,w){if(w==='duur')return 0;if(/^openings?|^(maan|dins|woens|donder|vrij|zater|zon)dag/.test(w)&&/openingstijden/.test(d.kopzoek))return 4;if(/^openings?/.test(w))return /openingstijden/.test(d.kopzoek)?4:0;if(w==='duurt'&&/hoe lang|wachten/.test(d.kopzoek))return 3;if(w===d.dataset.o)return d.kopzoek.indexOf(w)>-1?3:2.5;var st=w.length>5?w.slice(0,-2):w;return d.kopzoek.indexOf(st)>-1?3:d.zoek.indexOf(st)>-1?2:/^(prijs|prijz|kost|geld)/.test(w)&&d.dataset.o==='prijs'?2:0}
function raak(d,w){var x=letterlijk(d,w);if(x)return x;if(lijst.some(function(e){return letterlijk(e,w)}))return 0;for(var g in gelijk)if(g.indexOf(w)===0||w.indexOf(g)===0||(g.length>3&&w.indexOf(g)>-1)){var l=gelijk[g].split(' ');return l.some(function(s){return d.kopzoek.indexOf(s)>-1})?1.6:l.some(function(s){return d.zoek.indexOf(s)>-1})?1:0}return 0}
var vak=el('lijst');
function filter(){var q=schoon(zoek.value).split(/\s+/).filter(function(w){return w.length>1}),streng=true,o=D.querySelector('[name=onderwerp]:checked').value,n=0,kort=!q.length&&o==='alles'&&!alles;
  /* gewone zinnen mogen ook: kleine woorden tellen niet mee, en past er niets op alle woorden, dan op zo veel mogelijk */
  var kern=q.filter(function(w){return!stil.test(w)});if(kern.length)q=kern;if(q.indexOf('duurt')>-1)q=q.filter(function(w){return w!=='lang'});
  if(q.length>1&&!lijst.some(function(d){return(o==='alles'||d.dataset.o===o)&&q.every(function(w){return raak(d,w)>0})}))streng=false;
  lijst.forEach(function(d){var past=(o==='alles'||d.dataset.o===o)&&(!q.length||(streng?q.every(function(w){return raak(d,w)>0}):q.some(function(w){return raak(d,w)>1}))),aan=past&&(!kort||d.hasAttribute('data-top'));d.hidden=!aan;if(aan)n++});
  (q.length?lijst.slice().sort(function(a,b){return q.reduce(function(s,w){return s+raak(b,w)-raak(a,w)},0)||lijst.indexOf(a)-lijst.indexOf(b)}):lijst).forEach(function(d){vak.appendChild(d)});
  el('meest').textContent=kort?'Meest gevraagd':n+(n===1?' antwoord':' antwoorden');el('toonalles').hidden=!kort;el('geen').hidden=n>0}
zoek.addEventListener('input',filter);el('onderwerp').addEventListener('change',filter);el('toonalles').addEventListener('click',function(){alles=true;filter();lijst.find(function(d){return!d.hasAttribute('data-top')}).querySelector('summary').focus()});
var h=location.hash.slice(1);if(/^v-/.test(h)&&el(h))alles=true;filter();if(/^v-/.test(h)&&el(h))el(h).scrollIntoView();
})();
