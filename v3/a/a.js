/* A. De film: één canvas, zes scènes, volledig terug te scrollen.
   Foto en auto zijn echt. Schuim en lakbeelden zijn in Blender gerenderd, de rest is licht in de shader. */
(function(){
  var stilstaand=document.documentElement.classList.contains('stilstaand');
  var film=document.querySelector('.film'),beeld=document.querySelector('.beeld'),doek=beeld.querySelector('canvas');
  var kop=document.querySelector('.kop'),scenes=[].slice.call(document.querySelectorAll('.scene')),knoppen=[].slice.call(document.querySelectorAll('.hoofdstuk button'));
  function kopStand(){kop.classList.toggle('vast',scrollY>film.offsetHeight-innerHeight-40||(stilstaand&&scrollY>40))}
  addEventListener('scroll',kopStand,{passive:true});kopStand();
  if(stilstaand)return;

  // begin en eind van elke scène, als deel van de hele film
  var SC=[[0,.115],[.115,.27],[.27,.435],[.435,.70],[.70,.865],[.865,1]];
  var MID=[0,.225,.40,.60,.80,.97];
  function maat(){return film.offsetHeight-innerHeight}
  function voortgang(){return Math.min(1,Math.max(0,(scrollY-film.offsetTop)/maat()))}
  knoppen.forEach(function(b,i){b.addEventListener('click',function(){scrollTo({top:film.offsetTop+MID[i]*maat(),behavior:'smooth'})})});
  var actief=0;
  function tekst(p){
    var n=0;SC.forEach(function(s,i){if(p>=s[0])n=i;knoppen[i].style.setProperty('--v',Math.min(1,Math.max(0,(p-s[0])/(s[1]-s[0]))))});
    if(n!==actief){scenes[actief].classList.remove('aan');scenes[n].classList.add('aan');knoppen[actief].removeAttribute('aria-current');knoppen[n].setAttribute('aria-current','true');actief=n}
    film.classList.toggle('glad',p>.635);
  }

  var gl=doek.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl){addEventListener('scroll',function(){tekst(voortgang())},{passive:true});return}

  var VS='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS=`#version 300 es
precision highp float;
uniform vec2 R;uniform float T,P,Aan,Dpr;uniform vec4 Kader;uniform vec4 KaderV;uniform vec2 M;uniform float Mobiel;uniform vec4 Heb;
uniform sampler2D tFoto,tKaart,tSchuim,tKras,tDroog,tNat,tVideo;
out vec4 uit;
float h1(float n){return fract(sin(n)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.1;a*=.5;}return s;}
float st(float a,float b,float x){return smoothstep(a,b,x);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}

/* ---- de box ---- */
vec3 box(vec2 px,float p){
  float zin=st(.0,.42,p)*.07+st(.385,.455,p)*st(.385,.455,p)*2.6;         // rustig dichterbij, daarna de lak in
  vec2 f=vec2(.335,.525);                                               // punt op het zijpaneel
  vec2 fp=Kader.xy+f*Kader.zw;px=fp+(px-fp)/(1.+zin);
  vec2 uv=(px-Kader.xy)/Kader.zw;
  vec2 duv=clamp(uv,.002,.998);
  float d0=texture(tKaart,duv).g;
  vec2 par=(M-.5)*vec2(.014,.008)*(1.-st(.36,.44,p))+vec2(0.,-.010)*st(.05,.4,p);
  uv+=par*(d0-.45);duv=clamp(uv,.002,.998);
  vec3 k=texture(tKaart,duv).rgb;float auto_=k.r,d=k.g,lamp=k.b;
  float buiten=length(max(max(-uv,uv-1.),0.)*vec2(1.,1.25));
  // spoelen
  float v=(uv.y-.14)/.62;                                               // 0 = dak, 1 = bumper
  float r=mix(-.18,1.42,st(.285,.405,p));
  float vinger=r+.34*(fbm(vec2(uv.x*8.,uv.y*2.6+r*.8))-.47)+.10*(fbm(vec2(uv.x*34.,uv.y*5.))-.47);
  float water=auto_*Heb.y*step(.283,p)*step(p,.45)*st(vinger-.42,vinger,v)*(1.-st(vinger,vinger+.02,v));
  vec2 rim=vec2(0.);float stroom=0.;
  if(water>.001){stroom=fbm(vec2(uv.x*74.,uv.y*8.-T*2.4));rim=vec2(stroom-.47,.0)*.010*water;}
  vec3 foto=lin(texture(tFoto,duv+rim,buiten>.0?min(5.,buiten*30.):0.).rgb);
  // schuim
  float dek=0.;vec3 sch=vec3(0.);
  if(p>.10&&p<.46&&Heb.y>.5){
    float zak=.05*exp(-max(0.,v-vinger)*5.)*step(.283,p);
    vec2 su=clamp(duv-vec2(0.,zak),0.,1.);
    vec4 s=texture(tSchuim,su);
    float orde=.50*(1.-uv.x)+.22*v+.42*fbm(uv*vec2(7.,5.)+3.)-.12+(.72-s.g)*.55;
    float groei=st(.12,.245,p)*1.28;
    dek=s.a*st(orde-.035,orde+.035,groei);
    float weg=st(vinger-.012,vinger+.05,v+.05*(s.g-.72));float film_=st(vinger-.16,vinger,v)*.30*st(.45,.62,fbm(uv*vec2(46.,17.)));dek*=mix(1.,max(weg,film_),step(.283,p));
    // dunne plekken: lampen en ramen schemeren door
    dek*=1.-.24*lamp;
    sch=pow(lin(s.rgb),vec3(1.5))*.90;
    float rand=texture(tSchuim,su+vec2(0.,.010)).a*st(orde-.12,orde+.02,groei)*(1.-dek);
    foto*=1.-.35*rand;
  }
  foto=max(vec3(0.),foto-.012)*1.10;foto=mix(foto,foto*foto*1.75+foto*.32,.62);vec3 c=mix(foto,sch,dek);
  // licht: rijen lampen van achter naar voor
  float a1=st(.10,.26,Aan)*(.75+.25*step(.5,h1(floor(Aan*60.)))*step(Aan,.2)+.0),a2=st(.30,.44,Aan),a3=st(.48,.66,Aan),a4=st(.68,.95,Aan);
  float L=a1*.46*exp(-pow((d-.05)/.16,2.))+a2*.34*exp(-pow((d-.26)/.13,2.))+a3*.80*exp(-pow((d-.50)/.12,2.))+a4*.36*exp(-pow((d-.62)/.20,2.));
  float omg=mix(.20+.10*st(.45,.62,uv.x)*st(.62,.2,uv.y),1.,auto_);                                          // auto krijgt de hoofdrol
  L*=omg;L+=.012;
  vec2 q=(px-M*R)/min(R.x,R.y);L+=.30*exp(-dot(q,q)*5.)*Aan*mix(.35,1.,auto_)*(1.-Mobiel);
  L+=auto_*.55*exp(-pow((d-mix(.2,.75,st(.40,.435,p)))/.05,2.))*st(.395,.405,p)*(1.-st(.43,.44,p));  // lamp langs de schone auto
  L*=exp(-buiten*mix(30.,9.,Mobiel))*mix(st(-.05,.15,uv.x),mix(1.,st(.0,.12,uv.x)*st(.0,.12,1.-uv.x),step(Kader.z,R.x)),Mobiel);L*=1.-.86*st(.84,1.02,uv.y);
  c*=L*mix(2.25,1.75,dek);
  c+=vec3(1.,.035,.02)*pow(lamp,1.35)*(1.-dek*.72)*mix(.85,.30,Aan)*st(.0,.07,Aan+.02)*exp(-buiten*14.);
  if(water>.001){float gl=pow(stroom,3.2);c+=vec3(.86,.93,1.)*gl*water*1.15*(L+.05);c*=1.-.18*water;}
  float nev=exp(-abs(v-vinger+.02)*13.)*auto_*step(.283,p)*step(p,.42)*Heb.y;c+=vec3(.8,.86,.9)*nev*fbm(uv*vec2(26.,14.)+vec2(T*.6,-T*2.))*.42*(L+.1);
  return c;
}

/* ---- de lak van dichtbij ---- */
vec4 kras(vec2 q,vec2 lp){
  vec2 rd=q-lp;float r=length(rd);rd/=max(r,1e-4);vec2 dub=vec2(rd.x*rd.x-rd.y*rd.y,2.*rd.x*rd.y);
  float s=0.;
  vec3 a=texture(tKras,q*.62+.13).rgb;vec2 da=a.rg*2.-1.;s+=a.b*pow(clamp(.5-.5*dot(da,dub),0.,1.),9.);
  mat2 m=mat2(.7986,.6018,-.6018,.7986);
  vec3 b=texture(tKras,m*q*1.15+.51).rgb;vec2 db=b.rg*2.-1.;vec2 dr=vec2(.2757,.9612);db=vec2(db.x*dr.x+db.y*dr.y,-db.x*dr.y+db.y*dr.x);s+=.8*b.b*pow(clamp(.5-.5*dot(db,dub),0.,1.),9.);
  mat2 m2=mat2(.3623,-.932,.932,.3623);
  vec3 e=texture(tKras,m2*q*.40+.27).rgb;vec2 de=e.rg*2.-1.;vec2 d3=vec2(-.7374,-.6754);de=vec2(de.x*d3.x+de.y*d3.y,-de.x*d3.y+de.y*d3.x);s+=.9*e.b*pow(clamp(.5-.5*dot(de,dub),0.,1.),9.);
  return vec4(s,r,rd);
}
/* raster van zeskante ledlampen, zoals in hun huisstijl, gespiegeld in de lak */
vec2 raster(vec2 q,vec2 lp){
  float y=q.y+.045*q.x*q.x*4.+.03*sin(q.x*2.2+.6);                       // bolling van het paneel
  float Y=.62/max(.05,y+.70);vec2 p=vec2((q.x-lp.x*.55)*Y*1.0,Y+lp.y*.35+.18);
  p/=.42;float w=clamp(fwidth(p.y)*1.1,.0,.5)+.012;
  vec2 rr=vec2(1.,1.7320508),h=rr*.5,a=mod(p,rr)-h,b=mod(p-h,rr)-h,g=dot(a,a)<dot(b,b)?a:b;vec2 id=p-g;
  float e=.5-max(dot(abs(g),vec2(.5,.8660254)),abs(g).x);
  float m=step(length((id-vec2(0.,2.6))*vec2(.62,1.)),2.1);
  return vec2(1.-smoothstep(.020,.022+w,e),exp(-e*e*26.))*m*smoothstep(.0,.22,y+.62);
}
vec3 lak(vec2 px,float p){
  float mn=min(R.x,R.y),mx=max(R.x,R.y);
  float zoom=1.02+.10*st(.44,.86,p)+st(.838,.872,p)*st(.838,.872,p)*5.;
  vec2 mik=vec2(.848,.752);                                            // grote druppel
  vec2 uv=(px-.5*R)/(mx*1.12);uv=uv/zoom+vec2(.5,.60);
  uv=mix(uv,uv+(mik-vec2(.5,.60))*(1.-1./zoom),st(.838,.86,p));
  vec2 q=(px-.5*R)/mn;
  float pol=st(.545,.655,p);
  float zwaai=T*.22;
  vec2 lp=mix(vec2(mix(.24,.30,Mobiel)*sin(zwaai+.9)+mix(.34,.02,Mobiel),mix(-.10,-.36,Mobiel)+.12*cos(zwaai*1.3)),(M*R-.5*R)/mn,st(.0,.4,Heb.w));
  float hel=dot(q,normalize(vec2(1.,.42)));float randb=mix(-1.35,1.45,pol)+.022*sin(q.y*6.+q.x*3.)+.010*sin(q.y*19.);
  float glad=st(randb+.035,randb-.035,hel);if(p>.66)glad=1.;
  vec3 sc=lin(mix(texture(tDroog,uv).rgb,textureLod(tDroog,uv,2.2).rgb,.35)),wz=lin(textureLod(tDroog,uv,5.2).rgb);
  vec3 dof=wz*.62+.010;
  float ks=mix(2.1,1.45,Mobiel);vec4 k=kras(q*ks,lp*ks);float r=k.y/ks;
  // lamp: kern, halo, en in doffe lak een brede waas
  vec2 hx=raster(q,lp)*(Mobiel>.5?1.-.93*st(.43,.55,px.y/R.y):.02+.98*st(.36,.58,px.x/R.x));float waas=exp(-r*3.9)*.20;
  vec3 warm=vec3(1.,.95,.88);
  vec3 dofc=dof+warm*(waas+k.x*(1.5*exp(-r*2.3)+.04)+exp(-r*r*30.)*.42);
  vec3 gladc=sc*1.05+warm*(hx.x*1.15+hx.y*.07+exp(-r*5.)*.035)*(1.-st(.69,.72,p));
  vec3 c=mix(dofc,gladc,glad);
  float naad=exp(-pow((hel-randb)/.05,2.))*step(p,.665);c+=vec3(.9,.92,.95)*naad*(.015+.12*k.x);
  // coating: druppels verschijnen
  if(p>.68&&Heb.z>.5){
    float w=st(.705,.775,p)*1.35;float o=.55*length(q-vec2(-.1,.1))+.55*n2(q*9.);
    float nat=st(o-.03,o+.03,w);
    vec3 dr=lin(texture(tNat,uv).rgb)*1.12;
    c=mix(c,dr,nat);
  }
  float vg=length((px/R-.5)*vec2(1.05,1.));c*=1.-.62*st(.34,.80,vg);
  return c;
}
/* ---- de kade ---- */
vec3 kade(vec2 px){
  vec2 uv=(px-KaderV.xy)/KaderV.zw;
  vec3 c=lin(texture(tVideo,clamp(uv,.002,.998)).rgb);
  float rnd=Mobiel>.5?st(1.0,.80,uv.y)*st(.0,.03,uv.y):st(.015,.34,uv.x);
  rnd*=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  c=mix(c,c*c*1.35+c*.28,.5);return c*rnd*.88;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec3 c=vec3(0.);
  if(P<.47)c+=box(px,P)*(1.-st(.436,.458,P));
  if(P>.436&&P<.885)c+=lak(px,P)*st(.440,.466,P)*(1.-st(.858,.874,P));
  if(P>.862){float in_=st(.866,.885,P);c+=kade(px)*in_*step(.5,Heb.x);}
  // ruimte voor tekst
  vec2 n=px/R;
  float links=Mobiel>.5?1.-.93*st(.50,.78,n.y):1.-.80*(1.-st(.14,.52,n.x))*st(.0,.05,1.-abs(n.y-.5)*1.2);
  float macro=st(.44,.47,P)*(1.-st(.86,.87,P));
  float links2=Mobiel>.5?mix(links,1.,.10):1.-.78*(1.-st(.20,.56,n.x));c*=mix(links,links2,macro);
  c+=vec3(.0047,.0047,.0039);                                          // zelfde zwart als de pagina
  c=c/(1.+max(vec3(0.),c-.72)*.9);
  c=pow(clamp(c,0.,1.),vec3(1./2.2));
  c+=(h2(px+fract(T)*61.)-.5)*.018;
  uit=vec4(c,1.);
}`;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
  var pr;
  try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr))}
  catch(e){console.warn('film uit:',e.message);addEventListener('scroll',function(){tekst(voortgang())},{passive:true});return}
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr,'a'),2,gl.FLOAT,false,0,0);
  var U={};['R','T','P','Aan','Dpr','Kader','KaderV','M','Mobiel','Heb'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var namen=['tFoto','tKaart','tSchuim','tKras','tDroog','tNat','tVideo'],tex={};
  namen.forEach(function(n,i){gl.uniform1i(gl.getUniformLocation(pr,n),i);tex[n]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)});
  function zet(n,im,herhaal){
    var i=namen.indexOf(n);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[n]);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    var w=herhaal?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);vuil=true;
  }
  function laad(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.blob()}).then(function(b){return createImageBitmap(b,{premultiplyAlpha:'none'})}).catch(function(){return new Promise(function(ok,nee){var i=new Image();i.onload=function(){ok(i)};i.onerror=nee;i.src=u})})}

  var heb=[0,0,0,0],vuil=true,aan=0,t0=0,W=0,H=0,dpr=1,kwal=1,muis=[.62,.45],mdoel=[.62,.45],raak=0,p=voortgang(),kader=[0,0,1,1],kaderV=[0,0,1,1],mobiel=0;
  // geen videokaart: minder pixels, en eerst meten of de film het haalt
  var software=document.documentElement.classList.contains('software');
  function duur(v){var o=p,t=performance.now();p=v;aan=1;teken(1);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));p=o;aan=0;return performance.now()-t}
  function haaltHet(){
    if(!software)return true;
    duur(.34);duur(.5);
    for(var i=0;i<2;i++){
      var m=Math.max(duur(.34),duur(.5));
      if(m<62){if(m<16){kwal*=Math.min(2.4,Math.sqrt(18/m));pas()}return true}      // ruimte over: scherper
      kwal*=.75;pas()}
    return false;
  }
  function pas(){
    W=beeld.clientWidth;H=beeld.clientHeight;mobiel=W<900&&W<H*1.1?1:0;
    dpr=Math.min(devicePixelRatio||1,mobiel?1.6:1.5,Math.sqrt(3.4e6/(W*H)));dpr=software?Math.min(dpr,(mobiel?390:1100)/W*kwal):dpr*kwal;doek.width=Math.round(W*dpr);doek.height=Math.round(H*dpr);gl.viewport(0,0,doek.width,doek.height);
    var pw,x,y;
    if(mobiel){
      pw=Math.min(W*1.11,H*(W>560?.70:.62));
      // de auto past tussen het menu en de titel, ook op een kort scherm
      var kopTop=scenes[0].querySelector('h1').getBoundingClientRect().top-beeld.getBoundingClientRect().top;
      if(W<=560)pw=Math.max(W*.80,Math.min(pw,(kopTop+34-62)/.687));
      x=(W-pw)/2+pw*.005;y=62+H*.012-pw*.185}
    else{pw=Math.max(W*.66,H*.92);x=W-pw*.985;y=H*.515-pw*1.3333*.47}
    kader=[x*dpr,y*dpr,pw*dpr,pw*1.33333*dpr];
    if(mobiel){pw=Math.max(W,H*.40);x=(W-pw)/2;y=H*.34-pw*1.7778*.62}
    else{pw=Math.max(W*.60,H*.70);x=W-pw;y=H*.54-pw*1.7778*.62}
    kaderV=[x*dpr,y*dpr,pw*dpr,pw*1.77778*dpr];vuil=true;
  }
  new ResizeObserver(pas).observe(beeld);pas();
  addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&!e.movementX&&!e.movementY)return;mdoel=[e.clientX/W,e.clientY/H];if(e.pointerType==='mouse'||P2()>.44)raak=1},{passive:true});
  addEventListener('touchmove',function(e){var t=e.touches[0];if(t&&p>.44&&p<.70){mdoel=[t.clientX/W,t.clientY/H];raak=1}},{passive:true});
  function P2(){return p}

  // RS5 rijdt de box uit: losse beelden, pas laden als je in de buurt komt
  var N=36,fr=new Array(N),bezig=false,getoond=-1;
  function nr(i){return'film/'+(mobiel?'m/':'')+('0'+i).slice(-2)+'.webp'}
  // gewone afbeeldingen: de browser bewaart ze gecomprimeerd en decodeert pas bij gebruik (scheelt veel geheugen op een iPhone)
  function plaat(u){return new Promise(function(ok,nee){var i=new Image();i.onload=function(){ok(i)};i.onerror=nee;i.src=u})}
  function reeks(){
    if(bezig)return;bezig=true;var stap=WG.zuinig?3:1,rij=[];
    for(var s=8;s>=1;s=s>>1)for(var i=0;i<N;i+=s)if(rij.indexOf(i)<0&&i%stap===0)rij.push(i);
    var k=0;function volgende(){if(k>=rij.length)return;var i=rij[k++];plaat(nr(i)).then(function(b){fr[i]=b;vuil=true;volgende()},volgende)}
    for(var j=0;j<3;j++)volgende();
  }
  function toon(i){var d=0;while(d<N){if(fr[i-d]){i=i-d;break}if(fr[i+d]){i=i+d;break}d++}if(!fr[i]||i===getoond)return;zet('tVideo',fr[i]);getoond=i;heb[0]=1}

  var klaar={};
  function extra(){
    if(klaar.x)return;klaar.x=1;
    laad('img/schuim.webp').then(function(b){zet('tSchuim',b);heb[1]=1});
  }
  function extra2(){
    if(klaar.y)return;klaar.y=1;
    laad('img/krasjes.webp').then(function(b){zet('tKras',b,true)});
    laad('img/lak-droog-xl.webp').then(function(b){zet('tDroog',b)});
    laad('img/lak-druppels-xl.webp').then(function(b){zet('tNat',b);heb[2]=1});
  }
  Promise.all([laad('img/g.webp'),laad('img/kaart.webp')]).then(function(b){
    zet('tFoto',b[0]);zet('tKaart',b[1]);
    if(!haaltHet()){stilstaand=true;document.documentElement.classList.add('stilstaand');kopStand();return}
    beeld.classList.add('gl');t0=performance.now();if(p>.05)aan=1;lus(t0);
    (window.requestIdleCallback||function(f){setTimeout(f,400)})(extra);setTimeout(extra2,1800);
  });

  var vorig=0,traag=0,inBeeld=true;
  new IntersectionObserver(function(e){inBeeld=e[0].isIntersecting;if(inBeeld&&t0)requestAnimationFrame(lus)}).observe(film);
  var draait=false;
  function lus(n){
    if(!inBeeld){draait=false;return}
    if(draait===n)return;draait=n;requestAnimationFrame(lus);
    var dt=Math.min(60,n-vorig);vorig=n;
    var doel=voortgang(),op=p;p+=(doel-p)*(1-Math.exp(-dt/85));if(Math.abs(doel-p)<.00015)p=doel;
    if(p>.08)extra();if(p>.22)extra2();if(p>.5)reeks();
    tekst(p);
    if(aan<1){aan=Math.min(1,aan+dt/2100*(p>.02?3:1));vuil=true}
    var f=1-Math.exp(-dt/110);var mx=(mdoel[0]-muis[0])*f,my=(mdoel[1]-muis[1])*f;muis[0]+=mx;muis[1]+=my;if(Math.abs(mx)+Math.abs(my)>.0002)vuil=true;
    if(p>.44&&p<.70&&raak)heb[3]=Math.min(1,heb[3]+dt/500);
    if(p>.86)toon(Math.round(Math.min(1,Math.max(0,(p-.875)/.118))*(N-1)));
    var leeft=(p>.283&&p<.44)||(p>.436&&p<.70);
    if(!(vuil||leeft||op!==p))return;vuil=false;
    teken((n-t0)/1000);
    // te zwaar voor deze telefoon: minder pixels, niet minder vloeiend
    if(dt>30)traag++;else traag=Math.max(0,traag-.5);if(traag>26&&kwal>.55){kwal*=.8;traag=0;pas()}
  }
  function teken(t){
    gl.uniform2f(U.R,doek.width,doek.height);gl.uniform1f(U.T,t);gl.uniform1f(U.P,p);gl.uniform1f(U.Aan,aan);gl.uniform1f(U.Mobiel,mobiel);
    gl.uniform4fv(U.Kader,kader);gl.uniform4fv(U.KaderV,kaderV);gl.uniform2fv(U.M,muis);gl.uniform4fv(U.Heb,heb);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  // voor schermopnames: vaste stand tekenen
  window.__film=function(x,t,a){p=x;aan=a==null?1:a;tekst(p);if(p>.86)toon(Math.round(Math.min(1,Math.max(0,(p-.875)/.118))*(N-1)));teken(t||0)};
})();
