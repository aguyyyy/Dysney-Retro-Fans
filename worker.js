// Sirve ver.html cuando la dirección es un nombre (ej. /lady-and-the-tramp)
export default{async fetch(req,env){const u=new URL(req.url);
  if(/^\/[a-z0-9-]+$/.test(u.pathname)){const r=await env.ASSETS.fetch(req);return r.status===404?env.ASSETS.fetch(new URL('/ver',u)):r}
  return env.ASSETS.fetch(req)}};
