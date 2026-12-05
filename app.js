const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const FL={en:'🇺🇸',es:'🇲🇽',mix:'🇺🇸🇲🇽'};
let UI={},DB={cards:[],facts:[],gallery:[]},lang=localStorage.getItem('dr_lang')||(navigator.language.startsWith('es')?'es':'en');
let flag='all',cat='all',sub='all',admin=false,editId=null,likes={};
try{likes=JSON.parse(localStorage.getItem('dr_likes')||'{}')}catch(e){}
const t=k=>(UI[lang]&&UI[lang][k])||k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tr=o=>(o&&(o[lang]||o.en||o.es))||'';
const save=()=>{try{localStorage.setItem('dr_db',JSON.stringify(DB))}catch(e){}render()};
const PH='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#ffd23f"/><text x="150" y="160" font-size="22" text-anchor="middle" fill="#14213d">Your image here</text></svg>');
async function init(){
  UI=await (await fetch('data/i18n.json')).json();
  let s=null;try{s=localStorage.getItem('dr_db')}catch(e){}
  DB=s?JSON.parse(s):await (await fetch('data/content.json')).json();
  $('#fbLink').href=CONFIG.facebook;$('#igLink').href=CONFIG.instagram;
  $$('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
  $$('#flagChips button').forEach(b=>b.onclick=()=>{flag=b.dataset.flag;render()});
  $('#adminBtn').onclick=toggleAdmin;$('#addBtn').onclick=()=>openDlg();
  $('#expBtn').onclick=exportJSON;$('#impFile').onchange=importJSON;
  $('#resetBtn').onclick=()=>{try{localStorage.removeItem('dr_db')}catch(e){}location.reload()};
  $('#cardForm').onsubmit=saveCard;$('#memForm').onsubmit=sendMem;
  $('#cards').onclick=cardClick;setLang(lang);
}
function setLang(l){lang=l;try{localStorage.setItem('dr_lang',l)}catch(e){}
  document.documentElement.lang=l;
  $$('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  $$('[data-ip]').forEach(e=>e.placeholder=t(e.dataset.ip));
  $$('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===l));
  $('#adminBtn').textContent=admin?t('exit'):'Admin';
  document.title=l==='es'?'Dysney Retro Fans | Clásicos y nostalgia de Disney':'Dysney Retro Fans | Retro Disney Classics & Nostalgia';
  render();
}
function chips(el,list,cur,pre,fn){el.innerHTML=['all',...list].map(k=>`<button data-k="${k}" class="${k===cur?'on':''}">${esc(t(pre+k))}</button>`).join('');$$('button',el).forEach(b=>b.onclick=()=>fn(b.dataset.k))}
function render(){
  $$('#flagChips button').forEach(b=>b.classList.toggle('on',b.dataset.flag===flag));
  chips($('#catChips'),CONFIG.categories,cat,'c_',k=>{cat=k;sub='all';render()});
  $('#subChips').hidden=cat!=='shorts';
  if(cat==='shorts')chips($('#subChips'),CONFIG.shortsSubs,sub,'s_',k=>{sub=k;render()});
  const list=DB.cards.filter(c=>(flag==='all'||c.lang===flag)&&(cat==='all'||c.cat===cat)&&(cat!=='shorts'||sub==='all'||c.sub===sub));
  $('#cards').innerHTML=list.map(card).join('')||`<p>${esc(t('empty'))}</p>`;
  $('#factList').innerHTML=DB.facts.map(f=>`<li>${esc(tr(f))}</li>`).join('');
  $('#galleryGrid').innerHTML=DB.gallery.map(g=>`<img loading="lazy" src="${esc(g.src)}" alt="${esc(tr(g.alt))}" onerror="this.onerror=null;this.src=PH">`).join('');
}
function embed(u){const m=/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(u||'');return m?`<iframe loading="lazy" allowfullscreen src="https://www.youtube-nocookie.com/embed/${m[1]}" title="video"></iframe>`:(u?`<a href="${esc(u)}" target="_blank" rel="noopener">▶ video</a>`:'')}
function card(c){
  const url=encodeURIComponent(location.href.split('#')[0]+'#'+c.id),tx=encodeURIComponent(tr(c.title)+' | Dysney Retro Fans');
  return `<article class="card" id="${esc(c.id)}" data-cat="${esc(c.cat)}"><span class="flag">${FL[c.lang]||''}</span><h3>${esc(tr(c.title))}</h3><p>${esc(tr(c.desc))}</p>${embed(c.video)}
  ${c.link?`<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(t('open'))}</a>`:''}
  <div class="share"><button class="like ${likes[c.id]?'on':''}" data-like="${esc(c.id)}" aria-label="like">♥</button>
  <a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${url}&text=${tx}">X</a>
  <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${url}">Facebook</a>
  <a target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=${url}&title=${tx}">Reddit</a></div>
  <div class="row admin-only"><button data-up="${esc(c.id)}">↑</button><button data-down="${esc(c.id)}">↓</button><button data-edit="${esc(c.id)}">${esc(t('edit'))}</button><button data-del="${esc(c.id)}">${esc(t('del'))}</button></div></article>`;
}
function cardClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset,A=DB.cards,i=id=>A.findIndex(c=>c.id===id);
  if(d.like){likes[d.like]=!likes[d.like];try{localStorage.setItem('dr_likes',JSON.stringify(likes))}catch(x){}render()}
  else if(d.edit)openDlg(d.edit);
  else if(d.del&&confirm(t('confirm'))){A.splice(i(d.del),1);save()}
  else if(d.up||d.down){const id=d.up||d.down,a=i(id),n=a+(d.up?-1:1);if(n>=0&&n<A.length){[A[a],A[n]]=[A[n],A[a]];save()}}}
function toggleAdmin(){
  if(!admin){const u=prompt(t('adminUser'));if(u===null)return;const p=prompt(t('adminOn'));if(u!==CONFIG.adminUser||p!==CONFIG.adminPass){alert(t('bad'));return}admin=true}else admin=false;
  document.body.classList.toggle('admin',admin);$('.adminbar').hidden=!admin;$('#adminBtn').textContent=admin?t('exit'):'Admin';
}
function openDlg(id){editId=id||null;const f=$('#cardForm'),c=DB.cards.find(x=>x.id===id)||{cat:'movies',sub:'',lang:'mix',title:{},desc:{}};
  f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(t('c_'+k))}</option>`).join('');
  f.sub.innerHTML='<option value="">—</option>'+CONFIG.shortsSubs.map(k=>`<option value="${k}">${esc(t('s_'+k))}</option>`).join('');
  f.cat.value=c.cat;f.sub.value=c.sub||'';f.lang.value=c.lang;f.title_en.value=c.title.en||'';f.title_es.value=c.title.es||'';
  f.desc_en.value=c.desc.en||'';f.desc_es.value=c.desc.es||'';f.link.value=c.link||'';f.video.value=c.video||'';$('#dlg').showModal();}
function saveCard(e){const f=e.target;if(e.submitter&&e.submitter.value!=='ok')return;
  const o={id:editId||'c'+Date.now(),cat:f.cat.value,sub:f.cat.value==='shorts'?f.sub.value:'',lang:f.lang.value,title:{en:f.title_en.value,es:f.title_es.value||f.title_en.value},desc:{en:f.desc_en.value,es:f.desc_es.value||f.desc_en.value},link:f.link.value.trim(),video:f.video.value.trim()};
  const i=DB.cards.findIndex(c=>c.id===o.id);i<0?DB.cards.push(o):DB.cards[i]=o;save();}
function exportJSON(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}));a.download='content.json';a.click();}
function importJSON(e){const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!Array.isArray(j.cards))throw 0;DB=j;save()}catch(x){alert('JSON?')}};r.readAsText(e.target.files[0]);}
function sendMem(e){e.preventDefault();const f=e.target;
  if(CONFIG.formAction){fetch(CONFIG.formAction,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(()=>{f.reset();alert('✔')}).catch(()=>alert('Error'));}
  else location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent('Disney memory')}&body=${encodeURIComponent(f.name.value+': '+f.memory.value)}`;}
init();
