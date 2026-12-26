/* Nieve cayendo (animada): se activa sola en diciembre y enero. Botón ❄ para apagarla/encenderla.
   Probar fuera de temporada: agregar ?nieve=1 al final de la URL. */
(function(){
  var KEY='dr_snow',get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},put=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  if(/theme-/.test(document.body.className))return;               // las páginas SPECIAL TV ya traen su propia decoración
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches&&!/[?&]nieve=1/.test(location.search))return;
  var m=new Date().getMonth(),season=(m===11||m===0)||/[?&]nieve=1/.test(location.search);
  if(!season)return;
  var on=get(KEY)!=='off',cv=document.createElement('canvas'),cx=cv.getContext('2d'),W=0,H=0,F=[],raf=0,last=0,dpr=Math.min(window.devicePixelRatio||1,2);
  cv.id='snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  function mk(top){var r=Math.random()*2.8+1;return{x:Math.random()*W,y:top?-10-Math.random()*H*.2:Math.random()*H,r:r,v:30+r*26+Math.random()*30,d:Math.random()*6.28,s:.6+Math.random()*1.2,a:8+Math.random()*18}}
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.min(70,Math.max(25,Math.round(W*H/20000)));while(F.length<n)F.push(mk(false));F.length=n}
  function tick(t){if(/theme-/.test(document.body.className)){raf=0;cx.clearRect(0,0,W,H);cv.style.display='none';return}
    if(document.querySelector('.vmedia iframe,.vmedia video')){raf=0;cx.clearRect(0,0,W,H);setTimeout(function(){on&&!document.hidden&&start()},1500);return}
    if(last&&t-last<33){raf=requestAnimationFrame(tick);return}
    var dt=Math.min(.05,(t-(last||t))/1000);last=t;cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.9)';
    for(var i=0;i<F.length;i++){var f=F[i];f.y+=f.v*dt;f.d+=f.s*dt;f.x+=Math.sin(f.d)*f.a*dt;
      if(f.y>H+10){F[i]=mk(true);continue}
      cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    raf=requestAnimationFrame(tick)}
  function start(){if(/theme-/.test(document.body.className))return;if(!raf){cv.style.display='';last=0;raf=requestAnimationFrame(tick)}}
  function stop(){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,W,H);cv.style.display='none'}
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){document.hidden?stop():(on&&start())});
  size();on?start():stop();
  var tools=document.querySelector('.tools');
  if(tools){var b=document.createElement('button');b.type='button';b.className='snowbtn';b.textContent='\u2744';b.setAttribute('aria-label','Nieve / Snow');b.setAttribute('aria-pressed',on);
    b.onclick=function(){on=!on;put(KEY,on?'on':'off');b.setAttribute('aria-pressed',on);on?start():stop()};tools.appendChild(b)}
})();
