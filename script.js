const loader=document.querySelector('.loader');
window.addEventListener('load',()=>setTimeout(()=>loader?.classList.add('hide'),500));
const year=document.querySelector('#year');if(year)year.textContent=new Date().getFullYear();
const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
if(menu&&nav){
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));document.body.classList.toggle('menu-open',open)});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');document.body.classList.remove('menu-open')}));
}
const items=document.querySelectorAll('.reveal');
if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -35px 0px'});
  items.forEach(el=>observer.observe(el));
}else items.forEach(el=>el.classList.add('visible'));
const progress=document.querySelector('.scroll-progress i');
let scrollTick=false;
function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;const value=max>0?(scrollY/max)*100:0;if(progress)progress.style.height=value+'%';scrollTick=false}
window.addEventListener('scroll',()=>{if(!scrollTick){requestAnimationFrame(updateProgress);scrollTick=true}},{passive:true});
updateProgress();
const heroVisual=document.querySelector('.hero-visual');
if(heroVisual&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  heroVisual.addEventListener('pointermove',e=>{const r=heroVisual.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;heroVisual.style.setProperty('--tilt-x',(-y*3)+'deg');heroVisual.style.setProperty('--tilt-y',(x*4)+'deg')});
  heroVisual.addEventListener('pointerleave',()=>{heroVisual.style.setProperty('--tilt-x','0deg');heroVisual.style.setProperty('--tilt-y','0deg')});
}

// Ensure the full 3D Atelier link navigates reliably on touch devices.
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href="./experience.html"],a[href="experience.html"]');
  if(!link)return;
  event.preventDefault();
  window.location.assign(new URL('./experience.html',window.location.href).href);
},true);
