/* Subcategorías de cada categoría (este archivo reemplaza a las de config.js).
   Para agregar una: copiá una línea, cambiá el id (sin espacios ni tildes) y los nombres en inglés (en) y español (es).
   No cambies el id de una subcategoría que ya usaste, o esas entradas quedan sin ella. */
CONFIG.subs={
  movies:[{id:"animated",en:"Animated classics",es:"Clásicos animados"},{id:"live",en:"Live action",es:"Acción real"},{id:"video",en:"Direct-to-video",es:"Directo a video"},{id:"other",en:"Other",es:"Otros"}],
  series:[{id:"animated",en:"Animated series",es:"Series animadas"},{id:"live",en:"Live action",es:"Acción real"},{id:"other",en:"Other",es:"Otras"}],
  songs:[{id:"movies",en:"From movies",es:"De películas"},{id:"parks",en:"Theme parks",es:"Parques temáticos"},{id:"other",en:"Other",es:"Otras"}],
  characters:[{id:"mickey",en:"Mickey and friends",es:"Mickey y amigos"},{id:"princesses",en:"Princesses",es:"Princesas"},{id:"villains",en:"Villains",es:"Villanos"},{id:"other",en:"Other",es:"Otros"}],
  shorts:[{id:"mickey",en:"Mickey",es:"Mickey"},{id:"donald",en:"Donald",es:"Donald"},{id:"goofy",en:"Goofy",es:"Goofy"},{id:"pluto",en:"Pluto",es:"Pluto"},{id:"chipdale",en:"Chip 'n' Dale",es:"Chip y Dale"},{id:"silly",en:"Silly Symphonies",es:"Silly Symphonies"},{id:"other",en:"Other characters",es:"Otros personajes"}]
};
CONFIG.subs.movies=DECADES;

/* Shorts: the 7 decade cards and 7 character cards always exist, even if content.json does not have them yet */
const SH_CHARS=[["mickey","Mickey","Mickey","Mickey Shorts","Cortos de Mickey"],["donald","Donald","Donald","Donald Shorts","Cortos de Donald"],["goofy","Goofy","Goofy","Goofy Shorts","Cortos de Goofy"],["pluto","Pluto","Pluto","Pluto Shorts","Cortos de Pluto"],["chipdale","Chip 'n' Dale","Chip y Dale","Chip 'n' Dale Shorts","Cortos de Chip y Dale"],["silly","Silly Symphonies","Silly Symphonies","Silly Symphonies","Silly Symphonies"],["other","Other characters","Otros personajes","Other Shorts","Cortos de otros personajes"]],SH_MIGRATE={"c8":["donald"],"p1797451694340":["silly"]};
function withShorts(db){
  db.cards.forEach(c=>{if(SH_MIGRATE[c.id]&&!(c.chars&&c.chars.length)){c.chars=[...SH_MIGRATE[c.id]];c.sub=c.chars[0]}});
  const subs=db.subs||CONFIG.subs,old=subs.shorts||[],std=SH_CHARS.map(([id,en,es])=>old.find(o=>o.id===id)||{id,en,es});
  const extra=old.filter(o=>!SH_CHARS.some(x=>x[0]===o.id)&&(o.id!=='educational'||db.cards.some(c=>isShort(c)&&shChars(c).includes(o.id))));
  db.subs={...subs,shorts:[...std.slice(0,-1),...extra,std[std.length-1]]};
  const add=(g,k,o)=>{if(!db.cards.some(c=>c.shg===g&&String(c.shk)===String(k)))db.cards.push({kind:'collection',cat:'shorts',sub:'',shg:g,shk:String(k),flags:[],...o})};
  SH_DECS.forEach(y=>add('dec',y,{id:'shd-'+y,slug:'shorts-'+y+'s',cover:'images/shorts/dec-'+y+'.svg',title:{en:y+'s Shorts',es:'Cortos · Años '+(y-1900)},desc:{en:'Every short from the '+y+'s, from any character.',es:'Todos los cortometrajes de los años '+(y-1900)+', de cualquier personaje.'}}));
  db.subs.shorts.map(x=>SH_CHARS.find(y=>y[0]===x.id)||[x.id,x.en,x.es||x.en,x.en+' Shorts','Cortos de '+(x.es||x.en)]).forEach(([id,en,es,tEn,tEs])=>add('chr',id,{id:'shc-'+id,slug:'shorts-'+id,cover:'images/shorts/chr-'+(SH_CHARS.some(y=>y[0]===id)?id:'other')+'.svg',title:{en:tEn,es:tEs},desc:{en:'Shorts with '+en+', by decade.',es:'Los cortos de '+es+', ordenados por década.'}}));
  return db}
