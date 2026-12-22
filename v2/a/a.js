// Richting A: kopbalk, de upgrade op scroll, licht in de hero dat met de muis meebeweegt
(function(){
  var kop=document.getElementById('kop');
  var rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function kopCheck(){kop.classList.toggle('vast',scrollY>40)}
  kopCheck();addEventListener('scroll',kopCheck,{passive:true});

  // hero: het licht schuift mee (alleen bij een muis)
  var gloed=document.querySelector('.hero-gloed');
  if(gloed&&!rustig&&matchMedia('(pointer:fine)').matches){
    var tx=68,ty=42,x=68,y=42;
    document.querySelector('.hero').addEventListener('pointermove',function(e){var r=this.getBoundingClientRect();tx=40+((e.clientX-r.left)/r.width)*50;ty=25+((e.clientY-r.top)/r.height)*45});
    (function loop(){x+=(tx-x)*.06;y+=(ty-y)*.06;gloed.style.setProperty('--gx',x.toFixed(2)+'%');gloed.style.setProperty('--gy',y.toFixed(2)+'%');requestAnimationFrame(loop)})();
  }

  // de upgrade: veeg van grijs naar glans, drie stappen
  var sec=document.querySelector('.upgrade'),beeld=sec&&sec.querySelector('.upgrade-beeld'),stappen=sec?sec.querySelectorAll('.stap'):[];
  if(sec&&!rustig){
    var huidig=-1;
    function upd(){
      var r=sec.getBoundingClientRect(),tot=r.height-innerHeight,p=Math.min(1,Math.max(0,-r.top/tot));
      // 0 tot .3 wassen (eerste helft van de veeg), .3 tot .66 polijsten (rest van de veeg), .66 tot 1 coating (druppels)
      var veeg=Math.min(1,p/.62);
      beeld.style.setProperty('--p',(veeg*100).toFixed(2)+'%');
      beeld.style.setProperty('--vo',veeg>=1?0:1);
      beeld.style.setProperty('--d',p>.68?Math.min(1,(p-.68)/.14):0);
      var s=p<.3?0:p<.66?1:2;
      if(s!==huidig){huidig=s;stappen.forEach(function(el,i){el.classList.toggle('actief',i===s)})}
    }
    upd();addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);
  }

  // waterdruppels voor de coatingstap: één keer getekend, willekeurig maar vast
  var cv=document.querySelector('.druppels');
  if(cv){
    var dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;
    var g=cv.getContext('2d');g.scale(dpr,dpr);var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
    var n=Math.round(W*H/2600);
    for(var i=0;i<n;i++){
      var x=rnd()*W,y=H*.22+rnd()*H*.56,r=1.4+Math.pow(rnd(),2.2)*6.5;
      var sg=g.createRadialGradient(x+r*.25,y+r*.45,0,x,y+r*.3,r*1.3);sg.addColorStop(0,'rgba(0,0,0,.28)');sg.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=sg;g.beginPath();g.arc(x+r*.2,y+r*.4,r*1.25,0,7);g.fill();
      var body=g.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);body.addColorStop(0,'rgba(255,255,255,.55)');body.addColorStop(.55,'rgba(220,226,230,.16)');body.addColorStop(1,'rgba(255,255,255,.38)');
      g.fillStyle=body;g.beginPath();g.arc(x,y,r,0,7);g.fill();
      g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(x-r*.35,y-r*.38,Math.max(.6,r*.22),0,7);g.fill();
    }
  }

  // tijdbalken groeien als ze in beeld komen
  var balken=document.querySelectorAll('.tijd-balk');
  if(!rustig&&'IntersectionObserver' in window){
    balken.forEach(function(b){b.style.setProperty('--s',0)});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.style.setProperty('--s',1);io.unobserve(e.target)}})},{threshold:.6});
    balken.forEach(function(b){io.observe(b)});
  }
})();
