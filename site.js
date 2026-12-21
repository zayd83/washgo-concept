/* Wash & Go. Eén script voor alle pagina's; elk onderdeel draait alleen als het op de pagina staat. */
(function(){
  'use strict';
  var RM=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TEL='31639318851', TZ='Europe/Amsterdam';
  var UREN={0:[10,18],1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19.5],6:[9,19]};
  var DAGK=['zo','ma','di','wo','do','vr','za'];
  var DAGL=['zondag','maandag','dinsdag','woensdag','donderdag','vrijdag','zaterdag'];
  var MND=['jan','feb','mrt','apr','mei','jun','jul','aug','sep','okt','nov','dec'];
  function $(id){return document.getElementById(id)}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
  function wa(m){return 'https://wa.me/'+TEL+'?text='+encodeURIComponent(m)}
  function uur(x){var h=Math.floor(x),m=Math.round((x-h)*60);return (h<10?'0':'')+h+':'+(m<10?'0':'')+m}
  function nu(){var o={};new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});var d=new Date(Date.UTC(+o.year,+o.month-1,+o.day));return {datum:d,dag:d.getUTCDay(),t:(+o.hour%24)+(+o.minute)/60}}
  var NU=nu();

  /* ---------- clips als stille loops ---------- */
  function laad(c){if(c.dataset.klaar)return;c.dataset.klaar=1;
    var v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;
    v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');
    v.preload='auto';v.disablePictureInPicture=true;if(c.dataset.poster)v.poster=c.dataset.poster;v.src=c.dataset.src;c.insertBefore(v,c.firstChild);
    function speel(){if(RM)return;var p=v.play();if(p&&p.catch)p.catch(function(){})}
    if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)speel();else v.pause()})},{threshold:.15}).observe(c)}else speel();
    ['touchend','click','scroll'].forEach(function(n){window.addEventListener(n,function(){var r=c.getBoundingClientRect();if(v.paused&&r.bottom>0&&r.top<innerHeight)speel()},{passive:true})});
  }
  var clips=$$('.clip[data-src]');
  clips.forEach(function(c){if(c.dataset.poster)c.style.setProperty('--poster','url('+c.dataset.poster+')')});
  clips.forEach(function(c){if(c.dataset.nu)laad(c)});
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){laad(e.target);io.unobserve(e.target)}})},{rootMargin:'500px'});clips.forEach(function(c){if(!c.dataset.nu)io.observe(c)})}else clips.forEach(laad);

  /* ---------- navigatie, menu, actiebalk ---------- */
  var nav=$('nav'),balk=$('balk'),heeftHero=!!document.querySelector('.hero,.pkop.met-clip');
  function scroll(){var y=scrollY;if(nav)nav.classList.toggle('vast',!heeftHero||y>40);if(balk)balk.classList.toggle('aan',y>innerHeight*.6)}
  addEventListener('scroll',scroll,{passive:true});scroll();
  var menu=$('menu'),mk=$('menuKnop');
  function zetMenu(open){if(!menu)return;menu.hidden=!open;mk.setAttribute('aria-expanded',open?'true':'false');document.documentElement.style.overflow=open?'hidden':'';if(open){var a=menu.querySelector('a');if(a)a.focus()}else mk.focus()}
  if(mk&&menu){mk.addEventListener('click',function(){zetMenu(true)});$('menuDicht').addEventListener('click',function(){zetMenu(false)});
    addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)zetMenu(false)})}

  /* ---------- open of dicht ---------- */
  (function(){var h=UREN[NU.dag],open=NU.t>=h[0]&&NU.t<h[1],txt,kort;
    var morgen=UREN[(NU.dag+1)%7];
    if(open){txt='Nu open tot '+uur(h[1])+'. Rij gewoon binnen.';kort='Nu open tot '+uur(h[1])}
    else if(NU.t<h[0]){txt='Vandaag open vanaf '+uur(h[0])+'.';kort='Open vanaf '+uur(h[0])}
    else{txt='Nu dicht. Morgen open vanaf '+uur(morgen[0])+'.';kort='Morgen open vanaf '+uur(morgen[0])}
    $$('[data-open]').forEach(function(el){el.textContent=el.dataset.open==='kort'?kort:txt});
    $$('.lamp').forEach(function(l){l.classList.toggle('uit',!open)});
    $$('[data-slot]').forEach(function(el){el.textContent=open?'De deur staat open tot '+uur(h[1])+'. Rij binnen, of vraag een tijd aan en sla de rij over.':(NU.t<h[0]?'Vandaag gaat de deur open om '+uur(h[0])+'. Rij binnen, of vraag alvast een tijd aan.':'Morgen gaat de deur weer open om '+uur(morgen[0])+'. Vraag nu alvast een tijd aan.')});
    $$('.tijden tr[data-d="'+NU.dag+'"]').forEach(function(r){r.classList.add('vandaag')});
  })();
  $$('[data-wa]').forEach(function(a){a.href=wa(a.dataset.wa||'Hoi Wash & Go! Ik heb een vraag:')});

  /* ---------- teller: cijfers die omrollen ---------- */
  function teller(el,v){var s=String(v),h='';for(var i=0;i<s.length;i++){h+='<span class="c"><i>';for(var j=0;j<10;j++)h+='<b>'+j+'</b>';h+='</i></span>'}
    var box=el.querySelector('.cijfers');if(!box){box=document.createElement('span');box.className='cijfers';el.appendChild(box)}
    if(box.dataset.len!==String(s.length)){box.innerHTML=h;box.dataset.len=s.length}
    var k=box.querySelectorAll('.c i');for(var n=0;n<s.length;n++){(function(e,d){requestAnimationFrame(function(){e.style.transform='translateY(-'+d+'em)'})})(k[n],+s[n])}
    el.setAttribute('aria-label','€'+v)}
  window.WGteller=teller;

  /* ---------- prijzen: voertuigschakelaar ---------- */
  (function(){var knoppen=$$('[data-voertuig]');if(!knoppen.length)return;
    var vast={};$$('[data-prijs]').forEach(function(el){var p=JSON.parse(el.dataset.prijs);var sm=el.querySelector('small');el.dataset.pre=sm?sm.outerHTML:'';el.classList.add('teller');el.innerHTML=el.dataset.pre+'<span class="eur">€</span>';teller(el,p.auto)});
    $$('[data-duur]').forEach(function(el){el.textContent=JSON.parse(el.dataset.duur).auto});
    function prijs(el,v){if(v==null){el.innerHTML='<span class="navraag">op aanvraag</span>';el.removeAttribute('aria-label');return}if(!el.querySelector('.eur'))el.innerHTML=(el.dataset.pre||'')+'<span class="eur">€</span>';teller(el,v)}
    function zet(v){knoppen.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.voertuig===v?'true':'false')});
      $$('[data-prijs]').forEach(function(el){prijs(el,JSON.parse(el.dataset.prijs)[v])});
      $$('[data-duur]').forEach(function(el){el.textContent=JSON.parse(el.dataset.duur)[v]});
      $$('[data-voertuig-naam]').forEach(function(el){el.textContent={auto:'personenauto',suv:'jeep of SUV',bus:'busje'}[v]});
      try{sessionStorage.setItem('wg-voertuig',v)}catch(e){}}
    knoppen.forEach(function(b){b.addEventListener('click',function(){zet(b.dataset.voertuig)})});
    var start='auto';try{start=sessionStorage.getItem('wg-voertuig')||'auto'}catch(e){}
    if(start!=='auto')zet(start);
  })();

  /* ---------- home: schuim + wisser ---------- */
  (function(){var hero=document.querySelector('.hero'),fc=$('schuim'),wc=$('wisser'),tip=$('veegTip');if(!hero||!fc||RM)return;
    var dpr=Math.min(devicePixelRatio||1,1.5),W=hero.clientWidth,H=hero.clientHeight,fx,wx;
    [fc,wc].forEach(function(c){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)});fx=fc.getContext('2d');wx=wc.getContext('2d');fx.setTransform(dpr,0,0,dpr,0,0);wx.setTransform(dpr,0,0,dpr,0,0);
    var g=fx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(236,242,246,.93)');g.addColorStop(1,'rgba(214,224,231,.96)');fx.fillStyle=g;fx.fillRect(0,0,W,H);
    var n=Math.round(W*H/900);for(var i=0;i<n;i++){var x=Math.random()*W,y=Math.random()*H,r=2+Math.pow(Math.random(),3)*38;var rg=fx.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);rg.addColorStop(0,'rgba(255,255,255,.95)');rg.addColorStop(.7,'rgba(255,255,255,.35)');rg.addColorStop(1,'rgba(190,205,215,.35)');fx.fillStyle=rg;fx.beginPath();fx.arc(x,y,r,0,6.2832);fx.fill()}
    for(var k=0;k<60;k++){fx.strokeStyle='rgba(170,188,200,.18)';fx.lineWidth=1+Math.random()*3;fx.beginPath();var sx=Math.random()*W,sy=Math.random()*H;fx.moveTo(sx,sy);fx.bezierCurveTo(sx+40,sy+60,sx-30,sy+120,sx+10,sy+200);fx.stroke()}
    var px=W*.5,py=H*1.1,L=Math.hypot(W*.5,H*1.1)*1.03,r0=L*.08;
    function blad(a){var c=Math.cos(a),s=Math.sin(a);return [px+c*r0,py+s*r0,px+c*L,py+s*L]}
    function wis(a1,a2){var r=a2>a1?.02:-.02,p=blad(a1-r),q=blad(a2+r);fx.save();fx.globalCompositeOperation='destination-out';fx.fillStyle='#000';fx.beginPath();fx.moveTo(p[0],p[1]);fx.lineTo(p[2],p[3]);fx.lineTo(q[2],q[3]);fx.lineTo(q[0],q[1]);fx.closePath();fx.fill();fx.restore()}
    function teken(a){wx.clearRect(0,0,W,H);var p=blad(a);wx.lineCap='round';wx.strokeStyle='#1b1e21';wx.lineWidth=Math.max(6,W*.006);wx.beginPath();wx.moveTo(px,py);wx.lineTo(p[2]-(p[2]-px)*.04,p[3]-(p[3]-py)*.04);wx.stroke();wx.strokeStyle='#0d0f11';wx.lineWidth=Math.max(9,W*.009);wx.beginPath();wx.moveTo(p[0],p[1]);wx.lineTo(p[2],p[3]);wx.stroke();wx.strokeStyle='rgba(255,255,255,.18)';wx.lineWidth=2;wx.beginPath();wx.moveTo(p[0],p[1]);wx.lineTo(p[2],p[3]);wx.stroke()}
    var A0=Math.PI*.995,A1=Math.PI*2.005,start=null,vorige=A0,D=1700;
    function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}
    function frame(ts){if(!start)start=ts;var t=(ts-start)/D,a;if(t<.5)a=A0+(A1-A0)*ease(t*2);else if(t<1)a=A1-(A1-A0)*ease((t-.5)*2);else a=A0;wis(vorige,a);vorige=a;teken(a);
      if(t<1)requestAnimationFrame(frame);else{wc.style.transition='opacity .6s ease-out';wc.style.opacity=0;fc.style.transition='opacity .5s ease-out';fc.style.opacity=0}}
    setTimeout(function(){requestAnimationFrame(frame)},450);
    var lx=null,ly=null,veeg=0;
    function vegen(x,y){fx.save();fx.globalCompositeOperation='destination-out';fx.strokeStyle='#000';fx.lineCap='round';fx.lineJoin='round';fx.lineWidth=W<700?70:110;fx.beginPath();fx.moveTo(lx==null?x:lx,ly==null?y:ly);fx.lineTo(x,y);fx.stroke();fx.restore();lx=x;ly=y;if(++veeg>140){fc.style.transition='opacity 1.2s ease-out';fc.style.opacity=0}}
    hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();if(e.pointerType==='mouse'||e.buttons)vegen(e.clientX-r.left,e.clientY-r.top)});
    hero.addEventListener('pointerleave',function(){lx=ly=null});hero.addEventListener('pointerup',function(){lx=ly=null});
    hero.addEventListener('touchmove',function(e){var r=hero.getBoundingClientRect(),t=e.touches[0];vegen(t.clientX-r.left,t.clientY-r.top)},{passive:true});
    hero.addEventListener('touchend',function(){lx=ly=null});
    addEventListener('scroll',function(){if(scrollY>innerHeight*.6){fc.style.transition='opacity .8s ease-out';fc.style.opacity=0}},{passive:true});
  })();

  /* ---------- garage-muur: telefoons bewegen mee ---------- */
  (function(){var m=document.querySelector('.muur.breed');if(!m||RM)return;var t=$$('.tel',m),basis=[30,8,-8,8,30];
    function upd(){var r=m.getBoundingClientRect(),p=(r.top+r.height/2-innerHeight/2)/innerHeight;t.forEach(function(e,i){e.style.setProperty('--ty',(basis[i]+Math.max(-1,Math.min(1,p))*(i%2?24:-16))+'px')})}
    addEventListener('scroll',upd,{passive:true});upd()})();


  /* ---------- detailing: krasmeter ---------- */
  (function(){var m=document.querySelector('.kras-meter');if(!m)return;var D=JSON.parse(m.dataset.kras);
    var diep=[66,124,180,236],pad=$('krasPad');
    function zet(i){var y=diep[i],w=6+i*7;var dd='M'+(304-w)+' 40 L304 '+y+' L'+(304+w)+' 40 Z';pad.setAttribute('d',dd);if(CSS.supports&&CSS.supports('d','path("M0 0")'))pad.style.d='path("'+dd+'")';
      $$('[data-diep]',m).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.diep===i?'true':'false')});
      $('krasTitel').textContent=D[i].t;$('krasHerken').textContent=D[i].h;$('krasAntwoord').textContent=D[i].a;$('krasTag').textContent=D[i].p}
    $$('[data-diep]',m).forEach(function(b){b.addEventListener('click',function(){zet(+b.dataset.diep)})});zet(0)})();

  /* ---------- boeken ---------- */
  (function(){var form=$('boekForm');if(!form)return;
    var VT={auto:'Auto',suv:'SUV',bus:'Busje'};
    var PK={
      quick:{n:'Quick service',d:'Wassen, stofzuigen, ramen, dashboard',p:{auto:50,suv:70,bus:90},duur:{auto:1,suv:1.25,bus:1.25},dt:{auto:'45 tot 60 min',suv:'60 tot 75 min',bus:'60 tot 75 min'}},
      brons:{n:'Brons',d:'Interieur, dashboard, bandenglans',p:90,duur:2,dt:'1,5 tot 2 uur',vip:true},
      zilver:{n:'Zilver',d:'Grondig binnen en buiten',p:250,duur:3,dt:'2 tot 3 uur',vip:true,ophalen:true},
      goud:{n:'Goud',d:'Polijsten, wax, ozon, coating',p:500,duur:5,dt:'4 tot 5 uur',vip:true,ophalen:true},
      diamant:{n:'Diamant',d:'Alles uit Goud plus keramische coating',p:500,duur:8,dt:'6 tot 8 uur',vip:true,vanaf:true,ophalen:'gratis'}};
    var S={vt:'auto',pk:null,dag:null,tijd:null,ophalen:false};
    function w(k,key){var v=PK[k][key];return typeof v==='object'?v[S.vt]:v}
    var AUTO={auto:{d:'M30 112 L30 96 Q32 86 48 82 L104 72 L150 40 Q158 34 172 34 L268 34 Q282 34 292 44 L326 74 L376 82 Q392 86 392 98 L392 112 Z',w:[110,318]},
      suv:{d:'M28 112 L28 86 Q30 72 46 70 L96 66 L128 26 Q134 20 146 20 L300 20 Q314 20 322 30 L350 66 L380 72 Q394 76 394 90 L394 112 Z',w:[108,316]},
      bus:{d:'M22 112 L22 40 Q22 18 44 18 L300 18 Q318 18 328 30 L372 70 Q396 76 398 92 L398 112 Z',w:[92,330]}};
    function zetAuto(v){var c=AUTO[v];$('lijf').setAttribute('d',c.d);$('lijfClip').setAttribute('d',c.d);$('w1').setAttribute('cx',c.w[0]);$('w2').setAttribute('cx',c.w[1])}
    function glim(){var p=$('podium');p.classList.remove('glimt');void p.offsetWidth;p.classList.add('glimt')}
    function pakketten(){var box=$('pkg');box.innerHTML='';Object.keys(PK).forEach(function(k){var p=PK[k],b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',S.pk===k?'true':'false');b.innerHTML='<strong></strong><em></em><span></span>';b.querySelector('strong').textContent=p.n;b.querySelector('em').textContent=(p.vanaf?'v.a. ':'')+'€'+w(k,'p');b.querySelector('span').textContent=p.d+'. '+w(k,'dt')+'.';b.addEventListener('click',function(){kies(k,true)});box.appendChild(b)})}
    function kies(k,glans){S.pk=k;S.tijd=null;var p=PK[k];$('ophaalBox').hidden=p.ophalen!==true;if(p.ophalen!==true){S.ophalen=false;$('ophalen').checked=false}pakketten();dagen();bij();if(glans)glim()}
    function zetVt(v){S.vt=v;S.tijd=null;$$('.seg button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.vt===v?'true':'false')});zetAuto(v);glim();pakketten();dagen();bij()}
    $$('.seg button').forEach(function(b){b.addEventListener('click',function(){zetVt(b.dataset.vt)})});
    $('ophalen').addEventListener('change',function(){S.ophalen=this.checked;bij()});
    function dd(i){return new Date(NU.datum.getTime()+i*864e5)}
    function slots(i){var d=dd(i),h=UREN[d.getUTCDay()],k=S.pk;if(!k)return [];var len=w(k,'duur'),uit=[],min=h[0];
      if(PK[k].vip){if(i===0)return [];if(i===1)min=Math.max(h[0],Math.ceil(NU.t*2)/2)}else if(i===0){min=Math.max(h[0],Math.ceil((NU.t+.5)*2)/2)}
      for(var t=min;t+len<=h[1]+.001;t+=.5)uit.push(t);if(len>=5)uit=uit.filter(function(t){return t<=h[0]+1});return uit}
    function dagen(){var box=$('dagen');box.innerHTML='';var eerste=null;
      for(var i=0;i<14;i++){var d=dd(i),b=document.createElement('button'),n=slots(i).length;b.type='button';b.className='dag';b.dataset.i=i;b.innerHTML='<small></small><b></b><small></small>';var sm=b.querySelectorAll('small');sm[0].textContent=i===0?'vandaag':(i===1?'morgen':DAGK[d.getUTCDay()]);b.querySelector('b').textContent=d.getUTCDate();sm[1].textContent=MND[d.getUTCMonth()];b.setAttribute('aria-label',DAGL[d.getUTCDay()]+' '+d.getUTCDate()+' '+MND[d.getUTCMonth()]);if(S.pk&&!n)b.disabled=true;if(eerste===null&&(!S.pk||n))eerste=i;b.addEventListener('click',function(){S.dag=+this.dataset.i;S.tijd=null;dagen();bij()});box.appendChild(b)}
      if(S.dag===null||(S.pk&&!slots(S.dag).length))S.dag=eerste;$$('.dag',box).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.i===S.dag?'true':'false')});tijden()}
    function tijden(){var box=$('tijden'),tip=$('tijdTip');box.innerHTML='';if(!S.pk){tip.textContent='Kies eerst een wasbeurt, dan zie je welke tijden passen.';return}
      var s=slots(S.dag);if(!s.length){tip.textContent='Deze wasbeurt past vandaag niet meer. Kies een andere dag.';return}
      s.forEach(function(t){var b=document.createElement('button');b.type='button';b.className='tijd';b.textContent=uur(t);b.setAttribute('aria-pressed',S.tijd===t?'true':'false');b.addEventListener('click',function(){S.tijd=t;tijden();bij()});box.appendChild(b)});
      tip.textContent=PK[S.pk].vip?'Pakketten plannen we minstens een dag vooruit. Je auto staat er zo\u2019n '+w(S.pk,'dt')+'.':'Je auto is ongeveer '+w(S.pk,'dt')+' bij ons. Wachten kan binnen, met thee.'}
    var bp=$('bonPrijs');
    function wanneer(){var d=dd(S.dag);return DAGL[d.getUTCDay()]+' '+d.getUTCDate()+' '+MND[d.getUTCMonth()]+', '+uur(S.tijd)}
    function zetDD(id,v,leeg){var el=$(id);el.textContent=v;el.classList.toggle('leeg',!!leeg)}
    function bij(){zetDD('bVt',VT[S.vt]);
      if(S.pk){zetDD('bPk',PK[S.pk].n);zetDD('bDuur',w(S.pk,'dt'))}else{zetDD('bPk','kies hiernaast',1);zetDD('bDuur','-',1)}
      if(S.pk&&S.tijd!==null)zetDD('bWanneer',wanneer());else zetDD('bWanneer','kies een tijd',1);
      zetDD('bOphalen',S.pk&&PK[S.pk].ophalen==='gratis'?'ja, gratis':(S.ophalen?'ja, €30':'nee'));
      teller(bp,S.pk?w(S.pk,'p')+(S.ophalen?30:0):0);
      var klaar=!!(S.pk&&S.tijd!==null);$('versturen').setAttribute('aria-disabled',klaar?'false':'true');
      $('s2').classList.toggle('klaar',!!S.pk);$('s3').classList.toggle('klaar',klaar);$('bon').classList.remove('ok');$('bNr').textContent='nog niet verstuurd'}
    $('versturen').addEventListener('click',function(e){e.preventDefault();if(this.getAttribute('aria-disabled')==='true')return;
      var naam=$('fNaam').value.trim(),tel=$('fTel').value.trim(),kent=$('fKenteken').value.trim();
      if(!naam||tel.replace(/[^0-9]/g,'').length<9){$('fout').textContent='Vul je naam en telefoonnummer in, dan kan de garage je tijd bevestigen.';$('s4').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});return}
      $('fout').textContent='';var nr='WG-'+(1000+Math.floor(Math.random()*9000));$('bNr').textContent=nr;$('bon').classList.add('ok');$('s4').classList.add('klaar');
      var NL='\n',msg='Hoi Wash & Go! Ik wil graag een tijd aanvragen ('+nr+').'+NL+PK[S.pk].n+' voor mijn '+VT[S.vt].toLowerCase()+(kent?' ('+kent.toUpperCase()+')':'')+NL+wanneer()+(S.ophalen?NL+'Graag ophalen en terugbrengen':'')+NL+'Naam: '+naam+NL+'Tel: '+tel;
      window.open(wa(msg),'_blank','noopener')});
    zetAuto('auto');pakketten();
    var q=new URLSearchParams(location.search),qp=q.get('pakket'),qv=q.get('voertuig');
    if(qv&&VT[qv])zetVt(qv);if(qp&&PK[qp])kies(qp,false);
    dagen();bij();
  })();
})();
