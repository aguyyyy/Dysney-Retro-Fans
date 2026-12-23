// Edita aquí tus datos. OJO: este archivo es público; el usuario y la clave sirven solo para evitar clics accidentales.
const CONFIG={
  adminUser:"disni",
  adminPass:"amadeo1",
  formAction:"",            // URL de Formspree o Google Forms (si queda vacío, abre tu correo)
  email:"tucorreo@ejemplo.com",
  facebook:"https://facebook.com/",
  instagram:"https://instagram.com/",
  flags:{us:"🇺🇸",mx:"🇲🇽",mx2:"🇲🇽",mx3:"🇲🇽",ar:"🇦🇷",es:"🇪🇸"},   // mx = México clásico (antiguo), mx2 = México moderno, mx3 = México moderno brillante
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
