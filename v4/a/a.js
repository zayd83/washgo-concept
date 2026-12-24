(function(){
  var D=document,s=D.getElementById('scene'),k=D.getElementById('schakel'),kop=D.getElementById('kop');
  /* licht aan: wacht tot de foto's klaar zijn, knipper één keer zoals tl, dan de achterlichten. Daarna alleen met de schakelaar. */
  var im=[].slice.call(s.querySelectorAll('.box img,.aan img')),rij=[];
  function licht(w){s.dataset.licht=w;k.setAttribute('aria-checked',w!=='uit')}
  if(s.dataset.licht==='uit')k.setAttribute('aria-checked','false');
  function aan(){rij.forEach(clearTimeout);rij=[[60,'box'],[130,'uit'],[430,'box'],[980,'aan']].map(function(q){return setTimeout(licht,q[0],q[1])})}
  if(!WG.rustig)Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(function(){if(scrollY<innerHeight*.5)setTimeout(aan,220);else licht('aan')});
  k.addEventListener('click',function(){var a=s.dataset.licht==='uit';rij.forEach(clearTimeout);if(a&&!WG.rustig)aan();else licht(a?'aan':'uit')});
  /* de kop liegt niet: na sluitingstijd rij je morgen binnen */
  var K={straks:['Rij straks binnen.','Dan is het licht aan.'],morgen:['Rij morgen binnen.','Dan is het licht aan.'],vraag:['App ons even vooraf.','Dan is het licht aan.']},h=D.getElementById('h1'),h0=h.innerHTML;
  function koptekst(){var k=K[/onbekend|dicht/.test(WG.soort)?'vraag':WG.soort];h.innerHTML=k?k.join('<br>'):h0}koptekst();D.addEventListener('moment',koptekst);
  /* kopbalk krijgt een vlak zodra je scrolt */
  var vol=false;function kleur(){var v=scrollY>24;if(v!==vol){vol=v;kop.classList.toggle('vol',v)}}addEventListener('scroll',kleur,{passive:true});kleur();
  /* behandelingen: één open, foto wisselt mee */
  var lijst=D.getElementById('lijst'),art=[].slice.call(lijst.querySelectorAll('article')),foto=[].slice.call(D.querySelectorAll('#beeld img')),breed=matchMedia('(min-width:900px)');
  function laad(i){if(i&&i.dataset.src){i.src=i.dataset.src;i.removeAttribute('data-src')}}
  function open(n){art.forEach(function(a,i){var o=i===n;a.classList.toggle('open',o);a.querySelector('h3 button').setAttribute('aria-expanded',o)});if(n<0||!breed.matches)return;var f=foto[n];laad(f);(f.decode?f.decode().catch(function(){}):Promise.resolve()).then(function(){if(art[n].classList.contains('open'))foto.forEach(function(x,i){x.classList.toggle('op',i===n)})})}
  art.forEach(function(a,i){a.querySelector('h3 button').addEventListener('click',function(){var b=this,y=b.getBoundingClientRect().top;open(a.classList.contains('open')&&!breed.matches?-1:i);var v=b.getBoundingClientRect().top-y;if(v)scrollBy({top:v,behavior:'instant'})})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting&&breed.matches){foto.forEach(laad);o.disconnect()}},{rootMargin:'300px'}).observe(lijst);
  /* aanvraag */
  var d=D.getElementById('vraag'),f=WG.formulier(D.getElementById('vraagform'),function(st,x){D.getElementById('v-kop').textContent=st.dienst==='handwas'?'Handwas':st.dienst==='advies'?'Advies vragen':'Afspraak aanvragen'}),toon=WG.venster(d);
  D.addEventListener('click',function(e){var b=e.target.closest('[data-vraag]');if(b){f.kies(b.dataset.vraag);toon()}});
})();
