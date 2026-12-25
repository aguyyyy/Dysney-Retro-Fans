/* Admin · 2d — Galería de la página principal (la sección "Galería" del inicio).
   Sube fotos nuevas, reemplaza una, cambia el orden, edita los pies de foto o quita fotos.
   Guarda en content.json → "gallery" y las imágenes en images/gallery/. Usa la conexión del paso 1. */
(()=>{
const q=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),num=(a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true});
const msg=(m,ok)=>{const e=q('#gmMsg');e.textContent=m;e.className=ok?'ok':'err'};
let GM=[],loaded=false,busy=false;
const norm=g=>{const a=g.alt;return{src:g.src,alt:typeof a==='string'?{en:a,es:a}:{en:(a&&a.en)||'',es:(a&&a.es)||''}}};
function draw(){const L=q('#gmList');if(!loaded){L.innerHTML='';return}
  L.innerHTML=GM.length?GM.map((g,i)=>`<div class="item gm" data-i="${i}"><img src="${E(g.src)}" width="64" height="64" style="object-fit:cover" alt="" onerror="this.style.opacity=.25">
  <span class="gmtxt"><small>${i+1} · ${E(g.src)}</small><input data-k="es" value="${E(g.alt.es)}" placeholder="Pie de foto (español)"><input data-k="en" value="${E(g.alt.en)}" placeholder="Caption (English)"></span>
  <span class="row"><button type="button" data-a="up">↑</button><button type="button" data-a="dn">↓</button><label class="btn gmrep">Reemplazar foto<input type="file" accept="image/*" data-r hidden></label><button type="button" data-a="rm">Quitar</button></span></div>`).join(''):'<p class="hint">La galería está vacía. Subí fotos abajo.</p>'}
async function load(){if(!GH.ready()){loaded=false;draw();return msg('Conectá GitHub (paso 1) y tocá «Cargar galería».')}
  try{msg('Cargando galería...',1);GM=((await GH.readDB()).db.gallery||[]).map(norm);loaded=true;draw();msg('Galería cargada. Los cambios de orden, textos y «Quitar» se aplican al tocar «Guardar cambios».',1)}catch(x){msg('Error: '+x.message)}}
const save=m=>GH.mutate(db=>{db.gallery=GM.map(g=>({src:g.src,alt:{en:g.alt.en,es:g.alt.es}}))},m);
async function guard(fn){if(busy)return;if(!GH.ready())return msg('Primero guardá la conexión con GitHub (paso 1).');if(!loaded)await load();if(!loaded)return;busy=true;document.querySelectorAll('#gmSec button').forEach(b=>b.disabled=true);
  try{await fn()}catch(x){msg('Error: '+x.message)}busy=false;document.querySelectorAll('#gmSec button').forEach(b=>b.disabled=false)}
const done='Listo ✔ Se ve en la web en 1 o 2 minutos (recargá con Ctrl + F5).';
q('#gmLoad').onclick=load;
q('#gmSave').onclick=()=>guard(async()=>{msg('Guardando...',1);await save('Galería principal: orden y textos');msg(done,1)});
q('#gmAdd').onclick=()=>guard(async()=>{const fs=[...q('#gmFiles').files].sort(num);if(!fs.length)return msg('Elegí al menos una foto.');
  const st=Date.now(),n0=GM.length;let err=null;
  try{for(let i=0;i<fs.length;i++){msg(`Subiendo foto ${i+1} de ${fs.length}...`,1);const p='images/gallery/g'+st+'_'+String(i+1).padStart(3,'0')+'.jpg';
    await GH.put(p,await GH.shrink(fs[i],1200),'Galería principal: foto nueva');GM.push({src:p,alt:{en:'Photo '+(n0+i+1),es:'Foto '+(n0+i+1)}});await sleep(700)}}catch(x){err=x}
  if(GM.length>n0){msg('Guardando...',1);await save('Galería principal: agregar fotos');q('#gmFiles').value=''}
  draw();err?msg('Se subieron '+(GM.length-n0)+' de '+fs.length+'. Error: '+err.message):msg(done,1)});
q('#gmList').oninput=e=>{const k=e.target.dataset.k;if(!k)return;GM[+e.target.closest('[data-i]').dataset.i].alt[k]=e.target.value;msg('Hay cambios sin guardar: tocá «Guardar cambios».',1)};
q('#gmList').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const i=+b.closest('[data-i]').dataset.i,a=b.dataset.a;
  if(a==='rm')GM.splice(i,1);else{const n=i+(a==='up'?-1:1);if(n<0||n>=GM.length)return;[GM[i],GM[n]]=[GM[n],GM[i]]}draw();msg('Hay cambios sin guardar: tocá «Guardar cambios».',1)};
q('#gmList').onchange=e=>{const f=e.target;if(!f.hasAttribute('data-r')||!f.files[0])return;const i=+f.closest('[data-i]').dataset.i,file=f.files[0];
  guard(async()=>{msg('Subiendo la foto nueva...',1);const p='images/gallery/r'+Date.now()+'_'+(i+1)+'.jpg';await GH.put(p,await GH.shrink(file,1200),'Galería principal: reemplazo');GM[i].src=p;await save('Galería principal: reemplazar foto '+(i+1));draw();msg(done,1)})};
const gh=q('#ghForm');if(gh)gh.addEventListener('submit',()=>setTimeout(load,2500));
if(GH.ready())load();else draw();
})();
