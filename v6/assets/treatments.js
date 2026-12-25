(function(){
var W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)},f=el('samenform'),wens={},aantal={},R=W.rang,wissel=null,kant={buiten:'Alleen buiten',binnen:'Alleen binnen'};
function up(id){return W.upgrades.find(function(u){return u.id===id})}
function basis(){return f.querySelector('[name=basis]:checked').value}
/* prijs van de basis: voor Quick en losse kanten weten we hem per klasse, voor de rest alleen de vanafprijs */
function start(b){var k=W.klassen[W.klasse]||W.klassen.city;return b==='quick'?k.combi:kant[b]?k[b]:W.treatments[b].prijs}
/* past een upgrade bij deze basis? 'in' = zit er al bij, 'nee' = hoort bij de andere kant van de auto, 'dubbel' = al gedekt door alle stoelen */
function past(u,b){if(kant[b])return u.waar===b?(u.id==='stoel'&&wens.stoelen?'dubbel':'ja'):'nee';if(W.zitin(u,b))return'in';return u.id==='stoel'&&wens.stoelen?'dubbel':'ja'}
function keuze(b){return W.upgrades.filter(function(u){return wens[u.id]&&past(u,b)==='ja'}).map(function(u){return{id:u.id,aantal:u.per?aantal[u.id]||1:1,u:u}})}
function totaal(b){return keuze(b).reduce(function(s,x){return s+x.u.prijs*x.aantal},start(b))}
function reken(){
  var b=basis(),k=W.klassen[W.klasse],naam=kant[b]||W.treatments[b].naam+' Treatment',vast=b==='quick'||!!kant[b],ex=keuze(b),som=totaal(b);
  $('[data-up]',f).forEach(function(r){var u=up(r.dataset.up),p=past(u,b),i=r.querySelector('input'),a=r.querySelector('.aantal');i.disabled=p!=='ja';i.checked=p==='in'||p==='ja'&&!!wens[u.id];r.classList.toggle('uit',p!=='ja');r.classList.toggle('in',p==='in');
    r.dataset.reden=p==='in'?'Zit erbij':p==='dubbel'?'Zit in alle stoelen':p==='nee'?'Hoort bij '+u.waar:'';if(a){a.hidden=!(p==='ja'&&wens[u.id]);a.querySelector('output').textContent=aantal[u.id]||1}});
  /* voor Shine, Deep en Showroom kennen we alleen de laagste prijs. Kies je een grotere klasse, dan noemen we geen bedrag dat niet klopt. */
  var open=!vast&&k&&W.klasse!=='city',bp=el('b-som').parentNode;bp.classList.toggle('vooraf',!!open);
  el('b-naam').textContent=el('t-naam').textContent=naam;el('b-som').textContent=open?'Prijs vooraf':W.euro(som);el('t-som').textContent=open?'Prijs vooraf':'v.a. '+W.euro(som);
  el('b-regels').innerHTML=[[naam+(k&&vast?', '+k.naam:''),open?null:start(b)]].concat(ex.map(function(x){return[(x.aantal>1?x.aantal+' keer ':'')+x.u.naam,x.u.prijs*x.aantal]})).map(function(r){return'<li><span>'+r[0]+'</span><b>'+(r[1]==null?'op maat':W.euro(r[1]))+'</b></li>'}).join('');
  /* eerlijk: is een andere treatment met alles erin goedkoper, dan zeggen we dat. Alleen als we de prijs voor deze klasse kennen. */
  var tip='';wissel=null;if(!kant[b]&&(!W.klasse||W.klasse==='city'))R.slice(R.indexOf(b)+1).forEach(function(t){var s=totaal(t);if(s<=som&&ex.some(function(x){return W.zitin(x.u,t)})){tip=W.treatments[t].naam+(s<som?' heeft dit ook en is voordeliger: v.a. ':' kost hetzelfde en daar zit meer in: v.a. ')+W.euro(s)+'.';wissel=t}});
  /* grotere klasse: we weten alleen de laagste prijs, dus we wijzen erop en laten de klant vragen */
  if(!tip&&vast&&!kant[b]&&k&&W.klasse!=='city')R.slice(1).forEach(function(t){var s=totaal(t);if(s<som&&ex.some(function(x){return W.zitin(x.u,t)})){tip=W.treatments[t].naam+' heeft dit ook, v.a. '+W.euro(s)+'. Vraag wat hij voor een '+k.naam+' kost.';wissel=t}});
  if(!wissel&&!tip&&wens.stoel&&(aantal.stoel||1)*40>=150&&past(up('stoel'),b)==='ja'){tip='Alle stoffen bekleding kost '+W.euro(150)+'. Dat is voordeliger dan '+aantal.stoel+' losse stoelen.';wissel='stoelen'}
  el('b-tip').hidden=!tip;el('b-tip').firstElementChild.textContent=tip;
  el('b-let').textContent=(vast?(k?'Vanafprijs voor een '+k.naam+'.':'Vanafprijs voor een City. Kies je klasse voor jouw prijs.'):(open?naam+' begint bij '+W.euro(start(b))+'. Wat hij voor een '+k.naam+' kost, hoor je in WhatsApp voordat we beginnen.':'Vanafprijs. De prijs voor jouw auto hoor je vooraf.'))+' Is hij extra vies, dan komt er '+W.toeslag+' bij.'+(vast&&!ex.length?'':' Het is pas een afspraak als wij die bevestigen.');
  var o={soort:b,klasse:W.klasse,extra:ex,som:vast||W.klasse==='city'?som:null};el('b-doe').href=W.wa(W.bericht(o));W.gekozen=o;W.losse()}
/* wat stoort je: zoekt zelf de voordeligste treatment waar alles in zit */
var STOORT={glans:'glanslaag',vlek:'stoelen',mat:'mat',leer:'leer',geur:'ozon',motor:'motor'};
function stoort(){var l=$('[name=stoort]:checked',f).map(function(i){return i.value}),uit=el('stoortuit');for(var s in STOORT)wens[STOORT[s]]=l.indexOf(s)>-1;wens.stoel=wens.bandengel=false;aantal.mat=l.indexOf('mat')>-1?4:1;
  if(!l.length){f.querySelector('[name=basis][value=quick]').checked=true;uit.textContent='Weet je al wat je wilt, sla dit dan over.';reken();return}
  var best='showroom';if(l.indexOf('dof')<0)R.forEach(function(t){if(t===R[0]||totaal(t)<=totaal(best))best=t});
  f.querySelector('[name=basis][value='+best+']').checked=true;reken();var los=keuze(best).map(function(x){return{stoelen:'stoelen diep reinigen',mat:'vloermatten diep reinigen',leer:'een leerbehandeling',ozon:'ozon',motor:'de motorruimte',glanslaag:'een glanslaag'}[x.id]});
  uit.innerHTML='Dan past <b>'+W.treatments[best].naam+'</b>'+(los.length?', met '+los.join(', ').replace(/, ([^,]*)$/,' en $1')+' erbij':'')+'. Hieronder kun je het nog veranderen.'}
f.addEventListener('change',function(e){var t=e.target;if(t.name==='stoort'){stoort();return}if(t.name==='klasse'){W.zetKlasse(t.value);return}if(t.name==='x')wens[t.value]=t.checked;reken()});
f.addEventListener('click',function(e){var k=e.target.closest('[data-min],[data-plus]');if(!k)return;var id=k.closest('[data-up]').dataset.up,max={stoel:7,mat:6,ozon:4,stickers:6}[id];aantal[id]=Math.max(1,Math.min(max,(aantal[id]||1)+(k.hasAttribute('data-plus')?1:-1)));reken()});
f.addEventListener('submit',function(e){e.preventDefault()});
el('b-wissel').addEventListener('click',function(){if(wissel==='stoelen'){wens.stoel=false;wens.stoelen=true}else if(wissel)f.querySelector('[name=basis][value='+wissel+']').checked=true;reken();el('b-doe').focus({preventScroll:true})});
$('[data-kies]').forEach(function(a){a.addEventListener('click',function(){f.querySelector('[name=basis][value='+a.dataset.kies+']').checked=true;reken()})});
D.addEventListener('klasse',function(){$('[name=klasse]',f).forEach(function(i){i.checked=i.value===W.klasse});reken()});D.addEventListener('moment',reken);
/* stippen in de auto, en van daaruit meteen op de bon */
$('[data-plek]').forEach(function(k){k.addEventListener('click',function(){$('[data-plek]').forEach(function(x){var a=x===k;x.classList.toggle('op',a);x.setAttribute('aria-pressed',a);el('pt-'+x.dataset.plek).classList.toggle('op',a)})})});
$('[data-erbij]').forEach(function(k){k.addEventListener('click',function(){var id=k.dataset.erbij,u=up(id);wens[id]=true;if(kant[basis()]&&u.waar!==basis())f.querySelector('[value=quick]').checked=true;reken();$('[data-erbij="'+id+'"]').forEach(function(x){x.textContent='Staat erbij';x.classList.add('klaar')});k.nextElementSibling||k.insertAdjacentHTML('afterend','<a class="tekstlink" href="#samenstellen">Naar je beurt</a>')})});
/* op de telefoon loopt het totaal onderin mee zolang de bon zelf nog niet in beeld is */
if('IntersectionObserver' in window){var t=D.querySelector('.tussen'),z={f:false,b:false};var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.target===f)z.f=e.isIntersecting;else z.b=e.isIntersecting||e.boundingClientRect.top<0});t.classList.toggle('aan',z.f&&!z.b);D.body.classList.toggle('metbon',z.f&&!z.b)},{rootMargin:'0px 0px -120px 0px'});io.observe(f);io.observe(el('bon'))}
addEventListener('pageshow',function(){setTimeout(function(){$('[name=x]:checked',f).forEach(function(i){if(!i.disabled)wens[i.value]=true});reken()},0)});reken();
})();
