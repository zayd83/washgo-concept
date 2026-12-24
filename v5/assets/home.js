(function(){
var W=window.WG,D=document,$=W.$;
/* ---------- fotoboek: de ruitenwisser haalt de volgende foto tevoorschijn ---------- */
var vak=D.getElementById('fotos'),im=$('img',vak),st=$('#strepen i'),naam=D.getElementById('boeknaam'),bij=D.getElementById('boekbij'),link=D.getElementById('boeklink'),nu=0,bezig=null,arm=D.createElement('div');arm.className='wisser';vak.appendChild(arm);
function laad(i){return W.laadFoto(im[(i+im.length)%im.length])}
function klaar(n){im.forEach(function(x,i){x.classList.toggle('op',i===n);x.classList.remove('nieuw')})}
function toon(n,veeg,richting){n=(n+im.length)%im.length;if(n===nu)return;nu=n;
  return laad(n).then(function(){if(nu!==n)return;if(bezig){bezig.forEach(function(a){a.cancel()});bezig=null}
    var wisselt=veeg&&!W.rustig&&im[n].animate,zeg=function(){if(nu!==n)return;st.forEach(function(s,i){s.classList.toggle('op',i===n)});naam.textContent=im[n].dataset.naam;bij.textContent=im[n].dataset.bij;link.href=im[n].dataset.href};
    if(wisselt){wis(n,richting);setTimeout(zeg,310)}else{klaar(n);zeg()}laad(n+1)})}
function wis(n,r){var w=vak.clientWidth,h=vak.clientHeight,px=w/2,py=h*1.06,L=Math.hypot(w,h)*1.3,k=[],a=[],N=20,hoek=Math.atan2(w/2,h*.06)*180/Math.PI+3,van=-hoek,tot=hoek;if(r<0){van=hoek;tot=-hoek}
  arm.classList.toggle('terug',r<0);
  for(var i=0;i<=N;i++){var t=i/N,e=.5-Math.cos(Math.PI*t)/2,g=van+(tot-van)*e,p=[px+'px '+py+'px'],m=5;for(var j=0;j<=m;j++){var q=(van+(g-van)*j/m)*Math.PI/180;p.push((px+Math.sin(q)*L).toFixed(1)+'px '+(py-Math.cos(q)*L).toFixed(1)+'px')}
    k.push({clipPath:'polygon('+p.join(',')+')',offset:t});a.push({transform:'rotate('+g.toFixed(2)+'deg)',opacity:Math.min(1,t*9,(1-t)*9),offset:t})}
  im[n].classList.add('nieuw');var o={duration:620,easing:'linear',fill:'both'},x=im[n].animate(k,o),y=arm.animate(a,o);bezig=[x,y];x.onfinish=function(){klaar(n);x.cancel();y.cancel();bezig=null}}
D.getElementById('volgende').addEventListener('click',function(){toon(nu+1,true,1)});
D.getElementById('vorige').addEventListener('click',function(){toon(nu-1,true,-1)});
var x0=null,n0=0,weg=false;
vak.addEventListener('pointerdown',function(e){if(e.button)return;x0=e.clientX;n0=nu;weg=false});
addEventListener('pointermove',function(e){if(x0===null)return;if(Math.abs(e.clientX-x0)>24&&!weg){weg=true;toon(n0+(e.clientX<x0?1:-1),true,e.clientX<x0?1:-1)}});
addEventListener('pointerup',function(){if(x0!==null&&!weg)toon(nu+1,true,1);x0=null});addEventListener('pointercancel',function(){x0=null});
D.getElementById('boek').addEventListener('keydown',function(e){if(e.key==='ArrowRight')toon(nu+1,true,1);else if(e.key==='ArrowLeft')toon(nu-1,true,-1)});
(D.readyState==='complete'?function(f){f()}:function(f){addEventListener('load',f)})(function(){setTimeout(function(){laad(1)},600)});

/* de prijzen in de opening: wijs je er een aan, dan veegt de foto mee */
var wacht;$('.snel a[data-foto]').forEach(function(a){a.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;clearTimeout(wacht);wacht=setTimeout(function(){var n=+a.dataset.foto;toon(n,true,n>nu?1:-1)},90)});a.addEventListener('pointerleave',function(){clearTimeout(wacht)})});

/* ---------- keuzehulp ---------- */
var B=D.querySelector('.merk').getAttribute('href').split('?')[0],f=D.getElementById('keuzeform'),vakA=D.getElementById('advies'),led=D.getElementById('keuzeled'),el=function(i){return D.getElementById(i)};
/* vraag: [titel, soort, [ [waarde, label, wat het verandert] ]] */
var K={
 handwas:{d:'handwas',meer:['handwas-interieur/','Wat zit erin?'],waarom:'Voor een auto die gewoon vies is, is dit genoeg. Buiten met de hand, binnen gestofzuigd en ramen en dashboard schoon.',inhoud:['Buiten met de hand gewassen en gedroogd','Binnen gestofzuigd','Ramen en dashboard schoon'],let:'Vlekken in de bekleding en krasjes in de lak gaan hier niet mee weg.',
   vraag:['Is er nog iets?','checkbox',[['wax','Wax en zwarte banden',{d:'plus'}],['vlek','Eén stoel met een vlek',{extra:'stoel'}],['haar','Dierenharen',{extra:'haar'}],['vlekken','Meer plekken vies',{d:'interieur'}],['niks','Nee, dit is genoeg',null]]]},
 interieur:{d:'interieur',meer:['handwas-interieur/?beurt=interieur#pakketten','Vergelijk de beurten'],waarom:'Hier maken we ook de bekleding diep schoon. Dat is wat je nodig hebt bij vlekken en een auto waarin geleefd is. Vastzittende haren rekenen we apart.',inhoud:['De hele handwas','Stoelen, bank, vloer en dashboard grondig schoon','Bekleding diep gereinigd'],let:'Bekleding kan na afloop nog licht vochtig zijn. ',
   vraag:['Zit er iets lastigs in?','checkbox',[['eenstoel','Het is één vlek op één stoel',{extra:'stoel',klein:true}],['haar','Dierenharen',{extra:'haar'}],['geur','Rook of andere lucht',{let:'er zit een lucht in',extra:'ozon'}],['leer','Leren stoelen',{extra:'leer'}]]]},
 polijsten:{d:'polijsten',meer:['polijsten/','Alles over polijsten'],waarom:'Fijne krasjes zitten in de bovenste laag van je lak. Met polijsten gaan de meeste eruit.',inhoud:['Lak eerst bekijken, dan pas een prijs','Machinaal polijsten','Daarna wax als bescherming'],let:'Een kras die je met je nagel voelt wordt minder zichtbaar, maar verdwijnt niet.',
   vraag:['Voel je de kras met je nagel?','radio',[['nee','Nee',{hint:'Mooi, dan zitten ze in de bovenste laag. Daar is polijsten voor.'}],['ja','Ja',{let:'er zit een kras in die ik met mijn nagel voel',foto:true,tekst:'Voel je hem met je nagel, dan zit hij dieper. Polijsten maakt hem minder zichtbaar. Stuur eerst een foto, dan weet je of het de moeite waard is.'}],['weetniet','Weet ik niet',{foto:true,tekst:'Geen probleem. Stuur een foto, het liefst schuin tegen het licht in. Dan zeggen wij of polijsten zin heeft.'}]]]},
 coating:{d:'coating',meer:['keramische-coating/','Zo werkt een coating'],waarom:'Een coating houdt je lak langer mooi en maakt wassen makkelijker. We polijsten eerst, want de laag houdt vast wat eronder zit.',inhoud:['Lak voorbereiden en polijsten','Keramische coating aanbrengen','Uitleg over wassen daarna'],let:'Het helpt niet tegen steenslag en maakt je auto niet krasvrij.',
   vraag:['Hoe lang houd je deze auto nog?','radio',[['lang','Twee jaar of langer',null],['tussen','Eén tot twee jaar',{tekst:'Dat is ongeveer zo lang als de laag blijft zitten. Het kan, maar polijsten met wax is dan vaak genoeg.'}],['kort','Korter dan een jaar',{d:'plus',tekst:'Dan verdien je een coating niet terug. Een handwas met wax geeft je auto nu glans en bescherming, voor een klein deel van het geld.'}],['weetniet','Weet ik niet',null]]]},
 advies:{d:'advies',meer:['contact/','Stel je vraag'],waarom:'Stuur drie foto’s via WhatsApp: een van de hele auto, een van de lak schuin tegen het licht in, en een van binnen. Dan zeggen wij wat nodig is, en wat niet.',inhoud:['Kost niets','Je zit nergens aan vast'],let:'Samen kijken bij ons voor de deur kan ook. App even wanneer je komt, dan heeft er iemand tijd.',vraag:null}
};
var nuK=null;
function stand(){
  var w=f.querySelector('[name=wens]:checked');if(!w)return;var k=K[w.value],eerst=nuK!==w.value;nuK=w.value;
  if(eerst){var v=el('a-vraag');v.hidden=!k.vraag;v.querySelector('div').innerHTML='';if(k.vraag){v.querySelector('legend').textContent=k.vraag[0];v.querySelector('div').innerHTML=k.vraag[2].map(function(a){return'<label><input type="'+k.vraag[1]+'" name="extra" value="'+a[0]+'"><span>'+a[1]+'</span></label>'}).join('')}}
  var gek=$('[name=extra]:checked',f).map(function(i){return k.vraag[2].find(function(a){return a[0]===i.value})[2]}).filter(Boolean),d=k.d,let_=[],ex=[],tekst='',hint='',foto=false,extraregel=[];
  gek.forEach(function(g){if(g.d&&d!=='interieur')d=g.d;if(g.let)let_.push(g.let);if(g.extra)ex.push(W.extra.find(function(x){return x.id===g.extra}));if(g.tekst)tekst=g.tekst;if(g.foto)foto=true;if(g.hint)hint=g.hint;if(g.klein)d='handwas'});
  /* wax kiezen en toch grondig interieur nodig: de wax niet kwijtraken */
  if(d==='interieur'&&f.querySelector('[name=extra][value=wax]:checked')){let_.push('ik wil ook graag wax op de lak');extraregel.push('Wax op de lak erbij, prijs hoor je vooraf')}
  if(d==='handwas'&&ex.length&&!tekst)tekst='Een gewone handwas, plus alleen de plekken die jij aanwijst. Dat scheelt een hele interieurbeurt.';
  if(d==='interieur')ex=ex.filter(function(x){return x.id!=='stoel'}); /* zit er al in */
  var dn=W.diensten[d],bron=d===k.d?k:d==='plus'?{inhoud:['De hele handwas','Meer tijd voor je interieur','Wax op de lak en zwarte banden'],let:'Vlekken in de bekleding gaan hier niet mee weg.',waarom:'Dit is de handwas, met wax op de lak en meer tijd binnen.',meer:['handwas-interieur/?beurt=plus#pakketten','Vergelijk de beurten']}:d==='handwas'?K.handwas:K.interieur;
  el('a-koos').textContent=w.parentNode.querySelector('b').textContent;
  el('a-naam').textContent=dn.naam;el('a-waarom').textContent=tekst||bron.waarom;
  el('a-inhoud').innerHTML=bron.inhoud.concat(ex.map(function(x){return x.naam+' erbij, '+(x.prijs==null?'prijs na een foto':W.euro(x.prijs)+(x.per&&x.id!=='stoel'?' per '+x.per:''))})).concat(extraregel).map(function(x){return'<li>'+x+'</li>'}).join('');
  el('a-let').textContent=ex.some(function(x){return x.id==='stoel'})?'Andere vlekken in de bekleding en krasjes in de lak gaan hier niet mee weg.':hint||bron.let;
  var bas=dn.prijs&&dn.prijs[W.type],som=bas==null?null:ex.reduce(function(a,x){return a+(x.prijs||0)},bas),haren=ex.some(function(x){return x.prijs==null}),geld=d==='advies'?'':som==null?'op aanvraag':'v.a. '+W.euro(som)+(haren?' + haren':'');
  led.zet(ex.length&&som!=null?dn.kort+' +'+ex.length:dn.kort,d==='advies'?W.telefoonTekst:geld);el('a-prijs').textContent=geld;
  /* eerst een foto: dan is polijsten nog geen advies */
  if(foto&&d==='polijsten'){el('a-naam').textContent='Eerst een foto';el('a-prijs').textContent='';el('a-inhoud').innerHTML='<li>Kost niets</li><li>Je hoort of polijsten zin heeft</li>'+(som==null?'':'<li>Polijsten begint bij '+W.euro(som)+'</li>')}
  var lak=d==='polijsten'||d==='coating',o={dienst:d,type:W.type,extra:ex,let:let_.join(' en '),vorm:foto&&d==='polijsten'?'foto':lak?'kijk':undefined},doe=el('a-doe'),meer=el('a-meer'),plan=ex.some(function(x){return x.plannen}),binnen=d==='handwas'&&!plan&&!W.vraagEerst();
  doe.textContent=binnen?(W.soort==='morgen'?'Route voor morgen':'Route starten'):d==='advies'||o.vorm==='foto'?'Stuur foto’s via WhatsApp':lak?'Laat je lak bekijken':d==='handwas'&&!plan?(W.soort==='laat'?'Vraag of het nog lukt':'Vraag of we open zijn'):'Vraag een afspraak aan';doe.href=binnen?W.route:W.wa(ex.length&&som!=null?W.bericht(o).replace(/( (?:Wanneer|Kan ik|Is het|Lukt|Zijn)[^?]*\?)$/,' Op de site kom ik uit op v.a. '+W.euro(som)+(haren?', zonder de haren':'')+'.$1').replace(/\u202f/g,' '):W.bericht(o));doe.target='_blank';doe.rel='noopener';
  var mee=/handwas|plus|interieur/.test(d)&&ex.length;meer.textContent=mee?'Bekijk je lijst':bron.meer[1];meer.href=B+(mee?'handwas-interieur/?beurt='+d+'&extra='+ex.map(function(x){return x.id}).join(',')+'#samenstellen':bron.meer[0]);
  el('a-voet').textContent=(d==='advies'?'':W.diensten[d].prijs[W.type]==null?'Hoe lang het duurt hoor je bij de prijs. ':ex.length?'Duurt langer dan '+W.tijd(d,W.type)+', hoe lang precies hoor je vooraf. ':'Duurt '+W.tijd(d,W.type)+'. ')+(binnen?'Geen afspraak nodig.':o.vorm==='foto'?'Opent WhatsApp met je vraag erin. Je zit nergens aan vast.':'Opent WhatsApp met je vraag erin. Het is pas een afspraak als wij hem bevestigen.');
  W.gekozen=o;W.losse();
  if(vakA.hidden){vakA.hidden=false}
}
f.addEventListener('change',function(e){
  if(e.target.name==='extra'&&e.target.value==='niks')$('[name=extra]',f).forEach(function(i){if(i!==e.target)i.checked=false});
  else if(e.target.name==='extra'&&e.target.type==='checkbox'){var n=f.querySelector('[name=extra][value=niks]');if(n)n.checked=false}
  stand();
  if(e.target.name==='wens'){var r=vakA.getBoundingClientRect();if(r.top>innerHeight*.72||r.top<60)scrollTo({top:scrollY+r.top-innerHeight*.34,behavior:W.rustig?'auto':'smooth'})}
});
D.addEventListener('type',stand);D.addEventListener('moment',stand);
f.addEventListener('submit',function(e){e.preventDefault()});
stand();addEventListener('pageshow',function(){setTimeout(stand,0)});
})();
