/* Doorsnede van de lak. De hoogte is op schaal: 6 eenheden = 1 duizendste millimeter.
   Blanke lak 40, kleur 15, grondverf (twee lagen) 40, coating 2, een lichte polijstbeurt haalt er ruim 2 af.
   Werkt in Node (bouw.js tekent de eerste stand) en in de browser (wisselen tussen standen). */
(function(G){
var B=1200,Y=150,U=6,LAK=Y+40*U,KLEUR=LAK+15*U,GROND=KLEUR+40*U,H=800,DX=668,DD=21*U,DB=27,AF=2.4*U,CO=2*U;
/* fijne krasjes: plek, halve breedte, diepte. Nooit dieper dan wat een polijstbeurt weghaalt. */
var K=[[34,5,11],[78,4,7],[121,6,14],[168,4,8],[212,5,12],[247,3,6],[291,6,15],[334,4,9],[372,5,13],[418,4,7],[455,6,14],[497,4,10],[536,5,12],[578,4,8],[738,5,13],[776,4,7],[819,6,15],[861,4,9],[902,5,12],[941,3,6],[983,6,14],[1026,4,8],[1069,5,13],[1112,4,10],[1158,6,14]];
var V=[[60,9],[138,14],[226,7],[262,11],[352,16],[436,8],[474,12],[560,15],[604,7],[660,13],[716,9],[795,16],[838,8],[884,12],[962,7],[1004,15],[1090,10],[1134,13]];
var W=[[96,34],[176,15],[262,52],[346,20],[420,30],[508,13],[566,42],[764,24],[826,14],[904,58],[1000,22],[1066,36],[1146,17]];
/* lichtstralen: plek en hoe scheef ze wegkaatsen als de lak bekrast is */
var L=[[150,-64],[320,58],[490,-38],[850,72],[1010,-50]];
var S={vies:{af:0,rond:0,vuil:1,coat:0,water:0,licht:0,recht:0},schoon:{af:0,rond:0,vuil:0,coat:0,water:0,licht:1,recht:0},gepolijst:{af:1,rond:1,vuil:0,coat:0,water:0,licht:1,recht:1},
  gecoat:{af:1,rond:1,vuil:0,coat:1,water:1,licht:0,recht:1},opgesloten:{af:0,rond:0,vuil:0,coat:1,water:0,licht:1,recht:0}};
function n(x){return Math.round(x*10)/10}
/* bovenrand van de lak van links naar rechts, t hoger getekend voor de coating */
function rand(p,t){var y=Y+p.af*AF-t,s='M0 '+n(y),d=false;
  function diep(){d=true;var b=DB*(1-p.af*AF/DD),r=p.rond*24+.01,yb=Y+DD-t*1.5;s+='L'+n(DX-b-r)+' '+n(y)+'Q'+n(DX-b)+' '+n(y)+' '+n(DX-b*.80)+' '+n(y+(yb-y)*.20+p.rond*4)+'L'+DX+' '+n(yb)+'L'+n(DX+b*.80)+' '+n(y+(yb-y)*.20+p.rond*4)+'Q'+n(DX+b)+' '+n(y)+' '+n(DX+b+r)+' '+n(y)}
  K.forEach(function(k){if(!d&&k[0]>DX)diep();var q=Math.max(0,k[2]-p.af*AF),b=k[1]*q/k[2];s+='L'+n(k[0]-b)+' '+n(y)+'L'+k[0]+' '+n(y+q)+'L'+n(k[0]+b)+' '+n(y)});return s+'L'+B+' '+n(y)}
function vlek(x,r,i){var s='',h;for(h=0;h<7;h++){var a=h/7*6.283+i,q=r*(.74+.34*Math.abs(Math.sin(i*7.3+h*2.1)));s+=(h?'L':'M')+n(x+Math.cos(a)*q)+' '+n(Math.sin(a)*q*.8)}return s+'Z'}
function druppel(x,r,y){return'M'+n(x-r*.985)+' '+n(y)+'A'+n(r)+' '+n(r)+' 0 1 1 '+n(x+r*.985)+' '+n(y)+'Z'}
function teken(p){var y=Y+p.af*AF-p.coat*CO,o={};
  o.lak=rand(p,0)+'L'+B+' '+LAK+'L0 '+LAK+'Z';
  var onder=rand(p,0),boven=rand(p,p.coat*CO);o.coat=p.coat>.01?boven+'L'+B+' '+LAK+'L0 '+LAK+'Z':'';o.coatvul=p.coat;o.glans=boven;
  o.vuil=V.map(function(v,i){return vlek(v[0],v[1],i)}).join('');o.vuily=n(y-6-(1-p.vuil)*40);o.vuilo=n(p.vuil);
  o.water=p.water>.02?W.map(function(w){return druppel(w[0],w[1]*p.water,y)}).join(''):'';
  o.schijn=p.water>.02?W.filter(function(w){return w[1]>19}).map(function(w){var r=w[1]*p.water;return'M'+n(w[0]-r*.58)+' '+n(y-r*.62)+'A'+n(r*.72)+' '+n(r*.72)+' 0 0 1 '+n(w[0]-r*.08)+' '+n(y-r*.94)}).join(''):'';
  o.licht=L.map(function(l){var h=y-18,u=l[0]+h*.55+l[1]*2.1*(1-p.recht);return'M'+n(l[0]-h*.55)+' 18L'+l[0]+' '+n(y)+'L'+n(u)+' 18'}).join('');o.lichto=n(p.licht*(p.recht?.95:.62)*100)/100;
  return o}
function svg(st,titel){var o=teken(S[st]);return'<svg class="lakdoor" viewBox="0 0 '+B+' '+H+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+titel+'"><rect width="'+B+'" height="'+H+'" fill="#171714"/><path data-d="licht" d="'+o.licht+'" fill="none" stroke="#fff" stroke-width="3" opacity="'+o.lichto+'"/><rect y="'+LAK+'" width="'+B+'" height="'+(KLEUR-LAK)+'" fill="#A61420"/><rect y="'+KLEUR+'" width="'+B+'" height="'+(GROND-KLEUR)+'" fill="#8f8c85"/><rect y="'+GROND+'" width="'+B+'" height="'+(H-GROND)+'" fill="#3b3c3f"/><path data-d="coat" d="'+o.coat+'" fill="#EF5D07"/><path data-d="lak" d="'+o.lak+'" fill="#dfe5e4"/><g data-g="vuil" transform="translate(0 '+o.vuily+')" opacity="'+o.vuilo+'"><path d="'+o.vuil+'" fill="#7d684c"/></g><path data-d="water" d="'+o.water+'" fill="#5c7f8c" fill-opacity=".55" stroke="#dcecf1" stroke-width="3"/><path data-d="schijn" d="'+o.schijn+'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>'}
G.LAKDOOR={svg:svg,standen:S,
  /* zet een getekende doorsnede om van stand naar stand */
  maak:function(el,st,rustig){var nu=Object.assign({},S[st]),bezig=0;
    function zet(p){var o=teken(p);['licht','coat','lak','water','schijn'].forEach(function(k){el.querySelector('[data-d='+k+']').setAttribute('d',o[k])});el.querySelector('[data-d=licht]').setAttribute('opacity',o.lichto);var g=el.querySelector('[data-g=vuil]');g.setAttribute('transform','translate(0 '+o.vuily+')');g.setAttribute('opacity',o.vuilo)}
    return function(naar){var van=Object.assign({},nu),t0=0,id=++bezig,tot=S[naar];if(rustig){nu=Object.assign({},tot);zet(nu);return}
      requestAnimationFrame(function f(t){if(id!==bezig)return;if(!t0)t0=t;var u=Math.min(1,(t-t0)/520),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;for(var k in tot)nu[k]=van[k]+(tot[k]-van[k])*e;zet(nu);if(u<1)requestAnimationFrame(f)})}}};
})(typeof window!=='undefined'?window:globalThis);
