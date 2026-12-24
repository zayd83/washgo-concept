/* Lamp boven de lak, als doorzichtige laag over het beeld van de motorkap. Krasjes liggen alle kanten op, maar je ziet alleen de krasjes die dwars op het licht staan.
   Daarom lijkt het alsof ze in cirkels om de lamp liggen. Zo werkt het in het echt ook. Tekent alleen als er iets verandert. */
window.WG.lamp=function(c,o){
  o=o||{};
  /* c vangt vinger en muis. Getekend wordt op een klein doek dat met de lamp meeschuift: veel minder werk dan het hele beeld opnieuw. */
  var d=document.createElement('canvas');d.setAttribute('aria-hidden','true');d.style.cssText='position:absolute;inset:auto;left:0;top:0;pointer-events:none;will-change:transform';c.width=c.height=1;c.parentNode.appendChild(d);
  var x=d.getContext('2d'),R=300,Z=608,W=0,H=0,S=1,K=[],L={x:0,y:0},doel=null,pol=o.na?1:0,polNaar=pol,bezig=false,zaad=7;
  function r(){zaad=(zaad*16807)%2147483647;return zaad/2147483647}
  /* de donkere lak in het beeld (breedte en hoogte van 0 tot 1). Daarbuiten geen lamp en geen krasjes. */
  var VORM=[[0,0.315],[0.082,0.3],[0.125,0.24],[0.27,0.185],[0.41,0.158],[0.545,0.165],[0.62,0.28],[0.7,0.45],[0.8,0.7],[0.885,0.93],[0.91,1],[0,1]],V=[],masker=null,beeld=c.parentNode.querySelector('img');
  function vorm(){
    var iw=2200,ih=1369,s=Math.max(W/iw,H/ih),p=(beeld?getComputedStyle(beeld).objectPosition:'50% 50%').split(' ').map(parseFloat),ox=(W-iw*s)*p[0]/100,oy=(H-ih*s)*p[1]/100;
    V=VORM.map(function(v){return[ox+v[0]*iw*s,oy+v[1]*ih*s]});
    /* heel klein getekend en groot uitgerekt: dat geeft vanzelf een zachte rand */
    var k=14;masker=document.createElement('canvas');masker.width=Math.max(2,Math.round(W/k));masker.height=Math.max(2,Math.round(H/k));var m=masker.getContext('2d');m.scale(masker.width/W,masker.height/H);m.beginPath();V.forEach(function(v,i){i?m.lineTo(v[0],v[1]):m.moveTo(v[0],v[1])});m.fill()}
  function binnen(x0,y0){
    var in_=false,i,j,best=null,bd=1e9;
    for(i=0,j=V.length-1;i<V.length;j=i++){var a=V[i],b=V[j];if((a[1]>y0)!==(b[1]>y0)&&x0<(b[0]-a[0])*(y0-a[1])/(b[1]-a[1])+a[0])in_=!in_;
      var dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x0-a[0])*dx+(y0-a[1])*dy)/(dx*dx+dy*dy||1))),px=a[0]+dx*t,py=a[1]+dy*t,q=Math.hypot(px-x0,py-y0);if(q<bd){bd=q;best=[px,py]}}
    if(in_)return{x:x0,y:y0};
    /* erbuiten: naar de rand, en een stukje naar binnen zodat de lamp heel blijft */
    var mx=0,my=0;V.forEach(function(v){mx+=v[0]/V.length;my+=v[1]/V.length});var l=Math.hypot(mx-best[0],my-best[1])||1,s=Math.min(34,W*.05);return{x:best[0]+(mx-best[0])/l*s,y:best[1]+(my-best[1])/l*s}}
  function maak(){
    var b=c.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);S=Math.min(W<700?2:1.25,window.devicePixelRatio||1);R=Math.min(330,Math.max(W,H)*.30);Z=Math.ceil(R*2+8);d.width=d.height=Math.round(Z*S);d.style.width=d.style.height=Z+'px';
    vorm();zaad=7;K=[];var n=Math.min(26000,Math.round(W*H/30));
    for(var i=0;i<n;i++){var h=r()*Math.PI,l=14+Math.pow(r(),2)*74,px=r()*W,py=r()*H,k=(r()-.5)*.22,dx=Math.cos(h)*l/2,dy=Math.sin(h)*l/2;K.push([px-dx,py-dy,px+dx,py+dy,px-dy*k,py+dx*k,px,py,Math.cos(h),Math.sin(h),.25+.75*Math.pow(r(),1.6)])}
  }
  function teken(){
    var hx=L.x-Z/2,hy=L.y-Z/2;d.style.transform='translate3d('+hx+'px,'+hy+'px,0)';
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,d.width,d.height);x.setTransform(S,0,0,S,-hx*S,-hy*S);
    var lx=L.x,ly=L.y,vuil=1-pol,g;
    /* waas: op bekraste lak loopt het licht uit, op gepolijste lak blijft het scherp */
    g=x.createRadialGradient(lx,ly,0,lx,ly,R*(.5+.4*vuil));g.addColorStop(0,'rgba(214,226,240,'+(.03+.30*vuil)+')');g.addColorStop(.3,'rgba(160,178,200,'+(.0+.13*vuil)+')');g.addColorStop(1,'rgba(120,140,165,0)');x.fillStyle=g;x.fillRect(hx,hy,Z,Z);
    /* krasjes, in tien helderheden */
    var bak=[[],[],[],[],[],[],[],[],[],[]],i,k,dx,dy,a,s,f;
    for(i=0;i<K.length;i++){k=K[i];dx=k[6]-lx;dy=k[7]-ly;a=dx*dx+dy*dy;if(a>R*R||a<90)continue;a=Math.sqrt(a);s=(dx*k[8]+dy*k[9])/a;s=s*s;if(s>.05)continue;f=Math.exp(-s/.011)*Math.exp(-a/(R*.34))*k[10]*vuil;if(f<.02)continue;bak[Math.min(9,f*13|0)].push(k)}
    x.lineCap='round';
    for(i=0;i<10;i++){if(!bak[i].length)continue;x.beginPath();for(var j=0;j<bak[i].length;j++){k=bak[i][j];x.moveTo(k[0],k[1]);x.quadraticCurveTo(k[4],k[5],k[2],k[3])}x.strokeStyle='rgba(236,242,250,'+(.08+i*.06)+')';x.lineWidth=.5+i*.03;x.stroke()}
    /* de lamp zelf */
    var Q=W<700?52:74;g=x.createRadialGradient(lx,ly,0,lx,ly,Q);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.20,'rgba(255,255,255,1)');g.addColorStop(.225+.05*vuil,'rgba(225,236,250,'+(.10+.36*vuil)+')');g.addColorStop(1,'rgba(180,200,225,0)');x.fillStyle=g;x.beginPath();x.arc(lx,ly,Q,0,7);x.fill();
    x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;x.drawImage(masker,0,0,W,H);x.globalCompositeOperation='source-over';
  }
  var klok=0,bij=null;
  function stap(t){var nog=false,dt=Math.min(50,klok?t-klok:16);klok=t;
    if(bij){nog=bij(t)}else if(doel){var e=1-Math.pow(.0009,dt/1000*3);L.x+=(doel.x-L.x)*e;L.y+=(doel.y-L.y)*e;if(Math.hypot(doel.x-L.x,doel.y-L.y)>.4)nog=true;else{L.x=doel.x;L.y=doel.y;doel=null}}
    if(pol!==polNaar){var d=dt/420*(polNaar>pol?1:-1);pol=Math.abs(polNaar-pol)<=Math.abs(d)?polNaar:pol+d;nog=nog||pol!==polNaar}
    teken();if(nog)requestAnimationFrame(stap);else{bezig=false;klok=0}}
  function ga(){if(!bezig){bezig=true;requestAnimationFrame(stap)}}
  function rust(){return binnen(W*(W<700?.5:.66),H*(W<700?.40:.44))}
  maak();var p=rust();L.x=p.x;L.y=p.y;if(o.op){L.x=W*o.op[0];L.y=H*o.op[1]}teken();
  var bw=W;addEventListener('resize',function(){if(Math.abs(c.getBoundingClientRect().width-bw)<2)return;var fx=L.x/W,fy=L.y/H;maak();bw=W;L.x=fx*W;L.y=fy*H;teken()});
  return{
    naar:function(px,py){bij=null;doel=binnen(Math.max(10,Math.min(W-10,px)),Math.max(10,Math.min(H-10,py)));ga()},
    polijst:function(n){polNaar=n?1:0;if(window.WG.rustig){pol=polNaar;teken()}else ga()},
    ronde:function(ms){var t0=0,e=rust();bij=function(t){if(!t0)t0=t;var u=Math.min(1,(t-t0)/ms),q=u*u*(3-2*u),v=1-q;L.x=e.x+Math.sin(q*Math.PI*2)*W*.17*v-W*.0*v;L.y=e.y-Math.sin(q*Math.PI*1.5)*H*.16*v;if(u>=1){bij=null;L.x=e.x;L.y=e.y;return false}return true};ga()},
    maat:function(){return[W,H]},plek:function(){return[L.x/W,L.y/H]},zet:function(a,b,n){L.x=a*W;L.y=b*H;pol=polNaar=n?1:0;teken()}
  };
};
