// Sirve ver.html cuando la dirección es un nombre (ej. /lady-and-the-tramp)
import{api}from'./comments.js';
/* Facebook: resuelve enlaces cortos (facebook.com/share/v/..., fb.watch/...) al enlace real del video, para poder insertarlo */
const FBH=/^(?:[\w-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)$/i;
async function fbResolve(u){
  const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'content-type':'application/json','cache-control':s===200?'public, max-age=86400':'no-store'}});
  let t;try{t=new URL(u.searchParams.get('u')||'')}catch{return J({error:'bad'},400)}
  if(!/^https?:$/.test(t.protocol)||!FBH.test(t.hostname))return J({error:'host'},400);
  for(let i=0;i<6;i++){
    let r;try{r=await fetch(t.href,{redirect:'manual',headers:{'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36','accept-language':'en-US,en;q=0.9'}})}catch{break}
    const loc=r.headers.get('location');
    if(r.status>=300&&r.status<400&&loc){let n;try{n=new URL(loc,t)}catch{break}
      if(!FBH.test(n.hostname))break;
      const nx=/^\/login/.test(n.pathname)&&n.searchParams.get('next');
      if(nx){try{n=new URL(nx)}catch{break}if(!FBH.test(n.hostname))break}
      t=n;continue}
    if(r.status===200){const h=(await r.text()).slice(0,200000),m=/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)/i.exec(h)||/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i.exec(h);
      if(m){try{const n=new URL(m[1].replace(/&amp;/g,'&'));if(FBH.test(n.hostname))t=n}catch{}}}
    break}
  const keep=t.pathname.startsWith('/watch')?['v']:[];[...t.searchParams.keys()].forEach(k=>{if(!keep.includes(k))t.searchParams.delete(k)});t.hash='';
  if(t.hostname!=='fb.watch')t.hostname='www.facebook.com';
  return J({url:t.href})}
export default{async fetch(req,env){const u=new URL(req.url);
  if(u.pathname==='/api/fbresolve')return fbResolve(u);
  if(u.pathname.startsWith('/api/'))return api(req,env);
  if(/^\/[a-z0-9-]+$/.test(u.pathname)){const r=await env.ASSETS.fetch(req);return r.status===404?env.ASSETS.fetch(new URL('/ver',u)):r}
  return env.ASSETS.fetch(req)}};
