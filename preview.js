const card=document.querySelector('.video-choice'), clip=card.querySelector('video'), bar=card.querySelector('.timeline');
let active=false;
function start(){
 if(active)return;
 active=true;
 clip.muted=true;
 clip.play().catch(()=>{if(clip.paused)active=false});
}
function stop(){
 active=false;
 clip.pause();
 card.classList.remove('playing');
 bar.style.transform='scaleX(0)';
 if(clip.readyState || clip.networkState===2)clip.load();
}
card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')start()});
card.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()});
card.addEventListener('focus',()=>{if(card.matches(':focus-visible'))start()});
card.addEventListener('blur',stop);
clip.addEventListener('playing',()=>{if(active)card.classList.add('playing');else clip.pause()});
clip.addEventListener('timeupdate',()=>{if(active&&clip.duration)bar.style.transform='scaleX('+(clip.currentTime/clip.duration)+')'});
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
new IntersectionObserver(([entry])=>{if(active&&!entry.isIntersecting)stop()}).observe(card);
