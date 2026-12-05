const $=(s,r=document)=>r.querySelector(s);
try{if(sessionStorage.getItem('dr_admin')!=='1')location.replace('index.html')}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let G={owner:location.hostname.endsWith('github.io')?location.hostname.split('.')[0]:'',repo:location.pathname.split('/')[1]||'',branch:'main',token:''},UI={es:{}};
try{Object.assign(G,JSON.parse(localStorage.getItem('dr_gh')||'{}'))}catch(e){}
const say=(id,m,ok)=>{const e=$(id);e.textContent=m;e.className=ok?'ok':'err'};
const api=p=>`https://api.github.com/repos/${G.owner}/${G.repo}/contents/${p}`;
const hd=()=>({Authorization:'Bearer '+G.token,Accept:'application/vnd.github+json'});
const b64=x=>{let s='';for(const b of new TextEncoder().encode(x))s+=String.fromCharCode(b);return btoa(s)};
async function gh(p,opt){const r=await fetch(api(p)+(opt?'':'?ref='+G.branch),opt?{...opt,headers:{...hd(),'Content-Type':'application/json'}}:{headers:hd()});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status+': '+(j.message||'error'));return j}
const put=(p,content,message,sha)=>gh(p,{method:'PUT',body:JSON.stringify({message,content,branch:G.branch,sha})});
async function readDB(){const j=await gh('content.json');return{sha:j.sha,db:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0))))}}
async function mutate(fn,msg){const{sha,db}=await readDB();fn(db);await put('content.json',b64(JSON.stringify(db,null,2)),msg,sha);try{localStorage.removeItem('dr_db')}catch(e){}}
async function shrink(file,max){const b=await createImageBitmap(file),s=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82).split(',')[1]}
const csv=s=>s.split(',').map(x=>x.trim()).filter(Boolean),hs=s=>s.split(/[\s,]+/).filter(Boolean);
async function init(){
  try{UI=await (await fetch('i18n.json')).json()}catch(e){}
  const f=$('#pubForm');f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(UI.es['c_'+k]||k)}</option>`).join('');
  f.sub.innerHTML='<option value="">—</option>'+CONFIG.shortsSubs.map(k=>`<option value="${k}">${esc(UI.es['s_'+k]||k)}</option>`).join('');
  const g=$('#ghForm');['owner','repo','branch','token'].forEach(k=>g[k].value=G[k]||'');
  g.onsubmit=connect;$('#ghClear').onclick=()=>{G.token='';g.token.value='';try{localStorage.setItem('dr_gh',JSON.stringify({...G,token:''}))}catch(e){}say('#ghMsg','Token borrado de este dispositivo.',1);list()};
  f.onsubmit=pub;f.kind.onchange=kindUI;kindUI();$('#list').onclick=listClick;list();
}
async function connect(e){e.preventDefault();const g=e.target;G={owner:g.owner.value.trim(),repo:g.repo.value.trim(),branch:g.branch.value.trim()||'main',token:g.token.value.trim()};
  try{localStorage.setItem('dr_gh',JSON.stringify(G))}catch(x){}
  try{await readDB();say('#ghMsg',`Conectado a ${G.owner}/${G.repo} ✔`,1);list()}catch(x){say('#ghMsg','No se pudo conectar: '+x.message)}}
const kindUI=()=>{const v=$('#pubForm').kind.value==='video';$('#grpRead').hidden=v;$('#grpVideo').hidden=!v};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function pub(e){e.preventDefault();const f=e.target,b=f.querySelector('button');
  if(!G.token)return say('#pubMsg','Primero guardá la conexión con GitHub (paso 1).');
  const kind=f.kind.value,vids={};
  if(kind==='video')['us','mx','es','ar'].forEach(k=>{const v=f['v_'+k].value.trim();if(v)vids[k]=v});
  const ks=Object.keys(vids),pg=[...f.pages.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(kind==='video'&&!ks.length)return say('#pubMsg','Poné al menos una URL de video.');
  if(kind==='read'&&!pg.length)return say('#pubMsg','Elegí al menos una imagen del contenido.');
  b.disabled=true;
  try{const id='p'+Date.now(),dir='images/posts/'+id+'/',t=f.title_en.value.trim();
    const o={id,kind,cat:f.cat.value,sub:f.cat.value==='shorts'?f.sub.value:'',lang:kind==='video'?(!ks.length?'mix':ks.includes('us')?(ks.length>1?'mix':'en'):'es'):f.lang.value,
      title:{en:t,es:f.title_es.value.trim()||t},desc:{en:f.desc_en.value.trim(),es:f.desc_es.value.trim()||f.desc_en.value.trim()},
      origin:f.origin.value.trim(),characters:f.characters.value.trim(),year:f.year.value.trim(),tags:csv(f.tags.value),hashtags:hs(f.hashtags.value),link:f.link.value.trim(),
      cover:'',pages:[],videos:vids};
    if(f.cover.files[0]){say('#pubMsg','Subiendo portada...',1);o.cover=dir+'cover.jpg';await put(o.cover,await shrink(f.cover.files[0],900),'Portada: '+t);await wait(700)}
    if(kind==='read')for(let i=0;i<pg.length;i++){say('#pubMsg',`Subiendo imagen ${i+1} de ${pg.length}...`,1);const p=dir+'p'+String(i+1).padStart(3,'0')+'.jpg';await put(p,await shrink(pg[i],1400),'Imagen: '+t);o.pages.push(p);await wait(700)}
    say('#pubMsg','Actualizando el contenido...',1);await mutate(db=>db.cards.unshift(o),'Nueva entrada: '+t);
    const keep=[f.kind.value,f.cat.value,f.sub.value,f.lang.value];f.reset();[f.kind.value,f.cat.value,f.sub.value,f.lang.value]=keep;kindUI();
    say('#pubMsg','Publicado ✔ Se verá en la web en 1 o 2 minutos (recargá con Ctrl + F5). Podés cargar la siguiente.',1);list()
  }catch(x){say('#pubMsg','Error: '+x.message)}
  b.disabled=false}
async function list(){const L=$('#list');if(!G.token){L.textContent='Conectá GitHub (paso 1) para ver las entradas.';return}
  try{const{db}=await readDB();L.innerHTML=db.cards.map(c=>`<div class="item"><span>${esc(c.title.es||c.title.en)} <small>(${esc(UI.es['c_'+c.cat]||c.cat)})</small></span><span class="row"><button data-m="${esc(c.id)}" data-d="-1">↑</button><button data-m="${esc(c.id)}" data-d="1">↓</button><button data-x="${esc(c.id)}">Borrar</button></span></div>`).join('')||'Todavía no hay entradas.'}
  catch(x){L.textContent='Error: '+x.message}}
async function run(fn,msg){try{say('#pubMsg','Guardando...',1);await mutate(fn,msg);say('#pubMsg','Listo ✔ Se actualiza en la web en 1 o 2 minutos.',1);list()}catch(x){say('#pubMsg','Error: '+x.message)}}
function listClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.x){if(d.arm!=='1'){d.arm='1';b.textContent='¿Seguro?';return}run(db=>{db.cards=db.cards.filter(c=>c.id!==d.x)},'Borrar entrada')}
  else if(d.m)run(db=>{const a=db.cards,i=a.findIndex(c=>c.id===d.m),n=i+Number(d.d);if(i>=0&&n>=0&&n<a.length)[a[i],a[n]]=[a[n],a[i]]},'Reordenar')}
init();
