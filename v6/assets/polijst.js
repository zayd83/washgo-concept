/* Polijst zelf: twee 3D-beelden van dezelfde motorkap. Het bovenste zit vol krasjes, de schijf veegt het weg. */
(function(){
var W=window.WG,D=document;
W.$('[data-polijst]').forEach(function(vak){
  var c=vak.querySelector('canvas'),x=c.getContext('2d'),schoon=vak.querySelector('img'),pad=vak.querySelector('.schijf'),teller=vak.querySelector('[data-pct]'),alles=vak.querySelector('[data-alles]'),hint=vak.querySelector('.polijsthint'),dof=new Image(),w=0,h=0,S=1,klaar=false,vorig=null,rooster,GX=32,GY=20,raakt=0,totaal=0,demo=0,hoek=0,af=false,R=60;
  /* waar de zwarte lak ligt in het beeld (breedte en hoogte van 0 tot 1) */
  var LAK=[[0,.315],[.082,.3],[.125,.24],[.27,.185],[.41,.158],[.545,.165],[.62,.28],[.7,.45],[.8,.7],[.885,.93],[.91,1],[0,1]];
  function plek(){var iw=2200,ih=1369,s=Math.max(w/iw,h/ih),p=getComputedStyle(schoon).objectPosition.split(' ').map(parseFloat);return{s:s,x:(w-iw*s)*p[0]/100,y:(h-ih*s)*p[1]/100,w:iw*s,h:ih*s}}
  function inlak(px,py){var q=plek(),X=(px-q.x)/q.w,Y=(py-q.y)/q.h,n=false;for(var i=0,j=LAK.length-1;i<LAK.length;j=i++){var a=LAK[i],b=LAK[j];if((a[1]>Y)!==(b[1]>Y)&&X<(b[0]-a[0])*(Y-a[1])/(b[1]-a[1])+a[0])n=!n}return n}
  function vul(){w=vak.clientWidth;h=vak.clientHeight;if(!w||!dof.naturalWidth)return;S=Math.min(1.5,devicePixelRatio||1,1700/w);c.width=Math.round(w*S);c.height=Math.round(h*S);R=Math.max(38,Math.min(84,w*.075));pad.style.setProperty('--r',R+'px');
    var q=plek();x.setTransform(S,0,0,S,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.drawImage(dof,q.x,q.y,q.w,q.h);x.globalCompositeOperation='destination-out';
    rooster=new Uint8Array(GX*GY);raakt=totaal=0;for(var j=0;j<GY;j++)for(var i=0;i<GX;i++)if(inlak((i+.5)/GX*w,(j+.5)/GY*h)){rooster[j*GX+i]=1;totaal++}
    klaar=true;af=false;vorig=null;zeg();c.style.opacity=1;vak.classList.remove('af')}
  function stip(px,py){var g=x.createRadialGradient(px,py,R*.35,px,py,R);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-R,py-R,R*2,R*2);
    for(var j=Math.max(0,Math.floor((py-R*.8)/h*GY));j<Math.min(GY,(py+R*.8)/h*GY);j++)for(var i=Math.max(0,Math.floor((px-R*.8)/w*GX));i<Math.min(GX,(px+R*.8)/w*GX);i++){var k=j*GX+i;if(rooster[k]===1){rooster[k]=2;raakt++}}}
  function naar(px,py,werk){hoek+=vorig?Math.hypot(px-vorig[0],py-vorig[1])*2.4:0;pad.style.transform='translate3d('+px.toFixed(1)+'px,'+py.toFixed(1)+'px,0)';pad.firstElementChild.style.transform='rotate('+hoek.toFixed(0)+'deg)';
    if(werk&&klaar&&!af){var a=vorig||[px,py],d=Math.hypot(px-a[0],py-a[1]),n=Math.max(1,Math.ceil(d/(R*.22)));for(var i=1;i<=n;i++)stip(a[0]+(px-a[0])*i/n,a[1]+(py-a[1])*i/n);zeg()}vorig=[px,py]}
  function zeg(){var p=totaal?Math.min(100,Math.round(raakt/totaal*100)):0;if(p>=93)p=100;teller.textContent=p;vak.style.setProperty('--pct',p/100);if(p===100&&!af)gereed()}
  function gereed(){af=true;c.style.opacity=0;vak.classList.add('af');teller.textContent=100;vak.style.setProperty('--pct',1);alles.textContent='Nog een keer'}
  function stop(){if(demo){cancelAnimationFrame(demo);demo=0}}
  function kom(e){var b=vak.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
  vak.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!e.target.closest('button')){stop();vorig=null}});
  vak.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||!klaar)return;stop();if(e.target.closest('button'))return;vak.classList.add('bezig');var k=kom(e);naar(k[0],k[1],true)});
  var vinger=false;c.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;stop();vinger=true;vorig=null;vak.classList.add('bezig');var k=kom(e);naar(k[0],k[1],true)});
  addEventListener('pointermove',function(e){if(!vinger||e.pointerType==='mouse')return;var k=kom(e);naar(k[0],k[1],true)},{passive:true});
  ['pointerup','pointercancel'].forEach(function(n){addEventListener(n,function(){vinger=false})});
  alles.addEventListener('click',function(){stop();if(af){alles.textContent='Polijst alles';c.style.transition='none';vul();c.offsetWidth;c.style.transition='';return}if(W.rustig){gereed();return}baan(1700,[[-.02,.4],[.5,.24],[.62,.42],[-.02,.56],[.02,.72],[.8,.72],[.88,.92],[-.02,.92]],gereed)});
  /* de schijf rijdt een baan over de lak: als voorbeeld bij binnenkomst, of als je op Polijst alles klikt */
  function baan(ms,pt,na){var t0=0,q=plek(),L=[0];for(var i=1;i<pt.length;i++)L.push(L[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],(pt[i][1]-pt[i-1][1])*.62));vorig=null;
    demo=requestAnimationFrame(function f(t){if(!t0)t0=t;var u=Math.min(1,(t-t0)/ms),l=u*L[L.length-1],k=1;while(k<L.length-1&&L[k]<l)k++;var v=(l-L[k-1])/(L[k]-L[k-1]);naar(q.x+q.w*(pt[k-1][0]+(pt[k][0]-pt[k-1][0])*v),q.y+q.h*(pt[k-1][1]+(pt[k][1]-pt[k-1][1])*v),true);if(u<1)demo=requestAnimationFrame(f);else{demo=0;vorig=null;if(na)na()}})}
  function begin(){dof.onload=function(){vul();if(!W.rustig)baan(1500,innerWidth<700?[[.34,.86],[.42,.52],[.5,.36]]:[[.08,.62],[.26,.42],[.44,.34]])};dof.src=innerWidth*(devicePixelRatio||1)<900?vak.dataset.dofKlein:vak.dataset.dof}
  pad.style.transform='translate3d('+(vak.clientWidth*.3)+'px,'+(vak.clientHeight*.55)+'px,0)';
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();begin()}},{threshold:.35});io.observe(vak)}else begin();
  var bw=0;addEventListener('resize',function(){if(Math.abs(vak.clientWidth-bw)<2)return;bw=vak.clientWidth;if(klaar&&!af)vul()});bw=vak.clientWidth;
});
})();
