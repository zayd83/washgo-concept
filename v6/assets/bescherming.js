(function(){
var W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)};
/* water: schuif */
var s=el('water'),r=s.querySelector('input'),kl=s.querySelector('.kant.l'),kr=s.querySelector('.kant.r'),klaar=false,midden=innerWidth<900?50:38;
function zet(){var v=+r.value,b=s.clientWidth||1;s.style.setProperty('--p',v+'%');kl.classList.toggle('uit',v/100*b<kl.offsetLeft+kl.offsetWidth+8);kr.classList.toggle('uit',v/100*b>kr.offsetLeft-8)}
r.value=midden;r.addEventListener('input',function(){klaar=true;zet()});zet();addEventListener('resize',zet);
s.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var b=s.getBoundingClientRect();klaar=true;r.value=(e.clientX-b.left)/b.width*100;zet()});
if(!W.rustig)setTimeout(function(){if(klaar||scrollY>200)return;var t0=performance.now();(function f(t){if(klaar)return;var u=Math.min(1,Math.max(0,(t-t0)/1900));r.value=midden+Math.sin(u*Math.PI*2)*15*(1-u*.35);zet();if(u<1)requestAnimationFrame(f)})(t0)},1100);
/* lagen */
var o=el('opbouwbeeld'),coat=o.querySelector('.alleencoat'),snee=window.LAKDOOR.maak(o.querySelector('svg'),'gecoat',W.rustig);
function fase(v,stil){if(!stil)snee(v);o.querySelector('[data-lakdikte]').textContent=/gepolijst|gecoat/.test(v)?38:40;coat.hidden=!/gecoat|opgesloten/.test(v);$('.standlijst li',o).forEach(function(li){li.classList.toggle('op',li.querySelector('input').value===v)})}
o.addEventListener('change',function(e){fase(e.target.value)});var f0=o.querySelector('input:checked').value;fase(f0,f0==='gecoat');
/* offerte */
var f=el('offerteform'),delen=el('delen'),vakken=$('[name=deel]',f),NAAM={};vakken.forEach(function(v){NAAM[v.value]=v.nextElementSibling.textContent.toLowerCase()});
function kies(l){vakken.forEach(function(v){v.checked=l==='alles'||l.indexOf(v.value)>-1})}
function toon(){var w=f.elements.wat.value,ppf=w==='ppf'||w==='beide',aan=vakken.filter(function(v){return v.checked}).map(function(v){return v.value}),st=f.elements.staat.value,m=f.elements.model.value,j=f.elements.jaar.value.replace(/\D/g,'');
  delen.hidden=!ppf;$('[data-zone]',delen).forEach(function(g){g.classList.toggle('aan',aan.indexOf(g.dataset.zone)>-1)});
  $('[data-set]',delen).forEach(function(b){var l=b.dataset.set==='alles'?vakken.map(function(v){return v.value}):b.dataset.set.split(',');b.setAttribute('aria-pressed',l.length===aan.length&&l.every(function(x){return aan.indexOf(x)>-1}))});
  var deel=!ppf||!aan.length?'':(w==='beide'?'PPF op ':'')+(aan.length===vakken.length?'de hele auto':aan.map(function(x){return NAAM[x]}).join(', ').replace(/, ([^,]*)$/,' en $1'));
  var t=W.bericht({soort:w==='weetniet'?'twijfel':w,klasse:null,model:m,jaar:/^(19|20)\d\d$/.test(j)?j:'',deel:deel,staat:st});
  el('brief').textContent=t;el('verstuur').href=W.wa(t)}
f.addEventListener('change',toon);f.addEventListener('input',toon);f.addEventListener('submit',function(e){e.preventDefault()});
delen.addEventListener('click',function(e){var b=e.target.closest('[data-set]'),z=e.target.closest('[data-zone]');if(b){kies(b.dataset.set==='alles'?'alles':b.dataset.set.split(','));toon()}else if(z){var v=vakken.find(function(x){return x.value===z.dataset.zone});v.checked=!v.checked;toon()}});
kies(['bumper','koplamp','motorkap']);if(location.hash==='#ppf')f.querySelector('[value=ppf]').checked=true;
D.addEventListener('klasse',toon);addEventListener('pageshow',function(){setTimeout(toon,0)});toon();
})();
