/* Nieve liviana: solo diciembre y enero. Se apaga sola al reproducir un video (para que no se trabe).
   Botón ❄ para apagarla/encenderla. Probar fuera de temporada: ?nieve=1 al final de la URL. */
(function(){
  var KEY='dr_snow',get=function(k){try{return localStorage.getItem(k)}catch(e){return null}},put=function(k,v){try{localStorage.setItem(k,v)}catch(e){}};
  if(/theme-/.test(document.body.className))return;               // las páginas SPECIAL TV ya traen su propia decoración
  var force=/[?&]nieve=1/.test(location.search);
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches&&!force)return;
  var m=new Date().getMonth();if(!((m===11||m===0)||force))return;
  var on=get(KEY)!=='off',cv=document.createElement('canvas'),cx=cv.getContext('2d',{alpha:true}),W=0,H=0,F=[],raf=0,last=0,dpr=1;
  cv.id='snow';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
  var playing=function(){return document.body.classList.contains('vplaying')};
  function mk(top){var r=Math.random()*2.4+1;return{x:Math.random()*W,y:top?-8:Math.random()*H,r:r,v:35+r*24+Math.random()*25,d:Math.random()*6.28,s:.6+Math.random()*1.1,a:8+Math.random()*14}}
  function size(){W=innerWidth;H=innerHeight;cv.width=W;cv.height=H;var n=Math.min(70,Math.max(35,Math.round(W*H/16000)));while(F.length<n)F.push(mk(false));F.length=n}
  function tick(t){raf=requestAnimationFrame(tick);if(t-last<33)return;var dt=Math.min(.08,(t-(last||t))/1000);last=t;cx.clearRect(0,0,W,H);cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();
    for(var i=0;i<F.length;i++){var f=F[i];f.y+=f.v*dt;f.d+=f.s*dt;f.x+=Math.sin(f.d)*f.a*dt;if(f.y>H+8){F[i]=mk(true);continue}cx.moveTo(f.x+f.r,f.y);cx.arc(f.x,f.y,f.r,0,6.283)}
    cx.fill()}                                                    // un solo trazo para todos los copos, sin sombras
  function start(){if(!raf&&!playing()){cv.style.display='';last=0;raf=requestAnimationFrame(tick)}}
  function stop(){cancelAnimationFrame(raf);raf=0;cx.clearRect(0,0,W,H);cv.style.display='none'}
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',function(){document.hidden?stop():(on&&start())});
  // al tocar play (o cualquier bandera/video): se frena toda la decoración animada
  document.addEventListener('click',function(e){var n=e.target&&e.target.closest&&e.target.closest('[data-vf],.vp,.vend');if(n){document.body.classList.add('vplaying');stop()}},true);
  size();on?start():stop();
  var tools=document.querySelector('.tools');
  if(tools){var b=document.createElement('button');b.type='button';b.className='snowbtn';b.textContent='\u2744';b.setAttribute('aria-label','Nieve / Snow');b.setAttribute('aria-pressed',on);
    b.onclick=function(){on=!on;put(KEY,on?'on':'off');b.setAttribute('aria-pressed',on);on?start():stop()};tools.appendChild(b)}
})();
