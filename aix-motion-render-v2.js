/* Performance hotfix: native video playback. No frame-by-frame SVG or DOM rebuild. */
(function(global){
'use strict';
const ids=['ai','web','video','cg','edit','interior','webtoon','oa','startup'];
const names=['AI 스킬업','웹·UIUX 디자인','모션·영상편집','CG·특수효과','시각·편집디자인','인테리어·제품','웹툰·드로잉','OA·자격증','창업 마스터'];
const reduced=global.matchMedia('(prefers-reduced-motion: reduce)');let paused=false,observer=null;
const videos=new Set();
function mount(id,live=true){if(!ids.includes(id))id='ai';const asset=id==='interior'?'interior-render-v2':id;return `<div class="aix-motion" data-aix-motion="${id}" data-live="${live}"><video muted loop playsinline preload="none" poster="aix-${asset}-poster.png" data-src="aix-${asset}.mp4" aria-label="${names[ids.indexOf(id)]} 작업 과정 모션"></video></div>`;}
function stop(v){v.pause();}
function sync(v){if(!v.isConnected){stop(v);videos.delete(v);observer?.unobserve(v);return;}const el=v.parentElement;const active=el.dataset.live==='true'||el.matches(':hover')||!!el.closest('a:hover,a:focus-visible');if(paused||document.body.classList.contains('motion-paused')||reduced.matches||document.hidden||v.dataset.visible!=='true'||!active){stop(v);return;}if(!v.getAttribute('src'))v.src=v.dataset.src;const promise=v.play();if(promise)promise.catch(()=>{/* Poster remains available when autoplay is not allowed. */});}
function start(){if(!observer)observer=new IntersectionObserver(entries=>{entries.forEach(e=>{e.target.dataset.visible=String(e.isIntersecting);sync(e.target);});},{threshold:.05});for(const v of [...videos])if(!v.isConnected){v.pause();videos.delete(v);observer.unobserve(v);}document.querySelectorAll('.aix-motion video').forEach(v=>{if(videos.has(v))return;videos.add(v);v.muted=true;v.addEventListener('error',()=>{v.removeAttribute('src');v.load();},{once:true});const el=v.parentElement;el.addEventListener('pointerenter',()=>sync(v));el.addEventListener('pointerleave',()=>sync(v));const link=el.closest('a');if(link){link.addEventListener('focus',()=>sync(v));link.addEventListener('blur',()=>{v.pause()});}observer.observe(v);});}
function pause(v){paused=Boolean(v);videos.forEach(sync);}
document.addEventListener('visibilitychange',()=>videos.forEach(sync));reduced.addEventListener('change',()=>videos.forEach(sync));global.addEventListener('pagehide',()=>videos.forEach(stop));global.addEventListener('pageshow',()=>videos.forEach(sync));
global.AIXMotion={ids,names,mount,start,pause};
})(window);

