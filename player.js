/* Reproductor por URL (lo usan la portada y las secciones). Cada bandera es un botón de play con su propia URL y reproduce acá mismo. */
const AL='allow="autoplay; fullscreen; picture-in-picture"';
const SB='sandbox="allow-scripts allow-same-origin allow-presentation"'; /* sin allow-popups/top-navigation: los clics dentro del video no pueden abrir otra pestaña ni sacar al visitante de la página */
const VPC={};let VPT=k=>k;
function vfail(v){const u=v.getAttribute('src')||'',p=v.parentNode;
  p.innerHTML=`<iframe src="${esc(u)}" ${AL} allowfullscreen title="video"></iframe><p class="vfail">${esc(VPT('fail'))} <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(VPT('openorig'))}</a></p>`}
function embedURL(u,auto){u=unwrap(u);let m;
  if(m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))return`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&enablejsapi=1${/^https?:/.test(location.origin)?'&origin='+encodeURIComponent(location.origin):''}${auto?'&autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(u))return`<iframe src="https://player.vimeo.com/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(m=/(?:dailymotion\.com\/video\/|dai\.ly\/)(\w+)/.exec(u))return`<iframe src="https://www.dailymotion.com/embed/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(m=/drive\.google\.com\/file\/d\/([\w-]+)/.exec(u))return`<iframe src="https://drive.google.com/file/d/${m[1]}/preview" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/archive\.org\/(?:details|embed)\/([^\/?#]+)/.exec(u))return`<iframe src="https://archive.org/embed/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/streamable\.com\/(?:e\/)?(\w+)/.exec(u))return`<iframe src="https://streamable.com/e/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(/facebook\.com\/plugins\/(?:video|post)\.php/i.test(u)){try{const x=new URL(u);x.searchParams.delete('height');x.searchParams.set('width','1280');if(auto)x.searchParams.set('autoplay','true');u=x.href}catch(e){}return`<iframe src="${esc(u)}" ${AL} ${SB} allowfullscreen title="video"></iframe>`}
  if(/^https?:\/\/(?:[\w-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i.test(u))return`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.replace(/^https?:\/\/(?:m|mbasic|web)\.facebook\.com/i,'https://www.facebook.com'))}&show_text=false&width=1280${auto?'&autoplay=true':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  const fr=src=>`<iframe src="${esc(src)}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(m=/ok\.ru\/(?:video|videoembed|live)\/(\d+)/i.exec(u))return fr('https://ok.ru/videoembed/'+m[1]+(auto?'?autoplay=1':''));
  if(/(?:vk\.com|vk\.ru|vkvideo\.ru)\/video_ext\.php/i.test(u))return fr(u);
  if(m=/(?:vk\.com|vk\.ru|vkvideo\.ru)\/.*?(?:video|clip)(-?\d+)_(\d+)/i.exec(u))return fr(`https://vkvideo.ru/video_ext.php?oid=${m[1]}&id=${m[2]}&hd=2${auto?'&autoplay=1':''}`);
  if(m=/rutube\.ru\/(?:video|play\/embed)\/(\w+)/i.exec(u))return fr('https://rutube.ru/play/embed/'+m[1]);
  if(m=/tiktok\.com\/.*\/video\/(\d+)/i.exec(u))return fr('https://www.tiktok.com/player/v1/'+m[1]);
  if(/^https:\/\/[^?#]+\/(?:embed|e|player)\//i.test(u))return fr(u);
  if(/dropbox\.com\//i.test(u))u=u.replace(/[?&]dl=0/,'').replace(/(\?|&)raw=1/,'')+(u.includes('?')?'&':'?')+'raw=1';
  return`<video src="${esc(u)}" controls playsinline ${auto?'autoplay':''} onerror="vfail(this)"></video>`}
const vKeys=c=>Object.keys(CONFIG.flags).filter(k=>c.videos&&c.videos[k]);
/* k = bandera que se está reproduciendo (o null para mostrar la portada con las banderas en el centro) */
function vpHTML(c,k){VPC[c.id]=c;const ks=vKeys(c);if(c.kind!=='video'||!ks.length)return'';
  if(k&&ks.includes(k))return`<div class="vp" data-vp="${esc(c.id)}"><div class="vtabs">${ks.map((x,i)=>`<button type="button" class="vtab ${x===k?'on':''}" data-vf="${x}">${flagEl(x)}<span>${esc(VPT('fl_'+x))}<small>${i+1}</small></span></button>`).join('')}</div><div class="vscreen"><div class="vmedia">${embedURL(c.videos[k],true)}</div></div></div>`;
  return`<div class="vp" data-vp="${esc(c.id)}"><div class="vscreen vposter"${c.cover?` style="background-image:url('${esc(c.cover)}')"`:''}><div class="vcenter">${ks.map(x=>`<button type="button" class="vbtn" data-vf="${x}" aria-label="${esc(VPT('fl_'+x))}"><span class="vc">${flagEl(x)}<b>▶</b></span><small>${esc(VPT('fl_'+x))}</small></button>`).join('')}</div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vf]'),w=b&&b.closest('[data-vp]'),c=w&&VPC[w.dataset.vp];if(!c)return;e.preventDefault();w.outerHTML=vpHTML(c,b.dataset.vf)});

/* YouTube: al terminar el video se tapa con la portada + «Ver de nuevo», así no aparecen las sugerencias de YouTube */
document.addEventListener('load',e=>{const f=e.target;if(f&&f.tagName==='IFRAME'&&/youtube(?:-nocookie)?\.com\/embed\//.test(f.src)){try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(x){}}},true);
window.addEventListener('message',e=>{if(!/^https:\/\/www\.youtube(?:-nocookie)?\.com$/.test(e.origin))return;let d=e.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(x){return}}
  if(!d)return;const st=d.event==='onStateChange'?d.info:(d.event==='infoDelivery'&&d.info?d.info.playerState:undefined);if(st!==0)return;
  const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source),m=f&&f.closest('.vmedia');if(!m||m.querySelector('.vend'))return;
  const w=f.closest('[data-vp]'),c=w&&VPC[w.dataset.vp],o=document.createElement('div');o.className='vend';if(c&&c.cover)o.style.backgroundImage=`url("${String(c.cover).replace(/"/g,'%22')}")`;
  o.innerHTML=`<button type="button" class="btn">↻ ${esc(VPT('replay'))}</button>`;o.querySelector('button').onclick=()=>{o.remove();let u=f.src;if(!/autoplay=1/.test(u))u+='&autoplay=1';f.src=u};m.appendChild(o)});
