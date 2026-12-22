// Richting C: het embleem en de druppeltest
(function(){
  var rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var kop=document.querySelector('.kop');
  function opScroll(){kop.classList.toggle('vast',scrollY>40)}
  addEventListener('scroll',opScroll,{passive:true});opScroll();

  /* ---------- embleem: lagen van het woordmerk, zoals in de huisstijl ---------- */
  var NS='http://www.w3.org/2000/svg',XL='http://www.w3.org/1999/xlink';
  var lagenG=document.getElementById('em-lagen');
  if(lagenG){
    var W=115.63,H=29.22,N=12,S=3.85,P=1.3,K=.046,svg=lagenG.ownerSVGElement,midden=lagenG;
    var kopie=[];
    function maak(){var g=document.createElementNS(NS,'g'),r=document.createElementNS(NS,'rect'),u=document.createElementNS(NS,'use');
      r.setAttribute('class','em-r');r.setAttribute('x','-1');r.setAttribute('y',-P);r.setAttribute('width',W+2);r.setAttribute('height',H+2*P);
      u.setAttribute('href','#wm');u.setAttributeNS(XL,'xlink:href','#wm');u.setAttribute('width',W);u.setAttribute('height',H);
      g.appendChild(r);g.appendChild(u);return g}
    // van achter naar voren, zodat elke laag de vorige afdekt
    for(var i=N;i>=1;i--){[-1,1].forEach(function(z){var g=maak();svg.insertBefore(g,midden);kopie.push({g:g,i:i,z:z})})}
    function zet(t){kopie.forEach(function(c){var k=1-K*c.i*t,dy=c.z*c.i*S*t;c.g.setAttribute('transform','translate('+(W/2*(1-k)).toFixed(3)+','+dy.toFixed(3)+') scale('+k.toFixed(4)+',1)')})}
    var hero=document.querySelector('.hero'),laad=rustig?1:0,scrollF=1,klaar=rustig;
    function update(){zet(laad*scrollF)}
    if(rustig){zet(1)}else{
      zet(0);
      var t0=performance.now()+250;
      (function stap(n){var t=Math.max(0,Math.min(1,(n-t0)/1300));laad=1-Math.pow(1-t,3);update();if(t<1)requestAnimationFrame(stap);else klaar=true})(performance.now());
      // bij scrollen polijst het embleem zich dicht tot één strak merk
      var wacht=false;
      addEventListener('scroll',function(){if(wacht)return;wacht=true;requestAnimationFrame(function(){wacht=false;var p=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight*.8)));scrollF=1-.9*p;update()})},{passive:true});
    }
  }

  /* ---------- druppeltest ---------- */
  var vlak=document.querySelector('.druppel-vlak');
  if(!vlak)return;
  var doek=document.getElementById('druppel-doek'),ctx=doek.getContext('2d'),schuif=vlak.querySelector('input');
  var droog=null,nat=null,BW=0,BH=0,waarde=.5;
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function nieuw(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

  function lak(c,w,h,r,d){
    var g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#2a0407');g.addColorStop(.26,'#7a0e17');g.addColorStop(.48,'#a31520');g.addColorStop(.72,'#6a0b13');g.addColorStop(1,'#1f0204');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    // reflectie van een lichtstrip in de lak
    function band(y,dik,rot,a){c.save();c.translate(w*.5,y);c.rotate(rot);var b=c.createLinearGradient(0,-dik,0,dik);
      b.addColorStop(0,'rgba(239,93,7,0)');b.addColorStop(.42,'rgba(255,140,90,'+(a*.55)+')');b.addColorStop(.5,'rgba(255,226,205,'+a+')');b.addColorStop(.58,'rgba(255,140,90,'+(a*.55)+')');b.addColorStop(1,'rgba(239,93,7,0)');
      c.globalCompositeOperation='screen';c.fillStyle=b;c.fillRect(-w,-dik,w*2,dik*2);c.restore()}
    band(h*.3,Math.max(h*.09,40*d),-.07,.8);band(h*.7,Math.max(h*.05,22*d),-.05,.25);
    // zijkanten iets donkerder, zoals een gebold paneel
    var v=c.createLinearGradient(0,0,w,0);v.addColorStop(0,'rgba(15,0,2,.45)');v.addColorStop(.2,'rgba(15,0,2,0)');v.addColorStop(.8,'rgba(15,0,2,0)');v.addColorStop(1,'rgba(15,0,2,.45)');
    c.fillStyle=v;c.fillRect(0,0,w,h);
    // metallic schilfers
    var n=Math.round(w*h/700);for(var i=0;i<n;i++){c.fillStyle=r()<.5?'rgba(255,220,210,'+(.04+r()*.08)+')':'rgba(0,0,0,'+(.05+r()*.08)+')';c.fillRect(r()*w,r()*h,d,d)}
  }

  function vorm(c,pts){c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath()}
  function vlek(r,x,y,R,sy){var a=[.1+r()*.08,.07+r()*.06,.03+r()*.05],f=[r()*6.28,r()*6.28,r()*6.28],pts=[];
    for(var i=0;i<56;i++){var t=i/56*6.283,q=R*(1+a[0]*Math.sin(2*t+f[0])+a[1]*Math.sin(3*t+f[1])+a[2]*Math.sin(5*t+f[2]));pts.push([x+Math.cos(t)*q,y+Math.sin(t)*q*sy])}return pts}
  function streep(r,x,y,len,dik){var l=[],rr=[],n=24;for(var i=0;i<=n;i++){var t=i/n,yy=y+t*len,wb=dik*(1-t*.3)*(0.85+.25*Math.sin(t*7+x)),xx=x+Math.sin(t*2.2+5)*dik*.5*t;l.push([xx-wb/2,yy]);rr.unshift([xx+wb/2,yy])}return l.concat(rr)}
  function laag(m,w,h,fn){var t=nieuw(w,h),c=t.getContext('2d');fn(c);return t}
  function zonder(c,w,h,r,d){
    // alle natte plekken eerst als één masker, zodat ze netjes samenvloeien
    var m=nieuw(w,h),mc=m.getContext('2d');mc.fillStyle='#fff';
    var cw=w/d,ch=h/d,mn=Math.min(cw,ch),ra=.9*.13*mn,n=Math.max(8,Math.round(cw*ch/(ra*ra*5)));
    for(var i=0;i<n;i++){var R=(.4+r())*.13*mn*d,x=r()*w,y=r()*h;vorm(mc,vlek(r,x,y,R,.6+r()*.35));mc.fill();
      if(r()<.5){var dk=(5+r()*6)*d,sx=x+(r()-.5)*R*.7,sy=y,ln=R*.5+(40+r()*110)*d;
        mc.beginPath();mc.moveTo(sx-dk/2,sy);mc.bezierCurveTo(sx-dk*.5,sy+ln*.5,sx-dk*.3,sy+ln*.8,sx-dk*.35,sy+ln);mc.lineTo(sx+dk*.35,sy+ln);mc.bezierCurveTo(sx+dk*.3,sy+ln*.8,sx+dk*.5,sy+ln*.5,sx+dk/2,sy);mc.closePath();mc.fill();
        mc.beginPath();mc.ellipse(sx,sy+ln+dk*.15,dk*.62,dk*.72,0,0,6.283);mc.fill()}}
    function rand(dx,dy,kleur){return laag(m,w,h,function(e){e.drawImage(m,dx,dy);e.globalCompositeOperation='destination-out';e.drawImage(m,0,0);e.globalCompositeOperation='source-in';e.fillStyle=kleur;e.fillRect(0,0,w,h)})}
    c.drawImage(laag(m,w,h,function(e){e.drawImage(m,0,0);e.globalCompositeOperation='source-in';e.fillStyle='rgba(30,0,4,.22)';e.fillRect(0,0,w,h)}),0,0);
    c.save();c.globalCompositeOperation='screen';c.drawImage(laag(m,w,h,function(e){var y=h*.3,b=e.createLinearGradient(0,y-h*.07,0,y+h*.07);b.addColorStop(0,'rgba(255,150,110,0)');b.addColorStop(.5,'rgba(255,215,195,.4)');b.addColorStop(1,'rgba(255,150,110,0)');e.fillStyle=b;e.fillRect(0,0,w,h);e.globalCompositeOperation='destination-in';e.drawImage(m,0,0)}),0,0);c.restore();
    c.drawImage(rand(.9*d,1.6*d,'rgba(20,0,3,.42)'),0,0);
    c.drawImage(rand(-.5*d,-.9*d,'rgba(255,228,216,.4)'),0,0);
    // opgedroogde kalkranden
    var k=Math.round(n*5);for(i=0;i<k;i++){var q=(3+r()*8)*d;vorm(c,vlek(r,r()*w,r()*h,q,.8));c.strokeStyle='rgba(255,238,230,'+(.12+r()*.12)+')';c.lineWidth=.9*d;c.stroke()}
    for(i=0;i<k*3;i++){c.fillStyle='rgba(255,230,220,'+(.04+r()*.07)+')';c.beginPath();c.arc(r()*w,r()*h,(1+r()*2.5)*d,0,6.283);c.fill()}
  }

  function druppel(c,x,y,R){
    var s=c.createRadialGradient(x+R*.12,y+R*.42,R*.2,x+R*.12,y+R*.42,R*1.25);s.addColorStop(0,'rgba(15,0,2,.42)');s.addColorStop(1,'rgba(15,0,2,0)');
    c.fillStyle=s;c.beginPath();c.arc(x+R*.12,y+R*.42,R*1.25,0,6.283);c.fill();
    var g=c.createRadialGradient(x,y+R*.3,R*.05,x,y,R);
    g.addColorStop(0,'rgba(255,170,140,.42)');g.addColorStop(.55,'rgba(230,60,55,.16)');g.addColorStop(.86,'rgba(40,0,4,.32)');g.addColorStop(1,'rgba(25,0,3,.62)');
    c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,6.283);c.fill();
    c.strokeStyle='rgba(255,205,185,.5)';c.lineWidth=Math.max(1,R*.16);c.lineCap='round';c.beginPath();c.arc(x,y+R*.04,R*.7,.35,2.79);c.stroke();
    c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(x-R*.33,y-R*.38,R*.26,R*.16,-.55,0,6.283);c.fill();
    if(R>6){c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.arc(x+R*.32,y+R*.36,R*.07,0,6.283);c.fill()}
  }
  function met(c,w,h,r,d){
    var rmin=2.6*d,rmax=(w/d>700?21:15)*d,ds=[],opp=0,doel=w*h*.36;
    for(var p=0;p<9000&&opp<doel;p++){
      var R=rmin+(rmax-rmin)*Math.pow(r(),2.4),x=R+r()*(w-2*R),y=R+r()*(h-2*R),ok=true;
      for(var j=0;j<ds.length;j++){var q=ds[j],dx=q[0]-x,dy=q[1]-y,m=q[2]+R+1.6*d;if(dx*dx+dy*dy<m*m){ok=false;break}}
      if(ok){ds.push([x,y,R]);opp+=3.1416*R*R}
    }
    ds.forEach(function(q){druppel(c,q[0],q[1],q[2])});
  }

  function bouw(){
    var b=vlak.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*d),h=Math.round(b.height*d);
    if(!w||!h||(Math.abs(w-BW)<4&&Math.abs(h-BH)<4&&droog))return;
    BW=w;BH=h;doek.width=w;doek.height=h;
    var basis=nieuw(w,h),bc=basis.getContext('2d');lak(bc,w,h,rng(7),d);
    droog=nieuw(w,h);var dc=droog.getContext('2d');dc.drawImage(basis,0,0);zonder(dc,w,h,rng(21),d);
    nat=nieuw(w,h);var nc=nat.getContext('2d');nc.drawImage(basis,0,0);met(nc,w,h,rng(5),d);
    teken(waarde);
  }
  function teken(x){
    waarde=x;vlak.style.setProperty('--x',(x*100).toFixed(2)+'%');
    if(!droog)return;
    ctx.drawImage(nat,0,0);ctx.save();ctx.beginPath();ctx.rect(0,0,Math.round(x*BW),BH);ctx.clip();ctx.drawImage(droog,0,0);ctx.restore();
  }
  schuif.addEventListener('input',function(){var v=+schuif.value;schuif.setAttribute('aria-valuetext',Math.round(v)+' procent zonder coating');teken(v/100)});
  var bezig=false;
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting&&!droog){bouw();
        if(!rustig&&!bezig){bezig=true;var t0=performance.now()+400;
          // één keer laten zien dat de lijn beweegt
          (function stap(n){var t=Math.max(0,Math.min(1,(n-t0)/1600)),v=.5-.16*Math.sin(t*Math.PI)*Math.sin(t*Math.PI);if(+schuif.value===50)teken(v);if(t<1)requestAnimationFrame(stap)})(performance.now())}
      }})},{rootMargin:'300px'});
    io.observe(vlak);
  }else bouw();
  var rt;new ResizeObserver(function(){clearTimeout(rt);rt=setTimeout(function(){if(droog)bouw()},150)}).observe(vlak);
})();
