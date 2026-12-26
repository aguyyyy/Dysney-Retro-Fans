const AV=8,J=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
let ready;
const init=db=>ready||=db.batch(['CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,provider TEXT,real_name TEXT,email TEXT,name TEXT,avatar INTEGER,banned INTEGER DEFAULT 0,created INTEGER)',
'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user TEXT,expires INTEGER)',
'CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY,page TEXT,user TEXT,body TEXT,created INTEGER)'].map(q=>db.prepare(q)));
async function verify(p,t,env){
  if(p==='google'&&env.GOOGLE_CLIENT_ID){const d=await(await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(t))).json();
    if(d.aud===env.GOOGLE_CLIENT_ID&&d.sub)return{id:'g:'+d.sub,name:d.name,email:d.email_verified==='true'?d.email:''}}
  if(p==='facebook'&&env.FB_APP_SECRET){const k=encodeURIComponent(t);
    const v=await(await fetch(`https://graph.facebook.com/debug_token?input_token=${k}&access_token=${env.FB_APP_ID}|${env.FB_APP_SECRET}`)).json();
    if(v.data?.is_valid&&v.data.app_id===env.FB_APP_ID){const d=await(await fetch('https://graph.facebook.com/me?fields=id,name,email&access_token='+k)).json();
      if(d.id===v.data.user_id)return{id:'f:'+d.id,name:d.name,email:d.email||''}}}
}
export async function api(req,env){
  if(!env.DB)return J({error:'Comentarios sin configurar'},503);
  await init(env.DB);
  const u=new URL(req.url),path=u.pathname.slice(5),m=req.method,db=env.DB;
  const q=(s,...a)=>db.prepare(s).bind(...a);
  const token=(req.headers.get('authorization')||'').slice(7);
  const me=token?await q('SELECT u.* FROM sessions s JOIN users u ON u.id=s.user WHERE s.token=? AND s.expires>?',token,Date.now()).first():null;
  const admin=!!me?.email&&(env.ADMIN_EMAILS||'').toLowerCase().split(/[ ,]+/).includes(me.email.toLowerCase());
  const pub=x=>x&&{id:x.id,name:x.name,avatar:x.avatar,admin};
  const b=m==='POST'?await req.json().catch(()=>({})):{};
  if(path==='config')return J({google:env.GOOGLE_CLIENT_ID||'',facebook:env.FB_APP_SECRET?env.FB_APP_ID||'':'',me:pub(me)});
  if(path==='login'&&m==='POST'){const p=await verify(b.provider,String(b.token||''),env);if(!p)return J({error:'No se pudo iniciar sesión'},401);
    const name=(p.name||'Fan').slice(0,30);
    await q('INSERT OR IGNORE INTO users(id,provider,real_name,email,name,avatar,created) VALUES(?,?,?,?,?,0,?)',p.id,b.provider,name,p.email||'',name,Date.now()).run();
    const t=crypto.randomUUID()+crypto.randomUUID();await q('INSERT INTO sessions VALUES(?,?,?)',t,p.id,Date.now()+30*864e5).run();return J({token:t})}
  if(path==='comments'&&m==='GET'){const r=await q('SELECT c.id,c.body,c.created,c.user,u.name,u.avatar FROM comments c JOIN users u ON u.id=c.user WHERE c.page=? AND u.banned=0 ORDER BY c.id DESC LIMIT 100',u.searchParams.get('page')||'').all();return J(r.results)}
  if(!me)return J({error:'Iniciá sesión'},401);
  if(path==='comments'&&m==='POST'){const body=String(b.body||'').trim().slice(0,1000),page=String(b.page||'').slice(0,100);
    if(me.banned)return J({error:'Tu cuenta está bloqueada'},403);if(!body||!page)return J({error:'Comentario vacío'},400);
    if(await q('SELECT 1 FROM comments WHERE user=? AND created>?',me.id,Date.now()-20000).first())return J({error:'Esperá unos segundos'},429);
    await q('INSERT INTO comments(page,user,body,created) VALUES(?,?,?,?)',page,me.id,body,Date.now()).run();return J({ok:1})}
  if(path==='profile'&&m==='POST'){const name=String(b.name||'').trim().slice(0,30),a=+b.avatar;if(!name||!(a>=0&&a<AV))return J({error:'Datos no válidos'},400);
    await q('UPDATE users SET name=?,avatar=? WHERE id=?',name,a,me.id).run();return J({ok:1})}
  if(path==='delete'&&m==='POST'){const c=await q('SELECT user FROM comments WHERE id=?',b.id).first();if(!c||(c.user!==me.id&&!admin))return J({error:'No permitido'},403);
    await q('DELETE FROM comments WHERE id=?',b.id).run();return J({ok:1})}
  if(path==='ban'&&m==='POST'&&admin){await q('UPDATE users SET banned=1 WHERE id=?',b.user).run();return J({ok:1})}
  if(path==='account'&&m==='POST'){await db.batch([q('DELETE FROM comments WHERE user=?',me.id),q('DELETE FROM sessions WHERE user=?',me.id),
    me.banned?q("UPDATE users SET real_name='',email='',name='' WHERE id=?",me.id):q('DELETE FROM users WHERE id=?',me.id)]);return J({ok:1})}
  return J({error:'No encontrado'},404);
}
