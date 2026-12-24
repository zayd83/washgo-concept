(function(){
  var D=document,f=D.getElementById('kies'),lak=D.getElementById('lak'),knop=D.getElementById('hulpknop'),st='handwas';
  var balk=D.getElementById('keuzebalk'),bz=[].slice.call(balk.querySelectorAll('[data-uit]'));bz.forEach(function(e){if(e.dataset.uit==='wa'){e.target='_blank';e.rel='noopener'}});
  /* onderbalk op de telefoon volgt je keuze, en verdwijnt als de echte knop in beeld is */
  var form=WG.formulier(f,function(s,d){balk.dataset.dienst=s.dienst;balk.dataset.afspraak=d.afspraak?'ja':'nee';bz.forEach(function(e){var u=e.dataset.uit;if(u==='naam')e.textContent=d.naam;else if(u==='prijs')e.textContent=WG.prijs(s.dienst,s.type);else e.href=WG.wa(WG.bericht(s))})}),tekst={handwas:'Kies de handwas',polijsten:'Laat je lak bekijken',coating:'Vraag naar een coating'};
  /* laktekening: begint vuil, wordt schoon zodra hij in beeld is of je kiest */
  lak.dataset.stand='vuil';
  function zet(s){st=s;lak.dataset.stand=s;[].forEach.call(D.querySelectorAll('.ziet button'),function(b){b.setAttribute('aria-pressed',b.dataset.stand===s)});knop.textContent=tekst[s]}
  D.querySelector('.ziet').addEventListener('click',function(e){var b=e.target.closest('button');if(b){var y=b.getBoundingClientRect().top;zet(b.dataset.stand);form.kies(st);/* wat je aantikt blijft onder je duim */var v=b.getBoundingClientRect().top;if(v!==y)scrollBy({top:v-y,behavior:'instant'})}});
  knop.textContent=tekst.handwas;
  if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){setTimeout(function(){if(lak.dataset.stand==='vuil')lak.dataset.stand='handwas'},700);o.disconnect()}},{threshold:.6}).observe(lak);else lak.dataset.stand='handwas';
  knop.addEventListener('click',function(){form.kies(st);f.scrollIntoView({behavior:WG.rustig?'auto':'smooth',block:'center'});f.querySelector('[name=dienst]:checked').focus({preventScroll:true})});
  if('IntersectionObserver' in window){var z=[false,false],io=new IntersectionObserver(function(es){es.forEach(function(e){z[e.target.classList.contains('k3')?0:1]=e.isIntersecting});var aan=!z[0]&&!z[1];balk.classList.toggle('aan',aan);balk.inert=!aan},{threshold:.5});io.observe(f.querySelector('.k3'));io.observe(D.querySelector('[data-laatste-knoppen]'))}else balk.classList.add('aan');
})();
