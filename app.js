const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const FL={en:'🇺🇸',es:'🇲🇽',mix:'🇺🇸🇲🇽'},COL=['#e03131','#2f6fdb','#ffcf33','#0b8f6a'];
let UI={},DB={cards:[],facts:[],gallery:[]},flag='all',cat='all',sub='all',q='',admin=false,editId=null,armed=null,likes={};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let lang=get('dr_lang')||(navigator.language.startsWith('es')?'es':'en');
try{likes=JSON.parse(get('dr_likes')||'{}')}catch(e){}
const load=async f=>window.__DATA?window.__DATA[f]:await (await fetch(f+'?t='+Date.now(),{cache:'no-store'})).json();
const t=k=>(UI[lang]&&UI[lang][k])||k,tr=o=>(o&&(o[lang]||o.en||o.es))||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2600)};
const save=()=>{put('dr_db',JSON.stringify(DB));render();toast(t('saved'))};
const ph=(i,l)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${COL[i%4]}"/><text x="150" y="160" font-size="20" font-family="sans-serif" text-anchor="middle" fill="#fff">${esc(l)}</text></svg>`);
async function init(){
  UI=await load('i18n.json');DB=await load('content.json');
  $('#fbLink').href=CONFIG.facebook;$('#igLink').href=CONFIG.instagram;
  $$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  $$('#flagChips button').forEach(b=>b.onclick=()=>{flag=b.dataset.flag;render()});
  $('#q').oninput=e=>{q=e.target.value.toLowerCase();render()};
  $('#randBtn').onclick=randFact;$('#adminBtn').onclick=()=>admin?setAdmin(false):$('#loginDlg').showModal();
  $('#loginForm').onsubmit=login;$('#addBtn').onclick=()=>openDlg();$('#expBtn').onclick=exportJSON;$('#impFile').onchange=importJSON;
  $('#resetBtn').onclick=()=>{try{localStorage.removeItem('dr_db')}catch(e){}location.reload()};
  $$('.side nav a').forEach(x=>x.onclick=()=>document.body.classList.remove('menu'));$('#menuBtn').onclick=()=>document.body.classList.toggle('menu');$('#cardForm').onsubmit=saveCard;$('#memForm').onsubmit=sendMem;$('#cards').onclick=cardClick;seo();setLang(lang);
}
function setLang(l){lang=l;put('dr_lang',l);document.documentElement.lang=l;
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));$$('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip));
  $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===l));$('#adminBtn').textContent=admin?t('exit'):'Admin';
  document.title=l==='es'?'Dysney Retro Fans | Clásicos y nostalgia de Disney':'Dysney Retro Fans | Retro Disney Classics & Nostalgia';
  $('#rand').textContent='';render();}
function chips(el,list,cur,pre,fn){el.innerHTML=['all',...list].map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${esc(t(pre+k))}</button>`).join('');$$('button',el).forEach(b=>b.onclick=()=>fn(b.dataset.k))}
function render(){
  $$('#flagChips button').forEach(b=>b.classList.toggle('on',b.dataset.flag===flag));
  chips($('#catChips'),CONFIG.categories,cat,'c_',k=>{cat=k;sub='all';render();go()});
  $('#subChips').hidden=cat!=='shorts';if(cat==='shorts')chips($('#subChips'),CONFIG.shortsSubs,sub,'s_',k=>{sub=k;render();go()});
  const hit=c=>!q||[c.title.en,c.title.es,c.desc.en,c.desc.es,c.origin,c.characters,c.year,...(c.tags||[])].join(' ').toLowerCase().includes(q);
  const list=DB.cards.filter(c=>(flag==='all'||c.lang===flag)&&(cat==='all'||c.cat===cat)&&(cat!=='shorts'||sub==='all'||c.sub===sub)&&hit(c));
  $('#cards').innerHTML=list.map(card).join('')||`<p>${esc(t('empty'))}</p>`;
  $('#factList').innerHTML=DB.facts.map(f=>`<li>${esc(tr(f))}</li>`).join('');
  $('#galleryGrid').innerHTML=DB.gallery.map((g,i)=>`<figure><img loading="lazy" src="${esc(g.src)}" alt="${esc(tr(g.alt))}" onerror="this.onerror=null;this.src=ph(${i},this.alt)"><figcaption>${esc(tr(g.alt))}</figcaption></figure>`).join('');
}
const go=()=>{document.body.classList.remove('menu');$('#classics').scrollIntoView({behavior:'smooth'})};
const randFact=()=>{const f=DB.facts[Math.random()*DB.facts.length|0];$('#rand').textContent=f?tr(f):''};
function embed(u){const m=/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(u||'');return m?`<iframe loading="lazy" allowfullscreen src="https://www.youtube-nocookie.com/embed/${m[1]}" title="video"></iframe>`:(u?`<a href="${esc(u)}" target="_blank" rel="noopener">▶ video</a>`:'')}
const lk=c=>(c.kind==='read'||c.kind==='video')?`ver.html?id=${encodeURIComponent(c.id)}`:'';
const cover=c=>{if(!c.cover)return'';const im=`<img class="cover" loading="lazy" src="${esc(c.cover)}" alt="${esc(tr(c.title))}">`;return lk(c)?`<a href="${lk(c)}">${im}</a>`:im};
const goBtn=c=>lk(c)?`<a class="btn" href="${lk(c)}">${esc(t(c.kind==='read'?'read':'watch'))}</a>`:'';
const flags=c=>c.kind==='video'?`<span class="flag">${Object.keys(CONFIG.flags).filter(k=>c.videos&&c.videos[k]).map(k=>`<a href="${lk(c)}&f=${k}">${CONFIG.flags[k]}</a>`).join(' ')}</span>`:`<span class="flag">${FL[c.lang]||''}</span>`;
const extra=c=>{const m=[c.year,c.origin,c.characters,(c.tags||[]).join(', ')].filter(Boolean).join(' · ');return m?`<p class="meta">${esc(m)}</p>`:''};
function seo(){const k=[...new Set(DB.cards.flatMap(c=>c.hashtags||[]))].join(', ');let m=$('meta[name=keywords]');if(!m){m=document.createElement('meta');m.name='keywords';document.head.appendChild(m)}m.content=k}
function card(c){const id=esc(c.id),url=encodeURIComponent(location.href.split('#')[0]+'#'+c.id),tx=encodeURIComponent(tr(c.title)+' | Dysney Retro Fans');
  return `<article class="card" id="${id}" data-cat="${esc(c.cat)}" data-catl="${esc(t('c_'+c.cat))}">${cover(c)}<div class="body">${flags(c)}<h3>${esc(tr(c.title))}</h3><p>${esc(tr(c.desc))}</p>${extra(c)}${embed(c.video)}
  ${goBtn(c)}${c.link?`<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(t('open'))}</a>`:''}
  <div class="share"><button class="like ${likes[c.id]?'on':''}" data-like="${id}" aria-label="like">♥</button>
  <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${url}&text=${tx}">X</a>
  <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
  <a target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${url}&title=${tx}">Reddit</a></div>
  <div class="row admin-only"><button data-up="${id}">↑</button><button data-down="${id}">↓</button><button data-edit="${id}">${esc(t('edit'))}</button><button data-del="${id}">${esc(armed===c.id?t('sure'):t('del'))}</button></div></div></article>`}
function cardClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset,A=DB.cards,i=id=>A.findIndex(c=>c.id===id);
  if(d.like){likes[d.like]=!likes[d.like];put('dr_likes',JSON.stringify(likes));render()}
  else if(d.edit)openDlg(d.edit);
  else if(d.del){if(armed===d.del){A.splice(i(d.del),1);armed=null;save()}else{armed=d.del;render()}}
  else if(d.up||d.down){const id=d.up||d.down,a=i(id),n=a+(d.up?-1:1);if(n>=0&&n<A.length){[A[a],A[n]]=[A[n],A[a]];save()}}}
function setAdmin(v){admin=v;armed=null;document.body.classList.toggle('admin',v);$('.adminbar').hidden=!v;$('#adminBtn').textContent=v?t('exit'):'Admin';render()}
function login(e){if(e.submitter&&e.submitter.value==='x')return;e.preventDefault();const f=e.target;
  if(f.u.value===CONFIG.adminUser&&f.p.value===CONFIG.adminPass){$('#loginMsg').textContent='';f.reset();$('#loginDlg').close();try{sessionStorage.setItem('dr_admin','1')}catch(x){}location.href='admin.html'}else $('#loginMsg').textContent=t('bad')}
function openDlg(id){editId=id||null;const f=$('#cardForm'),c=DB.cards.find(x=>x.id===id)||{cat:'movies',sub:'',lang:'mix',title:{},desc:{}};
  f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(t('c_'+k))}</option>`).join('');
  f.sub.innerHTML='<option value="">—</option>'+CONFIG.shortsSubs.map(k=>`<option value="${k}">${esc(t('s_'+k))}</option>`).join('');
  f.cat.value=c.cat;f.sub.value=c.sub||'';f.lang.value=c.lang;f.title_en.value=c.title.en||'';f.title_es.value=c.title.es||'';
  f.desc_en.value=c.desc.en||'';f.desc_es.value=c.desc.es||'';f.link.value=c.link||'';f.video.value=c.video||'';$('#dlg').showModal()}
function saveCard(e){const f=e.target;if(e.submitter&&e.submitter.value!=='ok')return;
  const o={id:editId||'c'+Date.now(),cat:f.cat.value,sub:f.cat.value==='shorts'?f.sub.value:'',lang:f.lang.value,title:{en:f.title_en.value,es:f.title_es.value||f.title_en.value},desc:{en:f.desc_en.value,es:f.desc_es.value||f.desc_en.value},link:f.link.value.trim(),video:f.video.value.trim()};
  const i=DB.cards.findIndex(c=>c.id===o.id);i<0?DB.cards.push(o):DB.cards[i]=o;save()}
function exportJSON(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}));a.download='content.json';a.click()}
function importJSON(e){const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!Array.isArray(j.cards))throw 0;DB=j;save()}catch(x){toast('JSON?')}};r.readAsText(e.target.files[0])}
function sendMem(e){e.preventDefault();const f=e.target;
  if(CONFIG.formAction){fetch(CONFIG.formAction,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(()=>{f.reset();toast('✔')}).catch(()=>toast('Error'))}
  else location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent('Disney memory')}&body=${encodeURIComponent(f.name.value+': '+f.memory.value)}`}
init();
