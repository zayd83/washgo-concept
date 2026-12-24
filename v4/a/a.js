(function(){
  var D=document,s=D.getElementById('scene'),k=D.getElementById('schakel'),kop=D.getElementById('kop');
  /* licht aan: wacht tot de foto's klaar zijn, dan springt de box aan, en daarna de achterlichten. Daarna alleen met de schakelaar. */
  var im=[].slice.call(s.querySelectorAll('.box img,.aan img')),rij=[];
  var weg=0;function licht(w){/* de vorige foto blijft er even onder liggen, anders zie je een zwart beeld terwijl de nieuwe wordt uitgepakt */s.dataset.onder=s.dataset.licht;clearTimeout(weg);weg=setTimeout(function(){s.removeAttribute('data-onder')},160);s.dataset.licht=w;k.setAttribute('aria-checked',w!=='uit')}
  if(s.dataset.licht==='uit')k.setAttribute('aria-checked','false');
  function aan(){rij.forEach(clearTimeout);rij=[[180,'box'],[760,'aan']].map(function(q){return setTimeout(licht,q[0],q[1])})}
  if(!WG.rustig)Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(function(){if(scrollY<innerHeight*.5)setTimeout(aan,220);else licht('aan')});
  k.addEventListener('click',function(){var a=s.dataset.licht==='uit';rij.forEach(clearTimeout);if(a&&!WG.rustig)aan();else licht(a?'aan':'uit');/* de kop praat mee */if(a)WG.kop();else if(/open|laat/.test(WG.soort))D.getElementById('h1').innerHTML='Rij maar binnen.<br>Licht weer aan?'});
  D.addEventListener('moment',WG.kop);
  /* kopbalk krijgt een vlak zodra je scrolt */
  var vol=false;function kleur(){var v=scrollY>24;if(v!==vol){vol=v;kop.classList.toggle('vol',v)}}addEventListener('scroll',kleur,{passive:true});kleur();
  /* behandelingen: één open, foto wisselt mee */
  var lijst=D.getElementById('lijst'),art=[].slice.call(lijst.querySelectorAll('article')),foto=[].slice.call(D.querySelectorAll('#beeld img')),breed=matchMedia('(min-width:900px)');
  function laad(i){if(i&&i.dataset.src){i.src=i.dataset.src;i.removeAttribute('data-src')}}
  function open(n){art.forEach(function(a,i){var o=i===n;a.classList.toggle('open',o);a.querySelector('h3 button').setAttribute('aria-expanded',o)});if(n<0||!breed.matches)return;var f=foto[n];laad(f);(f.decode?f.decode().catch(function(){}):Promise.resolve()).then(function(){if(art[n].classList.contains('open'))foto.forEach(function(x,i){x.classList.toggle('op',i===n)})})}
  art.forEach(function(a,i){a.querySelector('h3 button').addEventListener('click',function(){var y=this.getBoundingClientRect().top;open(a.classList.contains('open')&&!breed.matches?-1:i);/* op de telefoon blijft de aangetikte kop onder je duim, ook als er iets boven dichtklapt */var v=this.getBoundingClientRect().top;if(!breed.matches&&v!==y)scrollBy({top:v-y,behavior:'instant'});else if(v<kop.offsetHeight)scrollBy({top:v-kop.offsetHeight-8,behavior:'instant'})})});
  if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting&&breed.matches){foto.forEach(laad);o.disconnect()}},{rootMargin:'300px'}).observe(lijst);
  /* aanvraag */
  var d=D.getElementById('vraag'),f=WG.formulier(D.getElementById('vraagform'),function(st,x){D.getElementById('v-kop').textContent=st.dienst==='handwas'?'Handwas':st.dienst==='advies'?'Advies vragen':'Afspraak aanvragen'}),toon=WG.venster(d);
  D.addEventListener('click',function(e){var b=e.target.closest('[data-vraag]');if(b){f.kies(b.dataset.vraag);toon()}});
})();
