/* Conexión con GitHub (la usan el panel y el modo edición). El token se guarda solo en este navegador. */
const GH=(()=>{
  const G={owner:location.hostname.endsWith('github.io')?location.hostname.split('.')[0]:'',repo:location.pathname.split('/')[1]||'',branch:'main',token:''};
  try{Object.assign(G,JSON.parse(localStorage.getItem('dr_gh')||'{}'))}catch(e){}
  const api=p=>`https://api.github.com/repos/${G.owner}/${G.repo}/contents/${p}`;
  const b64=x=>{let s='';for(const b of new TextEncoder().encode(x))s+=String.fromCharCode(b);return btoa(s)};
  async function req(p,opt){const h={Authorization:'Bearer '+G.token,Accept:'application/vnd.github+json'};
    const r=await fetch(api(p)+(opt?'':'?ref='+G.branch),opt?{...opt,headers:{...h,'Content-Type':'application/json'}}:{headers:h});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(r.status+': '+(j.message||'error'));return j}
  const put=(p,content,message,sha)=>req(p,{method:'PUT',body:JSON.stringify({message,content,branch:G.branch,sha})});
  async function readDB(){const j=await req('content.json');return{sha:j.sha,db:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0))))}}
  async function mutate(fn,msg){const{sha,db}=await readDB();fn(db);await put('content.json',b64(JSON.stringify(db,null,2)),msg,sha);return db}
  async function shrink(file,max){const b=await createImageBitmap(file),s=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');
    c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82).split(',')[1]}
  const save=g=>{Object.assign(G,g);try{localStorage.setItem('dr_gh',JSON.stringify(G))}catch(e){}};
  return{G,put,readDB,mutate,shrink,save,ready:()=>!!G.token};
})();
