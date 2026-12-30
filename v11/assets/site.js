/* Klein beetje gedrag. Zonder dit bestand werkt de hele site ook, behalve openingstijden van vandaag en foto's groot. */
(function(){
 var WG=window.WG,D=document,$=function(s,c){return(c||D).querySelector(s)},$$=function(s,c){return[].slice.call((c||D).querySelectorAll(s))};

 /* open of dicht, en de dag van vandaag in de lijst */
 var st=WG.stand(),nu=WG.nu(),vd=WG.deel(nu);
 $$('[data-open]').forEach(function(e){e.textContent=e.dataset.open==='lang'?st.lang:st.tekst});
 $$('.tijden').forEach(function(l){$$('[data-dag]',l).forEach(function(r){var d=+r.dataset.dag,x=(d-vd.dag+7)%7,u=WG.urenVan(WG.deel(new Date(nu.getTime()+x*864e5)));
  if(!x)r.className='vandaag';if(u.feest)$('dt',r).textContent+=', '+u.feest;if(u.feest&&u.uren===null)$('dd',r).textContent='stuur een bericht';else if(u.feest&&u.uren&&u.uren!=='dicht')$('dd',r).textContent=WG.uur(u.uren[0])+' tot '+WG.uur(u.uren[1]);else if(u.uren==='dicht')$('dd',r).textContent='gesloten'})});

 /* WhatsApp met een eerste zin erin */
 var zin={'':'Hallo, ik heb een vraag.',foto:'Hallo, ik stuur een foto van mijn auto. Kunnen jullie meekijken wat er nodig is?'};
 $$('[data-wa]').forEach(function(a){a.href=WG.wa(zin[a.dataset.wa]||zin[''])});

 /* behandelingen in het menu */
 var uk=$('.uitklap');if(uk){var kn=$('button',uk),t,zet=function(o){uk.classList.toggle('open',o);kn.setAttribute('aria-expanded',o)},muis=matchMedia('(hover:hover)').matches,net=0;
  if(muis){uk.addEventListener('mouseenter',function(){clearTimeout(t);net=Date.now();zet(true)});uk.addEventListener('mouseleave',function(){t=setTimeout(zet,160,false)})}
  kn.addEventListener('click',function(){if(Date.now()-net<400)return;zet(!uk.classList.contains('open'))});
  D.addEventListener('click',function(e){if(!uk.contains(e.target))zet(false)});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&uk.classList.contains('open')){zet(false);kn.focus()}});
  uk.addEventListener('focusout',function(e){if(e.relatedTarget&&!uk.contains(e.relatedTarget))zet(false)});
  $$('a',uk).forEach(function(a){a.addEventListener('click',function(){zet(false)})})}

 /* de streep in het menu staat bij het kopje waar je bent: Prijzen en Over ons zijn een deel van een pagina */
 var dl=D.getElementById('prijslijst')||D.getElementById('over-ons'),hf=$('.hoofd');if(dl&&hf&&window.IntersectionObserver){var li=$$('a',hf).filter(function(a){return a.hash==='#'+dl.id})[0],hr=$('[aria-current],.hier',hf);
  if(li&&hr){var cur=hr.hasAttribute('aria-current');new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting;v?li.setAttribute('aria-current','true'):li.removeAttribute('aria-current');cur?(v?hr.removeAttribute('aria-current'):hr.setAttribute('aria-current','page')):hr.classList.toggle('hier',!v)},{rootMargin:'100000px 0px -60% 0px'}).observe(dl)}}

 /* telefoon: de balk onderaan komt pas als de knoppen bovenaan uit beeld zijn */
 var ob=$('.onderbalk'),s1=$('main>section');if(ob){if(s1&&window.IntersectionObserver)new IntersectionObserver(function(e){ob.classList.toggle('op',!e[e.length-1].isIntersecting)}).observe(s1);else ob.classList.add('op')}

 /* vensters: menu en foto groot */
 var sluit=function(d){d.close()};
 $$('dialog').forEach(function(d){$$('[data-sluit]',d).forEach(function(b){b.addEventListener('click',function(){sluit(d)})});d.addEventListener('close',function(){D.documentElement.style.overflow=''});d.addEventListener('click',function(e){if(e.target===d)sluit(d)})});
 var open=function(d){D.documentElement.style.overflow='hidden';d.showModal()};
 var mk=$('[data-menu]'),menu=$('#menu');if(mk){mk.addEventListener('click',function(){open(menu)});$$('a',menu).forEach(function(a){a.addEventListener('click',function(){sluit(menu)})});matchMedia('(min-width:1061px)').addEventListener('change',function(m){if(m.matches&&menu.open)sluit(menu)})}

 /* lijst met behandelingen: de foto hoort bij de regel waar je bent */
 var ls=$('[data-lijst]'),ph=$$('.lijstfoto img');if(ls&&ph.length)$$('a',ls).forEach(function(a,i){var f=function(){ph.forEach(function(p,j){p.classList.toggle('op',i===j)})};a.addEventListener('mouseenter',f);a.addEventListener('focus',f)});

 /* meer vragen */
 $$('[data-toon]').forEach(function(b){b.addEventListener('click',function(){var m=b.previousElementSibling;m.hidden=false;b.remove();$('summary',m).focus({preventScroll:true})})});
 var naarVraag=function(){var id=decodeURIComponent(location.hash.slice(1)),e=id.indexOf('v-')===0&&D.getElementById(id);if(e){var m=e.closest('[data-meer]');if(m&&m.hidden){m.hidden=false;var k=m.nextElementSibling;k&&k.remove()}e.open=true;e.scrollIntoView()}};
 naarVraag();addEventListener('hashchange',naarVraag);

 /* foto's groot */
 var gal=$('[data-galerij]'),kijk=$('#kijk');if(gal&&kijk){var bs=$$('button',gal),n=0,im=$('img',kijk),nm=$('b',kijk),toon=function(i){n=(i+bs.length)%bs.length;var b=bs[n],k=$('img',b);im.srcset=b.dataset.groot;im.sizes='100vw';im.alt=k.alt;nm.textContent=b.dataset.naam};
  bs.forEach(function(b,i){b.addEventListener('click',function(){toon(i);open(kijk)})});
  $$('[data-stap]',kijk).forEach(function(b){b.addEventListener('click',function(){toon(n+ +b.dataset.stap)})});
  kijk.addEventListener('keydown',function(e){if(e.key==='ArrowRight')toon(n+1);if(e.key==='ArrowLeft')toon(n-1)});
  kijk.addEventListener('close',function(){bs[n].focus()});
  var x0=null;im.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});im.addEventListener('touchend',function(e){if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)toon(n+(d<0?1:-1))})}

 /* afspraak: maakt een gewone zin en opent WhatsApp. Er wordt niets opgeslagen. */
 var fm=$('#afspraakform');if(fm){var b=fm.elements.b,q=(location.search.match(/[?&]b=(\w+)/)||[])[1],hint=$('#quickhint'),wissel=function(){hint.hidden=b.value!=='quick'&&b.value!=='handwas'};
  if(q&&[].some.call(b.options,function(o){return o.value===q}))b.value=q;b.addEventListener('change',wissel);wissel();
  WG.bericht=function(){var k=b.value,w=function(n){return fm.elements[n].value.trim().replace(/\s+/g,' ').replace(/[.\s]+$/,'')},a=w('auto'),d=w('wanneer'),x=fm.elements.text.value.trim(),z;
   z=k==='handwas'?'Hallo, ik wil graag een afspraak voor een handwas':k==='interieur'?'Hallo, ik wil graag het interieur van mijn auto laten reinigen':k==='quick'?'Hallo, ik wil mijn auto graag van binnen en buiten laten wassen':WG.treatments[k]?'Hallo, ik wil graag een afspraak voor een '+WG.treatments[k].naam:k==='polijsten'?'Hallo, ik wil mijn auto graag laten polijsten':k==='coating'?'Hallo, ik wil graag een offerte voor een keramische coating':k==='ppf'?'Hallo, ik wil graag een offerte voor PPF':k==='weetniet'?'Hallo, ik weet nog niet wat mijn auto nodig heeft. Kunnen jullie meekijken?':'Hallo, ik wil graag een afspraak maken';
   return z+(/\?$/.test(z)?'':'.')+(a?' Mijn auto: '+a+'.':'')+(d?' Het komt mij uit: '+d+'.':'')+(x?'\n\n'+x:'')};
  var wl=$('#walink');fm.addEventListener('submit',function(e){e.preventDefault();var u=WG.wa(WG.bericht());$('a',wl).href=u;wl.hidden=false;window.open(u,'_blank','noopener')});
  fm.addEventListener('input',function(){wl.hidden=true})}

 /* ?controle=1: laat zien wat de eigenaar nog moet bevestigen, alleen in de preview */
 if(/[?&]controle=1/.test(location.search)&&/\/v11\//.test(location.pathname)){var s=function(u,f){var e=D.createElement('script');e.src=u;e.onload=f;D.body.appendChild(e)};s('/v11/assets/controle-lijst.js',function(){s('/v11/assets/controle.js')})}
})();
