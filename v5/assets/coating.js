(function(){
var W=window.WG,D=document,$=W.$;
$('.schuif').forEach(function(s){var r=s.querySelector('input'),klaar=false;var kl=s.querySelector('.kant.l'),kr=s.querySelector('.kant.r');function zet(){var v=+r.value,b=s.clientWidth||1;s.style.setProperty('--p',v+'%');kl.classList.toggle('uit',v/100*b<kl.offsetLeft+kl.offsetWidth+8);kr.classList.toggle('uit',v/100*b>kr.offsetLeft-8)}var midden=innerWidth<900?50:38;r.value=midden;r.addEventListener('input',function(){klaar=true;zet()});zet();
  /* een muis hoeft niet te klikken: de rand volgt de aanwijzer */
  s.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var b=s.getBoundingClientRect();klaar=true;r.value=(e.clientX-b.left)/b.width*100;zet()});
  /* één keer heen en weer, zodat je ziet dat het schuift */
  if(!W.rustig)setTimeout(function(){if(klaar||scrollY>200)return;var t0=performance.now();(function f(t){if(klaar)return;var u=Math.min(1,(t-t0)/1900);r.value=midden+Math.sin(u*Math.PI*2)*15*(1-u*.35);zet();if(u<1)requestAnimationFrame(f)})(t0)},1100)});
var o=D.getElementById('opbouwbeeld'),coat=o.querySelector('.alleencoat'),snee=window.LAKDOOR.maak(o.querySelector('svg'),'vies',W.rustig);
function fase(v){snee(v);o.querySelector('[data-lakdikte]').textContent=/gepolijst|gecoat/.test(v)?38:40;coat.hidden=!/gecoat|opgesloten/.test(v);$('.standlijst li',o).forEach(function(li){li.classList.toggle('op',li.querySelector('input').value===v)})}
o.addEventListener('change',function(e){fase(e.target.value)});fase(o.querySelector('input:checked').value);
/* op de telefoon staan de lange stukken dicht */
$('[data-klap]').forEach(function(b){b.addEventListener('click',function(){var v=D.getElementById(b.getAttribute('aria-controls')),open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',open);v.classList.toggle('open',open);b.hidden=open;if(open){v.tabIndex=-1;v.focus({preventScroll:true})}})});
var k=D.getElementById('kolommen');k.addEventListener('change',function(e){k.parentNode.querySelector('table').dataset.toon=e.target.value});
D.body.dataset.dienst='coating';W.losse();W.soortprijs();D.addEventListener('type',W.soortprijs);
})();
