(function(){
var W=window.WG,D=document,$=W.$,el=function(i){return D.getElementById(i)},muur=el('muur'),li=$('li',muur),nu=0;
el('soort').addEventListener('change',function(e){var v=e.target.value;li.forEach(function(l){l.hidden=v!=='alles'&&(' '+l.dataset.groep+' ').indexOf(' '+v+' ')<0});muur.classList.toggle('gefilterd',v!=='alles')});
/* groot bekijken, met de pijltjes door */
var d=el('kijk');if(!d.showModal)return;var open=W.venster(d);
function toon(i){var z=li.filter(function(l){return!l.hidden}),k;nu=(i+z.length)%z.length;k=z[nu].querySelector('button');el('kijknaam').textContent=k.dataset.naam;var b=el('kijkbeeld');b.textContent='';var m=D.createElement(k.hasAttribute('data-is-video')?'video':'img');
  if(m.tagName==='VIDEO'){m.muted=m.loop=m.playsInline=m.controls=true;m.autoplay=!W.rustig}else m.alt=k.querySelector('img').alt;m.src=k.dataset.groot;b.appendChild(m)}
muur.addEventListener('click',function(e){var k=e.target.closest('button');if(!k)return;toon(li.filter(function(l){return!l.hidden}).indexOf(k.parentNode));open()});
d.addEventListener('click',function(e){var s=e.target.closest('[data-stap]');if(s)toon(nu+ +s.dataset.stap)});
/* naast de foto tikken sluit ook */
el('kijkbeeld').addEventListener('click',function(e){var m=e.target,b=el('kijkbeeld').getBoundingClientRect(),w=m.naturalWidth||m.videoWidth,h=m.naturalHeight||m.videoHeight;if(m===this||!w){d.close();return}var s=Math.min(b.width/w,b.height/h);if(Math.abs(e.clientX-b.left-b.width/2)>w*s/2||Math.abs(e.clientY-b.top-b.height/2)>h*s/2)d.close()});
d.addEventListener('keydown',function(e){if(e.key==='ArrowRight')toon(nu+1);if(e.key==='ArrowLeft')toon(nu-1)});
d.addEventListener('close',function(){el('kijkbeeld').textContent=''});
})();
