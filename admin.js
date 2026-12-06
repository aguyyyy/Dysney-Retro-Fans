const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
try{if(sessionStorage.getItem('dr_admin')!=='1')location.replace('index.html')}catch(e){}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G=GH.G,P=new URLSearchParams(location.search),F=()=>$('#pubForm'),KIND={read:'Lectura',video:'Video',collection:'Subcategoría'};
let UI={es:{}},LIST=[],editing=null,exPages=[],ctx=null;
const say=(id,m,ok)=>{const e=$(id);e.textContent=m;e.className=ok?'ok':'err'};
const csv=s=>s.split(',').map(x=>x.trim()).filter(Boolean),hs=s=>s.split(/[\s,]+/).filter(Boolean),wait=ms=>new Promise(r=>setTimeout(r,ms));
const fchecked=()=>$$('#flagBox input:checked').map(i=>i.value);
function fillSub(){const f=F(),v=f.sub.value;f.sub.innerHTML='<option value="">— Sin subcategoría —</option>'+(CONFIG.subs[f.cat.value]||[]).map(s=>`<option value="${s.id}">${esc(s.es||s.en)}</option>`).join('');f.sub.value=v;man()}
const man=()=>{const b=$('#manageBtn');b.disabled=false;b.textContent=F().sub.value?'Gestionar material de esta subcategoría':'Gestionar material de una subcategoría (elegí una arriba)'};
const HINT={read:'Lectura: subí la portada y las imágenes. En la web se podrán leer en modo normal o webtoon.',video:'Video: subí la imagen del reproductor (portada) y marcá las banderas que uses; al marcar cada una aparece su URL. En la web se verá la portada con las banderas en el centro como botones de play: al tocar una, se reproduce su video ahí mismo, en tu página.',collection:'Subcategoría: la portada abre una sección con más carátulas. Elegí la subcategoría más abajo; en cuanto la elijas se activa el botón para cargar material ahí.'};
function flagUI(){const v=F().kind.value==='video';$$('#flagBox .frow').forEach(r=>{r.querySelector('[data-v]').hidden=!(v&&r.querySelector('input[type=checkbox]').checked)})}
function kindUI(){const k=F().kind.value;$('#grpRead').hidden=k!=='read';flagUI();$('#kindHint').textContent=HINT[k]||'';man()}
async function init(){
  try{UI=await (await fetch('i18n.json')).json()}catch(e){}
  const f=F(),E=Object.entries(CONFIG.flags),nm=k=>esc(UI.es['fl_'+k]||k);
  f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(UI.es['c_'+k]||k)}</option>`).join('');
  $('#fCat').innerHTML='<option value="">Todas</option>'+f.cat.innerHTML;
  $('#flagBox').innerHTML=E.map(([k,e])=>`<div class="frow"><label class="chk"><input type="checkbox" value="${k}"> ${e} ${nm(k)}</label><input data-v="${k}" placeholder="URL del video de ${nm(k)} (https://...)" hidden></div>`).join('');$('#flagBox').onchange=flagUI;
  if(G.owner===CONFIG.adminUser||G.token===CONFIG.adminPass)GH.save({owner:location.hostname.endsWith('github.io')?location.hostname.split('.')[0]:'',token:''});
  const g=$('#ghForm');['owner','repo','branch','token'].forEach(k=>g[k].value=G[k]||'');
  g.onsubmit=connect;$('#ghClear').onclick=()=>{GH.save({token:''});g.token.value='';say('#ghMsg','Token borrado de este dispositivo.',1);list()};
  f.onsubmit=pub;f.kind.onchange=kindUI;f.cat.onchange=fillSub;f.sub.onchange=man;
  $('#manageBtn').onclick=()=>{if(!f.sub.value)return say('#pubMsg','Elegí primero una subcategoría en la lista de arriba.');setCtx({cat:f.cat.value,sub:f.sub.value})};$('#ctxOff').onclick=()=>setCtx(null);$('#editOff').onclick=cancelEdit;
  $('#fCat').onchange=draw;$('#list').onclick=listClick;$('#exPages').onclick=pagesClick;
  fillSub();kindUI();sInit();F().parent.onchange=applyParent;if(P.get('cat')&&P.get('sub'))setCtx({cat:P.get('cat'),sub:P.get('sub')});
  await list();if(P.get('edit'))loadEdit(P.get('edit'));
}
function setCtx(c){ctx=c;const f=F();$('#ctxBar').hidden=!c;f.cat.disabled=f.sub.disabled=false;
  if(c){f.cat.value=c.cat;fillSub();f.sub.value=c.sub;if(f.kind.value==='collection')f.kind.value='read';kindUI();
    $('#ctxTxt').textContent=`Cargando material en: ${UI.es['c_'+c.cat]||c.cat} › ${subName(c.cat,c.sub,'es')}`;f.cat.disabled=f.sub.disabled=true;f.scrollIntoView({behavior:'smooth'})}
  draw()}
async function connect(e){e.preventDefault();const g=e.target;
  if(g.token.value.trim()===CONFIG.adminPass||g.owner.value.trim()===CONFIG.adminUser)return say('#ghMsg','El navegador autocompletó tu usuario o clave de ADMIN en estos campos. Acá va tu usuario real de GitHub y el token de GitHub.');GH.save({owner:g.owner.value.trim(),repo:g.repo.value.trim(),branch:g.branch.value.trim()||'main',token:g.token.value.replace(/[\s"']/g,'')});
  try{await GH.readDB();say('#ghMsg',`Conectado a ${G.owner}/${G.repo} ✔`,1);list()}catch(x){say('#ghMsg','No se pudo conectar: '+x.message)}}
function resetForm(){const f=F(),k=[f.kind.value,f.cat.value,f.sub.value];f.reset();f.kind.value=k[0];f.cat.value=k[1];fillSub();f.sub.value=k[2];exPages=[];drawPages();kindUI()}
async function pub(e){e.preventDefault();const f=e.target,b=$('#saveBtn');
  if(!GH.ready())return say('#pubMsg','Primero guardá la conexión con GitHub (paso 1).');
  const kind=f.kind.value,fl=fchecked(),vids={};
  if(kind==='video'){if(!fl.length)return say('#pubMsg','Marcá al menos una bandera y pegá su URL.');fl.forEach(k=>{const v=unwrap($(`[data-v=${k}]`).value);if(v)vids[k]=v});const miss=fl.find(k=>!vids[k]);if(miss)return say('#pubMsg','Falta la URL de la bandera: '+(UI.es['fl_'+miss]||miss));if(Object.values(vids).some(v=>!/^https?:\/\//i.test(v)))return say('#pubMsg','Las URLs deben empezar con http:// o https://')}
  if(f.cat.value==='specialtv'&&kind!=='collection'&&!f.parent.value)return say('#pubMsg','En SPECIAL TV el contenido va dentro de una portada: elegí en «Dentro de» la década o sección (ej. Disney Christmas Parade › Parade · 90s).');
  if(kind==='collection'&&!f.sub.value&&!f.parent.value&&f.cat.value!=='specialtv')return say('#pubMsg','Elegí la subcategoría a la que lleva esta portada.');
  const pg=[...f.pages.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(kind==='read'&&!pg.length&&!exPages.length)return say('#pubMsg','Elegí al menos una imagen del contenido.');
  b.disabled=true;
  try{const id=editing||'p'+Date.now(),dir='images/posts/'+id+'/',t=f.title_en.value.trim(),st=Date.now();
    const patch={kind,cat:f.cat.value,sub:f.sub.value,flags:kind==='video'?Object.keys(vids):fl,title:{en:t,es:f.title_es.value.trim()||t},desc:{en:f.desc_en.value.trim(),es:f.desc_es.value.trim()||f.desc_en.value.trim()},
      origin:f.origin.value.trim(),characters:f.characters.value.trim(),year:f.year.value.trim(),parent:f.parent.value,theme:kind==='collection'?f.theme.value:'',tags:csv(f.tags.value),hashtags:hs(f.hashtags.value),link:f.link.value.trim(),videos:vids};
    if(f.cover.files[0]){say('#pubMsg','Subiendo portada...',1);patch.cover=dir+'cover'+st+'.jpg';await GH.put(patch.cover,await GH.shrink(f.cover.files[0],900),'Portada: '+t);await wait(700)}
    if(kind==='read'){const np=[];for(let i=0;i<pg.length;i++){say('#pubMsg',`Subiendo imagen ${i+1} de ${pg.length}...`,1);const p=dir+'p'+st+'_'+String(i+1).padStart(3,'0')+'.jpg';await GH.put(p,await GH.shrink(pg[i],1400),'Imagen: '+t);np.push(p);await wait(700)}patch.pages=[...exPages,...np]}
    say('#pubMsg','Guardando el contenido...',1);
    await GH.mutate(db=>{if(editing){const c=db.cards.find(x=>x.id===editing);if(c){Object.assign(c,patch);delete c.lang}}else db.cards.unshift({id,cover:'',pages:[],...patch})},(editing?'Editar: ':'Nueva entrada: ')+t);
    const was=editing;if(was)cancelEdit();else resetForm();
    say('#pubMsg',(was?'Cambios guardados ✔':'Publicado ✔')+' Se verá en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1);list()
  }catch(x){say('#pubMsg','Error: '+x.message)}
  b.disabled=false}
function loadEdit(id){const c=LIST.find(x=>x.id===id);if(!c)return;if(ctx)setCtx(null);editing=id;const f=F();
  f.kind.value=c.kind||'read';f.parent.value=c.parent||'';f.theme.value=c.theme||'';f.kind.disabled=!!c.kind;f.cat.value=c.cat;fillSub();f.sub.value=c.sub||'';
  const fl=flagsOf(c);$$('#flagBox input').forEach(i=>i.checked=fl.includes(i.value));
  f.title_en.value=c.title.en||'';f.title_es.value=c.title.es||'';f.year.value=c.year||'';f.origin.value=c.origin||'';f.characters.value=c.characters||'';
  f.tags.value=(c.tags||[]).join(', ');f.hashtags.value=(c.hashtags||[]).join(' ');f.link.value=c.link||'';f.desc_en.value=(c.desc&&c.desc.en)||'';f.desc_es.value=(c.desc&&c.desc.es)||'';
  $$('#flagBox [data-v]').forEach(i=>i.value=(c.videos&&c.videos[i.dataset.v])||'');exPages=[...(c.pages||[])];drawPages();kindUI();
  $('#editBar').hidden=false;$('#editTxt').textContent='Editando: '+(c.title.es||c.title.en);$('#saveBtn').textContent='Guardar cambios';f.scrollIntoView({behavior:'smooth'})}
function cancelEdit(){editing=null;const f=F();f.kind.disabled=false;$('#editBar').hidden=true;$('#saveBtn').textContent='Publicar';resetForm()}
function drawPages(){$('#exPages').innerHTML=exPages.length?'<p class="hint">Imágenes actuales (reordenalas o quitalas):</p>'+exPages.map((p,i)=>`<div class="item"><span><img src="${esc(p)}" width="40" alt=""> ${i+1}</span><span class="row"><button type="button" data-a="up" data-i="${i}">↑</button><button type="button" data-a="dn" data-i="${i}">↓</button><button type="button" data-a="rm" data-i="${i}">Quitar</button></span></div>`).join(''):''}
function pagesClick(e){const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;if(a==='rm')exPages.splice(i,1);else{const n=i+(a==='up'?-1:1);if(n>=0&&n<exPages.length)[exPages[i],exPages[n]]=[exPages[n],exPages[i]]}drawPages()}
async function list(){const L=$('#list');if(!GH.ready()){L.textContent='Conectá GitHub (paso 1) para ver las entradas.';return}
  try{const d=(await GH.readDB()).db;if(d.subs){CONFIG.subs=d.subs;fillSub();sDraw()}LIST=d.cards;fillParent();draw()}catch(x){L.textContent='Error: '+x.message}}
const rows=()=>{const fc=$('#fCat').value;return LIST.filter(c=>(!ctx||(c.cat===ctx.cat&&c.sub===ctx.sub))&&(!fc||c.cat===fc))};
const pName=c=>{const p=LIST.find(x=>x.id===c.parent);return (p?pName(p)+' › ':'')+(c.title.es||c.title.en)};
function fillParent(){const f=F(),v=f.parent.value||PP;f.parent.innerHTML='<option value="">— Ninguna (queda en el inicio) —</option>'+LIST.filter(c=>c.kind==='collection'&&c.id!==editing).map(c=>`<option value="${esc(c.id)}">${esc(pName(c))}</option>`).join('');f.parent.value=v||'';if(PP&&f.parent.value===PP){applyParent();PP=''}}
function applyParent(){const f=F(),p=LIST.find(c=>c.id===f.parent.value);if(p){f.cat.value=p.cat;fillSub();f.sub.value=p.sub||''}}
let PP=new URLSearchParams(location.search).get('parent')||'';
function draw(){$('#list').innerHTML=rows().map(c=>`<div class="item"><span>${esc(c.title.es||c.title.en)} <small>(${esc(KIND[c.kind]||'—')} · ${esc(UI.es['c_'+c.cat]||c.cat)}${c.sub?' › '+esc(subName(c.cat,c.sub,'es')):''}) ${flagsOf(c).map(k=>CONFIG.flags[k]).join('')}</small></span><span class="row"><button data-e="${esc(c.id)}">Editar</button><button data-m="${esc(c.id)}" data-d="-1">↑</button><button data-m="${esc(c.id)}" data-d="1">↓</button><button data-x="${esc(c.id)}">Borrar</button></span></div>`).join('')||'No hay entradas acá.'}
async function run(fn,msg){try{say('#listMsg','Guardando...',1);await GH.mutate(fn,msg);say('#listMsg','Listo ✔ Se actualiza en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1);list()}catch(x){say('#listMsg','Error: '+x.message)}}
function listClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.e)return loadEdit(d.e);
  if(d.x){if(d.arm!=='1'){d.arm='1';b.textContent='¿Seguro?';return}return run(db=>{db.cards=db.cards.filter(c=>c.id!==d.x)},'Borrar entrada')}
  if(d.m){const ids=rows().map(c=>c.id),n=ids[ids.indexOf(d.m)+Number(d.d)];if(n)run(db=>{const a=db.cards,x=a.findIndex(c=>c.id===d.m),y=a.findIndex(c=>c.id===n);if(x>=0&&y>=0)[a[x],a[y]]=[a[y],a[x]]},'Reordenar')}}
/* Editor de subcategorías (se guarda en content.json > subs) */
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function seed(){if(!GH.ready())return say('#seedMsg','Primero guardá la conexión con GitHub (paso 1).');
  try{say('#seedMsg','Creando...',1);const sd=await (await fetch('seed-special.json?t='+Date.now())).json();
    const db=await GH.mutate(db=>{const ids=new Set(db.cards.map(c=>c.id));db.cards.push(...sd.filter(c=>!ids.has(c.id)))},'Crear estructura SPECIAL TV');
    LIST=db.cards;fillParent();draw();say('#seedMsg','Listo ✔ Se ve en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1)}catch(x){say('#seedMsg','Error: '+x.message)}}
function sInit(){$('#seedBtn').onclick=seed;const s=$('#sCat');s.innerHTML=F().cat.innerHTML;s.onchange=sDraw;$('#sAdd').onclick=sAdd;$('#sList').onclick=sClick;sDraw()}
function sDraw(){const c=$('#sCat').value,L=CONFIG.subs[c]||[];
  $('#sList').innerHTML=L.map(x=>`<div class="item"><span class="row"><input data-en="${esc(x.id)}" value="${esc(x.en)}" placeholder="Inglés"><input data-es="${esc(x.id)}" value="${esc(x.es||'')}" placeholder="Español"></span><span class="row"><button type="button" data-sv="${esc(x.id)}">Guardar</button><button type="button" data-sx="${esc(x.id)}">Borrar</button></span></div>`).join('')||'<p class="hint">Esta categoría todavía no tiene subcategorías.</p>'}
async function sSave(fn,msg){if(!GH.ready())return say('#sMsg','Primero guardá la conexión con GitHub (paso 1).');
  try{say('#sMsg','Guardando...',1);const c=$('#sCat').value;
    const db=await GH.mutate(db=>{if(!db.subs)db.subs=JSON.parse(JSON.stringify(CONFIG.subs));if(!db.subs[c])db.subs[c]=[];fn(db.subs[c],db)},msg);
    CONFIG.subs=db.subs;fillSub();sDraw();say('#sMsg','Listo ✔ Se actualiza en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1)}catch(x){say('#sMsg','Error: '+x.message)}}
function sAdd(){const en=$('#sEn').value.trim(),es=$('#sEs').value.trim(),id=slug(en);
  if(!en||!id)return say('#sMsg','Escribí el nombre en inglés.');
  if((CONFIG.subs[$('#sCat').value]||[]).some(x=>x.id===id))return say('#sMsg','Ya existe una subcategoría con ese nombre.');
  sSave(a=>{a.push({id,en,es:es||en})},'Agregar subcategoría: '+en).then(()=>{$('#sEn').value=$('#sEs').value=''})}
function sClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset,c=$('#sCat').value;
  if(d.sv){const en=$(`[data-en="${d.sv}"]`).value.trim(),es=$(`[data-es="${d.sv}"]`).value.trim();if(!en)return say('#sMsg','El nombre en inglés no puede quedar vacío.');
    return sSave(a=>{const x=a.find(y=>y.id===d.sv);if(x){x.en=en;x.es=es||en}},'Renombrar subcategoría: '+en)}
  if(d.sx){const n=LIST.filter(x=>x.cat===c&&x.sub===d.sx).length;if(n)return say('#sMsg',`No se puede borrar: tiene ${n} entrada(s). Movelas o borralas primero.`);
    if(d.arm!=='1'){d.arm='1';b.textContent='¿Seguro?';return}
    return sSave((a,db)=>{db.subs[c]=a.filter(y=>y.id!==d.sx)},'Borrar subcategoría')}}


init();
