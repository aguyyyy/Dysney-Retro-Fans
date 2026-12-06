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
  VPT=t;lbInit();draw();
}
function playerHTML(){const v=vpHTML(C,playing?fl:null);return v?`<section>${v}</section>`:`<section><p>${esc(t('novid'))}</p></section>`}
function collectionHTML(){const it=ALL.filter(c=>c.id!==C.id&&c.cat===C.cat&&c.sub===C.sub&&c.kind!=='collection'),ad=isAdm(),vs=it.filter(c=>vpHTML(c,null)),ot=it.filter(c=>!vs.includes(c));
  const add=ad?`<p><a class="btn" href="admin.html?cat=${encodeURIComponent(C.cat)}&sub=${encodeURIComponent(C.sub)}">➕ ${esc(t('addhere'))}</a></p>`:'';
  const ed=c=>ad?` <span data-edit="${esc(c.id)}">✎</span>`:'';
  return`<section>${add}${vs.length?`<div class="vgrid">${vs.map(c=>`<div class="vitem"><h3>${esc(tr(c.title))}${ed(c)}</h3>${vpHTML(c,null)}</div>`).join('')}</div>`:''}<div class="grid small">${ot.map(c=>`<a class="mini" href="ver.html?id=${encodeURIComponent(c.id)}">${c.cover?`<img loading="lazy" src="${esc(c.cover)}" alt="">`:''}<span><b>${esc(tr(c.title))}</b></span><span>${flagsOf(c).map(k=>CONFIG.flags[k]).join(' ')}${ed(c)}</span></a>`).join('')||(vs.length?'':`<p>${esc(t('noitems'))}</p>`)}</div></section>`}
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
