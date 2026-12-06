const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const P=new URLSearchParams(location.search),ID=P.get('id');
let UI={},C=null,ALL=[],lang=get('dr_lang')||'en',mode=get('dr_mode')||'normal',fl=P.get('f'),playing=!!P.get('f'),likes={},pages=[],cur=0,Z=1,X=0,Y=0;
try{likes=JSON.parse(get('dr_likes')||'{}')}catch(e){}
const t=k=>(UI[lang]&&UI[lang][k])||k,tr=o=>(o&&(o[lang]||o.en||o.es))||'';
const isAdm=()=>{try{return sessionStorage.getItem('dr_admin')==='1'}catch(e){return false}};
const ld=async f=>(await fetch(f+'?t='+Date.now(),{cache:'no-store'})).json();
async function init(){
  try{UI=await ld('i18n.json');const J=await ld('content.json');if(J.subs)CONFIG.subs=J.subs;ALL=J.cards;C=ALL.find(c=>c.id===ID)}catch(e){}
  $$('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;put('dr_lang',lang);draw()});
  $$('#modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;put('dr_mode',mode);draw()});
  lbInit();draw();
}
const AL='allow="autoplay; fullscreen; picture-in-picture"';
function vfail(v){const u=v.getAttribute('src')||'';const p=v.parentNode;
  p.innerHTML=`<iframe src="${esc(u)}" ${AL} allowfullscreen title="video"></iframe><p class="vfail">${esc(t('fail'))} <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(t('openorig'))}</a></p>`}
function embedURL(u,auto){u=unwrap(u);let m;
  if(m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))return`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0${auto?'&autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(u))return`<iframe src="https://player.vimeo.com/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/(?:dailymotion\.com\/video\/|dai\.ly\/)(\w+)/.exec(u))return`<iframe src="https://www.dailymotion.com/embed/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/drive\.google\.com\/file\/d\/([\w-]+)/.exec(u))return`<iframe src="https://drive.google.com/file/d/${m[1]}/preview" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/archive\.org\/(?:details|embed)\/([^\/?#]+)/.exec(u))return`<iframe src="https://archive.org/embed/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/streamable\.com\/(?:e\/)?(\w+)/.exec(u))return`<iframe src="https://streamable.com/e/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(/facebook\.com\/(?:watch|.+\/videos\/|reel\/)|fb\.watch\//i.test(u))return`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false${auto?'&autoplay=true':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(/dropbox\.com\//i.test(u))u=u.replace(/[?&]dl=0/,'').replace(/(\?|&)raw=1/,'')+(u.includes('?')?'&':'?')+'raw=1';
  /* Cualquier otra URL: se intenta como archivo de video directo; si no se puede, se prueba como página incrustada y se ofrece abrir el enlace */
  return`<video src="${esc(u)}" controls playsinline ${auto?'autoplay':''} onerror="vfail(this)"></video>`}
function playerHTML(){const ks=Object.keys(CONFIG.flags).filter(k=>C.videos&&C.videos[k]);
  if(!ks.length)return`<section><p>${esc(t('novid'))}</p></section>`;
  const btns=ks.map(k=>`<button data-f="${k}" class="pb ${playing&&k===fl?'on':''}" aria-label="${esc(t('fl_'+k))}">${flagEl(k)}<span>${esc(t('fl_'+k))}</span><b>▶</b></button>`).join('');
  if(playing&&ks.includes(fl))return`<section><div class="player">${embedURL(C.videos[fl],true)}</div><div class="flags" style="margin-top:.9rem">${btns}</div></section>`;
  return`<section><div class="poster"${C.cover?` style="background-image:url('${esc(C.cover)}')"`:''}><p>${esc(t('pick'))}</p><div class="flags">${btns}</div></div></section>`}
function collectionHTML(){const it=ALL.filter(c=>c.id!==C.id&&c.cat===C.cat&&c.sub===C.sub&&c.kind!=='collection'),ad=isAdm();
  const add=ad?`<p><a class="btn" href="admin.html?cat=${encodeURIComponent(C.cat)}&sub=${encodeURIComponent(C.sub)}">➕ ${esc(t('addhere'))}</a></p>`:'';
  return`<section>${add}<div class="grid small">${it.map(c=>`<a class="mini" href="ver.html?id=${encodeURIComponent(c.id)}">${c.cover?`<img loading="lazy" src="${esc(c.cover)}" alt="">`:''}<span><b>${esc(tr(c.title))}</b></span><span>${flagsOf(c).map(k=>CONFIG.flags[k]).join(' ')}${ad?` · <span data-edit="${esc(c.id)}">✎</span>`:''}</span></a>`).join('')||`<p>${esc(t('noitems'))}</p>`}</div></section>`}
function endBlock(){const u=encodeURIComponent(location.href.split('#')[0]),x=encodeURIComponent(tr(C.title)+' | Dysney Retro Fans');
  return`<div class="end"><div class="share"><button class="like ${likes[C.id]?'on':''}" id="likeBtn">♥ ${esc(t('like'))}</button><span>${esc(t('share'))}:</span>
  <a class="btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${u}&text=${x}">X</a>
  <a class="btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${u}">Facebook</a>
  <a class="btn" target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${u}&title=${x}">Reddit</a></div><div id="comments"></div></div>`}
function comments(){const g=CONFIG.giscus,box=$('#comments');
  if(!g||!g.repoId){box.innerHTML=`<p class="hint">${esc(t('nocom'))}</p>`;return}
  const s=document.createElement('script');s.src='https://giscus.app/client.js';s.async=true;s.crossOrigin='anonymous';
  Object.entries({repo:g.repo,'repo-id':g.repoId,category:g.category,'category-id':g.categoryId,mapping:'specific',term:C.id,'reactions-enabled':'1','input-position':'top',theme:'dark',lang:lang==='es'?'es':'en'}).forEach(([k,v])=>s.setAttribute('data-'+k,v));box.appendChild(s)}
function draw(){const A=$('#app');document.documentElement.lang=lang;
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#back').textContent=t('back');
  $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
  if(!C){A.innerHTML=`<section><p>${esc(t('nf'))}</p></section>`;$('#modes').hidden=true;return}
  document.title=tr(C.title)+' | Dysney Retro Fans';$('#ttl').textContent=tr(C.title);
  const m=[C.year,C.sub?subName(C.cat,C.sub,lang):'',C.origin,C.characters,(C.tags||[]).join(', ')].filter(Boolean).join(' · '),rd=C.kind==='read',vd=C.kind==='video';pages=C.pages||[];
  $('#modes').hidden=!rd;$$('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  const info=`<section class="info">${C.cover&&!vd?`<img src="${esc(C.cover)}" alt="${esc(tr(C.title))}">`:''}<div><h1>${esc(tr(C.title))}</h1><p>${flagsOf(C).map(k=>CONFIG.flags[k]).join(' ')}</p>${m?`<p class="meta">${esc(m)}</p>`:''}<p>${esc(tr(C.desc))}</p></div></section>`;
  let body;
  if(vd)body=playerHTML();
  else if(C.kind==='collection')body=collectionHTML();
  else if(mode==='web')body=`<div class="webtoon">${pages.map((p,i)=>`<img loading="lazy" src="${esc(p)}" alt="${i+1}">`).join('')}</div>`;
  else body=`<section><div class="pages">${pages.map((p,i)=>`<img loading="lazy" data-n="${i}" src="${esc(p)}" alt="${i+1}">`).join('')}</div></section>`;
  A.innerHTML=info+(vd||C.kind==='collection'?body+(vd?endBlock():''):body+endBlock());
  $$('.pages img').forEach(i=>i.onclick=()=>openLB(+i.dataset.n));
  $$('.flags button').forEach(b=>b.onclick=()=>{fl=b.dataset.f;playing=true;draw()});
  $$('[data-edit]').forEach(s=>s.onclick=e=>{e.preventDefault();location.href='admin.html?edit='+encodeURIComponent(s.dataset.edit)});
  const lb2=$('#likeBtn');if(lb2)lb2.onclick=e=>{likes[C.id]=!likes[C.id];put('dr_likes',JSON.stringify(likes));e.target.classList.toggle('on',likes[C.id])};
  if($('#comments'))comments();
}
/* Visor a pantalla completa */
const lb=$('#lb'),im=$('#lbImg'),apply=()=>im.style.transform=`translate(-50%,-50%) translate(${X}px,${Y}px) scale(${Z})`;
function show(i){if(!pages.length)return;cur=(i+pages.length)%pages.length;Z=1;X=Y=0;im.src=pages[cur];apply();$('#lbCount').textContent=`${cur+1} / ${pages.length}`}
const openLB=i=>{lb.classList.add('on');document.body.style.overflow='hidden';show(i)},closeLB=()=>{lb.classList.remove('on');document.body.style.overflow=''};
const zoom=f=>{Z=Math.min(6,Math.max(1,Z*f));if(Z===1)X=Y=0;apply()};
function lbInit(){
  $('#lbX').onclick=closeLB;$('#lbPrev').onclick=()=>show(cur-1);$('#lbNext').onclick=()=>show(cur+1);$('#lbIn').onclick=()=>zoom(1.3);$('#lbOut').onclick=()=>zoom(1/1.3);
  lb.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)},{passive:false});
  let d=null;
  lb.addEventListener('pointerdown',e=>{if(e.target.closest('.lbbar'))return;d={x:e.clientX,y:e.clientY,ox:X,oy:Y,m:false};lb.setPointerCapture(e.pointerId)});
  lb.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>6)d.m=true;if(d.m&&Z>1){X=d.ox+dx;Y=d.oy+dy;apply()}});
  lb.addEventListener('pointerup',e=>{if(!d)return;if(!d.m)show(e.clientX<innerWidth/2?cur-1:cur+1);d=null});
  addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;const k={ArrowRight:()=>show(cur+1),ArrowLeft:()=>show(cur-1),Escape:closeLB,'+':()=>zoom(1.3),'=':()=>zoom(1.3),'-':()=>zoom(1/1.3)}[e.key];if(k)k()});
}
init();
