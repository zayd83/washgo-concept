(function(){
  var D=document,s=D.getElementById('scene'),k=D.getElementById('schakel'),kop=D.getElementById('kop');
  /* licht aan: wacht tot de foto's klaar zijn, speel één keer. Daarna alleen nog met de schakelaar. */
  var im=[].slice.call(s.querySelectorAll('.box img,.aan img'));
  function aan(speel){if(speel){s.classList.add('start');s.lastElementChild.addEventListener('animationend',function(){s.classList.remove('start')},{once:true})}s.classList.add('licht')}
  Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(function(){requestAnimationFrame(function(){aan(!WG.rustig&&scrollY<innerHeight*.5)})});
  k.addEventListener('click',function(){var a=k.getAttribute('aria-checked')!=='true';k.setAttribute('aria-checked',a);s.classList.toggle('donker',!a)});
  /* kopbalk krijgt een vlak zodra je scrolt */
  var vol=false;function kleur(){var v=scrollY>24;if(v!==vol){vol=v;kop.classList.toggle('vol',v)}}addEventListener('scroll',kleur,{passive:true});kleur();
  /* behandelingen: één open, foto wisselt mee */
  var lijst=D.getElementById('lijst'),art=[].slice.call(lijst.querySelectorAll('article')),foto=[].slice.call(D.querySelectorAll('#beeld img')),breed=matchMedia('(min-width:900px)');
  function laad(i){if(i&&i.dataset.src){i.src=i.dataset.src;i.removeAttribute('data-src')}}
  function open(n){art.forEach(function(a,i){var o=i===n;a.classList.toggle('open',o);a.querySelector('h3 button').setAttribute('aria-expanded',o)});if(n<0||!breed.matches)return;var f=foto[n];laad(f);(f.decode?f.decode().catch(function(){}):Promise.resolve()).then(function(){if(art[n].classList.contains('open'))foto.forEach(function(x,i){x.classList.toggle('op',i===n)})})}
  art.forEach(function(a,i){a.querySelector('h3 button').addEventListener('click',function(){open(a.classList.contains('open')&&!breed.matches?-1:i)})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting&&breed.matches){foto.forEach(laad);o.disconnect()}},{rootMargin:'300px'}).observe(lijst);
  /* aanvraag */
  var d=D.getElementById('vraag'),f=WG.formulier(D.getElementById('vraagform'),function(st,x){D.getElementById('v-kop').textContent=st.dienst==='handwas'?'Handwas':st.dienst==='advies'?'Advies vragen':'Afspraak aanvragen'}),toon=WG.venster(d);
  D.addEventListener('click',function(e){var b=e.target.closest('[data-vraag]');if(b){f.kies(b.dataset.vraag);toon()}});
})();
