/* Subcategorías de cada categoría (este archivo reemplaza a las de config.js).
   Para agregar una: copiá una línea, cambiá el id (sin espacios ni tildes) y los nombres en inglés (en) y español (es).
   No cambies el id de una subcategoría que ya usaste, o esas entradas quedan sin ella. */
CONFIG.subs={
  movies:[{id:"animated",en:"Animated classics",es:"Clásicos animados"},{id:"live",en:"Live action",es:"Acción real"},{id:"video",en:"Direct-to-video",es:"Directo a video"},{id:"other",en:"Other",es:"Otros"}],
  series:[{id:"animated",en:"Animated series",es:"Series animadas"},{id:"live",en:"Live action",es:"Acción real"},{id:"other",en:"Other",es:"Otras"}],
  songs:[{id:"movies",en:"From movies",es:"De películas"},{id:"parks",en:"Theme parks",es:"Parques temáticos"},{id:"other",en:"Other",es:"Otras"}],
  characters:[{id:"mickey",en:"Mickey and friends",es:"Mickey y amigos"},{id:"princesses",en:"Princesses",es:"Princesas"},{id:"villains",en:"Villains",es:"Villanos"},{id:"other",en:"Other",es:"Otros"}],
  shorts:[{id:"mickey",en:"Mickey",es:"Mickey"},{id:"silly",en:"Silly Symphonies",es:"Silly Symphonies"},{id:"educational",en:"Educational",es:"Educativos"},{id:"other",en:"Other",es:"Otros"}]
};
CONFIG.subs.movies=DECADES;
