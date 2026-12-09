const mark = `<svg viewBox="0 0 151 56" fill="currentColor" aria-hidden="true"><path d="M0 44C18 42 23 1 47 1C71-1 78 44 101 44C125 44 128 15 151 13C135 30 132 55 107 55C82 56 70 12 49 12C28 12 26 41 0 44Z"/></svg>`;
const logo = `<a href="#top" class="logo" aria-label="Syne home">${mark}<span>Syne</span></a>`;
const down = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6" stroke="currentColor" stroke-width="1.3"/></svg>`;
function nav(extra=''){return `<header class="site-header ${extra}">${logo}<nav aria-label="Main navigation"><a href="#approach">Our approach</a><a href="#vision">Our vision</a><a href="#conversation" class="nav-cta">Discover Syne</a></nav></header>`}
function end(cls=''){return `<footer class="closing ${cls}" id="conversation"><div class="closing-top"><p>General-purpose robotics.<br>For the world we work in.</p><a href="#top" class="back-top">Back to top</a></div><h2>Let’s build<br>a smarter one.</h2><div class="closing-bottom">${logo}<span>Robotics for real-world work.</span><span class="concept-note">Design concept · Brand imagery</span></div></footer>`}
const designs = {
 editorial: {
 description:'Space, type & material',
 html: `<div class="page editorial" id="top">${nav()}
 <section class="editorial-hero" aria-labelledby="hero-title">
 <div class="editorial-intro"><p>Robots that work<br>with people.</p><div><h1 id="hero-title">Robotics for<br><em>real-world work.</em></h1><p class="hero-copy">General-purpose robotics.<br>Built to feel. Made to last.</p><a class="text-link" href="#approach">Meet a different kind of robotics ${down}</a></div></div>
 <div class="editorial-stage"><span class="giant-word" aria-hidden="true">Syne</span><img src="assets/arm-white.webp" width="1536" height="1024" alt="Matte silver robotic arm with a black gripper" fetchpriority="high"><span class="stage-caption">Human ambition.<br>Machine possibility.</span><span class="stage-mark" aria-hidden="true">${mark}</span></div>
 </section>
 <section class="editorial-statement" id="approach"><div class="statement-rule"><span>Our approach</span><span>Intelligence in motion</span></div><h2 class="word-reveal">Don’t build a<br>stronger robot.<br><span>Build a smarter one.</span></h2><div class="statement-foot"><span class="big-mark">${mark}</span><p>The nervous system for robots.<br>A new perspective on how<br>machines work with people.</p></div></section>
 <section class="editorial-image" id="vision"><img loading="lazy" src="assets/joint-charcoal.webp" width="1536" height="1024" alt="Close detail of the matte robotic joint"><div class="image-title"><h2>Built to feel.<br>Made to last.</h2><p>Robotics, considered<br>from the inside out.</p></div></section>${end()}</div>`
 },
 afterhours:{
 description:'Cinematic, close & immersive',
 html:`<div class="page afterhours" id="top">${nav('inverse')}
 <section class="cinema-hero" aria-labelledby="hero-title"><img src="assets/joint-charcoal.webp" width="1536" height="1024" alt="Cinematic close-up of a matte silver robotic joint" fetchpriority="high"><div class="cinema-shade"></div><h1 id="hero-title">The nervous<br>system for<br><span>robots.</span></h1><div class="cinema-bottom"><p>Robotics for real-world work.<br>Built to feel. Made to last.</p><a href="#approach" class="round-scroll" aria-label="Explore our approach">${down}</a><span>Syne</span></div></section>
 <section class="cinema-story" id="approach"><div class="sticky-story"><div class="story-text"><p>Our approach</p><h2 class="word-reveal">The most<br>expensive<br>sound is<br><span>silence.</span></h2><a class="text-link" href="#vision">Build a smarter one ${down}</a></div><div class="story-visual"><img loading="lazy" src="assets/arm-red.webp" width="1024" height="1536" alt="Silver robotic arm against Stamp Red"><div class="visual-caption">Intelligence.<br>In motion.</div></div></div></section>
 <section class="cinema-vision" id="vision"><span class="big-mark" aria-hidden="true">${mark}</span><h2>Robots that<br>work <span>with people.</span></h2><div class="vision-bottom"><p>General-purpose robotics at scale.</p><p>A human perspective.<br>A world of possibility.</p></div></section>${end()}</div>`
 },
 signal:{
 description:'Bold, graphic & expressive',
 html:`<div class="page signal" id="top">${nav('inverse')}
 <section class="signal-hero" aria-labelledby="hero-title"><div class="signal-top"><h1 id="hero-title">Built to feel.<br>Made to last.</h1><p>The nervous system<br>for robots.</p></div><div class="signal-art"><span class="signal-wave" aria-hidden="true">${mark}</span><img src="assets/arm-red.webp" width="1024" height="1536" alt="Matte robotic arm against a deep red background" fetchpriority="high"><a class="signal-scroll" href="#approach">Discover Syne ${down}</a><span class="signal-small">Robotics for<br>real-world work.</span></div></section>
 <section class="signal-manifesto" id="approach"><div class="signal-manifesto-top"><p>Our approach</p><span>${mark}</span></div><h2 class="word-reveal">Don’t build<br>a stronger<br>robot.<br><span>Build a<br>smarter one.</span></h2><p class="manifesto-foot">General-purpose robotics.<br>A new way to think about real-world work.</p></section>
 <section class="signal-vision" id="vision"><img loading="lazy" src="assets/joint-charcoal.webp" width="1536" height="1024" alt="Close-up of a matte robotic joint"><h2>Human<br>ambition.<br>Machine<br>possibility.</h2></section>${end()}</div>`
 },
 object:{
 description:'Precise, calm & product-led',
 html:`<div class="page object" id="top">${nav()}
 <section class="object-hero" aria-labelledby="hero-title"><div class="object-heading"><h1 id="hero-title">A new sense<br>of possibility.</h1><p>Robotics for real-world work.<br>Robots that work with people.</p></div><div class="object-showcase"><span class="object-watermark" aria-hidden="true">${mark}</span><img src="assets/arm-white.webp" width="1536" height="1024" alt="Full matte robotic arm, shown on a white background" fetchpriority="high"><div class="object-label"><span class="label-line"></span><p>Considered in every detail.<br>Built to feel. Made to last.</p></div><a class="object-scroll" href="#approach">Explore the idea ${down}</a></div><div class="object-base"><span>General-purpose robotics</span><span>Syne</span><span>Intelligence in motion</span></div></section>
 <section class="object-story" id="approach"><div class="object-story-inner"><div class="object-story-copy"><p>Our approach</p><h2>The nervous<br>system for<br><span>robots.</span></h2><p>Don’t build a stronger robot.<br>Build a smarter one.</p></div><div class="object-detail"><img loading="lazy" src="assets/joint-charcoal.webp" width="1536" height="1024" alt="Precision detail of a matte robotic joint"><span>From a different perspective.</span></div></div></section>
 <section class="object-vision" id="vision"><h2 class="word-reveal">Robots that<br>work <span>with people.</span></h2><div><span>${mark}</span><p>General-purpose robotics at scale.<br>For the world we work in.</p></div></section>${end()}</div>`
 }
};
Object.assign(designs, makeReferenceDesigns(mark,logo), {minimal:makeMinimalDesign(mark,logo)});
const main=document.querySelector('main');
const buttons=[...document.querySelectorAll('[data-design]')];
let current, observer, scheduled=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function render(name,updateURL=true){
 if(!designs[name]) name='minimal';
 current=name;
 if(observer) observer.disconnect();
 main.innerHTML=designs[name].html;
 main.setAttribute('role','tabpanel'); main.setAttribute('aria-labelledby',`tab-${name}`);
 document.body.dataset.design=name;
 buttons.forEach(b=>{const active=b.dataset.design===name;b.setAttribute('aria-selected',active);b.tabIndex=active?0:-1;});
 document.querySelector('#direction-description').textContent=designs[name].description;
 document.querySelector('#announcement').textContent=`${buttons.find(b=>b.dataset.design===name).textContent} design selected.`;
 if(updateURL){const url=new URL(location.href);url.searchParams.set('design',name);url.hash='';history.pushState({design:name},'',url);}
 scrollTo({top:0,behavior:'instant'});
 observer=new IntersectionObserver(entries=>{entries.forEach(entry=>entry.target.classList.toggle('in-view',entry.isIntersecting));},{threshold:.12});
 main.querySelectorAll('.word-reveal,.image-title,.cinema-vision h2,.signal-vision h2,.object-story-copy').forEach(el=>observer.observe(el));
 if(name==='minimal'){dock.hidden=true;restore.hidden=false;}
 setupReferenceInteractions();
 onScroll();
}
buttons.forEach((b,i)=>{
 b.addEventListener('click',()=>{if(current!==b.dataset.design)render(b.dataset.design)});
 b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%buttons.length;else if(e.key==='ArrowLeft')j=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=buttons.length-1;if(j!==undefined){e.preventDefault();buttons[j].focus();render(buttons[j].dataset.design)}});
});
window.addEventListener('popstate',()=>render(new URL(location.href).searchParams.get('design'),false));
const dock=document.querySelector('.review-dock'),restore=document.querySelector('.restore-dock');
document.querySelector('.hide-dock').addEventListener('click',()=>{dock.hidden=true;restore.hidden=false;restore.focus()});
restore.addEventListener('click',()=>{dock.hidden=false;restore.hidden=true;buttons.find(b=>b.dataset.design===current).focus()});
function onScroll(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{
 scheduled=false;const max=document.documentElement.scrollHeight-innerHeight;
 document.querySelector('.scroll-progress').style.transform=`scaleX(${max>0?scrollY/max:0})`;
 const hero=main.querySelector('section'), height=hero?.offsetHeight||innerHeight;
 const p=Math.min(1,Math.max(0,scrollY/height));
 main.style.setProperty('--scroll',p);
 if(!reduced.matches){main.querySelector('.editorial-stage img,.cinema-hero>img,.signal-art>img,.object-showcase>img')?.style.setProperty('translate',`0 ${scrollY*.075}px`);}
 updateReferenceScroll();
 main.querySelector('.site-header')?.classList.toggle('scrolled',scrollY>40);
 main.querySelector('.opsis-nav')?.classList.toggle('is-scrolled',scrollY>40);
 });}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll,{passive:true});
render(new URL(location.href).searchParams.get('design')||'minimal',false);
