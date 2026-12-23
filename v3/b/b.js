/* B. Studio: vooraf gerenderde beelden (Blender Cycles), dus ook scherp en vloeiend op een gewone telefoon */
(function(){
  var st=document.querySelector('.studio'),po=document.querySelector('.podium'),doek=po.querySelector('canvas'),cx=doek.getContext('2d');
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]')),terug=document.querySelector('.terug'),schuif=document.querySelector('.schuif');
  var klein=matchMedia('(max-width:899px)').matches,map=klein?'m':'d';
  var N=36,RIT={wiel:12,raam:9,kap:12},B={};           // B['rond-0'], B['wiel-3'] ...
  var FOCUS={rond:[.5,.5],wiel:[.74,.5],raam:[.62,.45],kap:[.52,.55]};

  function laad(k,u){if(B[k])return B[k].p;var o=B[k]={};o.p=new Promise(function(ok){var i=new Image();i.onload=function(){o.i=i;ok(i)};i.onerror=function(){ok(null)};i.src=u});return o.p}
  function rond(i){i=((Math.round(i)%N)+N)%N;return laad('rond-'+i,'auto/'+map+'/rond-'+('0'+i).slice(-2)+'.webp')}
  function rit(n,i){return laad(n+'-'+i,'auto/'+map+'/'+n+'-'+('0'+i).slice(-2)+'.webp')}
  function dichtst(i){for(var d=0;d<N;d++){var a=B['rond-'+(((i+d)%N+N)%N)],b=B['rond-'+(((i-d)%N+N)%N)];if(a&&a.i)return a.i;if(b&&b.i)return b.i}}

  var W=0,H=0,s=1,hoek=0,laatste=null,nu={n:'rond',t:0};
  var rij=document.createElement('canvas'),rx=rij.getContext('2d'),tekstOnder=0;rij.width=5;rij.height=1;
  function pas(){W=po.clientWidth;var o=st.querySelector('.open .status');tekstOnder=klein&&o?o.getBoundingClientRect().bottom-po.getBoundingClientRect().top:0;H=po.clientHeight;s=Math.min(devicePixelRatio||1,2);doek.width=W*s;doek.height=H*s;if(laatste)teken(laatste,nu.n,nu.t)}
  // t = 0: hele auto. t = 1: vlakvullend op het detail
  function teken(im,n,t){
    if(!im)return;laatste=im;nu={n:n,t:t};
    var ar=im.naturalWidth/im.naturalHeight,cw=Math.max(W,H*ar),f0=Math.max(W,H*ar*.93),f=FOCUS[n]||FOCUS.rond;
    var bw=klein?Math.max(W*1.03,Math.min(W*1.27,(H*.985-tekstOnder-8)/.765*ar)):f0,by=klein?H*.985-bw/ar:(H-f0/ar)*.62;
    var e=t*t*(3-2*t),w=bw+(cw*(klein?1.0:1)-bw)*e,h=w/ar;
    var x0=(W-bw)*.5,x1=Math.min(0,Math.max(W-cw,W*.5-cw*f[0])),y1=(H-cw/ar)*f[1];
    var x=x0+(x1-x0)*e,y=by+(y1-by)*e;
    cx.setTransform(s,0,0,s,0,0);cx.imageSmoothingQuality='high';
    if(y>0){rx.drawImage(im,0,0,im.naturalWidth,4,0,0,5,1);cx.drawImage(rij,0,0,5,1,x,0,w,y+1)}            // wand en vloer lopen door
    if(y+h<H){rx.drawImage(im,0,im.naturalHeight-4,im.naturalWidth,4,0,0,5,1);cx.drawImage(rij,0,0,5,1,x,y+h-1,w,H-y-h+2)}
    cx.drawImage(im,x,y,w,h);
  }
  function tekenHoek(){teken(dichtst(((Math.round(hoek)%N)+N)%N),'rond',0)}

  var lopend=0;
  function speel(duur,stap){return new Promise(function(ok){var id=++lopend,t0=performance.now();if(WG.rustig)duur=1;(function f(n){if(id!==lopend)return;var t=Math.min(1,Math.max(0,(n-t0)/duur));stap(t);if(t<1)requestAnimationFrame(f);else ok()})(t0)})}
  function uit(t){return 1-Math.pow(1-t,3)}
  var stand='heel',ritNu=null,bezigId=0,PAD={was:'wiel',int:'raam',pol:'kap',coat:'kap'};
  function reeks(n){var p=[];for(var i=1;i<=RIT[n];i++)p.push(rit(n,i));return Promise.all(p)}

  function kies(k){
    if(k===stand)k='heel';
    var id=++bezigId,van=stand;stand=k;st.dataset.stand=k;document.body.classList.toggle('detail',k!=='heel');delete st.dataset.er;schuif.hidden=true;
    tabs.forEach(function(b){var aan=b.dataset.kies===k;if(aan&&klein)setTimeout(function(){var r=b.parentNode;r.scrollLeft=b.offsetLeft-r.clientWidth*.3},0);b.setAttribute('aria-selected',aan);document.getElementById(b.getAttribute('aria-controls')).hidden=!aan});
    terug.hidden=k==='heel';
    var n=PAD[k],stap=Promise.resolve();
    if(ritNu&&ritNu!==n){var o=ritNu;stap=speel(420,function(t){var i=Math.round(RIT[o]*(1-t));teken(i?(B[o+'-'+i]||{}).i||laatste:dichtst(0),o,i/RIT[o])}).then(function(){ritNu=null})}
    stap.then(function(){
      if(id!==bezigId)return;
      if(!n){return}
      if(ritNu===n)return klaar(id,k);
      // eerst de auto terugdraaien naar de beginstand, over de kortste kant
      var h0=((hoek%N)+N)%N;if(h0>N/2)h0-=N;
      var draai=Math.abs(h0)>.5?speel(260+Math.abs(h0)*26,function(t){hoek=h0*(1-uit(t));tekenHoek()}):Promise.resolve();
      return Promise.all([draai,reeks(n)]).then(function(){
        if(id!==bezigId)return;hoek=0;ritNu=n;
        return speel(1050,function(t){var i=Math.round(RIT[n]*t);teken(i?B[n+'-'+i].i||laatste:dichtst(0),n,t)}).then(function(){klaar(id,k)});
      });
    });
  }
  function klaar(id,k){if(id!==bezigId)return;st.dataset.er='';if(k==='pol')schuif.hidden=false}
  tabs.forEach(function(b,i){
    b.addEventListener('click',function(){kies(b.dataset.kies);if(klein&&st.dataset.stand!=='heel')po.scrollIntoView({block:'start',behavior:WG.rustig?'auto':'smooth'})});
    ['pointerenter','focus'].forEach(function(e){b.addEventListener(e,function(){reeks(PAD[b.dataset.kies])},{once:true})});
    b.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();var n=tabs[(i+d+4)%4];tabs.forEach(function(x){x.tabIndex=-1});n.tabIndex=0;n.focus()});
  });
  terug.addEventListener('click',function(){kies('heel');tabs[0].focus({preventScroll:true})});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&stand!=='heel'&&!document.querySelector('dialog[open]'))kies('heel')});

  // slepen om te draaien
  var pak=null,vaart=0,uitrol=0;
  doek.addEventListener('pointerdown',function(e){if(stand!=='heel')return;lopend++;pak={x:e.clientX,h:hoek,l:e.clientX,t:performance.now()};vaart=0;doek.setPointerCapture(e.pointerId);doek.classList.add('pakt');rondLaden()});
  doek.addEventListener('pointermove',function(e){if(!pak)return;hoek=pak.h-(e.clientX-pak.x)/W*(klein?22:20);var n=performance.now();vaart=vaart*.6-.4*(e.clientX-pak.l)/Math.max(8,n-pak.t)/W*(klein?22:20)*16;pak.l=e.clientX;pak.t=n;tekenHoek();if(Math.abs(e.clientX-pak.x)>30)st.classList.add('gedraaid')});
  function los(){if(!pak)return;pak=null;doek.classList.remove('pakt');var id=++lopend;(function f(){if(id!==lopend||Math.abs(vaart)<.02)return;hoek+=vaart;vaart*=.94;tekenHoek();requestAnimationFrame(f)})()}
  doek.addEventListener('pointerup',los);doek.addEventListener('pointercancel',los);
  function rondLaden(){if(rondLaden.k)return;rondLaden.k=1;var v=[];[4,2,1].forEach(function(x){for(var i=0;i<N;i+=x)if(v.indexOf(i)<0)v.push(i)});var q=0;function m(){if(q<v.length)rond(v[q++]).then(m)}for(var j=0;j<3;j++)m()}

  new ResizeObserver(pas).observe(po);pas();
  rond(0).then(function(i){if(!i)return;po.classList.add('leeft');tekenHoek();
    if(WG.zuinig)return;
    var intro=[];for(var k=30;k<36;k++)intro.push(rond(k));
    Promise.all(intro).then(function(){if(stand==='heel'&&!pak&&!WG.rustig)speel(2100,function(t){hoek=-6*(1-uit(t));tekenHoek()}).then(function(){hoek=0});setTimeout(rondLaden,1200)});
  });

  var sl=schuif.querySelector('input');sl.addEventListener('input',function(){schuif.style.setProperty('--x',sl.value+'%')});

  /* ---------- laklagen: uit elkaar op scroll ---------- */
  var la=document.querySelector('.lagen'),pl=la.querySelector('.plak'),d2=pl.querySelector('canvas'),c2=d2.getContext('2d'),li=[].slice.call(la.querySelectorAll('li')),M=30,L=new Array(M),pw=0,ph=0,op=-1,p2=0;
  function lees(){return Math.min(1,Math.max(0,(scrollY-la.offsetTop)/(la.offsetHeight-innerHeight)))}
  function pas2(){pw=pl.clientWidth;ph=pl.clientHeight;d2.width=pw*s;d2.height=ph*s;op=-1}
  function teken2(k){
    var im=null;for(var d=0;d<M&&!im;d++)im=L[k-d]||L[k+d];if(!im)return;
    var ar=im.naturalWidth/im.naturalHeight,w,h,x,y;
    if(klein){var vlak=li[0].parentNode.offsetHeight;w=Math.min(pw*1.05,(ph-vlak-96)*ar);h=w/ar;x=pw*.5-w*.52;y=ph-vlak-h}   // het hele blok, precies boven het tekstvlak
    else{w=Math.max(pw,ph*ar);h=w/ar;x=(pw-w)*.5;y=(ph-h)*.5}
    c2.setTransform(s,0,0,s,0,0);c2.imageSmoothingQuality='high';
    if(y>0||w<pw){rx.drawImage(im,0,0,im.naturalWidth,4,0,0,5,1);c2.drawImage(rij,0,0,5,1,0,0,pw,ph)}
    c2.drawImage(im,x,y,w,h);
  }
  function laagLus(){
    if(!laagLus.aan)return;requestAnimationFrame(laagLus);p2+=(lees()-p2)*.16;
    var k=Math.round(Math.min(1,Math.max(0,(p2-.04)/.50))*(M-1));if(k!==op){op=k;teken2(k)}
    var a=p2<.10?-1:Math.min(4,Math.floor((p2-.10)/.90*5));li.forEach(function(e,i){e.classList.toggle('aan',i===Math.max(0,a))});
  }
  if(!WG.rustig){
    new IntersectionObserver(function(e){
      if(e[0].isIntersecting&&!laagLus.geladen){laagLus.geladen=1;var v=[];[7,3,1].forEach(function(x){for(var i=0;i<M;i+=x)if(v.indexOf(i)<0)v.push(i)});var q=0;function m(){if(q>=v.length)return;var i=v[q++];var im=new Image();im.onload=function(){L[i]=im;pl.classList.add('leeft');op=-1;m()};im.onerror=m;im.src=(klein?'lagen/m/':'lagen/')+('0'+i).slice(-2)+'.webp'}for(var j=0;j<3;j++)m()}
      var was=laagLus.aan;laagLus.aan=e[0].isIntersecting;if(laagLus.aan&&!was){pas2();requestAnimationFrame(laagLus)}
    },{rootMargin:'900px 0px'}).observe(la);
    new ResizeObserver(pas2).observe(pl);
  }else li[0].classList.add('aan');

  /* ---------- prijzen ---------- */
  var dl=document.getElementById('prijzen');
  document.querySelectorAll('[data-prijzen]').forEach(function(b){b.addEventListener('click',function(){dl.showModal()})});
  dl.addEventListener('click',function(e){if(e.target===dl)dl.close()});
  window.__studio={kies:kies,rond:rondLaden};
})();
