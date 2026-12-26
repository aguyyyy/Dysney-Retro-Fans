const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const P=new URLSearchParams(location.search);let ID=P.get('id');
let UI={},C=null,ALL=[],lang=get('dr_lang')||'en',mode=get('dr_mode')||'normal',fl=P.get('f'),playing=!!P.get('f'),likes={},pages=[],cur=0,Z=1,X=0,Y=0;
try{likes=JSON.parse(get('dr_likes')||'{}')}catch(e){}
const t=k=>(UI[lang]&&UI[lang][k])||k,tr=o=>(o&&(o[lang]||o.en||o.es))||'';
const isAdm=()=>{try{return sessionStorage.getItem('dr_admin')==='1'}catch(e){return false}};
const ld=async f=>(await fetch(f+'?t='+Date.now(),{cache:'no-store'})).json();
async function init(){
  try{UI=await ld('i18n.json');const J=await ld('content.json');if(J.subs)CONFIG.subs=fixSubs(J.subs);ALL=J.cards;const k=ID||location.pathname.replace(/^\/|\/$/g,'');C=ALL.find(c=>c.id===k)||ALL.find(c=>slugOf(c,ALL)===k);if(C){ID=C.id;const s=PRETTY&&slugOf(C,ALL);if(s)history.replaceState(null,'','/'+s+(P.get('f')?'?f='+P.get('f'):location.search.includes('preview')?'?preview':'')+location.hash)}}catch(e){}
  $$('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;put('dr_lang',lang);draw()});
  $$('#modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;put('dr_mode',mode);draw()});
  VPT=t;lbInit();draw();
}
const kidsOf=()=>{const b=baseKids();return[...b,...ALL.filter(x=>x.id!==C.id&&extraOf(x).includes('col:'+C.id)&&!b.includes(x))]};
const baseKids=()=>{if(C.decade){const own=ALL.filter(x=>x.parent===C.id),mv=ALL.filter(x=>x.kind!=='collection'&&((x.cat==='movies'&&decadeOf(x)===C.sub)||extraOf(x).some(k=>k==='movies:'+C.sub||(k==='movies:'&&decadeOf(x)===C.sub)))&&!own.includes(x)&&!own.some(o=>o.id===x.parent));return[...own,...mv]}const k=ALL.filter(x=>x.parent===C.id);return k.length||!C.sub?k:ALL.filter(c=>c.id!==C.id&&((!c.parent&&c.cat===C.cat&&c.sub===C.sub)||extraOf(c).includes(C.cat+':'+C.sub))&&c.kind!=='collection')};
const FBRE=/^https?:\/\/(?:[\w-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i;
const srcLink=o=>{if(o.link)return o.link;for(const u of Object.values(o.videos||{})){if(!FBRE.test(u))continue;try{const x=new URL(u);if(/\/plugins\//.test(x.pathname)&&x.searchParams.get('href'))return x.searchParams.get('href')}catch(e){}return u}return''};
const srcBtn=o=>{const u=srcLink(o);return u?`<p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t('source'))} ↗</a></p>`:''};
const PREV=isAdm()&&/[?&]preview\b/.test(location.search);
const inSoon=c=>{for(let n=0;c&&n<8;n++,c=ALL.find(x=>x.id===c.parent))if(c.soon)return true;return false};
const themeOf=c=>{for(let n=0;c&&n<6;n++,c=ALL.find(x=>x.id===c.parent))if(c.theme)return c.theme;return''};
const TEMO={valentine:'💘 💌 💘',halloween:'🎃 🦇 👻',xmas:'🎄 ❄️ 🎁',xmas80:'🎄 ✨ 📼',xmas90:'🎁 🎄 📺',xmas00:'❄️ 🎄 💿',xmas10:'⭐ 🎄 🎁',xmas20:'✨ 🎄 🕯️'};
function crumbs(){const ch=[];for(let c=ALL.find(x=>x.id===C.parent),n=0;c&&n<6;c=ALL.find(x=>x.id===c.parent),n++)ch.unshift(c);
  const root=C.cat==='specialtv'?`<a href="index.html#special">${esc(t('c_specialtv'))}</a>`:'';
  const p=[root,...ch.map(c=>`<a href="${esc(urlOf(c,ALL))}">${esc(tr(c.title))}</a>`)].filter(Boolean);
  return p.length?`<nav class="crumbs${C.kind==='video'?' wide':''}">${p.join(' › ')}</nav>`:''}
async function mvKid(id,dir,del){if(!GH.ready())return alert(t('needgh'));const k=kidsOf(),i=k.findIndex(x=>x.id===id),j=i+dir;
  if(!del&&(j<0||j>=k.length))return;if(del&&!confirm(t('sure')+'?'))return;const b=!del&&k[j].id;
  try{const db=await GH.mutate(db=>{const A=db.cards;if(del)db.cards=A.filter(c=>c.id!==id);else{const x=A.findIndex(c=>c.id===id),y=A.findIndex(c=>c.id===b);[A[x],A[y]]=[A[y],A[x]]}},del?'Borrar entrada':'Reordenar');ALL=db.cards;C=ALL.find(c=>c.id===ID);draw()}catch(x){alert('Error: '+x.message)}}
function collectionHTML(){const ad=isAdm(),it=kidsOf();
  const add='';
  const ctl=c=>'';
  return`<section>${add}<div class="grid small">${it.map(c=>c.soon&&!PREV?`<div class="kid"><div class="mini soon${c.kind==='collection'?' col':''}"><div class="cwrap">${c.cover?`<img loading="lazy" src="${esc(c.cover)}" alt="">`:''}</div><span><b>${esc(tr(c.title))}</b></span></div></div>`:`<div class="kid"><a class="mini${c.kind==='collection'?' col':''}" href="${esc(urlOf(c,ALL))}">${c.cover?`<img loading="lazy" src="${esc(c.cover)}" alt="">`:''}<span><b>${esc(tr(c.title))}</b></span><span>${flagsOf(c).map(flagEl).join(' ')}</span><span class="btn">${esc(t('view'))}</span></a>${ctl(c)}</div>`).join('')||`<p>${esc(t('noitems'))}</p>`}</div></section>`}
function endBlock(){const u=encodeURIComponent(location.href.split('#')[0]),x=encodeURIComponent(tr(C.title)+' | Retro Fans');
  return`<div id="rfcom" data-id="${esc(C.id)}"></div><div class="end"><div class="share"><button class="like ${likes[C.id]?'on':''}" id="likeBtn">♥ ${esc(t('like'))}</button><span>${esc(t('share'))}:</span>
  <a class="btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${u}&text=${x}">X</a>
  <a class="btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${u}">Facebook</a>
  <a class="btn" target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${u}&title=${x}">Reddit</a></div></div>`}
function comments(){return;const g=CONFIG.giscus,box=$("#comments");
  if(!g||!g.repoId){box.innerHTML=`<p class="hint">${esc(t('nocom'))}</p>`;return}
  const s=document.createElement('script');s.src='https://giscus.app/client.js';s.async=true;s.crossOrigin='anonymous';
  Object.entries({repo:g.repo,'repo-id':g.repoId,category:g.category,'category-id':g.categoryId,mapping:'specific',term:C.id,'reactions-enabled':'1','input-position':'top',theme:'dark',lang:lang==='es'?'es':'en'}).forEach(([k,v])=>s.setAttribute('data-'+k,v));box.appendChild(s)}
function draw(){const A=$('#app');document.documentElement.lang=lang;
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$('#back').textContent=t('back');
  $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
  if(C&&inSoon(C)&&!PREV){document.title='Retro Fans';$('#ttl').textContent='';$('#modes').hidden=true;A.innerHTML=`<section><p style="text-align:center;font-size:1.3rem">⏳ ${esc(t('soon'))}</p></section>`;return}
  if(!C){A.innerHTML=`<section><p>${esc(t('nf'))}</p></section>`;$('#modes').hidden=true;return}
  document.title=tr(C.title)+' | Retro Fans';$('#ttl').textContent=tr(C.title);
  const m=[C.year,C.sub?subName(C.cat,C.sub,lang):'',C.origin,C.characters,(C.tags||[]).join(', ')].filter(Boolean).join(' · '),rd=C.kind==='read',vd=C.kind==='video';pages=C.pages||[];
  $('#modes').hidden=!rd;$$('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
  const det=`<div><h1>${esc(tr(C.title))}</h1><p>${flagsOf(C).map(flagEl).join(' ')}</p>${m?`<p class="meta">${esc(m)}</p>`:''}<p>${esc(tr(C.desc))}</p>${srcBtn(C)}</div>`;
  let body;
  if(vd)body=videoBody(det)+endBlock();
  else{const info=`<section class="info">${C.cover?`<img src="${esc(C.cover)}" alt="${esc(tr(C.title))}">`:''}${det}</section>`;
    if(C.kind==='collection')body=info+collectionHTML();
    else if(mode==='web')body=info+`<div class="webtoon">${pages.map((p,i)=>`<img loading="lazy" src="${esc(p)}" alt="${i+1}">`).join('')}</div>`+endBlock();
    else body=info+`<section><div class="pages">${pages.map((p,i)=>`<img loading="lazy" data-n="${i}" src="${esc(p)}" alt="${i+1}">`).join('')}</div></section>`+endBlock()}
  A.innerHTML=crumbs()+(C.kind==='collection'&&TEMO[themeOf(C)]?`<p class="tbanner">${TEMO[themeOf(C)]}</p>`:'')+body;
  document.body.className=document.body.className.replace(/\btheme-\S+/g,'').trim()+(themeOf(C)?' theme-'+themeOf(C):'');
  $$('[data-mv]').forEach(b=>b.onclick=()=>mvKid(b.dataset.mv,+b.dataset.d));$$('[data-rm]').forEach(b=>b.onclick=()=>mvKid(b.dataset.rm,0,true));
  $$('.pages img').forEach(i=>i.onclick=()=>openLB(+i.dataset.n));
  $$('[data-gk]').forEach(i=>i.onclick=()=>{pages=i.dataset.gk==='all'?ALLG:GALS[+i.dataset.gk];openLB(+i.dataset.n)});
    $$('[data-edit]').forEach(s=>s.onclick=e=>{e.preventDefault();location.href='admin.html?edit='+encodeURIComponent(s.dataset.edit)});
  const lb2=$('#likeBtn');if(lb2)lb2.onclick=e=>{likes[C.id]=!likes[C.id];put('dr_likes',JSON.stringify(likes));e.target.classList.toggle('on',likes[C.id])};
  if($('#comments'))comments();
}
/* Video con varios bloques (versiones), galería debajo de cada video y sección «Ver más» */
let GALS=[],ALLG=[];
const relOf=()=>{let r=(C.related||[]).map(id=>ALL.find(x=>x.id===id)).filter(Boolean);
  if(!r.length)r=ALL.filter(c=>c.kind==='video'&&c.id!==C.id&&(C.parent?c.parent===C.parent:(!c.parent&&C.sub&&c.cat===C.cat&&c.sub===C.sub)));return r.filter(c=>!inSoon(c)||PREV).slice(0,12)};
function videoBody(det){
  const BL=[{label:C.title,gallery:C.gallery||[]},...(C.blocks||[])];GALS=BL.map(b=>b.gallery||[]);ALLG=[].concat(...GALS);
  const rel=relOf(),more=tr(C.more),hasMore=!!(ALLG.length||more),lbl=(b,i)=>tr(b.label)||t('version')+' '+(i+1);
  const strip=i=>{const g=GALS[i];return(g.length?`<div class="gstrip">${g.slice(0,6).map((p,j)=>`<img loading="lazy" data-gk="${i}" data-n="${j}" src="${esc(p)}" alt="">`).join('')}</div>`:'')+(hasMore?`<p class="gmore"><a class="btn blue" href="#vermas">${esc(t('seemore'))}</a></p>`:'')};
  const blocks=BL.map((b,i)=>{
    if(i===0)return`<section class="vlayout vblock"><div class="vleft">${vpHTML(C,playing?fl:null)||`<p>${esc(t('novid'))}</p>`}${strip(0)}</div><div class="vright">${det}</div></section>`;
    const v=b.videos||{},ps={id:C.id+'__b'+i,kind:'video',cover:b.cover||C.cover,videos:v,flags:b.flags||Object.keys(v)};
    return`<section class="vlayout vblock"><div class="vleft">${vpHTML(ps,null)||`<p>${esc(t('novid'))}</p>`}${strip(i)}</div><div class="vright"><div><h2 class="vh">${esc(lbl(b,i))}</h2><p>${flagsOf(ps).map(flagEl).join(' ')}</p><p>${esc(tr(b.desc))}</p>${srcBtn(b)}</div></div></section>`}).join('');
  const relHTML=(()=>{if(!rel.length)return'';const g={};rel.forEach(c=>(g[c.cat||'']=g[c.cat||'']||[]).push(c));
    return`<section class="vrel"><h2>${esc(t('morevids'))}</h2>${Object.keys(g).map(k=>`${k&&Object.keys(g).length>0?`<h3>${esc(t('c_'+k))}</h3>`:''}<div class="grid small">${g[k].map(c=>`<a class="mini vthumb" href="${esc(urlOf(c,ALL))}">${c.cover?`<img loading="lazy" src="${esc(c.cover)}" alt="">`:''}<span><b>${esc(tr(c.title))}</b></span><span class="btn">${esc(t('view'))}</span></a>`).join('')}</div>`).join('')}</section>`})();
  if(!hasMore)return blocks+relHTML;
  let off=0;const gal=BL.map((b,i)=>{const g=GALS[i];if(!g.length)return'';const o=off;off+=g.length;
    return(BL.length>1?`<h3>${esc(lbl(b,i))}</h3>`:'')+`<div class="gall">${g.map((p,j)=>`<img loading="lazy" data-gk="all" data-n="${o+j}" src="${esc(p)}" alt="">`).join('')}</div>`}).join('');
  return blocks+`<section class="vermas" id="vermas"><h2>${esc(t('moretitle'))}</h2>${more?`<p>${esc(more)}</p>`:''}${gal}</section>`+relHTML}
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
