/* C. De voorruit: druppels als kleine simulatie, breking in de shader, een wisser die echt wist */
(function(){
  var ruit=document.querySelector('.ruit'),glas=document.querySelector('.glas'),doek=glas.querySelector('canvas'),wisser=document.querySelector('.wisser');
  var z1=document.querySelector('.z1'),z2=document.querySelector('.z2');
  var klein=innerWidth<900;

  /* ---------- filmstrip, zinnetje: werkt ook zonder de ruit ---------- */
  var strip=document.querySelector('.strip');
  document.querySelectorAll('[data-strip]').forEach(function(b){b.addEventListener('click',function(){strip.scrollBy({left:+b.dataset.strip*innerWidth*.6,behavior:WG.rustig?'auto':'smooth'})})});
  var pak=null;
  strip.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;pak={x:e.clientX,s:strip.scrollLeft};strip.classList.add('pakt');strip.setPointerCapture(e.pointerId)});
  strip.addEventListener('pointermove',function(e){if(pak)strip.scrollLeft=pak.s-(e.clientX-pak.x)});
  ['pointerup','pointercancel'].forEach(function(n){strip.addEventListener(n,function(){pak=null;strip.classList.remove('pakt')})});

  var auto=document.getElementById('auto'),wat=document.getElementById('wat'),bedrag=document.getElementById('bedrag'),uitleg=document.getElementById('uitleg'),appje=document.getElementById('appje');
  var TXT={
    handwas:['een handwas','Buiten met de hand gewassen en gedroogd, binnen gestofzuigd, ramen en dashboard schoon. 45 tot 60 minuten, zonder afspraak.'],
    brons:['Brons','Alles van de handwas, plus het interieur nagelopen, wax op de lak en zwarte banden. 1,5 tot 2 uur.'],
    zilver:['Zilver','Alles van de handwas, plus het interieur grondig en de bekleding in de diepte. 2 tot 3 uur.'],
    polijsten:['polijsten','Eerst bekijken we samen je lak onder de lamp. Dan weet je wat eruit gaat, wat niet en wat het kost.'],
    coating:['een coating','Een coating legt vast wat eronder zit, dus we polijsten eerst. We bekijken je lak en dan hoor je de prijs.']
  };
  function zin(){
    var a=auto.value,w=wat.value,p=G(a,w),t=TXT[w];
    bedrag.textContent=p;uitleg.textContent=t[1];
    var soort={auto:'personenauto',suv:'SUV',bus:'bus'}[a];
    appje.href=WG.wa(w==='handwas'?'Hoi Wash & Go, ik kom langs met een '+soort+' voor een handwas.':'Hoi Wash & Go, ik heb een '+soort+' en wil '+t[0]+'. Wanneer kan ik langskomen?');
  }
  function G(a,w){var P=WG.prijzen;if(w==='handwas')return a==='suv'?P.quickSuv:a==='bus'?P.quickBus:P.quick;var p=P[w];return /€/.test(p)?p:'Prijs na bekijken'}
  auto.addEventListener('change',zin);wat.addEventListener('change',zin);zin();

  /* ---------- de voorruit ---------- */
  if(document.documentElement.classList.contains('stilstaand'))return;
  var gl=doek.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return;
  var FS=`#version 300 es
precision highp float;
uniform vec2 R;uniform float T,Hoek,Scene,Blad,Snel,Lh;uniform vec2 As;uniform vec4 Ka,Kb;uniform sampler2D tA,tB,tD,tM;out vec4 uit;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i)*43758.5),fract(sin(i+1.)*43758.5),f);}
vec3 pakA(vec2 px,float l){return textureLod(tA,clamp((px-Ka.xy)/Ka.zw,.002,.998),l).rgb;}
vec3 pakB(vec2 px,float l){return textureLod(tB,clamp((px-Kb.xy)/Kb.zw,.002,.998),l).rgb;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),uv=px/R;
  vec2 v=px-As;float a=atan(v.x,-v.y),r=length(v);                      // hoek vanaf recht omhoog, + is rechts
  float zij=(Hoek-a)*r;                                                // afstand tot het blad langs de boog, in pixels
  float na=Snel*step(zij,0.)*exp(zij/(R.x*.16));                        // net gewist: dunne waterfilm
  float boog=pow(n1(r*.055),7.)*.9+pow(n1(r*.21+7.),9.)*.7;
  float rand=Snel*exp(-pow((zij-10.)/11.,2.));                          // golfje water dat het blad voor zich uit duwt
  vec4 d=texture(tD,uv);float mist=texture(tM,uv).a;
  vec2 nn=(d.rg/max(d.a,.02)-.5)*2.;float dik=d.b/max(d.a,.02);float druppel=smoothstep(.42,.62,d.a);
  vec2 nieuw=vec2(normalize(v).y,-normalize(v).x);
  vec2 af=vec2(0.);af+=nieuw*boog*na*R.y*.020;af+=normalize(v+.001)*(n1(r*.09+T*3.)-.5)*rand*R.y*.10;
  float lod=mist*4.6;
  vec3 c=pakA(px+af,lod+.4*na);
  c=mix(c,c*.93+.045,mist*.7);
  if(druppel>.001){
    vec2 rf=px-nn*R.y*(.10+.17*dik);                                   // door de druppel staat de straat op zijn kop
    vec3 q=pakA(rf,1.1);float l=length(nn);
    q*=mix(1.12,.40,smoothstep(.62,1.,l)*(.65+.35*nn.y*-1.));q+=.55*smoothstep(.30,.0,length(nn-vec2(-.36,-.52)))*(.4+.6*dik);
    c=mix(c,q,druppel);
  }
  c+=boog*na*.10+rand*.08;
  if(Scene>.0){                                                        // tweede haal: achter het blad ligt de box
    vec3 b=pakB(px+af*1.0,.5*na);b*=.95;b+=boog*na*.09;
    float open_=smoothstep(-1.5,1.5,-(Blad-a)*r);c=mix(c,b+rand*.05,open_);
  }
  c*=1.-.30*smoothstep(.45,.95,length((uv-.5)*vec2(1.,.9)));
  c+=(h2(px+fract(T)*61.)-.5)*.020;uit=vec4(c,1.);
}`;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
  var pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr))}catch(e){console.warn('ruit uit:',e.message);return}
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var la=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  var U={};['R','T','Hoek','Scene','Blad','Snel','As','Ka','Kb'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var tx={};['tA','tB','tD','tM'].forEach(function(n,i){gl.uniform1i(gl.getUniformLocation(pr,n),i);tx[n]=[gl.createTexture(),i];gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[n][0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)});gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)});
  function stop(n,im,mip){gl.activeTexture(gl.TEXTURE0+tx[n][1]);gl.bindTexture(gl.TEXTURE_2D,tx[n][0]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}}
  function beeld(u){return new Promise(function(ok,nee){var i=new Image();i.onload=function(){(i.decode?i.decode():Promise.resolve()).then(function(){ok(i)},function(){ok(i)})};i.onerror=nee;i.src=u})}

  // druppelvorm: normaal in rood en groen, dikte in blauw
  function vorm(s,uitrek){
    var c=document.createElement('canvas');c.width=c.height=s;var x=c.getContext('2d'),d=x.createImageData(s,s);
    for(var j=0;j<s;j++)for(var i=0;i<s;i++){
      var u=(i+.5)/s*2-1,v=(j+.5)/s*2-1;var br=1-uitrek*.42*Math.max(0,-v);var uu=u/br,r=Math.sqrt(uu*uu+v*v)/.94,k=(j*s+i)*4;
      if(r<1.06){var z=Math.sqrt(Math.max(0,1-r*r));d.data[k]=(uu/.94*.5+.5)*255;d.data[k+1]=(v/.94*.5+.5)*255;d.data[k+2]=z*255;d.data[k+3]=Math.max(0,Math.min(1,(1.04-r)/.10))*255}
    }
    x.putImageData(d,0,0);return c;
  }
  var ROND=vorm(64,0),PEER=vorm(96,1);
  var D=document.createElement('canvas'),dx=D.getContext('2d'),S=document.createElement('canvas'),sx=S.getContext('2d'),M=document.createElement('canvas'),mx=M.getContext('2d',{willReadFrequently:false});
  var W=0,H=0,s=1,dw=0,dh=0,as=[0,0],bereik=1,grote=[],schaal=1,ka=[0,0,1,1],kb=[0,0,1,1],A=null,B=null;
  function dek(b,fx,fy){if(!b)return[0,0,1,1];var ar=b.naturalWidth/b.naturalHeight,w=doek.width,h=doek.height,bw,bh;if(w/h>ar){bw=w;bh=w/ar}else{bh=h;bw=h*ar}return[(w-bw)*fx,(h-bh)*fy,bw,bh]}
  var kwal=1,traag=0,software=document.documentElement.classList.contains('software');
  // geen videokaart: eerst meten of de regen het haalt, anders de gewone foto
  function haaltHet(){
    if(!software)return true;
    function duur(){var t=performance.now();stapje(16,0,0);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return performance.now()-t}
    duur();
    for(var i=0;i<2;i++){
      duur();var m=duur();
      if(m<62){if(m<16){kwal*=Math.min(2.4,Math.sqrt(18/m));pas(true)}return true}            // ruimte over: scherper
      kwal*=.75;pas(true)}
    return false;
  }
  function pas(dwing){
    var w=glas.clientWidth,h=glas.clientHeight;if(!w||!h)return;if(dwing!==true&&w===W&&Math.abs(h-H)<90&&A&&doek.width>2){return}
    W=w;H=h;klein=W<900;s=Math.min(devicePixelRatio||1,klein?1.6:1.4,Math.sqrt(3.4e6/(W*H)));s=software?Math.min(s,(klein?390:1100)/W*kwal):s*kwal;doek.width=W*s;doek.height=H*s;gl.viewport(0,0,doek.width,doek.height);
    dw=Math.round(W*(klein?1.25:.8));dh=Math.round(H*(klein?1.25:.8));D.width=S.width=dw;D.height=S.height=dh;M.width=Math.round(W/5);M.height=Math.round(H/5);schaal=dw/W;
    as=[W*.5,H*1.18];bereik=Math.atan2(W*.5+30,H*.18-0)+.16;                        // tot voorbij de onderhoeken
    ka=dek(A,.5,klein?.5:.5);kb=dek(B,.5,.5);
    var L=Math.sqrt(W*W*.25+H*H*1.18*1.18)*1.03,br=Math.max(26,W*.030);wisser.setAttribute('height',L);wisser.setAttribute('width',br);wisser.style.height=L+'px';wisser.style.width=br+'px';wisser.setAttribute('preserveAspectRatio','none');wisser.style.left=(as[0]-br/2)+'px';wisser.style.top=(as[1]-L)+'px';
    vul();
  }
  function rnd(a,b){return a+Math.random()*(b-a)}
  function vul(){sx.clearRect(0,0,dw,dh);grote=[];mx.clearRect(0,0,M.width,M.height);mx.fillStyle='rgba(0,0,0,.92)';mx.fillRect(0,0,M.width,M.height);for(var i=0;i<dw*dh/300;i++)spat(rnd(0,dw),rnd(0,dh),1.1+Math.pow(Math.random(),2.6)*(klein?4.6:5.4));for(i=0;i<(klein?60:170);i++)groot(rnd(0,dw),rnd(0,dh),6+Math.pow(Math.random(),1.7)*(klein?13:17))}
  function spat(x,y,r){r*=schaal*(klein?1:1.25);sx.drawImage(ROND,x-r,y-r,r*2,r*2)}
  function groot(x,y,r){grote.push({x:x,y:y,r:r*schaal,v:0,t:Math.random()*4,sp:0,e:rnd(.9,1.25)})}
  function wisBoog(ctx,f,a0,a1,rr){ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.beginPath();ctx.moveTo(as[0]*f,as[1]*f);ctx.arc(as[0]*f,as[1]*f,rr*f,Math.min(a0,a1)-Math.PI/2,Math.max(a0,a1)-Math.PI/2);ctx.closePath();ctx.fill();ctx.restore()}

  var hoek=9,vorigeHoek=9,snel=0,gang=null,regen=1,p=0;
  function haal(){if(gang)return;gang={t:0}}
  function sim(dt){
    var f=dt/16.7;
    // nieuwe regen
    var n=dw*dh/60000*f*regen;for(var i=0;i<n;i++)if(Math.random()<n-i)spat(rnd(0,dw),rnd(0,dh),1+Math.pow(Math.random(),2.6)*4.4);
    if(Math.random()<.16*f*regen&&grote.length<(klein?80:190))groot(rnd(0,dw),rnd(-10,dh*.9),rnd(4,klein?12:15));
    mx.fillStyle='rgba(0,0,0,'+(.0042*f*regen)+')';mx.fillRect(0,0,M.width,M.height);
    var max=(klein?17:21)*schaal;
    for(i=grote.length-1;i>=0;i--){var d=grote[i];
      d.t-=dt/1000;if(d.t<0&&d.r>max*.62){d.v+=rnd(.2,1.5)*(d.r/max);d.t=rnd(.15,1.6)}
      d.v*=Math.pow(d.r>max?.985:.93,f);if(d.r>max)d.v+=.06*f;
      if(d.v>.04){d.y+=d.v*2.4*f*schaal;d.x+=(Math.sin(d.y*.05/schaal+i)*.12)*d.v*f;
        d.sp+=d.v*f;if(d.sp>rnd(5,16)){d.sp=0;d.r*=.985;if(Math.random()<.8)spat(d.x+rnd(-1,1),d.y-d.r*1.3,rnd(1,Math.max(1.6,d.r*.24/schaal)))}
        sx.save();sx.globalCompositeOperation='destination-out';sx.fillStyle='#000';sx.beginPath();sx.arc(d.x,d.y,d.r*.98,0,6.3);sx.fill();sx.restore();
        mx.save();mx.globalCompositeOperation='destination-out';mx.fillStyle='#000';mx.globalAlpha=.75;mx.beginPath();mx.arc(d.x/dw*M.width,d.y/dh*M.height,Math.max(1.1,d.r/dw*M.width),0,6.3);mx.fill();mx.restore();
        for(var j=grote.length-1;j>=0;j--){if(j===i)continue;var o=grote[j],qx=o.x-d.x,qy=o.y-d.y,mm=(o.r+d.r)*.72;if(qx*qx+qy*qy<mm*mm&&o.r<=d.r){d.r=Math.min(max*1.7,Math.sqrt(d.r*d.r+o.r*o.r*.8));d.v=Math.max(d.v,.9);grote.splice(j,1);if(j<i)i--}}
      }
      if(d.y-d.r>dh||d.r<1.2)grote.splice(i,1);
    }
  }
  function wis(a0,a1){
    var rr=H*3;wisBoog(sx,schaal,a0,a1,rr);wisBoog(mx,M.width/W,a0,a1,rr);
    var lo=Math.min(a0,a1),hi=Math.max(a0,a1);for(var i=grote.length-1;i>=0;i--){var d=grote[i],a=Math.atan2(d.x/schaal-as[0],as[1]-d.y/schaal);if(a>=lo-.01&&a<=hi+.01)grote.splice(i,1)}
  }
  function tekenD(){dx.clearRect(0,0,dw,dh);dx.drawImage(S,0,0);for(var i=0;i<grote.length;i++){var d=grote[i],w=d.r*2/Math.sqrt(d.e),h=d.r*2*(d.e+Math.min(.5,d.v*.12));dx.drawImage(d.v>.25||d.e>1.1?PEER:ROND,d.x-w/2,d.y-h/2,w,h)}}
  function voortgang(){return Math.min(1,Math.max(0,(scrollY-ruit.offsetTop)/(ruit.offsetHeight-innerHeight)))}
  function vloei(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}

  var t0=0,vorig=0,inBeeld=true,bezig=false;
  function lus(n){
    if(!inBeeld){bezig=false;return}requestAnimationFrame(lus);
    var dt=Math.min(50,n-vorig||16);vorig=n;
    if(dt>30)traag++;else traag=Math.max(0,traag-.5);if(traag>26&&kwal>.55){kwal*=.8;traag=0;pas(true)}   // te zwaar: minder pixels
    stapje(dt,(n-t0)/1000,voortgang());
  }
  function stapje(dt,t,doel){
    p+=(doel-p)*(1-Math.exp(-dt/70));if(Math.abs(doel-p)<.0004)p=doel;
    var B0=bereik,scene=0,blad=9;
    // scrollen trekt de wisser: tweede haal, onthult de box
    var q=Math.min(1,Math.max(0,(p-.14)/.56));
    if(q>0&&B){gang=null;scene=1;blad=B0-2*B0*q;hoek=blad;}
    else if(gang){gang.t+=dt/1250;var g=gang.t;if(g<1)hoek=B0-2*B0*vloei(g);else if(g<1.12)hoek=-B0;else if(g<2.12)hoek=-B0+2*B0*vloei(g-1.12);else{hoek=9;gang=null}}
    else hoek=9;
    regen=q>0?Math.max(0,1-q*2):1;
    if(q<1){sim(dt)}
    var beweegt=hoek<8&&vorigeHoek<8;
    if(beweegt&&Math.abs(hoek-vorigeHoek)>.0002)wis(vorigeHoek,hoek);
    var richt=beweegt?(hoek-vorigeHoek):0,v=Math.min(1,Math.abs(richt)/(dt/16.7)*26);snel+=((beweegt?v:0)-snel)*.35;vorigeHoek=hoek;
    wisser.style.transform='rotate('+(hoek>8?B0+.25:hoek)+'rad)';wisser.style.opacity=hoek>8||q>=1?0:1;
    var twee=q>.62;if(twee!==z2.classList.contains('aan')){z2.classList.toggle('aan',twee)}var een=q<.30;if(een!==z1.classList.contains('aan'))z1.classList.toggle('aan',een);
    if(q<1||!lus.vast){tekenD();stop('tD',D);stop('tM',M)}
    lus.vast=q>=1;
    var links=richt<=0;
    gl.uniform2f(U.R,doek.width,doek.height);gl.uniform1f(U.T,t);
    gl.uniform1f(U.Hoek,hoek>8?-9:hoek);gl.uniform1f(U.Snel,hoek>8?0:snel*(links?1:.0));gl.uniform1f(U.Scene,scene);gl.uniform1f(U.Blad,blad>8?-9:blad);
    gl.uniform2f(U.As,as[0]*s,as[1]*s);gl.uniform4fv(U.Ka,ka);gl.uniform4fv(U.Kb,kb);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  beeld(klein?'img/regen-m.webp':'img/regen.webp').then(function(i){
    A=i;stop('tA',i,true);pas();
    if(!haaltHet()){document.documentElement.classList.add('stilstaand');return Promise.reject('te traag, foto blijft staan')}
    new ResizeObserver(pas).observe(glas);glas.classList.add('gl');t0=vorig=performance.now();bezig=true;requestAnimationFrame(lus);
    setTimeout(function(){if(voortgang()<.05)haal()},1500);
    return beeld(klein?'img/box-m.webp':'img/box.webp');
  }).then(function(i){B=i;stop('tB',i,true);kb=dek(B,.5,klein?.5:.52)}).catch(function(e){if(typeof e!=='string')console.warn(e)});
  document.querySelector('[data-wis]').addEventListener('click',function(){if(glas.classList.contains('gl'))haal()});
  new IntersectionObserver(function(e){var was=inBeeld;inBeeld=e[0].isIntersecting;if(inBeeld&&!was&&A&&!bezig){bezig=true;vorig=performance.now();requestAnimationFrame(lus)}}).observe(ruit);
  // voor schermopnames: stap voor stap
  window.__ruit={stap:function(dt,t,p_){inBeeld=false;stapje(dt,t,p_)},haal:haal};
})();
