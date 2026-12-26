(()=>{const AV=['📺','📼','🎞️','🎬','🕹️','🪩','📻','🍿'];let cfg,token='';try{token=localStorage.getItem('rf_s')||''}catch{}
const el=(t,p,text,cls)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(cls)e.className=cls;p&&p.append(e);return e};
const call=async(path,body)=>{const r=await fetch('/api/'+path,{method:body?'POST':'GET',headers:token?{authorization:'Bearer '+token}:{},body:body&&JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error);return d};
const save=t=>{token=t;try{localStorage.setItem('rf_s',t)}catch{}};
const script=src=>new Promise((ok,no)=>{const s=el('script',document.head);s.onload=ok;s.onerror=no;s.src=src});
const run=f=>async()=>{try{await f()}catch(e){alert(e.message)}};
const btn=(p,text,f)=>{const b=el('button',p,text);b.type='button';b.onclick=run(f);return b};
async function draw(box){
  const page=box.dataset.id,again=()=>draw(box);
  try{cfg=await call('config')}catch{box.textContent='';el('h3',box,'Comentarios');el('p',box,'Los comentarios no están disponibles en este momento.');return}
  const me=cfg.me;box.textContent='';el('h3',box,'Comentarios');
  const login=async(provider,t)=>{save((await call('login',{provider,token:t})).token);again()};
  if(!me){const z=el('div',box,null,'rf-login');
    if(cfg.google){const g=el('div',z);script('https://accounts.google.com/gsi/client').then(()=>{google.accounts.id.initialize({client_id:cfg.google,callback:r=>run(()=>login('google',r.credential))()});google.accounts.id.renderButton(g,{text:'continue_with'})})}
    if(cfg.facebook){window.fbAsyncInit=()=>FB.init({appId:cfg.facebook,version:'v23.0'});if(!window.FB)script('https://connect.facebook.net/es_LA/sdk.js');
      const f=el('button',z,'Continuar con Facebook');f.type='button';f.onclick=()=>window.FB&&FB.login(r=>r.authResponse&&run(()=>login('facebook',r.authResponse.accessToken))(),{scope:'public_profile,email'})}
    const a=el('a',el('p',box,'Al iniciar sesión aceptás la '),'política de privacidad');a.href='/privacidad';
  }else{
    const d=el('details',box);el('summary',d,`${AV[me.avatar]} ${me.name} · editar perfil`);
    const n=el('input',d);n.value=me.name;n.maxLength=30;const s=el('select',d);AV.forEach((a,i)=>el('option',s,a).value=i);s.value=me.avatar;
    btn(d,'Guardar',async()=>{await call('profile',{name:n.value,avatar:s.value});again()});
    btn(d,'Cerrar sesión',()=>{save('');again()});
    btn(d,'Borrar mi cuenta',async()=>{if(confirm('¿Borrar tu cuenta y tus comentarios?')){await call('account',{});save('');again()}});
    const t=el('textarea',box);t.maxLength=1000;t.placeholder='Escribí tu comentario…';
    btn(box,'Comentar',async()=>{await call('comments',{page,body:t.value});again()});
  }
  for(const c of await call('comments?page='+encodeURIComponent(page))){const r=el('div',box,null,'rf-c');
    el('strong',r,`${AV[c.avatar]} ${c.name}`);el('small',r,' · '+new Date(c.created).toLocaleDateString('es-AR'));el('p',r,c.body);
    if(me&&(me.id===c.user||me.admin))btn(r,'Borrar',async()=>{await call('delete',{id:c.id});again()});
    if(me?.admin&&me.id!==c.user)btn(r,'Bloquear usuario',async()=>{if(confirm('¿Bloquear a '+c.name+'?')){await call('ban',{user:c.user});again()}})}
}
const css=el('style',document.head,'#rfcom{box-sizing:border-box;width:calc(100% - 32px);max-width:1320px;margin:24px auto;padding:20px 32px;border:1px solid #f2c14e40;border-radius:8px;background:#0b071880}#rfcom a{color:#f2c14e}#rfcom textarea{width:100%;min-height:80px;box-sizing:border-box}#rfcom input,#rfcom select,#rfcom textarea,#rfcom button{font:inherit;padding:8px;margin:4px 4px 4px 0}.rf-login{display:flex;gap:10px;flex-wrap:wrap}.rf-c{border-top:1px solid #8886;padding:8px 0}.rf-c p{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}');
new MutationObserver(()=>{const b=document.querySelector('#rfcom:not([data-on])');if(b){b.dataset.on=1;draw(b)}}).observe(document.body,{childList:true,subtree:true});
})();
