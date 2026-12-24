(function(){
  var D=document;
  /* ---------- stoepboek: harde wissel, of een korte veeg met de wisser ---------- */
  var vak=D.getElementById('fotos'),im=[].slice.call(vak.querySelectorAll('img')),st=[].slice.call(D.querySelectorAll('#strepen i')),naam=D.getElementById('boeknaam'),nu=0,bezig=null,
      stijl=(location.search.match(/wissel=(\w+)/)||[])[1]||'wisser',arm=D.createElement('div');arm.className='wisser';vak.appendChild(arm);
  function laad(i){var x=im[(i+im.length)%im.length];if(x.dataset.set){x.srcset=x.dataset.set;x.removeAttribute('data-set')}return x.decode?x.decode().catch(function(){}):Promise.resolve()}
  function klaar(n,v){im.forEach(function(x,i){x.classList.toggle('op',i===n);x.classList.remove('nieuw')})}
  function toon(n,veeg,richting){
    n=(n+im.length)%im.length;if(n===nu)return;var oud=nu;nu=n;
    return laad(n).then(function(){
      if(nu!==n)return;
      if(bezig){bezig.forEach(function(a){a.cancel()});bezig=null}
      var wisselt=veeg&&stijl==='wisser'&&!WG.rustig&&im[n].animate,zeg=function(){if(nu!==n)return;st.forEach(function(s,i){s.classList.toggle('op',i===n)});naam.textContent=im[n].dataset.naam};
      if(wisselt){wis(n,richting);setTimeout(zeg,310)}else{klaar(n);zeg()}
      laad(n+1);laad(n+2)});
  }
  /* de wisser draait om een punt onder het midden en neemt de nieuwe foto mee */
  function wis(n,r){
    var W=vak.clientWidth,H=vak.clientHeight,px=W/2,py=H*1.06,L=Math.hypot(W,H)*1.3,k=[],a=[],N=20,hoek=Math.atan2(W/2,H*.06)*180/Math.PI+3,van=-hoek,tot=hoek;if(r<0){van=hoek;tot=-hoek}
    arm.classList.toggle('terug',r<0);
    for(var i=0;i<=N;i++){var t=i/N,e=.5-Math.cos(Math.PI*t)/2,g=van+(tot-van)*e,p=[px+'px '+py+'px'],m=5;
      for(var j=0;j<=m;j++){var h=(van+(g-van)*j/m)*Math.PI/180;p.push((px+Math.sin(h)*L).toFixed(1)+'px '+(py-Math.cos(h)*L).toFixed(1)+'px')}
      k.push({clipPath:'polygon('+p.join(',')+')',offset:t});a.push({transform:'rotate('+g.toFixed(2)+'deg)',opacity:Math.min(1,t*9,(1-t)*9),offset:t})}
    im[n].classList.add('nieuw');var o={duration:620,easing:'linear',fill:'both'},x=im[n].animate(k,o),y=arm.animate(a,o);bezig=[x,y];
    x.onfinish=function(){klaar(n);x.cancel();y.cancel();bezig=null};
  }
  var hand=false;function stop(){hand=true}
  D.getElementById('volgende').addEventListener('click',function(){stop();toon(nu+1,true,1)});
  D.getElementById('vorige').addEventListener('click',function(){stop();toon(nu-1,true,-1)});
  /* tikken of slepen op de foto */
  var x0=null,n0=0,weg=false;
  vak.addEventListener('pointerdown',function(e){if(e.button)return;x0=e.clientX;n0=nu;weg=false;stop()});
  addEventListener('pointermove',function(e){if(x0===null)return;var d=e.clientX-x0;if(Math.abs(d)>14)weg=true;if(weg){var n=n0-Math.round(d/70);if(n!==nu)toon(n,false)}});
  addEventListener('pointerup',function(){if(x0!==null&&!weg)toon(nu+1,true,1);x0=null});addEventListener('pointercancel',function(){x0=null});
  D.getElementById('boek').addEventListener('keydown',function(e){if(e.key==='ArrowRight'){stop();toon(nu+1,true,1)}else if(e.key==='ArrowLeft'){stop();toon(nu-1,true,-1)}});
  /* één keer: de wisser onthult de auto voor de open box en laat hem staan. Daarna alleen als jij het vraagt. */
  if(WG.rustig)toon(1,false);else{var klaarvoor=function(){laad(1).then(function(){setTimeout(function(){if(!hand&&nu===0&&scrollY<vak.clientHeight*.5)toon(1,true,1)},1500)})};D.readyState==='complete'?klaarvoor():addEventListener('load',klaarvoor)}

  /* ---------- ledbord: 112 x 40 lampjes, tekst schuift zoals het echte bord ---------- */
  var c=D.getElementById('led'),x=c.getContext('2d'),B=112,H=40,P=12,raster=null,anim=0;
  function bol(kleur,gloed){var s=D.createElement('canvas');s.width=s.height=P;var g=s.getContext('2d');g.fillStyle=kleur;g.beginPath();g.arc(P/2,P/2,gloed?4.5:3.1,0,7);g.fill();if(gloed){g.fillStyle=gloed;g.beginPath();g.arc(P/2,P/2,2,0,7);g.fill()}return s}
  var aan=bol('#ff2d20','#ff9a86'),uit=bol('#2a1212'),grond=D.createElement('canvas');grond.width=B*P;grond.height=H*P;
  (function(){var g=grond.getContext('2d');g.fillStyle='#0d0a0a';g.fillRect(0,0,B*P,H*P);for(var j=0;j<H;j++)for(var i=0;i<B;i++)g.drawImage((i===0||j===0||i===B-1||j===H-1)&&((i+j)%2===0)?aan:uit,i*P,j*P)})();
  function maak(r){var s=D.createElement('canvas');s.width=B;s.height=H;var g=s.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
    var h=[15,19],f=function(p){return'bold '+p+'px Arial, Helvetica, sans-serif'};
    r.forEach(function(t,n){var p=h[n];g.font=f(p);while(g.measureText(t).width>B-10&&p>8){p--;g.font=f(p)}g.fillText(t,B/2,n===0?15:35)});
    var d=g.getImageData(0,0,B,H).data,o=new Uint8Array(B*H);for(var i=0;i<B*H;i++)o[i]=d[i*4+3]>118?1:0;return o}
  function teken(r,s){x.drawImage(grond,0,0);if(!r)return;for(var j=1;j<H-1;j++)for(var i=1;i<B-1;i++){var y=j+s;if(y>=0&&y<H&&r[y*B+i])x.drawImage(aan,i*P,j*P)}}
  /* oude tekst schuift helemaal weg, bord is even leeg, dan pas komt de nieuwe dienst met zijn eigen prijs */
  function bord(r){var n=maak(r),o=raster;raster=n;clearInterval(anim);if(!o||WG.rustig){teken(n,0);return}var s=0,fase=0;anim=setInterval(function(){if(!fase){s+=8;teken(o,s);if(s>=H){fase=1;s=-H}}else{s=Math.min(0,s+8);teken(n,s);if(!s)clearInterval(anim)}},30)}
  var wat={handwas:'Buiten met de hand gewassen en gedroogd. Binnen gestofzuigd, ramen en dashboard schoon. Klaar in 45 tot 60 minuten, je kunt erop wachten.',
    brons:'Pakket Brons. De handwas, met de basis van het interieur, wax op de lak en zwarte banden. Duurt 1,5 tot 2 uur.',
    zilver:'Pakket Zilver. De handwas, met een grondig interieur en diep gereinigde bekleding. Duurt 2 tot 3 uur.',
    polijsten:'Zie je kringen en krasjes als de zon erop staat? Die halen we uit de bovenste laag van je lak. We kijken eerst samen, dan hoor je de prijs.',
    coating:'Een dunne, harde laag over je lak. Water parelt eraf en vuil laat makkelijker los. We polijsten altijd eerst. Tegen steenslag helpt hij niet.',
    advies:'Stuur een paar foto’s van je auto. Dan zeggen we eerlijk wat hij nodig heeft, en wat niet.'};
  var kort={handwas:'Handwas',brons:'Interieur basis',zilver:'Interieur grondig',polijsten:'Polijsten',coating:'Coating',advies:'Stuur foto’s'},eerst=true;
  var form=WG.formulier(D.getElementById('bordform'),function(s){var p=WG.prijs(s.dienst,s.type);D.getElementById('wat').textContent=wat[s.dienst];var r=[kort[s.dienst],s.dienst==='advies'?'06 39 31 88 51':p.replace('€','€ ')];if(bord.k!==r.join()){bord.k=r.join();bord(r)}});

  /* wat heb ik nodig: het bord en de prijs volgen je antwoord */
  var lak=D.getElementById('lak'),knop=D.getElementById('hulpknop'),keus='handwas',tekst={handwas:'Kies de handwas',polijsten:'Laat je lak bekijken',coating:'Vraag naar een coating'};
  /* laktekening: begint vuil, wordt schoon zodra hij in beeld is of je kiest */
  lak.dataset.stand='vuil';
  function zet(s){keus=s;lak.dataset.stand=s;[].forEach.call(D.querySelectorAll('.ziet button'),function(b){b.setAttribute('aria-pressed',b.dataset.stand===s)});knop.textContent=tekst[s]}
  D.querySelector('.ziet').addEventListener('click',function(e){var b=e.target.closest('button');if(b){var y=b.getBoundingClientRect().top;zet(b.dataset.stand);form.kies(keus);/* wat je aantikt blijft onder je duim */var v=b.getBoundingClientRect().top;if(v!==y)scrollBy({top:v-y,behavior:'instant'})}});
  knop.textContent=tekst.handwas;
  if('IntersectionObserver' in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){setTimeout(function(){if(lak.dataset.stand==='vuil')lak.dataset.stand='handwas'},700);o.disconnect()}},{threshold:.6}).observe(lak);else lak.dataset.stand='handwas';
  knop.addEventListener('click',function(){form.kies(keus);D.getElementById('bord').scrollIntoView({behavior:WG.rustig?'auto':'smooth'});D.querySelector('#bordform [name=dienst]:checked').focus({preventScroll:true})});
})();
