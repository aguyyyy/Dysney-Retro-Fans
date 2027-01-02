// Edita aquí tus datos. OJO: este archivo es público; el usuario y la clave sirven solo para evitar clics accidentales.
const CONFIG={
  adminUser:"disni",
  adminPass:"amadeo1",
  formAction:"",            // URL de Formspree o Google Forms (si queda vacío, abre tu correo)
  email:"tucorreo@ejemplo.com",
  facebook:"https://facebook.com/",
  instagram:"https://instagram.com/",
  flags:{us:"🇺🇸",bb:"🇺🇸",mx:"🇲🇽",mx2:"🇲🇽",mx3:"🇲🇽",la:"🇺🇸",ar:"🇦🇷",es:"🇪🇸"},   // mx = México clásico (antiguo), mx2 = México moderno, mx3 = México moderno brillante
  // Comentarios (giscus): completá estos 4 datos tras configurarlo en https://giscus.app. Si quedan vacíos, no se muestran comentarios.
  giscus:{repo:"",repoId:"",category:"",categoryId:""},
  categories:["movies","series","songs","characters","shorts","specialtv"],
  // Subcategorías de cada categoría. Para agregar una, copiá una línea y cambiá el id (sin espacios) y los nombres.
  subs:{
    movies:[],series:[],songs:[],characters:[],
    shorts:[{id:"mickey",en:"Mickey",es:"Mickey"},{id:"donald",en:"Donald",es:"Donald"},{id:"goofy",en:"Goofy",es:"Goofy"},{id:"pluto",en:"Pluto",es:"Pluto"},{id:"chipdale",en:"Chip 'n' Dale",es:"Chip y Dale"},{id:"silly",en:"Silly Symphonies",es:"Silly Symphonies"},{id:"other",en:"Other characters",es:"Otros personajes"}]
  }
};
/* Lo de abajo no hace falta tocarlo */
const flagsOf=c=>c.flags||(c.lang==='en'?['us']:c.lang==='es'?['mx','ar','es']:c.lang==='mix'?['us','mx','ar','es']:[]);
const FLAGIMG={mx2:'mx',mx3:'mx'},FLAGEXT={bb:'png'};
const flagEl=k=>`<span class="fe fe-${k}"><img src="images/flags/${FLAGIMG[k]||k}.${FLAGEXT[k]||'svg'}" alt="" draggable="false"></span>`;
const unwrap=s=>{s=String(s||'').trim();const m=/<iframe[^>]*\ssrc=["']([^"']+)/i.exec(s);if(m)s=m[1].trim().replace(/&amp;/g,'&');return s.startsWith('//')?'https:'+s:s};
const subName=(cat,id,l)=>{const s=(CONFIG.subs[cat]||[]).find(x=>x.id===id);return s?(s[l]||s.en):id};

/* Carga la publicidad discreta (ads.js) en todas las páginas públicas */
(()=>{if(/admin\.html/.test(location.pathname))return;const s=document.createElement("script");s.src="ads.js?v=3";s.defer=true;document.head.appendChild(s)})();

/* --- Cortos: se agrupan SOLOS por década (según el año) y por personaje (campo chars). Una misma entrada aparece en todos los lugares que le corresponden --- */
const SH_DECS=[1920,1930,1940,1950,1960,1970,1980];
const shYear=c=>{const re=/(?:^|\D)(1[89]\d\d|20\d\d)(?:\D|$)/;let m=re.exec(c.year||'');if(!m)m=re.exec(((c.title&&c.title.en)||'')+' '+((c.title&&c.title.es)||''));return m?+m[1]:0};
const shDec=c=>{const y=shYear(c);return y?Math.floor(y/10)*10:0};
const shChars=c=>Array.isArray(c.chars)&&c.chars.length?c.chars:(c.sub?[c.sub]:[]);
const isShort=c=>c.cat==='shorts'&&c.kind!=='collection'&&!c.shg;
const shDecLabel=(d,l)=>l==='es'?'años '+(d>=2000?d:d-1900):d+'s';
const shSort=(a,b)=>(shYear(a)-shYear(b))||String((a.title&&(a.title.en||a.title.es))||'').localeCompare(String((b.title&&(b.title.en||b.title.es))||''));

/* --- Décadas de películas y direcciones con nombre (faltaban en este config.js) --- */
const DECADES=[['movies-30s-and-40s','30s & 40s'],['movies-50s','50s'],['movies-60s','60s'],['movies-70s','70s'],['movies-80s','80s'],['movies-90s','90s'],['movies-2000s','2000s']].map(([id,n])=>({id,en:n+' Movies',es:'Películas '+n.replace('&','y')}));
const fixSubs=s=>({...s,movies:DECADES});
const decadeOf=c=>{if(DECADES.some(d=>d.id===c.sub))return c.sub;const y=parseInt(c.year,10);if(y>=1930&&y<1950)return DECADES[0].id;if(y>=1950&&y<2010)return DECADES[Math.floor((y-1950)/10)+1].id;return''};
const slugify=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
const RESERVED=['ver','admin','index','images','config','content'];
const slugOf=(c,all)=>{if(c.slug)return c.slug;const s=slugify(c.title&&(c.title.en||c.title.es));return s&&!RESERVED.includes(s)&&!all.some(x=>x!==c&&(x.slug||slugify(x.title&&(x.title.en||x.title.es)))===s)?s:''};

/* --- Direcciones con nombre: /lady-and-the-tramp en vez de ver.html?id=... (en github.io o abriendo el archivo se usa ver.html?id=) --- */
const NAMED=/^https?:$/.test(location.protocol)&&!/github\.io$/.test(location.hostname);
const hrefOf=(c,f)=>{const ok=NAMED&&c.slug&&/^[a-z0-9-]+$/.test(c.slug)&&!RESERVED.includes(c.slug),b=ok?'/'+c.slug:'ver.html?id='+encodeURIComponent(c.id);return f?b+(b.includes('?')?'&':'?')+'f='+encodeURIComponent(f):b};
const urlOf=(c,all)=>slugOf(c,all)||'ver.html?id='+encodeURIComponent(c.id);
