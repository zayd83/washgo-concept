(function(){
var geraakt=false,W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)};
/* tabel op de telefoon: één beurt tegelijk */
var b=el('beurten'),tabel=b.parentNode.querySelector('table');b.addEventListener('change',function(e){tabel.dataset.toon=e.target.value});
/* kwam je via de prijslijst of de keuzehulp, dan staat die beurt al klaar */
var wil=(location.search.match(/[?&]beurt=(\w+)/)||[])[1],wilx=wil&&b.querySelector('[value='+wil+']');if(wilx){wilx.checked=true;tabel.dataset.toon=wil;tabel.classList.add('gekozen-'+wil)}
/* op de telefoon eerst alleen de verschillen */
var meer=el('meerrijen');meer.addEventListener('click',function(){tabel.classList.add('volledig');meer.hidden=true;var r=tabel.querySelector('tbody .zelfde th');if(r){r.tabIndex=-1;r.focus({preventScroll:true})}});
D.body.dataset.dienst='handwas';
/* stippen op het interieur */
$('[data-plek]').forEach(function(k){k.addEventListener('click',function(){$('[data-plek]').forEach(function(x){var a=x===k;x.classList.toggle('op',a);x.setAttribute('aria-pressed',a);el('pt-'+x.dataset.plek).classList.toggle('op',a)})})});
/* beurt samenstellen */
var f=el('samenform'),led=el('bonled'),wens={};
/* extra's uit de keuzehulp gaan mee, en na de terugknop tellen de vinkjes die nog aan staan */
((location.search.match(/[?&]extra=([\w,]+)/)||[])[1]||'').split(',').forEach(function(x){if(x&&f.querySelector('[name=x][value='+x+']')){wens[x]=true;geraakt=true}});
function herstel(){$('[name=x]:checked',f).forEach(function(i){if(!i.disabled){wens[i.value]=true;geraakt=true}});reken()}
addEventListener('pageshow',function(){setTimeout(herstel,0)});
if(wilx)f.querySelector('[name=basis][value='+wil+']').checked=true;
var dubbel={interieur:['stoel','bekleding'],plus:['glans'],buiten:['stoel','haar','bekleding','plafond','leer','alcantara','mat','ozon'],binnen:['glans','motor','koplamp']};
var naam={buiten:'Alleen buiten',binnen:'Alleen binnen'};
function reken(){
  var bs=f.querySelector('[name=basis]:checked').value,t=W.type,deel=W.alleen[bs],prijs=deel?deel[t]:W.diensten[bs].prijs[t],bn=naam[bs]||W.diensten[bs].naam,regels=[[bn,prijs==null?'op aanvraag':'v.a. '+W.euro(prijs)]],som=prijs||0,ex=[],zitin=dubbel[bs]||[],stoelen=0,open=false;
  var alles=f.querySelector('[name=x][value=bekleding]');
  $('[data-extra]',f).forEach(function(r){var i=r.querySelector('input'),id=r.dataset.extra,uit=zitin.indexOf(id)>-1&&!deel,past=!(deel&&zitin.indexOf(id)>-1),x=W.extra.find(function(e){return e.id===id}),a=r.querySelector('.aantal');
    if(id==='stoel'&&wens.bekleding&&!uit)past=false;
    i.disabled=uit||!past;r.classList.toggle('uit',i.disabled);r.dataset.reden=uit?'zit er al in':!past?(id==='stoel'&&wens.bekleding&&!deel?'zit in alle bekleding':'past hier niet bij'):'';i.checked=i.disabled?false:!!wens[id];
    if(a)a.hidden=!i.checked;if(!i.checked)return;var n=a?+a.querySelector('output').value:1;if(id==='stoel')stoelen=n;som+=(x.prijs||0)*n;if(x.prijs==null)open=true;ex.push({id:id,naam:x.naam,aantal:n,plannen:x.plannen});regels.push([(n>1?n+' keer ':'')+x.naam,x.prijs==null?'na foto':W.euro(x.prijs*n)])});
  var tot=prijs==null?'op aanvraag':'v.a. '+W.euro(som)+(open?' + haren':'');
  el('b-naam').textContent='Samen';el('b-totaal').textContent=tot;el('b-tussen').textContent=tot;el('b-regels').hidden=regels.length<2;el('b-regels').innerHTML=regels.map(function(r){return'<li>'+r[0]+'<b>'+r[1]+'</b></li>'}).join('');
  led.zet(ex.length?bn+' +'+ex.length:bn,prijs==null?'op aanvraag':'v.a. '+W.euro(som));
  /* alleen een tip als die echt goedkoper is: vier losse stoelen kosten meer dan alle bekleding */
  var sx=W.extra.find(function(e){return e.id==='stoel'}),bx=W.extra.find(function(e){return e.id==='bekleding'}),tip='',naar=null;
  if(stoelen*sx.prijs>=bx.prijs){tip='Alle bekleding kost '+W.euro(bx.prijs)+'. Dat is voordeliger dan '+stoelen+' losse stoelen.';naar=function(){wens.stoel=false;wens.bekleding=true}}
  el('b-tip').hidden=!tip;el('b-tip').querySelector('span').textContent=tip;wissel=naar;
  el('b-let').textContent=prijs==null?'Voor deze auto rekenen we de beurt even voor je uit. App hem, dan hoor je het bedrag.':'Een vanaf-prijs, inclusief btw. '+(open?'Haren weghalen komt er nog bij, stuur daar een foto van. ':'')+(W.diensten[bs]&&W.diensten[bs].afspraak||ex.some(function(e){return e.plannen})?'Hiervoor plannen we een moment.':W.vraagEerst()?'Hiervoor heb je geen afspraak nodig. App wel even of het nu kan.':'Hiervoor kun je binnenrijden zolang we open zijn.');
  var soort={auto:'auto',suv:'SUV',bus:'bus'}[t],tekst=deel?W.groet+', ik wil voor mijn '+soort+' '+bn.toLowerCase()+' laten doen.'+(ex.length?' Graag met: '+ex.map(W.zeg).join(', ')+'.':'')+(prijs==null?' Wat gaat dat kosten, en wanneer kan het?':' Wanneer kan dat?'):W.bericht({dienst:bs,type:t,extra:ex});
  if(prijs!=null&&(ex.length||deel||bs!=='handwas'))tekst=tekst.replace(/( (?:Wanneer|Kan ik|Is het|Lukt)[^?]*\?)$/,' Op de site kom ik uit op v.a. '+W.euro(som)+(open?', zonder de haren':'')+'.$1').replace(/\u202f/g,' ');
  el('b-doe').href=W.wa(tekst);W.gekozen=deel||!geraakt?null:{dienst:bs,type:t,extra:ex};W.losse();
}
/* de zwarte balk met het bedrag gaat weg zodra het bord zelf in beeld is */
if('IntersectionObserver' in window)new IntersectionObserver(function(e){D.querySelector('.tussenstand').classList.toggle('weg',e[0].isIntersecting||e[0].boundingClientRect.top<0)},{rootMargin:'0px 0px -110px 0px'}).observe(el('bon'));
var wissel=null;f.addEventListener('change',function(e){geraakt=true;if(e.target.name==='x')wens[e.target.value]=e.target.checked;reken()});el('b-wissel').addEventListener('click',function(){if(wissel){wissel();reken();el('b-doe').focus({preventScroll:true})}});D.addEventListener('type',reken);D.addEventListener('moment',reken);
f.addEventListener('click',function(e){var k=e.target.closest('[data-min],[data-plus]');if(!k)return;var o=k.parentNode.querySelector('output'),max=o.closest('[data-extra]').dataset.extra==='stoel'?9:o.closest('[data-extra]').dataset.extra==='mat'?8:4;o.value=Math.max(1,Math.min(max,+o.value+(k.hasAttribute('data-plus')?1:-1)));reken()});
f.addEventListener('submit',function(e){e.preventDefault()});reken();
})();
