/* Conexión con GitHub (la usan el panel y el modo edición). El token se guarda solo en este navegador. */
const GH=(()=>{
  const G={owner:location.hostname.endsWith('github.io')?location.hostname.split('.')[0]:'',repo:location.pathname.split('/')[1]||'',branch:'main',token:''};
  try{Object.assign(G,JSON.parse(localStorage.getItem('dr_gh')||'{}'))}catch(e){}
  const api=p=>`https://api.github.com/repos/${G.owner}/${G.repo}/contents/${p}`;
  const b64=x=>{let s='';for(const b of new TextEncoder().encode(x))s+=String.fromCharCode(b);return btoa(s)};
  async function req(p,opt){const h={Authorization:'Bearer '+G.token,Accept:'application/vnd.github+json'};
    const r=await fetch(api(p)+(opt?'':'?ref='+G.branch+'&t='+Date.now()),opt?{...opt,headers:{...h,'Content-Type':'application/json'}}:{headers:h,cache:'no-store'});
    const j=await r.json().catch(()=>({}));if(!r.ok){const why={401:'El token no es válido: está mal copiado, vencido o fue revocado. Generá uno nuevo y pegalo completo.',403:'El token no tiene permiso. En "Repository permissions" poné Contents: Read and write.',404:'No se encontró el repositorio o content.json. Revisá usuario, repositorio y rama, y que el token tenga acceso a este repositorio.'}[r.status];throw new Error(r.status+': '+(why||j.message||'error'))}return j}
  const put=(p,content,message,sha)=>req(p,{method:'PUT',body:JSON.stringify({message,content,branch:G.branch,sha})});
  async function readDB(){const j=await req('content.json');return{sha:j.sha,db:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0))))}}
  async function mutate(fn,msg){let err;/* Si GitHub dice 409 (el archivo cambió justo antes), se vuelve a leer la versión nueva y se reintenta */
    for(let i=0;i<4;i++){try{const{sha,db}=await readDB();if(typeof withShorts==='function')withShorts(db);fn(db);await put('content.json',b64(JSON.stringify(db,null,2)),msg,sha);return db}
      catch(x){err=x;if(!/^409/.test(x.message))throw x;await new Promise(r=>setTimeout(r,1500*(i+1)))}}
    throw new Error(err.message+' — se reintentó 4 veces. Esperá 1 minuto, recargá con Ctrl + F5 y probá de nuevo.')}
  async function shrink(file,max){const b=await createImageBitmap(file),s=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');
    c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82).split(',')[1]}
  const save=g=>{Object.assign(G,g);try{localStorage.setItem('dr_gh',JSON.stringify(G))}catch(e){}};
  return{G,put,readDB,mutate,shrink,save,ready:()=>!!G.token};
})();
