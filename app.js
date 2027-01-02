const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const COL=['#e03131','#2457c5','#f6c026','#0b8f6a'];
let UI={},DB={cards:[],facts:[],gallery:[]},flag='all',cat='all',sub='all',q='',admin=false,editId=null,armed=null,likes={};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let lang=get('dr_lang2')||'en';
try{likes=JSON.parse(get('dr_likes')||'{}')}catch(e){}
const load=async f=>window.__DATA?window.__DATA[f]:await (await fetch(f+'?t='+Date.now(),{cache:'no-store'})).json();
const t=k=>(UI[lang]&&UI[lang][k])||k,tr=o=>(o&&(o[lang]||o.en||o.es))||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2600)};
const csv=s=>s.split(',').map(x=>x.trim()).filter(Boolean);
const isAdm=()=>{try{return sessionStorage.getItem('dr_admin')==='1'}catch(e){return false}};
const ph=(i,l)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${COL[i%4]}"/><text x="150" y="160" font-size="20" font-family="sans-serif" text-anchor="middle" fill="#fff">${esc(l)}</text></svg>`);
async function init(){
  UI=await load('i18n.json');DB=withShorts(await load('content.json'));if(DB.subs)CONFIG.subs=fixSubs(DB.subs);
  $('#fbLink').href=CONFIG.facebook;$('#igLink').href=CONFIG.instagram;
  $$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  $('#q').oninput=e=>{q=e.target.value.toLowerCase();render()};$('#randBtn').onclick=randFact;
  
  $$('.side nav a').forEach(x=>x.onclick=()=>document.body.classList.remove('menu'));$('#menuBtn').onclick=()=>document.body.classList.toggle('menu');
  const E=Object.entries(CONFIG.flags);
  $('#dFlags').innerHTML=E.map(([k,e])=>`<label class="chk"><input type="checkbox" value="${k}">${flagEl(k)} <small>${esc(t('fl_'+k))}</small></label>`).join('');
  $('#dVids').innerHTML=E.map(([k,e])=>`<input name="v_${k}" placeholder="${e} ${esc(t('fl_'+k))} · URL">`).join('');
  const f=$('#cardForm');f.cat.onchange=e=>fillSub(f,e.target.value,'');f.onsubmit=saveCard;
  $('#memForm').onsubmit=sendMem;$('#cards').onclick=cardClick;$('#specialCards').onclick=cardClick;$('#movieCards').onclick=cardClick;$('#shDecCards').onclick=cardClick;$('#shChrCards').onclick=cardClick;seo();setLang(lang);
  const h=location.hash.slice(1),el=h&&document.getElementById(h);if(el)el.scrollIntoView();
}
function setLang(l){lang=l;put('dr_lang2',l);document.documentElement.lang=l;
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$$('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip));
  $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===l));
  document.title=l==='es'?'Retro Fans | Clásicos y nostalgia de Disney':'Retro Fans | Retro Disney Classics & Nostalgia';
  $('#rand').textContent='';render();}
function chips(el,list,cur,lab,fn){el.innerHTML=['all',...list].map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${(v=>v&&v.html?v.html:esc(v))(lab(k))}</button>`).join('');$$('button',el).forEach(b=>b.onclick=()=>fn(b.dataset.k))}
const go=to=>{document.body.classList.remove('menu');$(to||'#classics').scrollIntoView({behavior:'smooth'})};
function render(){
  chips($('#flagChips'),Object.keys(CONFIG.flags),flag,k=>k==='all'?t('f_all'):{html:flagEl(k)+' '+esc(t('fl_'+k))},k=>{flag=k;render()});
  chips($('#catChips'),CONFIG.categories.filter(k=>k!=='specialtv'),cat,k=>t('c_'+k),k=>{cat=k;sub='all';render();go({movies:'#movies',shorts:'#shortsdec'}[k])});
  const ss=CONFIG.subs[cat]||[];$('#subChips').hidden=!ss.length;
  if(ss.length)chips($('#subChips'),ss.map(s=>s.id),sub,k=>k==='all'?t('s_all'):subName(cat,k,lang),k=>{const c=k!=='all'&&DB.cards.find(x=>cat==='shorts'?x.shg==='chr'&&x.shk===k:cat==='movies'&&x.decade&&x.sub===k);if(c){location.href=hrefOf(c);return}sub=k;render();go({movies:'#movies',shorts:'#shortsdec'}[cat])});
  const hit=c=>!q||[c.title.en,c.title.es,c.desc.en,c.desc.es,c.origin,c.characters,c.year,...(c.tags||[])].join(' ').toLowerCase().includes(q);
  const list=DB.cards.filter(c=>(flag==='all'||flagsOf(c).includes(flag))&&(cat==='all'||c.cat===cat)&&(sub==='all'||c.sub===sub)&&c.cat!=='specialtv'&&!c.parent&&!c.decade&&!c.shg&&!(c.cat==='movies'&&c.kind==='collection'&&decadeOf(c))&&hit(c));
  $('#cards').innerHTML=list.map(card).join('')||`<p>${esc(t('empty'))}</p>`;
  drawMovies();drawShorts();
  $('#specialCards').innerHTML=DB.cards.filter(c=>c.cat==='specialtv'&&!c.parent).map(card).join('')||`<p>${esc(t('empty'))}</p>`;
  $('#factList').innerHTML=DB.facts.map(f=>`<li>${esc(tr(f))}</li>`).join('');
  $('#galleryGrid').innerHTML=DB.gallery.map((g,i)=>`<figure><img loading="lazy" decoding="async" src="${esc(g.src)}" alt="${esc(tr(g.alt))}" onerror="this.onerror=null;this.src=ph(${i},this.alt)"><figcaption>${esc(tr(g.alt))}</figcaption></figure>`).join('');
}
/* Shorts: two sections (by decade and by character), always visible below Movies */
function drawShorts(){const order=(CONFIG.subs.shorts||[]).map(s=>s.id),ok=c=>flag==='all'||!flagsOf(c).length||flagsOf(c).includes(flag);
  const decs=DB.cards.filter(c=>c.shg==='dec'&&ok(c)).sort((a,b)=>+a.shk-+b.shk),chrs=DB.cards.filter(c=>c.shg==='chr'&&ok(c)).sort((a,b)=>order.indexOf(a.shk)-order.indexOf(b.shk));
  $('#shDecCards').innerHTML=decs.map(card).join('');$('#shChrCards').innerHTML=chrs.map(card).join('');
  $('#shortsdec').hidden=!decs.length;$('#shortschar').hidden=!chrs.length}
function drawMovies(){$('#movieCards').innerHTML=DECADES.map(d=>DB.cards.find(c=>c.decade&&c.sub===d.id)).filter(Boolean).map(card).join('')}
const randFact=()=>{const f=DB.facts[Math.random()*DB.facts.length|0];$('#rand').textContent=f?tr(f):''};
const lk=c=>c.soon?'':['read','video','collection'].includes(c.kind)?hrefOf(c):'';
const soonTag=c=>'';
const cover=c=>{if(!c.cover)return soonTag(c);const im=`<img class="cover" loading="lazy" decoding="async" src="${esc(c.cover)}" alt="${esc(tr(c.title))}">`;return `<div class="cwrap">${lk(c)?`<a href="${lk(c)}">${im}</a>`:im}${soonTag(c)}</div>`};
const goBtn=c=>lk(c)?`<a class="btn" href="${lk(c)}">${esc(t('view'))}</a>`:'';
const flagsHTML=c=>{const ks=flagsOf(c);return ks.length?`<span class="flag">${ks.map(k=>c.kind==='video'&&lk(c)?`<a href="${hrefOf(c,k)}" title="${esc(t('fl_'+k))}">${flagEl(k)}</a>`:`<span title="${esc(t('fl_'+k))}">${flagEl(k)}</span>`).join(' ')}</span>`:''};
const extra=c=>{const m=[c.year,c.sub?subName(c.cat,c.sub,lang):'',c.origin,c.characters,(c.tags||[]).join(', ')].filter(Boolean).join(' · ');return m?`<p class="meta">${esc(m)}</p>`:''};
function seo(){const k=[...new Set(DB.cards.flatMap(c=>c.hashtags||[]))].join(', ');let m=$('meta[name=keywords]');if(!m){m=document.createElement('meta');m.name='keywords';document.head.appendChild(m)}m.content=k}
function card(c){const id=esc(c.id),url=encodeURIComponent(location.href.split('#')[0].split('?')[0]+'#'+c.id),tx=encodeURIComponent(tr(c.title)+' | Retro Fans');
  return `<article class="card${c.soon?' is-soon':''}" id="${id}" data-kind="${esc(c.kind||'')}" data-cat="${esc(c.cat)}" data-catl="${esc(t('c_'+c.cat))}">${cover(c)}<div class="body">${flagsHTML(c)}<h3>${esc(tr(c.title))}</h3>
  ${goBtn(c)}
  <div class="row admin-only"><button data-up="${id}">↑</button><button data-down="${id}">↓</button><button data-edit="${id}">${esc(t('edit'))}</button><button data-del="${id}">${esc(armed===c.id?t('sure'):t('del'))}</button><a class="btn" href="admin.html?edit=${id}">${esc(t('imgs'))}</a></div></div></article>`}
/* Modo edición dentro de la página (guarda en GitHub con el token del panel) */
function toggleEdit(){admin=!admin;armed=null;document.body.classList.toggle('admin',admin);$('.adminbar').hidden=!admin;$('#editBtn').classList.toggle('on',admin);render()}
async function persist(fn,msg){if(!GH.ready())return toast(t('needgh'));
  try{toast(t('saving'));DB=withShorts(await GH.mutate(fn,msg));render();toast(t('saved'))}catch(x){toast('Error: '+x.message)}}
function cardClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.like){likes[d.like]=!likes[d.like];put('dr_likes',JSON.stringify(likes));render()}
  else if(d.edit)openDlg(d.edit);
  else if(d.del){if(armed===d.del){armed=null;persist(db=>{db.cards=db.cards.filter(c=>c.id!==d.del)},'Borrar entrada')}else{armed=d.del;render()}}
  else if(d.up||d.down){const id=d.up||d.down;persist(db=>{const a=db.cards,g=x=>x.parent?3:x.cat==='specialtv'?1:2,i=a.findIndex(c=>c.id===id),s=d.up?-1:1;let n=i+s;while(n>=0&&n<a.length&&g(a[n])!==g(a[i]))n+=s;if(i>=0&&n>=0&&n<a.length)[a[i],a[n]]=[a[n],a[i]]},'Reordenar')}}
function fillSub(f,c,v){f.sub.innerHTML=`<option value="">${esc(t('nosub'))}</option>`+(CONFIG.subs[c]||[]).map(s=>`<option value="${s.id}">${esc(s[lang]||s.en)}</option>`).join('');f.sub.value=v||''}
function openDlg(id){editId=id;const c=DB.cards.find(x=>x.id===id),f=$('#cardForm'),fl=flagsOf(c);
  f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(t('c_'+k))}</option>`).join('');f.cat.value=c.cat;fillSub(f,c.cat,c.sub);
  const pn=(x,n=0)=>{const p=n<8&&x.parent&&x.parent!==x.id?DB.cards.find(y=>y.id===x.parent):null;return(p?pn(p,n+1)+' › ':'')+tr(x.title)};f.parent.innerHTML=`<option value="">— Dentro de: ninguna —</option>`+DB.cards.filter(x=>x.kind==='collection'&&x.id!==c.id).map(x=>`<option value="${esc(x.id)}">${esc(pn(x))}</option>`).join('');f.parent.value=c.parent||'';
  $$('#dFlags input').forEach(i=>i.checked=fl.includes(i.value));
  f.title_en.value=c.title.en||'';f.title_es.value=c.title.es||'';f.year.value=c.year||'';f.origin.value=c.origin||'';f.characters.value=c.characters||'';f.tags.value=(c.tags||[]).join(', ');
  f.desc_en.value=(c.desc&&c.desc.en)||'';f.desc_es.value=(c.desc&&c.desc.es)||'';
  $('#dVids').hidden=c.kind!=='video';Object.keys(CONFIG.flags).forEach(k=>f['v_'+k].value=(c.videos&&c.videos[k])||'');$('#dlg').showModal()}
function saveCard(e){const f=e.target;if(e.submitter&&e.submitter.value!=='ok')return;
  const c0=DB.cards.find(x=>x.id===editId),fl=$$('#dFlags input:checked').map(i=>i.value),v={};
  if(c0.kind==='video')fl.forEach(k=>{const x=unwrap(f['v_'+k].value);if(x)v[k]=x});
  const p={cat:f.cat.value,sub:f.sub.value,flags:fl,title:{en:f.title_en.value,es:f.title_es.value||f.title_en.value},desc:{en:f.desc_en.value,es:f.desc_es.value||f.desc_en.value},year:f.year.value.trim(),origin:f.origin.value.trim(),characters:f.characters.value.trim(),tags:csv(f.tags.value)};
  if(c0.kind==='video')p.videos=v;p.parent=f.parent.value;const pp=DB.cards.find(x=>x.id===p.parent);if(pp){p.cat=pp.cat;p.sub=pp.sub||''}
  persist(db=>{const c=db.cards.find(x=>x.id===editId);if(c){Object.assign(c,p);delete c.lang}},'Editar: '+p.title.en)}
function sendMem(e){e.preventDefault();const f=e.target;
  if(CONFIG.formAction){fetch(CONFIG.formAction,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(()=>{f.reset();toast('✔')}).catch(()=>toast('Error'))}
  else location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent('Disney memory')}&body=${encodeURIComponent(f.name.value+': '+f.memory.value)}`}
init();

/* Galería de la página principal: clic en la imagen = ampliar (flechas/Esc/clic fuera para navegar y cerrar) */
(()=>{let box,img,cap,cur=0,list=[];
const build=()=>{if(box)return;box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;padding:16px;box-sizing:border-box';
box.innerHTML='<button data-a="x" aria-label="Cerrar" style="position:absolute;top:12px;right:16px;font-size:28px;background:none;border:0;color:#fff;cursor:pointer">✕</button><button data-a="p" aria-label="Anterior" style="position:absolute;left:10px;top:50%;font-size:40px;background:none;border:0;color:#fff;cursor:pointer">‹</button><button data-a="n" aria-label="Siguiente" style="position:absolute;right:10px;top:50%;font-size:40px;background:none;border:0;color:#fff;cursor:pointer">›</button><img style="max-width:92vw;max-height:80vh;object-fit:contain;border-radius:8px"><div style="color:#fff;text-align:center;font:16px sans-serif"></div>';
img=box.querySelector('img');cap=box.lastChild;document.body.appendChild(box);
box.onclick=e=>{const a=e.target.dataset.a;if(a==='p')go(cur-1);else if(a==='n')go(cur+1);else if(a==='x'||e.target===box)close()}};
const go=i=>{cur=(i+list.length)%list.length;img.src=list[cur].src;cap.textContent=list[cur].alt||''};
const close=()=>{box.style.display='none';document.body.style.overflow=''};
document.addEventListener('click',e=>{const t=e.target;if(t.tagName!=='IMG'||!t.closest('#galleryGrid'))return;
list=[...document.querySelectorAll('#galleryGrid img')].map(x=>({src:x.currentSrc||x.src,alt:x.alt}));
build();go(list.findIndex(x=>x.src===(t.currentSrc||t.src)));box.style.display='flex';document.body.style.overflow='hidden'});
document.addEventListener('keydown',e=>{if(!box||box.style.display==='none')return;
if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1)});
document.addEventListener('DOMContentLoaded',()=>{const g=document.getElementById('galleryGrid');if(g)g.style.cursor='zoom-in'});
})();
