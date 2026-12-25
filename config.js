// Edita aquí tus datos. OJO: este archivo es público; el usuario y la clave sirven solo para evitar clics accidentales.
const CONFIG={
  adminUser:"disni",
  adminPass:"amadeo1",
  formAction:"",            // URL de Formspree o Google Forms (si queda vacío, abre tu correo)
  email:"tucorreo@ejemplo.com",
  facebook:"https://facebook.com/",
  instagram:"https://instagram.com/",
  flags:{
    us:'<img src="images/flags/us.svg" alt="English">',
    bb:'<img src="images/flags/bb.png" alt="Original Español">',
    mx:'<img src="images/flags/mx.svg" alt="Original (México)">',
    mx2:'<img src="images/flags/mx.svg" alt="Redoblaje">',
    mx3:'<img src="images/flags/mx.svg" alt="2° Redoblaje">',
    es:'<img src="images/flags/es.svg" alt="España">',
    ar:'<img src="images/flags/ar.svg" alt="Argentina">',
    la:'<img src="images/flags/la.svg" alt="Angelino">'
  },   // mx = México clásico (antiguo), mx2 = México moderno, mx3 = México moderno brillante
  // Comentarios (giscus): completá estos 4 datos tras configurarlo en https://giscus.app. Si quedan vacíos, no se muestran comentarios.
  giscus:{repo:"",repoId:"",category:"",categoryId:""},
  categories:["movies","series","songs","characters","shorts","specialtv"],
  // Subcategorías de cada categoría. Para agregar una, copiá una línea y cambiá el id (sin espacios) y los nombres.
  subs:{
    movies:[],series:[],songs:[],characters:[],
    shorts:[{id:"mickey",en:"Mickey",es:"Mickey"},{id:"silly",en:"Silly Symphonies",es:"Silly Symphonies"},{id:"educational",en:"Educational",es:"Educativos"},{id:"other",en:"Other",es:"Otros"}]
  }
};
/* Lo de abajo no hace falta tocarlo */
const flagsOf=c=>c.flags||(c.lang==='en'?['us']:c.lang==='es'?['mx','ar','es']:c.lang==='mix'?['us','mx','ar','es']:[]);
const flagEl=k=>`<span class="fe fe-${k}">${CONFIG.flags[k]}</span>`;
const unwrap=s=>{s=String(s||'').trim();const m=/<iframe[^>]*\ssrc=["']([^"']+)/i.exec(s);if(m)s=m[1].trim().replace(/&amp;/g,'&');return s.startsWith('//')?'https:'+s:s};
const subName=(cat,id,l)=>{const s=(CONFIG.subs[cat]||[]).find(x=>x.id===id);return s?(s[l]||s.en):id};

/* Carga la publicidad discreta (ads.js) en todas las páginas públicas */
(()=>{if(/admin\.html/.test(location.pathname))return;const s=document.createElement("script");s.src="ads.js";s.defer=true;document.head.appendChild(s)})();

/* Direcciones con nombre y décadas de películas */
const DECADES=[['movies-30s-and-40s','30s & 40s'],['movies-50s','50s'],['movies-60s','60s'],['movies-70s','70s'],['movies-80s','80s'],['movies-90s','90s'],['movies-2000s','2000s']].map(([id,n])=>({id,en:n+' Movies',es:'Películas '+n.replace('&','y')}));
const fixSubs=s=>({...s,movies:DECADES});
const decadeOf=c=>{if(DECADES.some(d=>d.id===c.sub))return c.sub;const y=parseInt(c.year,10)||+(/\((19[3-9]\d|200\d)\)/.exec((c.title&&(c.title.en||c.title.es))||'')||[])[1];if(y>=1930&&y<1950)return DECADES[0].id;if(y>=1950&&y<2010)return DECADES[Math.floor((y-1950)/10)+1].id;return''};
const slugify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
const RESERVED=['ver','admin','index','images','config','content'];
const slugOf=(c,all)=>{if(c.slug)return c.slug;const s=slugify(c.title&&(c.title.en||c.title.es));return s&&!RESERVED.includes(s)&&!all.some(x=>x!==c&&(x.slug||slugify(x.title&&(x.title.en||x.title.es)))===s)?s:''};
/* Las direcciones con nombre (/lady-and-the-tramp) solo funcionan donde corre worker.js (Cloudflare).
   En GitHub Pages darían 404, así que ahí se usa siempre ver.html?id=... Si tenés un dominio propio con el worker, agregalo en CONFIG.prettyHosts. */
const PRETTY=/(\.workers\.dev|(^|\.)retrofansclub\.com)$/.test(location.hostname)||(CONFIG.prettyHosts||[]).includes(location.hostname);
const urlOf=(c,all)=>{const s=PRETTY&&slugOf(c,all);return s?'/'+s:'ver.html?id='+encodeURIComponent(c.id)};

/* Publicar en varias secciones */
const extraOf=c=>c.extra||[];
const inSection=(c,cat,sub)=>(c.cat===cat&&(sub==='all'||c.sub===sub))||extraOf(c).some(k=>{const[a,b]=k.split(':');return a===cat&&(sub==='all'||b===sub||(cat==='movies'&&!b&&decadeOf(c)===sub))});
