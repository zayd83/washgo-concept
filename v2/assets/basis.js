// Gedeeld: open/dicht met de echte tijd, WhatsApp-links, concept-notitie
(function(){
  var TIJDEN={0:[10,18],1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19.5],6:[9,19]};
  function nl(){var d=new Date(),f=new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(d),o={};f.forEach(function(p){o[p.type]=p.value});var dag={zo:0,ma:1,di:2,wo:3,do:4,vr:5,za:6}[o.weekday.replace('.','')];return{dag:dag,uur:(+o.hour%24)+(+o.minute)/60}}
  function fmt(u){var h=Math.floor(u),m=Math.round((u-h)*60);return(h<10?'0':'')+h+':'+(m<10?'0':'')+m}
  var t=nl(),r=TIJDEN[t.dag],open=t.uur>=r[0]&&t.uur<r[1];
  document.querySelectorAll('[data-open]').forEach(function(el){
    el.textContent=open?'Nu open tot '+fmt(r[1])+'. Rij gewoon binnen.':(t.uur<r[0]?'Vandaag open vanaf '+fmt(r[0])+'.':'Nu dicht. Morgen open vanaf '+fmt(TIJDEN[(t.dag+1)%7][0])+'.');
    el.classList.toggle('is-open',open);
  });
  document.querySelectorAll('[data-vandaag]').forEach(function(el){if(+el.getAttribute('data-vandaag')===t.dag)el.classList.add('vandaag')});
  var tekst=encodeURIComponent('Hoi Wash & Go, ik wil graag een tijd voor mijn auto.');
  document.querySelectorAll('[data-wa]').forEach(function(a){var m=a.getAttribute('data-wa');a.href='https://wa.me/31639318851?text='+(m?encodeURIComponent(m):tekst);a.target='_blank';a.rel='noopener'});
  var c=document.querySelector('.concept');if(c){try{if(sessionStorage.getItem('concept-weg'))c.hidden=true}catch(e){}c.querySelector('button').addEventListener('click',function(){c.hidden=true;try{sessionStorage.setItem('concept-weg','1')}catch(e){}})}
  // video's alleen spelen als ze in beeld zijn
  var vids=document.querySelectorAll('video[data-auto]');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{threshold:.25});vids.forEach(function(v){io.observe(v)})}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)vids.forEach(function(v){v.removeAttribute('autoplay');v.pause()});
})();
