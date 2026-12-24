(function(){
var W=window.WG,D=document,$=W.$,muur=D.getElementById('muur');
/* filter */
D.getElementById('soort').addEventListener('change',function(e){var s=e.target.value;muur.classList.toggle('gefilterd',s!=='alles');$('li',muur).forEach(function(l){l.hidden=s!=='alles'&&(s==='binnen'?!l.hasAttribute('data-binnen'):l.dataset.merk!==s)})});
/* video in een venster. TikTok laadt pas als je op speel drukt. */
var d=D.getElementById('kijk'),beeld=D.getElementById('kijkbeeld');
if(d.showModal){var open=W.venster(d);
  D.querySelector('main').addEventListener('click',function(e){var a=e.target.closest('a[data-video]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();var i=a.querySelector('img');
    D.getElementById('kijknaam').textContent=a.querySelector('b').textContent;D.getElementById('kijklink').href=a.href;beeld.innerHTML='';var k=i.cloneNode();k.removeAttribute('loading');k.sizes='(min-width:700px) 420px, 92vw';beeld.appendChild(k);
    var f=D.createElement('iframe');f.src='https://www.tiktok.com/player/v1/'+a.dataset.video+'?autoplay=1&rel=0&description=0';f.allow='autoplay; fullscreen; encrypted-media';f.title='TikTok: '+a.querySelector('b').textContent;f.allowFullscreen=true;beeld.appendChild(f);open();history.pushState({kijk:1},'')});
  addEventListener('popstate',function(){if(d.open)d.close()});
  d.addEventListener('close',function(){beeld.innerHTML='';if(history.state&&history.state.kijk)history.back()})}
/* eigen films: spelen alleen als ze in beeld zijn, en je kunt ze stilzetten */
$('[data-film]').forEach(function(v){var k=v.parentNode.querySelector('.speel'),zelf=null;
  function teken(){k.classList.toggle('loopt',!v.paused);k.setAttribute('aria-label',(v.paused?'Speel af: ':'Zet stil: ')+v.parentNode.querySelector('figcaption').textContent)}
  v.addEventListener('play',teken);v.addEventListener('pause',teken);
  k.addEventListener('click',function(){zelf=v.paused;v.paused?v.play():v.pause()});
  if('IntersectionObserver' in window&&!W.rustig)new IntersectionObserver(function(es){if(es[0].isIntersecting){if(zelf!==false)v.play().catch(function(){})}else v.pause()},{threshold:.5}).observe(v)});
/* van een andere pagina naar één auto */
var h=location.hash.slice(1),x=h&&D.getElementById(h);if(x&&x.closest('.muur')){x.classList.add('gekozen');/* je tikte op een auto met een speelknop: dan start de video meteen */if(d.showModal)setTimeout(function(){x.querySelector('a').click()},350)}
})();
