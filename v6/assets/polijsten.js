(function(){
var W=window.WG,D=document,c=D.getElementById('lamp'),l=null,geraakt=false,zelf=false;
var vak=D.getElementById('lampvak'),glad=vak.querySelector('.schoon'),klaar=null;
/* het gepolijste beeld pas ophalen als de pagina er staat */
function haal(){if(!klaar)klaar=new Promise(function(ok){glad.onload=ok;glad.srcset=glad.dataset.set;glad.src=glad.dataset.src;if(glad.complete&&glad.naturalWidth)ok()});return klaar}
l=W.lamp(c);
function plek(e){var b=c.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
vak.parentNode.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;geraakt=true;var p=plek(e);l.naar(p[0],p[1])});
c.addEventListener('pointerdown',function(e){geraakt=true;var p=plek(e);l.naar(p[0],p[1])});
c.addEventListener('touchmove',function(e){geraakt=true;var p=plek(e.touches[0]);l.naar(p[0],p[1])},{passive:true});
setTimeout(function(){if(!geraakt&&!zelf&&!W.rustig)l.ronde(3000)},900);
function lak(na){l.polijst(na);vak.dataset.wil=na;haal().then(function(){if(vak.dataset.wil===String(na))vak.classList.toggle('na',na)})}
D.getElementById('lampkeuze').addEventListener('change',function(e){zelf=true;lak(e.target.value==='na')});
addEventListener('load',function(){setTimeout(haal,900)});
var d=D.getElementById('diepte'),snee=window.LAKDOOR.maak(d.querySelector('svg'),'schoon',W.rustig);
d.addEventListener('change',function(e){var na=e.target.value==='na';snee(na?'gepolijst':'schoon');d.querySelector('[data-lakdikte]').textContent=na?38:40});
})();
