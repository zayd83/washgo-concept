// Richting B: de lakdoorsnede en de tijdwijzer
(function(){
  var rustig=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS='http://www.w3.org/2000/svg';
  var blank=document.getElementById('blank'),coat=document.getElementById('coat'),vuil=document.getElementById('vuil'),licht=document.getElementById('licht'),drup=document.getElementById('drup'),tBlank=document.getElementById('t-blank'),tCoat=document.getElementById('t-coat');
  if(blank){
    var KR=[[90,20,17],[170,12,10],[238,26,21],[330,16,13],[402,22,18],[470,10,9],[548,24,19],[640,14,12],[705,20,16],[770,12,10]];
    // vuilkorrels
    var korrels=[];for(var i=0;i<16;i++){var c=document.createElementNS(NS,'circle');var x=30+i*48+(i%3)*9;c.setAttribute('cx',x);c.setAttribute('r',2.4+(i%4));c.setAttribute('fill','#6d5a48');vuil.appendChild(c);korrels.push(c)}
    var S=[{top:200,k:1,coat:0,vuil:1,drup:0,str:0},{top:208,k:0,coat:0,vuil:0,drup:0,str:1},{top:208,k:0,coat:11,vuil:0,drup:1,str:1}];
    var cur={top:200,k:1,coat:0,vuil:1,drup:0,str:0},doel=S[0],anim=null;
    function y(x,st){var d=0;KR.forEach(function(s){var v=s[2]*(1-Math.abs(x-s[0])/s[1]);if(v>d)d=v});return st.top+d*st.k}
    function teken(st){
      var p='M0,262 L0,'+y(0,st).toFixed(1);for(var x=4;x<=800;x+=4)p+=' L'+x+','+y(x,st).toFixed(1);p+=' L800,262 Z';blank.setAttribute('d',p);
      var ct=st.top-st.coat;coat.setAttribute('d','M0,'+st.top+' L0,'+ct.toFixed(1)+' L800,'+ct.toFixed(1)+' L800,'+st.top+' Z');coat.setAttribute('opacity',Math.min(1,st.coat/6).toFixed(2));
      korrels.forEach(function(c,i){c.setAttribute('cy',(y(+c.getAttribute('cx'),st)-3).toFixed(1));c.setAttribute('opacity',st.vuil.toFixed(2))});
      drup.setAttribute('opacity',st.drup.toFixed(2));drup.setAttribute('transform','translate(0,'+(ct-30).toFixed(1)+') scale(1,'+(0.6+0.4*st.drup).toFixed(2)+')');drup.style.transformOrigin='560px 30px';
      tBlank.setAttribute('y',(st.top+30).toFixed(1));tCoat.setAttribute('y',(ct-12).toFixed(1));tCoat.setAttribute('opacity',Math.min(1,st.coat/8).toFixed(2));
      // licht: invallend en weerkaatst; verstrooid bij krassen, recht bij glans
      var hx=330,hy=y(hx,st)-(st.coat||0);
      var lijnen=['M150,40 L'+hx+','+hy.toFixed(1)];
      var s=st.str;
      lijnen.push('M'+hx+','+hy.toFixed(1)+' L'+(hx+180)+','+(40+0).toFixed(1));
      if(s<.99){[[-60,30],[40,70],[120,120]].forEach(function(o){lijnen.push('M'+hx+','+hy.toFixed(1)+' L'+(hx+o[0]*(1-s)+180*s).toFixed(1)+','+(40+o[1]*(1-s)).toFixed(1))})}
      licht.innerHTML=lijnen.map(function(d,i){return '<path d="'+d+'" opacity="'+(i===0?1:i===1?(0.35+0.65*s).toFixed(2):(0.8*(1-s)).toFixed(2))+'"'+(i===0?' stroke-dasharray="6 7"':'')+'/>'}).join('');
    }
    function naar(i){
      doel=S[i];if(rustig){cur=Object.assign({},doel);teken(cur);return}
      var van=Object.assign({},cur),t0=performance.now(),D=750;cancelAnimationFrame(anim);
      (function stap(n){var t=Math.min(1,(n-t0)/D),e=1-Math.pow(1-t,3);for(var k in doel)cur[k]=van[k]+(doel[k]-van[k])*e;teken(cur);if(t<1)anim=requestAnimationFrame(stap)})(t0);
    }
    // op een smal scherm zoomen we in op het midden van de doorsnede
    var svg=blank.ownerSVGElement,teksten=svg.querySelectorAll('text');
    function pas(){var smal=innerWidth<600;svg.setAttribute('viewBox',smal?'170 0 470 420':'0 0 800 420');teksten.forEach(function(t){t.setAttribute('x',smal?184:16)})}
    pas();addEventListener('resize',pas);
    teken(cur);
    var knoppen=document.querySelectorAll('.lak-knoppen button'),uitleg=document.querySelectorAll('.uitleg');
    knoppen.forEach(function(b){b.addEventListener('click',function(){var i=+b.dataset.s;knoppen.forEach(function(x){x.setAttribute('aria-selected',x===b)});uitleg.forEach(function(u){u.hidden=+u.dataset.s!==i});naar(i)})});
    // pijltjestoetsen tussen de tabs
    document.querySelector('.lak-knoppen').addEventListener('keydown',function(e){if(e.key!=='ArrowDown'&&e.key!=='ArrowUp'&&e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;e.preventDefault();var a=[].indexOf.call(knoppen,document.activeElement);if(a<0)return;var n=(a+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:2))%3;knoppen[n].focus();knoppen[n].click()});
  }
  // tijdwijzer
  var keuze=document.querySelectorAll('.wijzer-keuze button'),min=document.getElementById('wijzer-min'),tekst=document.getElementById('wijzer-tekst'),boog=document.querySelector('.klok-boog');
  keuze.forEach(function(b){b.addEventListener('click',function(){
    keuze.forEach(function(x){x.setAttribute('aria-checked',x===b)});
    var t=+b.dataset.t;min.textContent=t;boog.setAttribute('stroke-dasharray',(t/60*100*0.6).toFixed(1)+' 100');boog.setAttribute('stroke',t>45?'#EF5D07':'#A61420');
    tekst.innerHTML=t>45?'<b>Meer werk, dan meer prijs.</b> Dat zeggen we je als we je auto zien, voordat we beginnen.':'<b>Je betaalt de vanaf-prijs.</b> Een normale wasbeurt, binnen en buiten.';
  })});
  if(boog)boog.setAttribute('stroke-dasharray',(45/60*100*0.6).toFixed(1)+' 100');
})();
