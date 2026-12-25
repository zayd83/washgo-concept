(function(){
var W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)};
/* prijstabel: kies je auto, dan staat rechts wat het wordt */
function bon(){var k=W.klassen[W.klasse],knop=el('bon-knop'),s=W.soort,vraag=W.vraagEerst();
  $('.klassen tbody tr').forEach(function(r){r.classList.toggle('gekozen',r.querySelector('input').checked)});
  el('bon-kop').textContent='Quick Treatment'+(k?', '+k.naam:'');el('bon-prijs').textContent=W.euro(k?k.combi:60);
  W.gekozen=k?{soort:'quick',klasse:W.klasse}:null;W.losse();
  if(vraag)knop.href=W.wa(W.bericht({soort:'quick',klasse:W.klasse}));
  el('bon-voet').textContent=vraag?'Opent WhatsApp met je vraag erin.':s==='morgen'||s==='straks'?W.nustand.tekst+'. Geen afspraak nodig.':'Geen afspraak nodig.'}
D.addEventListener('klasse',bon);D.addEventListener('moment',bon);bon();
/* hele rij is aan te klikken */
$('.klassen tbody tr').forEach(function(r){r.addEventListener('click',function(e){if(!e.target.closest('label')){var i=r.querySelector('input');i.checked=true;W.zetKlasse(i.value)}})});
/* diensten: de foto wisselt mee met de regel die je aanwijst */
var li=$('.diensten li');li.forEach(function(l){['pointerenter','focusin'].forEach(function(n){l.addEventListener(n,function(){li.forEach(function(x){x.classList.toggle('nu',x===l)})})})});
})();
