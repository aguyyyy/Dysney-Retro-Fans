const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let LOCKED=false;try{LOCKED=sessionStorage.getItem('dr_admin')!=='1'}catch(e){}
if(LOCKED){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:#fff;display:grid;place-items:center';
o.innerHTML='<form style="display:grid;gap:10px;width:min(320px,90vw);font:16px sans-serif"><h3 style="margin:0">Acceso de administrador</h3><input name="u" autocomplete="username" placeholder="Usuario" style="padding:10px"><input name="p" type="password" autocomplete="current-password" placeholder="Clave" style="padding:10px"><p style="color:#c00;margin:0;min-height:1.2em"></p><button style="padding:10px">Entrar</button><a href="index.html" style="text-align:center">← Volver a la web</a></form>';
document.body.appendChild(o);const f=o.querySelector('form');
f.onsubmit=e=>{e.preventDefault();if(f.u.value===CONFIG.adminUser&&f.p.value===CONFIG.adminPass){try{sessionStorage.setItem('dr_admin','1')}catch(x){}location.reload()}else f.querySelector('p').textContent='Datos incorrectos'}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G=GH.G,P=new URLSearchParams(location.search),F=()=>$('#pubForm'),KIND={read:'Lectura',video:'Video',collection:'Subcategoría'};
let UI={es:{}},LIST=[],editing=null,exPages=[],exGal=[],ctx=null;
const say=(id,m,ok)=>{const e=$(id);e.textContent=m;e.className=ok?'ok':'err'};
const csv=s=>s.split(',').map(x=>x.trim()).filter(Boolean),hs=s=>s.split(/[\s,]+/).filter(Boolean),wait=ms=>new Promise(r=>setTimeout(r,ms));
const fchecked=()=>$$('#flagBox input:checked').map(i=>i.value);
function fillSub(){const f=F(),v=f.sub.value;f.sub.innerHTML='<option value="">— Sin subcategoría —</option>'+(CONFIG.subs[f.cat.value]||[]).map(s=>`<option value="${s.id}">${esc(s.es||s.en)}</option>`).join('');f.sub.value=v;man()}
const man=()=>{const b=$('#manageBtn');b.disabled=false;b.textContent=F().sub.value?'Gestionar material de esta subcategoría':'Gestionar material de una subcategoría (elegí una arriba)'};
const HINT={read:'Lectura: subí la portada y las imágenes. En la web se podrán leer en modo normal o webtoon.',video:'Video: subí la imagen del reproductor (portada) y marcá las banderas que uses; al marcar cada una aparece su URL. En la web se verá la portada con las banderas en el centro como botones de play: al tocar una, se reproduce su video ahí mismo, en tu página.',collection:'Subcategoría: la portada abre una sección con más carátulas. Elegí la subcategoría más abajo; en cuanto la elijas se activa el botón para cargar material ahí.'};
function flagUI(){const v=F().kind.value==='video';$$('#flagBox .frow').forEach(r=>{r.querySelector('[data-v]').hidden=!(v&&r.querySelector('input[type=checkbox]').checked)})}
function kindUI(){const k=F().kind.value;$('#grpRead').hidden=k!=='read';$('#grpVideo').hidden=k!=='video';flagUI();$('#kindHint').textContent=HINT[k]||'';man()}
async function init(){
  try{UI=await (await fetch('i18n.json')).json()}catch(e){}
  const f=F(),E=Object.entries(CONFIG.flags),nm=k=>esc(UI.es['fl_'+k]||k);
  f.cat.innerHTML=CONFIG.categories.map(k=>`<option value="${k}">${esc(UI.es['c_'+k]||k)}</option>`).join('');
  $('#fCat').innerHTML='<option value="">Todas</option>'+f.cat.innerHTML;
  $('#flagBox').innerHTML=E.map(([k,e])=>`<div class="frow"><label class="chk"><input type="checkbox" value="${k}"> ${flagEl(k)} ${nm(k)}</label><input data-v="${k}" placeholder="URL del video de ${nm(k)} (https://...)" hidden></div>`).join('');$('#flagBox').onchange=flagUI;
  if(G.owner===CONFIG.adminUser||G.token===CONFIG.adminPass)GH.save({owner:location.hostname.endsWith('github.io')?location.hostname.split('.')[0]:'',token:''});
  const g=$('#ghForm');['owner','repo','branch','token'].forEach(k=>g[k].value=G[k]||'');
  g.onsubmit=connect;$('#ghClear').onclick=()=>{GH.save({token:''});g.token.value='';say('#ghMsg','Token borrado de este dispositivo.',1);list()};
  f.onsubmit=pub;f.kind.onchange=()=>{kindUI();shUI()};f.cat.onchange=()=>{fillSub();shUI()};f.year.addEventListener('input',()=>shUI());f.title_en.addEventListener('input',()=>shUI());$('#shSel').onchange=e=>{const y=e.target.value;if(y&&shDec({year:f.year.value})!==+y)f.year.value=y+'s';shUI()};
  f.sub.onchange=()=>{man();if(f.cat.value==='shorts')checkChar(f.sub.value)};
  $('#manageBtn').onclick=()=>{if(!f.sub.value)return say('#pubMsg','Elegí primero una subcategoría en la lista de arriba.');setCtx({cat:f.cat.value,sub:f.sub.value})};$('#ctxOff').onclick=()=>setCtx(null);$('#editOff').onclick=cancelEdit;
  $('#addBlock').onclick=()=>{addBlock();renum()};$('#exGal').onclick=e=>arrClick(e,exGal,drawGal);$('#blocks').onclick=blocksClick;$('#blocks').onchange=e=>{const c=e.target.closest('[data-c]');if(c)$(`[data-bv="${c.dataset.c}"]`,c.closest('.blk')).hidden=!c.checked};
  $('#fCat').onchange=draw;$('#list').onclick=listClick;$('#exPages').onclick=pagesClick;
  fillSub();kindUI();shUI();sInit();F().parent.onchange=applyParent;if(P.get('cat')&&P.get('sub'))setCtx({cat:P.get('cat'),sub:P.get('sub')});
  await list();if(P.get('edit'))loadEdit(P.get('edit'));
}
function setCtx(c){ctx=c;const f=F();$('#ctxBar').hidden=!c;f.cat.disabled=f.sub.disabled=false;
  if(c){f.cat.value=c.cat;fillSub();f.sub.value=c.sub;if(f.kind.value==='collection')f.kind.value='read';kindUI();
    $('#ctxTxt').textContent=`Cargando material en: ${UI.es['c_'+c.cat]||c.cat} › ${subName(c.cat,c.sub,'es')}`;f.cat.disabled=f.sub.disabled=true;f.scrollIntoView({behavior:'smooth'})}
  draw()}
async function connect(e){e.preventDefault();const g=e.target;
  if(g.token.value.trim()===CONFIG.adminPass||g.owner.value.trim()===CONFIG.adminUser)return say('#ghMsg','El navegador autocompletó tu usuario o clave de ADMIN en estos campos. Acá va tu usuario real de GitHub y el token de GitHub.');GH.save({owner:g.owner.value.trim(),repo:g.repo.value.trim(),branch:g.branch.value.trim()||'main',token:g.token.value.replace(/[\s"']/g,'')});
  try{await GH.readDB();say('#ghMsg',`Conectado a ${G.owner}/${G.repo} ✔`,1);list()}catch(x){say('#ghMsg','No se pudo conectar: '+x.message)}}
function resetForm(){const f=F(),k=[f.kind.value,f.cat.value,f.sub.value];f.reset();f.kind.value=k[0];f.cat.value=k[1];fillSub();f.sub.value=k[2];exPages=[];drawPages();exGal=[];drawGal();$('#blocks').innerHTML='';kindUI();$('#shChars').innerHTML='';shUI()}
async function pub(e){e.preventDefault();const f=e.target,b=$('#saveBtn');
  if(!GH.ready())return say('#pubMsg','Primero guardá la conexión con GitHub (paso 1).');
  const kind=f.kind.value,fl=fchecked(),vids={};
  if(kind==='video'){if(!fl.length)return say('#pubMsg','Marcá al menos una bandera y pegá su URL.');fl.forEach(k=>{const v=unwrap($(`[data-v=${k}]`).value);if(v)vids[k]=v});const miss=fl.find(k=>!vids[k]);if(miss)return say('#pubMsg','Falta la URL de la bandera: '+(UI.es['fl_'+miss]||miss));if(Object.values(vids).some(v=>!/^https?:\/\//i.test(v)))return say('#pubMsg','Las URLs deben empezar con http:// o https://')}
  if(f.cat.value==='specialtv'&&kind!=='collection'&&!f.parent.value)return say('#pubMsg','En SPECIAL TV el contenido va dentro de una portada: elegí en «Dentro de» la década o sección (ej. Disney Christmas Parade › Parade · 90s).');
  if(kind==='collection'&&!f.sub.value&&!f.parent.value&&f.cat.value!=='specialtv')return say('#pubMsg','Elegí la subcategoría a la que lleva esta portada.');
  if(f.cat.value==='shorts'&&kind!=='collection'&&!$$('#shChars input:checked').length)return say('#pubMsg','Cortometrajes: elegí la década y marcá al menos un personaje (o «Otros»).');
  const pg=[...f.pages.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(kind==='read'&&!pg.length&&!exPages.length)return say('#pubMsg','Elegí al menos una imagen del contenido.');
  const bl=kind==='video'?$$('#blocks .blk').map(readBlock):[];
  for(let i=0;i<bl.length;i++){const x=bl[i];if(!Object.keys(x.vids).length&&!x.miss.length)return say('#pubMsg',`Bloque ${i+2}: marcá al menos una bandera y pegá su URL.`);
    if(x.miss.length)return say('#pubMsg',`Bloque ${i+2}: falta la URL de la bandera ${UI.es['fl_'+x.miss[0]]||x.miss[0]}.`);
    if(Object.values(x.vids).some(v=>!/^https?:\/\//i.test(v)))return say('#pubMsg',`Bloque ${i+2}: las URLs deben empezar con http:// o https://`)}
  b.disabled=true;
  try{const id=editing||'p'+Date.now(),dir='images/posts/'+id+'/',t=f.title_en.value.trim(),st=Date.now();
    const patch={kind,cat:f.cat.value,sub:f.sub.value,flags:kind==='video'?Object.keys(vids):fl,title:{en:t,es:f.title_es.value.trim()||t},desc:{en:f.desc_en.value.trim(),es:f.desc_es.value.trim()||f.desc_en.value.trim()},
      origin:f.origin.value.trim(),characters:f.characters.value.trim(),year:f.year.value.trim(),parent:f.parent.value,theme:kind==='collection'?f.theme.value:'',tags:csv(f.tags.value),hashtags:hs(f.hashtags.value),link:f.link.value.trim(),videos:vids,soon:!!(f.soon&&f.soon.checked)};
    if(f.cat.value==='shorts'&&kind!=='collection'){patch.chars=$$('#shChars input:checked').map(i=>i.value);patch.sub=patch.chars[0]||''}
    if(f.cover.files[0]){say('#pubMsg','Subiendo portada...',1);patch.cover=dir+'cover'+st+'.jpg';await GH.put(patch.cover,await GH.shrink(f.cover.files[0],900),'Portada: '+t);await wait(700)}
    if(kind==='read'){const np=[];for(let i=0;i<pg.length;i++){say('#pubMsg',`Subiendo imagen ${i+1} de ${pg.length}...`,1);const p=dir+'p'+st+'_'+String(i+1).padStart(3,'0')+'.jpg';await GH.put(p,await GH.shrink(pg[i],1400),'Imagen: '+t);np.push(p);await wait(700)}patch.pages=[...exPages,...np]}
    if(kind==='video'){
      const gp=[...f.gallery.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})),ng=[];
      for(let i=0;i<gp.length;i++){say('#pubMsg',`Subiendo galería ${i+1} de ${gp.length}...`,1);const p=dir+'g'+st+'_'+String(i+1).padStart(3,'0')+'.jpg';await GH.put(p,await GH.shrink(gp[i],1400),'Galería: '+t);ng.push(p);await wait(700)}
      patch.gallery=[...exGal,...ng];const out=[];
      for(let bi=0;bi<bl.length;bi++){const x=bl[bi];let cv=x.el._cover||'';
        if(x.cover){say('#pubMsg',`Subiendo portada del bloque ${bi+2}...`,1);cv=dir+'b'+st+'_'+(bi+1)+'_cover.jpg';await GH.put(cv,await GH.shrink(x.cover,900),'Portada bloque: '+t);await wait(700)}
        const nb=[];for(let gi=0;gi<x.gal.length;gi++){say('#pubMsg',`Bloque ${bi+2}: subiendo imagen ${gi+1} de ${x.gal.length}...`,1);const p=dir+'b'+st+'_'+(bi+1)+'_g'+String(gi+1).padStart(3,'0')+'.jpg';await GH.put(p,await GH.shrink(x.gal[gi],1400),'Galería bloque: '+t);nb.push(p);await wait(700)}
        out.push({label:x.label,cover:cv,flags:Object.keys(x.vids),videos:x.vids,desc:x.desc,gallery:[...x.el._gal,...nb]})}
      patch.blocks=out;patch.more={en:f.more_en.value.trim(),es:f.more_es.value.trim()||f.more_en.value.trim()};patch.related=[...f.related.selectedOptions].map(o=>o.value);}{const b=slugify(f.slug.value||t)||'video';let s=b,n=2;while(RESERVED.includes(s)||LIST.some(x=>x.id!==editing&&slugOf(x,LIST)===s))s=b+'-'+n++;patch.slug=s}patch.home=f.home.checked;patch.extra=$$('#extraBox input:checked').map(i=>i.value);if(patch.cat==='shorts'&&kind!=='collection'&&$('#shMov').value)patch.extra=[...new Set([...patch.extra,'col:'+$('#shMov').value])];
    if(kind!=='collection'&&LIST.some(c=>c.id===patch.parent&&c.shg))patch.parent='';
    say('#pubMsg','Guardando el contenido...',1);
    await GH.mutate(db=>{if(editing){const c=db.cards.find(x=>x.id===editing);if(c){Object.assign(c,patch);delete c.lang}}else db.cards.unshift({id,cover:'',pages:[],...patch})},(editing?'Editar: ':'Nueva entrada: ')+t);
    const was=editing;if(was)cancelEdit();else resetForm();
    say('#pubMsg',(was?'Cambios guardados ✔':'Publicado ✔')+' Se verá en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1);list()
  }catch(x){say('#pubMsg','Error: '+x.message)}
  b.disabled=false}
function loadEdit(id){const c=LIST.find(x=>x.id===id);if(!c)return;if(ctx)setCtx(null);editing=id;const f=F();
  f.kind.value=c.kind||'read';f.parent.value=c.parent||'';f.theme.value=c.theme||'';if(f.soon)f.soon.checked=!!c.soon;f.kind.disabled=!!c.kind;f.cat.value=c.cat;fillSub();f.sub.value=c.sub||'';
  const fl=flagsOf(c);$$('#flagBox input').forEach(i=>i.checked=fl.includes(i.value));
  f.title_en.value=c.title.en||'';f.title_es.value=c.title.es||'';f.slug.value=c.slug||'';fillMov();{const m=c.cat==='shorts'?(c.extra||[]).find(k=>k.startsWith('col:')&&LIST.some(x=>'col:'+x.id===k&&x.cat==='movies')):'';$('#shMov').value=m?m.slice(4):'';fillExtra((c.extra||[]).filter(k=>k!==m))}f.home.checked=!!c.home;f.year.value=c.year||'';f.origin.value=c.origin||'';f.characters.value=c.characters||'';shUI(c);
  f.tags.value=(c.tags||[]).join(', ');f.hashtags.value=(c.hashtags||[]).join(' ');f.link.value=c.link||'';f.desc_en.value=(c.desc&&c.desc.en)||'';f.desc_es.value=(c.desc&&c.desc.es)||'';
  $$('#flagBox [data-v]').forEach(i=>i.value=(c.videos&&c.videos[i.dataset.v])||'');exPages=[...(c.pages||[])];drawPages();
  exGal=[...(c.gallery||[])];drawGal();$('#blocks').innerHTML='';(c.blocks||[]).forEach(addBlock);renum();
  f.more_en.value=(c.more&&c.more.en)||'';f.more_es.value=(c.more&&c.more.es)||'';fillRelated();[...f.related.options].forEach(o=>o.selected=(c.related||[]).includes(o.value));kindUI();
  $('#editBar').hidden=false;$('#editTxt').textContent='Editando: '+(c.title.es||c.title.en);$('#saveBtn').textContent='Guardar cambios';f.scrollIntoView({behavior:'smooth'})}
function cancelEdit(){editing=null;const f=F();f.kind.disabled=false;$('#editBar').hidden=true;$('#saveBtn').textContent='Publicar';resetForm()}
function drawPages(){$('#exPages').innerHTML=exPages.length?'<p class="hint">Imágenes actuales (reordenalas o quitalas):</p>'+exPages.map((p,i)=>`<div class="item"><span><img src="${esc(p)}" width="40" alt=""> ${i+1}</span><span class="row"><button type="button" data-a="up" data-i="${i}">↑</button><button type="button" data-a="dn" data-i="${i}">↓</button><button type="button" data-a="rm" data-i="${i}">Quitar</button></span></div>`).join(''):''}
function pagesClick(e){const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;if(a==='rm')exPages.splice(i,1);else{const n=i+(a==='up'?-1:1);if(n>=0&&n<exPages.length)[exPages[i],exPages[n]]=[exPages[n],exPages[i]]}drawPages()}
async function list(){const L=$('#list');
  try{const on=GH.ready(),d=withShorts(on?(await GH.readDB()).db:await (await fetch('content.json?t='+Date.now(),{cache:'no-store'})).json());if(d.subs){CONFIG.subs=fixSubs(d.subs);fillSub();sDraw()}LIST=d.cards;fillParent();fillRelated();shUI();if(on)draw();else L.textContent='Conectá GitHub (paso 1) para ver las entradas.'}catch(x){L.textContent='Error: '+x.message}}
const rows=()=>{const fc=$('#fCat').value;return LIST.filter(c=>(!ctx||(c.cat===ctx.cat&&c.sub===ctx.sub))&&(!fc||c.cat===fc))};
const pName=(c,n=0)=>{const p=n<8&&c.parent&&c.parent!==c.id?LIST.find(x=>x.id===c.parent):null;return (p?pName(p,n+1)+' › ':'')+(c.title.es||c.title.en)};
function fillMov(){const s=$('#shMov'),v=s.value;s.innerHTML='<option value="">— Ninguna —</option>'+LIST.filter(c=>c.cat==='movies'&&c.kind==='collection'&&c.id!==editing).map(c=>`<option value="${esc(c.id)}">${esc(pName(c))}${c.decade?' (sección de la década)':''}</option>`).join('');s.value=v}
function fillParent(){fillMov();fillExtra();const f=F(),v=f.parent.value||PP;f.parent.innerHTML='<option value="">— Ninguna (queda en el inicio) —</option>'+LIST.filter(c=>c.kind==='collection'&&c.id!==editing).map(c=>`<option value="${esc(c.id)}">${esc(pName(c))}</option>`).join('');f.parent.value=v||'';if(PP&&f.parent.value===PP){applyParent();PP=''}}
function fillExtra(sel){const box=$('#extraBox'),v=sel||$$('#extraBox input:checked').map(i=>i.value),o=[];
  CONFIG.categories.filter(k=>k!=='specialtv').forEach(k=>{const n=UI.es['c_'+k]||k;o.push([k+':',k==='movies'?n+' (década según el año)':n]);(CONFIG.subs[k]||[]).forEach(s=>o.push([k+':'+s.id,n+' › '+(s.es||s.en)]))});
  LIST.filter(c=>c.kind==='collection'&&!c.decade&&c.id!==editing).forEach(c=>o.push(['col:'+c.id,'Dentro de: '+pName(c)]));
  box.innerHTML=o.map(([k,n])=>`<label style="display:block"><input type="checkbox" style="width:auto" value="${esc(k)}"${v.includes(k)?' checked':''}> ${esc(n)}</label>`).join('')}
function applyParent(){const f=F(),p=LIST.find(c=>c.id===f.parent.value);if(p){
  if(f.cat.value==='shorts'&&p.cat==='movies'){$('#shMov').value=p.id;f.parent.value='';return}f.cat.value=p.cat;fillSub();f.sub.value=p.sub||'';
  if(p.shg==='dec'&&shDec({year:f.year.value})!==+p.shk)f.year.value=p.shk+'s';shUI();if(p.shg==='chr')checkChar(p.shk)}}
const checkChar=id=>$$('#shChars input').forEach(i=>{if(i.value===id)i.checked=true});
let PP=new URLSearchParams(location.search).get('parent')||'';
function draw(){$('#list').innerHTML=rows().map(c=>`<div class="item"><span>${esc(c.title.es||c.title.en)} <small>(${esc(KIND[c.kind]||'—')} · ${esc(UI.es['c_'+c.cat]||c.cat)}${c.sub?' › '+esc(subName(c.cat,c.sub,'es')):''}) ${flagsOf(c).map(flagEl).join('')}</small></span><span class="row"><button data-e="${esc(c.id)}">Editar</button><button data-m="${esc(c.id)}" data-d="-1">↑</button><button data-m="${esc(c.id)}" data-d="1">↓</button><button data-x="${esc(c.id)}">Borrar</button></span></div>`).join('')||'No hay entradas acá.'}
async function run(fn,msg){try{say('#listMsg','Guardando...',1);await GH.mutate(fn,msg);say('#listMsg','Listo ✔ Se actualiza en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1);list()}catch(x){say('#listMsg','Error: '+x.message)}}
function listClick(e){const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.e)return loadEdit(d.e);
  if(d.x){if(d.arm!=='1'){d.arm='1';b.textContent='¿Seguro?';return}return run(db=>{db.cards=db.cards.filter(c=>c.id!==d.x)},'Borrar entrada')}
  if(d.m){const ids=rows().map(c=>c.id),n=ids[ids.indexOf(d.m)+Number(d.d)];if(n)run(db=>{const a=db.cards,x=a.findIndex(c=>c.id===d.m),y=a.findIndex(c=>c.id===n);if(x>=0&&y>=0)[a[x],a[y]]=[a[y],a[x]]},'Reordenar')}}
/* Galería, bloques extra y videos relacionados (solo tipo Video) */
const galItems=a=>a.length?'<p class="hint">Imágenes actuales (reordenalas o quitalas):</p>'+a.map((p,i)=>`<div class="item"><span><img src="${esc(p)}" width="40" alt=""> ${i+1}</span><span class="row"><button type="button" data-a="up" data-i="${i}">↑</button><button type="button" data-a="dn" data-i="${i}">↓</button><button type="button" data-a="rm" data-i="${i}">Quitar</button></span></div>`).join(''):'';
const drawGal=()=>{$('#exGal').innerHTML=galItems(exGal)};
function arrClick(e,arr,redraw){const b=e.target.closest('button[data-a]');if(!b)return;const i=+b.dataset.i,a=b.dataset.a;if(a==='rm')arr.splice(i,1);else{const n=i+(a==='up'?-1:1);if(n>=0&&n<arr.length)[arr[i],arr[n]]=[arr[n],arr[i]]}redraw()}
function fillRelated(){const s=F().related,v=[...s.selectedOptions].map(o=>o.value);s.innerHTML=LIST.filter(c=>c.kind==='video'&&c.id!==editing).map(c=>`<option value="${esc(c.id)}">${esc(pName(c))}</option>`).join('');[...s.options].forEach(o=>o.selected=v.includes(o.value))}
const renum=()=>$$('#blocks .blk').forEach((e,i)=>e.querySelector('[data-n]').textContent='Bloque '+(i+2));
function addBlock(b){b=b&&b.nodeType?{}:(b||{});const el=document.createElement('div');el.className='blk';el._gal=[...(b.gallery||[])];el._cover=b.cover||'';
  const vs=b.videos||{},nm=k=>esc(UI.es['fl_'+k]||k),lb=b.label||{};
  el.innerHTML=`<div class="bhead"><b data-n></b><span class="row"><button type="button" data-b="up">↑</button><button type="button" data-b="dn">↓</button><button type="button" data-b="rm">Quitar bloque</button></span></div>
  <label>Nombre de esta versión en español (ej. «Versión remasterizada»)</label><input data-f="label_es" value="${esc(lb.es||'')}">
  <label>Nombre en inglés (si queda vacío se usa el español)</label><input data-f="label_en" value="${esc(lb.en||'')}">
  <label>Portada del bloque (horizontal 3:2).${b.cover?' Ya tiene una: elegí otra solo si querés reemplazarla.':''}</label><input type="file" data-f="cover" accept="image/*">
  <label>Banderas de este bloque (al marcar cada una aparece su URL)</label>
  ${Object.entries(CONFIG.flags).map(([k,e])=>`<div class="frow"><label class="chk"><input type="checkbox" data-c="${k}" ${vs[k]?'checked':''}> ${flagEl(k)} ${nm(k)}</label><input data-bv="${k}" value="${esc(vs[k]||'')}" placeholder="URL del video de ${nm(k)} (https://...)" ${vs[k]?'':'hidden'}></div>`).join('')}
  <label>Descripción en español</label><textarea data-f="desc_es" rows="3">${esc(b.desc&&b.desc.es||'')}</textarea>
  <label>Descripción en inglés (si queda vacía se usa la española)</label><textarea data-f="desc_en" rows="3">${esc(b.desc&&b.desc.en||'')}</textarea>
  <div data-gal></div><label>Imágenes de la galería de este bloque (elegí varias; se ordenan por nombre)</label><input type="file" data-f="gallery" accept="image/*" multiple>`;
  $('#blocks').appendChild(el);drawBG(el)}
const drawBG=el=>{el.querySelector('[data-gal]').innerHTML=galItems(el._gal)};
function blocksClick(e){const b=e.target.closest('button');if(!b)return;const el=b.closest('.blk');
  if(b.dataset.a)return arrClick(e,el._gal,()=>drawBG(el));
  const a=b.dataset.b;if(a==='rm'){if(confirm('¿Quitar este bloque? (se aplica al publicar)')){el.remove();renum()}}
  else if(a==='up'&&el.previousElementSibling){el.parentNode.insertBefore(el,el.previousElementSibling);renum()}
  else if(a==='dn'&&el.nextElementSibling){el.parentNode.insertBefore(el.nextElementSibling,el);renum()}}
function readBlock(el){const g=n=>el.querySelector(`[data-f=${n}]`),vids={},miss=[];
  $$('[data-c]:checked',el).forEach(c=>{const v=unwrap($(`[data-bv="${c.dataset.c}"]`,el).value);v?vids[c.dataset.c]=v:miss.push(c.dataset.c)});
  const les=g('label_es').value.trim(),len=g('label_en').value.trim(),des=g('desc_es').value.trim(),den=g('desc_en').value.trim();
  return{el,vids,miss,label:{es:les||len,en:len||les},desc:{es:des||den,en:den||des},cover:g('cover').files[0]||null,gal:[...g('gallery').files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}))}}
/* Editor de subcategorías (se guarda en content.json > subs) */
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function seed(){if(!GH.ready())return say('#seedMsg','Primero guardá la conexión con GitHub (paso 1).');
  try{say('#seedMsg','Creando...',1);const sd=await (await fetch('seed-special.json?t='+Date.now())).json();
    const db=await GH.mutate(db=>{const ids=new Set(db.cards.map(c=>c.id));db.cards.push(...sd.filter(c=>!ids.has(c.id)))},'Crear estructura SPECIAL TV');
    LIST=db.cards;fillParent();draw();say('#seedMsg','Listo ✔ Se ve en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1)}catch(x){say('#seedMsg','Error: '+x.message)}}
/* Cortometrajes: casillas de personajes y década automática */
function shUI(c){const f=F(),on=f.cat.value==='shorts'&&f.kind.value!=='collection',p=LIST.find(x=>x.id===f.parent.value);
  $('#shBox').hidden=!on;$('#parentWrap').hidden=on&&!(p&&!p.shg);if(!on)return;
  const cur=c?shChars(c):$$('#shChars input:checked').map(i=>i.value);if(!c&&!cur.length&&f.sub.value)cur.push(f.sub.value);
  $('#shChars').innerHTML=(CONFIG.subs.shorts||[]).map(x=>`<label class="chk"><input type="checkbox" value="${esc(x.id)}"${cur.includes(x.id)?' checked':''}> ${esc(x.es||x.en)}</label>`).join('');
  const d=shDec({year:f.year.value,title:{en:f.title_en.value}}),ok=SH_DECS.includes(d);
  $('#shSel').innerHTML='<option value="">— Elegí la década del corto —</option>'+SH_DECS.map(y=>`<option value="${y}">Cortos · Años ${y-1900}</option>`).join('');$('#shSel').value=ok?d:'';
  $('#shMini').hidden=!ok;
  $('#shDec').textContent=ok?'Se publicará en los años '+(d-1900)+' y en cada personaje marcado.':'Al elegir la década se abren los personajes.'}
/* Crea las portadas de Cortos por década y por personaje, y acomoda los cortos que ya existían */
async function seedShorts(){if(!GH.ready())return say('#seedShMsg','Primero guardá la conexión con GitHub (paso 1).');
  try{say('#seedShMsg','Creando...',1);const sd=await (await fetch('seed-cortos.json?t='+Date.now())).json();
    const db=await GH.mutate(db=>{db.subs=db.subs||{};const old=db.subs.shorts||[],want=sd.chars.map(c=>c.id);
      db.cards.forEach(c=>{if(isShort(c)&&!Array.isArray(c.chars)){c.chars=sd.migrate[c.id]||(c.sub?[c.sub]:[]);c.sub=c.chars[0]||''}});
      const used=id=>db.cards.some(c=>isShort(c)&&shChars(c).includes(id)),mk=x=>old.find(o=>o.id===x.id)||{id:x.id,en:x.en,es:x.es};
      db.subs.shorts=[...sd.chars.filter(x=>x.id!=='other').map(mk),...old.filter(o=>!want.includes(o.id)&&(o.id!=='educational'||used(o.id))),mk(sd.chars.find(x=>x.id==='other'))];
      const taken=new Set(db.cards.map(c=>c.slug).filter(Boolean)),uq=b=>{let s=b,n=2;while(taken.has(s))s=b+'-'+n++;taken.add(s);return s};
      SH_DECS.forEach(y=>{if(!db.cards.some(c=>c.shg==='dec'&&+c.shk===y))db.cards.push({id:'shd-'+y,kind:'collection',cat:'shorts',sub:'',shg:'dec',shk:String(y),flags:[],
        title:{en:y+'s Shorts',es:'Cortos · Años '+(y-1900)},desc:{en:'Every short from the '+y+'s, from any character.',es:'Todos los cortometrajes de los años '+(y-1900)+', de cualquier personaje.'},cover:'images/shorts/dec-'+y+'.svg',slug:uq('cortos-'+(y-1900)+'s')})});
      db.subs.shorts.forEach(s=>{if(!db.cards.some(c=>c.shg==='chr'&&c.shk===s.id)){const k=sd.chars.find(x=>x.id===s.id)||{};db.cards.push({id:'shc-'+s.id,kind:'collection',cat:'shorts',sub:'',shg:'chr',shk:s.id,flags:[],
        title:{en:k.tEn||s.en+' Shorts',es:k.tEs||'Cortos de '+(s.es||s.en)},desc:{en:'Shorts with '+s.en+', by decade.',es:'Los cortos de '+(s.es||s.en)+', ordenados por década.'},cover:'images/shorts/chr-'+(k.id||'other')+'.svg',slug:uq('cortos-'+slug(s.id))})}})},'Crear estructura CORTOMETRAJES');
    CONFIG.subs=fixSubs(db.subs);LIST=db.cards;fillParent();fillSub();shUI();sDraw();draw();say('#seedShMsg','Listo ✔ Se ve en la web en 1 o 2 minutos (recargá con Ctrl + F5).',1)}catch(x){say('#seedShMsg','Error: '+x.message)}}
function sInit(){$('#seedBtn').onclick=seed;$('#seedShBtn').onclick=seedShorts;const s=$('#sCat');s.innerHTML=F().cat.innerHTML;s.onchange=sDraw;$('#sAdd').onclick=sAdd;$('#sList').onclick=sClick;sDraw()}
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


if(!LOCKED)init();
