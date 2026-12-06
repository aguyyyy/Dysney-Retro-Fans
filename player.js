/* Reproductor por URL (lo usan la portada y las secciones). Cada bandera es un botón de play con su propia URL y reproduce acá mismo. */
const AL='allow="autoplay; fullscreen; picture-in-picture"';
const VPC={};let VPT=k=>k;
function vfail(v){const u=v.getAttribute('src')||'',p=v.parentNode;
  p.innerHTML=`<iframe src="${esc(u)}" ${AL} allowfullscreen title="video"></iframe><p class="vfail">${esc(VPT('fail'))} <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(VPT('openorig'))}</a></p>`}
function embedURL(u,auto){u=unwrap(u);let m;
  if(m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(u))return`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?rel=0${auto?'&autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(u))return`<iframe src="https://player.vimeo.com/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/(?:dailymotion\.com\/video\/|dai\.ly\/)(\w+)/.exec(u))return`<iframe src="https://www.dailymotion.com/embed/video/${m[1]}${auto?'?autoplay=1':''}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/drive\.google\.com\/file\/d\/([\w-]+)/.exec(u))return`<iframe src="https://drive.google.com/file/d/${m[1]}/preview" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/archive\.org\/(?:details|embed)\/([^\/?#]+)/.exec(u))return`<iframe src="https://archive.org/embed/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(m=/streamable\.com\/(?:e\/)?(\w+)/.exec(u))return`<iframe src="https://streamable.com/e/${m[1]}" ${AL} allowfullscreen title="video"></iframe>`;
  if(/facebook\.com\/plugins\/(?:video|post)\.php/i.test(u)){try{const x=new URL(u);x.searchParams.delete('height');x.searchParams.set('width','1280');if(auto)x.searchParams.set('autoplay','true');u=x.href}catch(e){}return`<iframe src="${esc(u)}" ${AL} allowfullscreen title="video"></iframe>`}
  if(/^https?:\/\/(?:[\w-]+\.)?(?:facebook\.com|fb\.watch|fb\.com)\//i.test(u))return`<iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u.replace(/^https?:\/\/(?:m|mbasic|web)\.facebook\.com/i,'https://www.facebook.com'))}&show_text=false&width=1280${auto?'&autoplay=true':''}" ${AL} allowfullscreen title="video"></iframe><a class="fbopen" href="${esc(u)}" target="_blank" rel="noopener">Facebook ↗</a>`;
  if(/dropbox\.com\//i.test(u))u=u.replace(/[?&]dl=0/,'').replace(/(\?|&)raw=1/,'')+(u.includes('?')?'&':'?')+'raw=1';
  return`<video src="${esc(u)}" controls playsinline ${auto?'autoplay':''} onerror="vfail(this)"></video>`}
const vKeys=c=>Object.keys(CONFIG.flags).filter(k=>c.videos&&c.videos[k]);
/* k = bandera que se está reproduciendo (o null para mostrar la portada con las banderas en el centro) */
function vpHTML(c,k){VPC[c.id]=c;const ks=vKeys(c);if(c.kind!=='video'||!ks.length)return'';
  if(k&&ks.includes(k))return`<div class="vp" data-vp="${esc(c.id)}"><div class="vtabs">${ks.map((x,i)=>`<button type="button" class="vtab ${x===k?'on':''}" data-vf="${x}">${flagEl(x)}<span>${esc(VPT('fl_'+x))}<small>${i+1}</small></span></button>`).join('')}</div><div class="vscreen"><div class="vmedia">${embedURL(c.videos[k],true)}</div></div></div>`;
  return`<div class="vp" data-vp="${esc(c.id)}"><div class="vscreen vposter"${c.cover?` style="background-image:url('${esc(c.cover)}')"`:''}><div class="vcenter">${ks.map(x=>`<button type="button" class="vbtn" data-vf="${x}" aria-label="${esc(VPT('fl_'+x))}"><span class="vc">${flagEl(x)}<b>▶</b></span><small>${esc(VPT('fl_'+x))}</small></button>`).join('')}</div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vf]'),w=b&&b.closest('[data-vp]'),c=w&&VPC[w.dataset.vp];if(!c)return;e.preventDefault();w.outerHTML=vpHTML(c,b.dataset.vf)});
