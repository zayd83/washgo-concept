(function(){
var W=window.WG,D=document,$=W.$,c=D.getElementById('lamp'),l=null,geraakt=false;
var vak=D.getElementById('lampvak'),glad=vak.querySelector('.schoon');
function start(){if(l)return;l=W.lamp(c);
  function plek(e){var b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
  var held=vak.parentNode;
  held.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;geraakt=true;var p=plek(e);l.naar(p[0],p[1])});
  c.addEventListener('pointerdown',function(e){geraakt=true;var p=plek(e);l.naar(p[0],p[1])});
  c.addEventListener('touchmove',function(e){geraakt=true;var t=e.touches[0],p=plek(t);l.naar(p[0],p[1])},{passive:true});
  /* één rustig rondje, daarna alleen als jij beweegt. Voor blijft Voor tot je zelf op Na polijsten tikt. */
  setTimeout(function(){if(!geraakt&&!zelf&&!W.rustig)l.ronde(3000)},900)}
var keus=D.getElementById('lampkeuze'),zelf=false;function lak(na){l&&l.polijst(na);vak.dataset.wil=na;W.laadFoto(glad).then(function(){if(vak.dataset.wil===String(na))vak.classList.toggle('na',na)})}
keus.addEventListener('change',function(e){zelf=true;lak(e.target.value==='na')});
/* het gepolijste beeld alvast ophalen */
addEventListener('load',function(){setTimeout(function(){W.laadFoto(glad)},900)});
start();
/* doorsnede voor en na */
var d=D.getElementById('diepte');var snee=window.LAKDOOR.maak(d.querySelector('svg'),'schoon',W.rustig);d.addEventListener('change',function(e){var na=e.target.value==='na';snee(na?'gepolijst':'schoon');d.querySelector('[data-lakdikte]').textContent=na?38:40});
$('[data-foto-kras]').forEach(function(a){a.href=W.wa(W.groet+', ik heb een kras in mijn lak en wil weten of die eruit gaat. Ik stuur er foto’s bij.');a.target='_blank';a.rel='noopener'});
D.body.dataset.dienst='polijsten';W.losse();W.soortprijs();D.addEventListener('type',W.soortprijs);
})();
