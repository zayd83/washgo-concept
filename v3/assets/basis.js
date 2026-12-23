/* Gedeeld door A, B en C: gegevens invullen, open of dicht, WhatsApp, video in beeld */
(function(){
  var G=window.WG,$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function nu(){
    var o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(p){o[p.type]=p.value});
    return{dag:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(o.weekday),uur:(+o.hour%24)+(+o.minute)/60};
  }
  function uur(u){var h=Math.floor(u),m=Math.round((u-h)*60);return('0'+h).slice(-2)+':'+('0'+m).slice(-2)}
  function stand(){
    var t=nu(),r=G.tijden[t.dag],open=t.uur>=r[0]&&t.uur<r[1],morgen=G.tijden[(t.dag+1)%7];
    $('[data-open]').forEach(function(e){
      e.textContent=open?'Nu open tot '+uur(r[1]):(t.uur<r[0]?'Vandaag open vanaf '+uur(r[0]):'Morgen open vanaf '+uur(morgen[0]));
      e.classList.toggle('is-open',open);
    });
    $('[data-dag]').forEach(function(e){var d=+e.dataset.dag;e.classList.toggle('vandaag',d===t.dag);var u=e.querySelector('[data-uren]');if(u)u.textContent=uur(G.tijden[d][0])+' tot '+uur(G.tijden[d][1])});
  }
  stand();setInterval(stand,60000);
  $('[data-prijs]').forEach(function(e){var p=G.prijzen[e.dataset.prijs];if(p)e.textContent=p});
  $('[data-studio]').forEach(function(e){if(G.studioOpen)e.textContent=e.dataset.studio});
  WG.wa=function(t){return'https://wa.me/'+G.telefoon.replace('+','')+'?text='+encodeURIComponent(t||'Hoi Wash & Go, ik heb een vraag over mijn auto.')};
  $('[data-wa]').forEach(function(a){a.href=WG.wa(a.dataset.wa);a.target='_blank';a.rel='noopener'});
  $('[data-route]').forEach(function(a){a.href=G.route;a.target='_blank';a.rel='noopener'});
  WG.rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;
  WG.zuinig=!!(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||'')));
  var v=$('video[data-auto]');
  if(!WG.rustig&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){var x=e.target;if(e.isIntersecting){if(x.preload==='none')x.preload='auto';var p=x.play();if(p&&p.catch)p.catch(function(){})}else x.pause()})},{threshold:.2});
    v.forEach(function(x){io.observe(x)});
  }else v.forEach(function(x){x.controls=true});
  // mobiel menu
  var knop=document.querySelector('[data-menu]');
  if(knop){var m=document.getElementById(knop.getAttribute('aria-controls'));
    var zet=function(o){knop.setAttribute('aria-expanded',o);m.hidden=!o;document.documentElement.style.overflow=o?'hidden':''};
    knop.addEventListener('click',function(){zet(knop.getAttribute('aria-expanded')!=='true')});
    m.addEventListener('click',function(e){if(e.target.closest('a'))zet(false)});
    addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){zet(false);knop.focus()}});
  }
  // vaste balk op de telefoon: zichtbaar tussen het eerste scherm en het adres
  var balk=document.querySelector('[data-balk]'),adres=document.getElementById('langs'),eerst=document.getElementById('top');
  if(balk&&adres&&eerst&&'IntersectionObserver' in window){var z=[true,false],io2=new IntersectionObserver(function(es){es.forEach(function(e){z[e.target===adres?1:0]=e.isIntersecting});var aan=!z[0]&&!z[1];balk.classList.toggle('aan',aan);balk.inert=!aan});io2.observe(eerst);io2.observe(adres)}
})();
