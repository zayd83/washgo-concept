/* De film op de homepage: van de kade de box in, en dan langs de vier treatments. Je scrolt zelf, er loopt niets uit zichzelf. */
(function(){
var W=window.WG,D=document,film=D.querySelector('[data-film]');if(!film)return;if(W.rustig||!CSS.supports('clip-path','polygon(0 0,1px 1px,0 1px)')){rest();return}
var P=film.querySelector('.podium'),nacht=film.querySelector('.nacht'),nb=nacht.querySelector('.nachtbeeld'),tekst=film.querySelector('.opening'),H=W.$('.halte',film),beeld=H.map(function(h){return h.querySelector('.beeld')}),bin=H[0].querySelector('.binnenbeeld'),streep=film.querySelector('.scan'),knop=W.$('[data-halte]',film),N=H.length,foto=H.map(function(h){return h.querySelector('.beeld img')});
film.classList.add('loopt');
/* de deur in de avondfoto, als deel van breedte en hoogte: linksboven, rechtsboven, rechtsonder, linksonder */
var DEUR=[[.552,.196],[.948,.157],[.943,.352],[.553,.367]],w,h,nx,ny,nw,nh,stap,top=0,bezig=false,laatst=-1,balkaan=false;
function meet(){top=parseFloat(getComputedStyle(P).top)||0;w=P.clientWidth;h=P.clientHeight;var a=P.getBoundingClientRect(),b=nacht.getBoundingClientRect();nx=b.left-a.left;ny=b.top-a.top;nw=nacht.offsetWidth;nh=nacht.offsetHeight;stap=(film.offsetHeight-h)/(N+.45);teken(true)}
function mix(a,b,t){return a+(b-a)*t}
function glad(t){return t<0?0:t>1?1:t*t*(3-2*t)}
function deel(t,a,b){return Math.max(0,Math.min(1,(t-a)/(b-a)))}
function teken(alles){
  bezig=false;var y=top-film.getBoundingClientRect().top,p=Math.max(0,Math.min(N+.3,y/stap));
  if(!alles&&Math.abs(p-laatst)<.0004)return;laatst=p;
  /* 1. door de deur */
  var a=deel(p,.1,.92),g=glad(a),z=1+g*g*1.5,cx=nw*.749,cy=nh*.268;
  nb.style.transform=a?'translate3d(0,0,0) scale('+z.toFixed(4)+')':'';nb.style.transformOrigin=(cx/nw*100)+'% '+(cy/nh*100)+'%';
  tekst.style.opacity=(1-deel(p,.3,.56)).toFixed(3);tekst.style.transform='translate3d(0,'+(-deel(p,.2,.6)*36).toFixed(1)+'px,0)';tekst.style.visibility=p>.57?'hidden':'';
  var q=DEUR.map(function(d){return[nx+cx+(d[0]*nw-cx)*z,ny+cy+(d[1]*nh-cy)*z]}),r=[[0,0],[w,0],[w,h],[0,h]],u=Math.pow(g,1.7),pts=q.map(function(c,i){return[mix(c[0],r[i][0],u),mix(c[1],r[i][1],u)]});
  if(a<=0){H[0].style.visibility='hidden'}
  else{H[0].style.visibility='visible';beeld[0].style.opacity=glad(deel(a,.02,.3)).toFixed(3);
    beeld[0].style.clipPath=a>=1?'':'polygon('+pts.map(function(c){return c[0].toFixed(1)+'px '+c[1].toFixed(1)+'px'}).join(',')+')';
    var x0=Math.min(pts[0][0],pts[3][0]),x1=Math.max(pts[1][0],pts[2][0]),y0=Math.min(pts[0][1],pts[1][1]),y1=Math.max(pts[2][1],pts[3][1]),s=Math.max((x1-x0)/w,(y1-y0)/h);
    bin.style.transform=a>=1?'':'translate3d('+((x0+x1)/2-w/2).toFixed(1)+'px,'+((y0+y1)/2-h/2).toFixed(1)+'px,0) scale('+s.toFixed(4)+')'}
  nacht.style.visibility=a>=1?'hidden':'';
  /* 2. de rode streep veegt het volgende beeld tevoorschijn */
  var sx=-1;for(var i=1;i<N;i++){var t=deel(p,i+.46,i+.96),e;if(t>0&&!foto[i].naturalWidth)t=0;e=glad(t);H[i].style.visibility=t>0?'visible':'hidden';if(t>0&&t<1){beeld[i].style.clipPath='inset(0 0 0 '+((1-e)*100).toFixed(3)+'%)';sx=1-e}else beeld[i].style.clipPath=''}
  streep.style.opacity=sx<0?0:1;if(sx>=0)streep.style.transform='translate3d('+(sx*w).toFixed(1)+'px,0,0)';
  /* 3. welke kaart hoort erbij */
  var nu=p<.9?-1:Math.min(N-1,Math.floor(p-.74));var wie=p<.9?-1:Math.min(N-1,Math.floor(p-.58));H.forEach(function(x,i){x.classList.toggle('nu',i===nu);x.classList.toggle('wienu',i===wie)});knop.forEach(function(k,i){k.setAttribute('aria-current',i===nu?'true':'false');k.style.setProperty('--vol',Math.max(0,Math.min(1,p-i-.5)).toFixed(3))});film.classList.toggle('binnen',nu>=0);var weg=p>.57;if(weg!==balkaan){balkaan=weg;D.dispatchEvent(new CustomEvent('film',{detail:weg}))}
}
function plan(){if(!bezig){bezig=true;requestAnimationFrame(function(){teken()})}}
addEventListener('scroll',plan,{passive:true});addEventListener('resize',meet);addEventListener('load',meet);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(meet);meet();
knop.forEach(function(k,i){k.addEventListener('click',function(){scrollTo({top:film.getBoundingClientRect().top+scrollY-top+(i+1.12)*stap,behavior:'smooth'})})});
/* de grote foto's van de haltes pas ophalen als de opening er staat */
function rest(){W.$('img[data-src]',film).forEach(function(im){var s=im.parentNode.querySelector('source');if(s&&s.dataset.set)s.srcset=s.dataset.set;im.srcset=im.dataset.set;im.onload=function(){if(window.requestAnimationFrame)requestAnimationFrame(function(){dispatchEvent(new Event('resize'))})};im.src=im.dataset.src})}
D.readyState==='complete'?setTimeout(rest,200):addEventListener('load',function(){setTimeout(rest,200)});
})();
