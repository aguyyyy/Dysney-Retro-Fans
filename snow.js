/* Nieve cayendo: se activa sola en diciembre y enero. Botón ❄ para apagarla/encenderla.
   Probar fuera de temporada: abrir la página con ?nieve=1 al final de la URL. */
(function(){
  var KEY='dr_snow',get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},put=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  if(/theme-/.test(document.body.className))return;               // las páginas SPECIAL TV ya traen su propia decoración
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var m=new Date().getMonth(),season=(m===11||m===0)||/[?&]nieve=1/.test(location.search);
  if(!season)return;
  var on=get(KEY)!=='off',cv=document.createElement('canvas'),cx=cv.getContext('2d'),W=0,H=0,F=[],raf=0,dpr=Math.min(window.devicePixelRatio||1,2);
  cv.id='snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.min(80,Math.round(W*H/14000));while(F.length<n)F.push(mk(true));F.length=n}
  function mk(r){return{x:Math.random()*W,y:r?Math.random()*H:-8,r:Math.random()*2.6+.8,v:Math.random()*.9+.4,d:Math.random()*6.28,s:Math.random()*.02+.005}}
  function tick(){cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.75)';cx.shadowColor='rgba(255,255,255,.7)';cx.shadowBlur=4;
    for(var i=0;i<F.length;i++){var f=F[i];f.y+=f.v;f.d+=f.s;f.x+=Math.sin(f.d)*.5;
      if(f.y>H+8||f.x<-10||f.x>W+10){F[i]=mk(false);F[i].x=Math.random()*W;continue}
      cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
    raf=requestAnimationFrame(tick)}
  function start(){if(!raf){cv.style.display='';raf=requestAnimationFrame(tick)}}
  function stop(){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,W,H);cv.style.display='none'}
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){document.hidden?stop():(on&&start())});
  size();on?start():stop();
  var tools=document.querySelector('.tools');
  if(tools){var b=document.createElement('button');b.type='button';b.className='snowbtn';b.textContent='\u2744';b.setAttribute('aria-label','Nieve / Snow');b.setAttribute('aria-pressed',on);
    b.onclick=function(){on=!on;put(KEY,on?'on':'off');b.setAttribute('aria-pressed',on);on?start():stop()};tools.appendChild(b)}
})();
