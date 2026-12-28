/* Reproductor por URL (lo usan la portada y las secciones). Cada bandera es un botón de play con su propia URL y reproduce acá mismo. */
const AL='allow="autoplay; fullscreen; picture-in-picture"';
const SB='sandbox="allow-scripts allow-same-origin allow-presentation"'; /* sin allow-popups/top-navigation: los clics dentro del video no pueden abrir otra pestaña ni sacar al visitante de la página */
const VPC={};let VPT=k=>k;
function vfail(v){const u=v.getAttribute('src')||'',p=v.parentNode;
  p.innerHTML=`<iframe src="${esc(u)}" ${AL} allowfullscreen title="video"></iframe><p class="vfail">${esc(VPT('fail'))} <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(VPT('openorig'))}</a></p>`}
/* Facebook: limpia el enlace, arma el reproductor y resuelve enlaces cortos (share/v, fb.watch) con el Worker */
const fbClean=u=>{try{const x=new URL(u.replace(/^(https?:\/\/)(?:m|mbasic|web|touch)\.facebook\.com/i,'$1www.facebook.com'));if(/facebook\.com$/i.test(x.hostname)&&!/^www\./i.test(x.hostname))x.hostname='www.facebook.com';const keep=/^\/watch/.test(x.pathname)?['v']:(/video\.php$/.test(x.pathname)?['v','id']:[]);[...x.searchParams.keys()].forEach(k=>{if(!keep.includes(k))x.searchParams.delete(k)});x.hash='';return x.href}catch(e){return u}};
const AF='allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"';
const fbPlug=(h,auto,w,t)=>`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(h)}&show_text=false&width=${w||640}&height=${t||360}&t=0${auto?'&autoplay=true':''}`;
const fbFrame=(c,auto)=>`<iframe data-fbres="${esc(c)}" data-auto="${auto?1:0}" src="about:blank" ${AF} ${SB} allowfullscreen title="video"></iframe>`;
function embedURL(u,auto){u=unwrap(u);let m;
  if(m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))return`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&enablejsapi=1${/^https?:/.test(location.origin)?'&origin='+encodeURIComponent(location.origin):''}${auto?'&autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(m=/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d+)(?:\/([\da-f]{8,}))?/i.exec(u)){const h=m[2]||(/[?&]h=([\da-f]+)/i.exec(u)||[])[1];return`<iframe src="https://player.vimeo.com/video/${m[1]}?${h?'h='+h+'&':''}dnt=1${auto?'&autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`}
  if(m=/(?:dailymotion\.com\/(?:embed\/)?video\/|dai\.ly\/)(\w+)/.exec(u))return`<iframe src="https://www.dailymotion.com/embed/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/(?:cda\.pl\/(?:video\/|vfilm\/)|ebd\.cda\.pl\/\d+x\d+\/)([\w-]+)/i.exec(u))return`<iframe src="https://ebd.cda.pl/620x395/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/(?:bilibili\.com\/video\/|player\.bilibili\.com\/player\.html\?(?:.*&)?bvid=)(BV\w+)/i.exec(u))return`<iframe src="https://player.bilibili.com/player.html?isOutside=true&bvid=${m[1]}&p=1&autoplay=${auto?1:0}&high_quality=1" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
  if(/^https?:\/\/(?:[\w-]+\.)?bilibili\.tv\//i.test(u))return`<iframe src="${esc(u)}" ${AL} ${SB} allowfullscreen title="video"></iframe><p class="vfail">${esc(VPT('fail'))} <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(VPT('openorig'))}</a></p>`;
  const u0=u;
  /* ok.ru: se usa el enlace de insertar tal cual (o el oficial ?nochat=1 si pegaste el normal), SIN autoplay: con ?autoplay=1 el reproductor de ok.ru queda en negro */
  if(/^https?:\/\/(?:[\w-]+\.)?ok\.ru\/(?:videoembed|video|live)\//i.test(u)){const id=/\/(?:videoembed|video|live)\/(\d+)/i.exec(u);const src=/\/videoembed\//i.test(u)?u:id?'https://ok.ru/videoembed/'+id[1]+'?nochat=1':u;return`<iframe src="${esc(src)}" ${AL} ${SB} allowfullscreen title="video"></iframe><p class="vfail">${esc(VPT('fail'))} <a class="btn" href="${esc(u0)}" target="_blank" rel="noopener">${esc(VPT('openorig'))}</a></p>`}
  if(/^https?:\/\/(?:[\w-]+\.)?(?:vkvideo\.ru|vk\.com|vk\.ru)\/(?:videoembed|video_ext)/i.test(u)){if(auto&&!/[?&]autoplay=/i.test(u))u+=(u.includes('?')?'&':'?')+'autoplay=1';return`<iframe src="${esc(u)}" ${AL} ${SB} allowfullscreen title="video"></iframe>`}
  if(/^https?:\/\/(?:[\w-]+\.)?(?:vk\.com|vkvideo\.ru|vk\.ru)\//i.test(u)&&(m=/(?:video|clip)(-?\d+)_(\d+)(?:_([\da-f]+))?/i.exec(decodeURIComponent(u.replace(/%(?![\da-f]{2})/gi,'%25'))))){const h=m[3]||(/[?&]hash=([\da-f]+)/i.exec(u)||[])[1];return`<iframe src="https://vkvideo.ru/video_ext.php?oid=${m[1]}&id=${m[2]}${h?'&hash='+h:''}&hd=2${auto?'&autoplay=1':''}" ${AL} ${SB} allowfullscreen title="video"></iframe>`}
  if(m=/drive\.google\.com\/file\/d\/([\w-]+)/.exec(u))return`<iframe src="https://drive.google.com/file/d/${m[1]}/preview" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/archive\.org\/(?:details|embed)\/([^\/?#]+)/.exec(u))return`<iframe src="https://archive.org/embed/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/streamable\.com\/(?:e\/)?(\w+)/.exec(u))return`<iframe src="https://streamable.com/e/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(/facebook\.com\/plugins\/video\.php/i.test(u)){try{const h=new URL(u).searchParams.get('href');if(h)return fbFrame(fbClean(h),auto)}catch(e){}}
  if(/facebook\.com\/plugins\/post\.php/i.test(u)){try{const x=new URL(u);x.searchParams.delete('height');x.searchParams.set('width','1280');if(auto)x.searchParams.set('autoplay','true');u=x.href}catch(e){}return`<iframe src="${esc(u)}" ${AL} ${SB} allowfullscreen title="video"></iframe>`}
  if(/^https?:\/\/(?:[\w-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i.test(u))return fbFrame(fbClean(u),auto);
  if(/^https?:\/\/[^?#]*\/(?:embed|embeds|player|iframe|e)(?:\/|\.php|\.html|$)/i.test(u.split('?')[0])&&!/\.(?:mp4|webm|ogv|m3u8|mov|mkv)$/i.test(u.split('?')[0]))return`<iframe src="${esc(u)}" ${AL} ${SB} allowfullscreen title="video"></iframe>`;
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
window.addEventListener('message',e=>{if(!/^https:\/\/www\.youtube(?:-nocookie)?\.com$/.test(e.origin))return;let d=e.data;if(typeof d==='string'){if(d.indexOf('onStateChange')<0&&d.indexOf('"playerState":0')<0)return;try{d=JSON.parse(d)}catch(x){return}}
  if(!d)return;const st=d.event==='onStateChange'?d.info:(d.event==='infoDelivery'&&d.info?d.info.playerState:undefined);if(st!==0)return;
  const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source),m=f&&f.closest('.vmedia');if(!m||m.querySelector('.vend'))return;
  const w=f.closest('[data-vp]'),c=w&&VPC[w.dataset.vp],o=document.createElement('div');o.className='vend';if(c&&c.cover)o.style.backgroundImage=`url("${String(c.cover).replace(/"/g,'%22')}")`;
  o.innerHTML=`<button type="button" class="btn">↻ ${esc(VPT('replay'))}</button>`;o.querySelector('button').onclick=()=>{o.remove();let u=f.src;if(!/autoplay=1/.test(u))u+='&autoplay=1';f.src=u};m.appendChild(o)});

/* Facebook: completa los reproductores que esperan el enlace real del video */
const fbFix=async f=>{const u=f.dataset.fbres;if(!u)return;delete f.dataset.fbres;let h=u;if(/facebook\.com\/share\/|fb\.watch\//i.test(u)){try{const r=await fetch('/api/fbresolve?u='+encodeURIComponent(u));if(r.ok){const j=await r.json();if(j&&j.url)h=j.url}}catch(e){}}
  f.src=fbPlug(h,f.dataset.auto==='1',Math.round(f.clientWidth),Math.round(f.clientHeight))};
const fbScan=()=>document.querySelectorAll('iframe[data-fbres]').forEach(fbFix);
new MutationObserver(m=>{if(m.some(x=>x.addedNodes.length))fbScan()}).observe(document.body,{childList:true,subtree:true});fbScan();
