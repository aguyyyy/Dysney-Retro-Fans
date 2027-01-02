/* Publicidad discreta (Adsterra): UN solo banner fijo abajo a la derecha, con botón para cerrar.
   Solo se usan los códigos de banner; no hay popunder, Social Bar ni enlaces que se abran al tocar la página.
   Para apagarla por completo: cambiá enabled:true por enabled:false. */
(function(){
const ADS={enabled:true,
  desktop:{w:300,h:250,key:'675137dbc5c3cbdc026e5248c65ddb7c',src:'https://bancadeltempoidea.org/22/675137dbc5c3cbdc026e5248c65ddb7c'},
  mobile:{w:320,h:50,key:'737267d2a824d02c30b43aef85f380ff',src:'https://bancadeltempoidea.org/22/737267d2a824d02c30b43aef85f380ff'}};
if(!ADS.enabled||/admin\.html/.test(location.pathname))return;
const KEY='drf_ad_closed';let closed=false;try{closed=sessionStorage.getItem(KEY)==='1'}catch(e){}
if(closed)return;
function show(){
  if(document.getElementById('adslot'))return;
  const a=matchMedia('(min-width:768px)').matches?ADS.desktop:ADS.mobile;
  const st=document.createElement('style');
  st.textContent='#adslot{position:fixed;right:10px;bottom:10px;z-index:30;background:#050a1ce6;border:1px solid #3b4a7a;border-radius:10px;padding:4px 4px 3px;box-shadow:0 4px 16px #0008}#adslot .adtop{display:flex;justify-content:space-between;align-items:center;font:.62rem/1 system-ui,sans-serif;color:#a9b4d6;padding:0 2px 3px}#adslot button{all:unset;cursor:pointer;color:#f2ecdc;font:700 .8rem/1 system-ui,sans-serif;padding:2px 6px;border-radius:6px}#adslot button:hover,#adslot button:focus-visible{background:#3b4a7a}#adslot iframe{display:block;border:0;background:transparent}@media print{#adslot{display:none}}';
  document.head.appendChild(st);
  const box=document.createElement('div');box.id='adslot';box.setAttribute('role','complementary');box.setAttribute('aria-label','Advertisement');
  box.innerHTML='<div class="adtop"><span>Advertisement</span><button type="button" aria-label="Close advertisement">✕</button></div>';
  const f=document.createElement('iframe');f.width=a.w;f.height=a.h;f.title='Advertisement';f.scrolling='no';f.referrerPolicy='strict-origin-when-cross-origin';
  /* Aislado: sin allow-same-origin el anuncio no comparte hilo ni datos con tu web (antes podía congelarla y leer el token del admin) */
  f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');f.loading='lazy';
  f.srcdoc='<!doctype html><html><body style="margin:0;background:transparent"><script>atOptions={"key":"'+a.key+'","format":"iframe","height":'+a.h+',"width":'+a.w+',"params":{}};<\/script><script data-cfasync="false" src="'+a.src+'"><\/script></body></html>';
  box.appendChild(f);
  box.querySelector('button').onclick=()=>{box.remove();try{sessionStorage.setItem(KEY,'1')}catch(e){}};
  document.body.appendChild(box);
}
/* Se carga cuando la página ya terminó de abrir, para no frenar nada */
const go=()=>setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(show,{timeout:4000}):show()),2500);
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
