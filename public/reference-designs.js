/* Close structural adaptations of the user's two explicit references.
   All branding, copy, imagery and implementation are authored for Syne. */
function makeReferenceDesigns(mark,logo){
 const play=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 9 6-9 6V6Z" fill="currentColor"/></svg>`;
 const chevron=`<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m6 8 4 4 4-4" stroke="currentColor" stroke-width="1.5"/></svg>`;
 const primary=(text='Discover Syne',href='#approach')=>`<a class="ref-button" href="${href}">${text}</a>`;
 const image=(name,alt,loading='lazy')=>`<img src="assets/${name}.webp" alt="${alt}" loading="${loading}" decoding="async">`;
 const study=`<span class="ref-study-note">Brand imagery · Design concept</span>`;
 const gallery=(kind)=>`<div class="ref-gallery ${kind}" data-gallery>
 <div class="gallery-window"><div class="gallery-toolbar"><span class="window-lights" aria-hidden="true"><i></i><i></i><i></i></span><span>Syne — A closer look</span><span class="toolbar-mark">${mark}</span></div>
 <div class="gallery-canvas"><div class="gallery-picture"><img data-gallery-image src="assets/arm-white.webp" width="1536" height="1024" alt="Matte silver robotic arm on a white background" fetchpriority="high"></div><div class="gallery-copy"><span class="gallery-logo">${mark}Syne</span><h3 data-gallery-title>Built to feel.<br>Made to last.</h3><p data-gallery-copy>Robotics for real-world work.</p></div></div>
 <div class="gallery-foot"><span>General-purpose robotics.</span><span>Intelligence in motion.</span></div></div>
 <div class="gallery-choices" role="group" aria-label="Robot imagery"><button aria-pressed="true" data-frame="form">Form</button><button aria-pressed="false" data-frame="detail">Detail</button><button aria-pressed="false" data-frame="red">Feeling</button></div></div>`;
 const foot=(kind)=>`<footer class="ref-footer ${kind}"><div class="ref-footer-top">${logo}<p>Robotics for real-world work.<br>Robots that work with people.</p><nav aria-label="Footer"><a href="#approach">Our approach</a><a href="#vision">Our vision</a><a href="#top">Back to top</a></nav></div><div class="ref-footer-bottom"><span>Syne</span>${study}</div></footer>`;
 return {
 opsis:{description:'Opsis layout · Syne identity',html:`<div class="page opsis-reference" id="top">
 <header class="opsis-nav"><div class="opsis-nav-pill">${logo}<nav aria-label="Main navigation"><a href="#approach">Approach</a><a href="#vision">Vision</a><a href="#details">Details</a><a href="#about">About</a></nav>${primary('Discover Syne','#vision')}<button class="ref-menu" aria-label="Open navigation" aria-expanded="false">${chevron}</button></div><nav class="ref-mobile-nav" aria-label="Mobile navigation" hidden><a href="#approach">Approach</a><a href="#vision">Vision</a><a href="#details">Details</a><a href="#about">About</a></nav></header>
 <section class="opsis-hero" aria-labelledby="hero-title"><div class="opsis-hero-copy"><h1 id="hero-title">Robotics. Real-world work.</h1><p>Robots that work with people. General-purpose robotics at scale.<br class="desktop-break"> Built to feel. Made to last.</p><div class="ref-actions">${primary('Discover Syne','#approach')}<a class="ref-quiet-button" href="#vision">See the vision</a></div></div><div class="opsis-stage-wrap">${gallery('opsis-gallery')}</div><p class="opsis-hero-fine">The nervous system for robots.</p></section>
 <section class="opsis-ribbon" id="approach"><h2>Robots that work with people.</h2><p>General-purpose robotics. For the world we work in.</p><div class="brand-ribbon" aria-hidden="true"><span>Syne</span>${mark}<span>Built to feel.</span>${mark}<span>Made to last.</span>${mark}<span>Syne</span></div></section>
 <section class="opsis-section opsis-three"><div class="ref-section-head"><h2>A different way<br>to think about robotics.</h2><p>Don’t build a stronger robot.<br>Build a smarter one.</p></div><div class="opsis-feature-grid"><article><div class="feature-visual light">${image('arm-white','Matte silver robotic arm')}</div><h3>Built to feel.</h3><p>The nervous system for robots.</p></article><article><div class="feature-visual dark">${image('joint-charcoal','Detailed matte robotic joint')}</div><h3>Made to last.</h3><p>Considered from the inside out.</p></article><article><div class="feature-visual red">${image('arm-red','Robotic arm on Stamp Red')}</div><h3>Made for real work.</h3><p>Robots that work with people.</p></article></div></section>
 <section class="opsis-section opsis-detail" id="details"><div class="ref-section-head"><h2>Every detail.<br>A different perspective.</h2><p>General-purpose robotics.<br>Intelligence in motion.</p></div><div class="opsis-detail-stage">${image('joint-charcoal','Close view of a matte robot joint')}<div class="detail-overprint">${mark}<span>Built to feel.<br>Made to last.</span></div></div><div class="opsis-detail-caption"><h3>The nervous system for robots.</h3><p>Don’t build a stronger robot.<br>Build a smarter one.</p></div></section>
 <section class="opsis-vision" id="vision"><div class="ref-section-head"><h2>Human ambition.<br>Machine possibility.</h2><p>Robotics for real-world work.</p></div><div class="opsis-vision-layout"><div class="vision-photo">${image('arm-red','Matte silver robot on the Syne red background')}</div><div class="vision-type"><span>${mark}</span><h3>Robots that<br>work <em>with people.</em></h3><p>General-purpose robotics at scale.<br>For the world we work in.</p></div></div></section>
 <section class="opsis-section opsis-about" id="about"><p class="about-statement">Don’t build a stronger robot.<br><span>Build a smarter one.</span></p><div class="about-signature">${logo}<span>The nervous system for robots.</span></div></section>
 <section class="opsis-final" id="conversation"><span class="final-mark">${mark}</span><h2>Built to feel.<br>Made to last.</h2><p>Robotics for real-world work.</p><div class="ref-actions">${primary('Explore Syne','#top')}<a class="ref-quiet-button" href="#details">Take a closer look</a></div>${study}</section>${foot('opsis-footer')}</div>`},
 rivet:{description:'Rivet layout · Syne identity',html:`<div class="page rivet-reference" id="top"><header class="rivet-nav">${logo}<nav aria-label="Main navigation"><a href="#approach">Approach</a><a href="#vision">Vision</a><a href="#details">Details</a>${primary('Discover Syne','#conversation')}</nav></header>
 <section class="rivet-scroll-hero" aria-labelledby="hero-title"><div class="rivet-hero-sticky"><div class="rivet-hero-copy"><span class="rivet-hero-lockup">${mark}<span>Syne</span></span><h1 id="hero-title">The nervous system<br>for real-world robotics.</h1>${primary('Discover Syne','#approach')}</div><div class="rivet-showcase"><div class="rivet-showcase-pattern" aria-hidden="true">${mark}${mark}${mark}</div>${gallery('rivet-gallery')}<div class="rivet-scene-caption"><span>Robotics for real-world work.</span><span>Syne</span></div></div><span class="rivet-float float-left" aria-hidden="true">${mark}</span><span class="rivet-float float-right" aria-hidden="true">${mark}</span></div></section>
 <section class="rivet-statement" id="approach"><h2 class="ref-reveal">Robots that work with people.<br>Built to feel. Made to last.</h2></section>
 <section class="rivet-features" id="details"><article><div class="rivet-feature-art art-light">${image('arm-white','Full matte robot arm on white')}<span class="feature-brand" aria-hidden="true">${mark}</span></div><h3>Robotics for<br>real-world work.</h3><p>General-purpose robotics at scale.</p></article><article><div class="rivet-feature-art art-red">${image('arm-red','Robotic arm against Stamp Red')}</div><h3>Built to feel.<br>Made to last.</h3><p>The nervous system for robots.</p></article><article><div class="rivet-feature-art art-dark">${image('joint-charcoal','Close detail of the matte robot joint')}</div><h3>Build a<br>smarter one.</h3><p>Don’t build a stronger robot.<br>Build a smarter one.</p></article></section>
 <section class="rivet-vision" id="vision"><div class="rivet-vision-sticky"><div class="rivet-vision-image">${image('joint-charcoal','Robotic joint in dramatic light')}</div><div class="rivet-vision-type"><span>${mark}</span><h2 class="ref-reveal">Human ambition.<br>Machine possibility.</h2><p>Robotics for the world we work in.</p></div></div></section>
 <section class="rivet-install" id="conversation"><div class="rivet-end-pattern left-pattern" aria-hidden="true">${mark}${mark}${mark}${mark}</div><div class="rivet-end-pattern right-pattern" aria-hidden="true">${mark}${mark}${mark}${mark}</div><h2 class="ref-reveal">A new sense of possibility.<br>For real-world work.</h2>${primary('Explore Syne','#top')}<p>General-purpose robotics at scale.</p></section>${foot('rivet-footer')}<div class="rivet-final-word" aria-hidden="true">Syne<span>${mark}</span></div></div>`}
 };
}
function setupReferenceInteractions(){
 const frames={form:{image:'arm-white',title:'Built to feel.<br>Made to last.',copy:'Robotics for real-world work.',alt:'Matte silver robotic arm on a white background'},detail:{image:'joint-charcoal',title:'The nervous<br>system for robots.',copy:'Considered from the inside out.',alt:'A close-up of the matte robotic joint'},red:{image:'arm-red',title:'Build a<br>smarter one.',copy:'Don’t build a stronger robot.',alt:'Matte robotic arm against the Syne Stamp Red background'}};
 main.querySelectorAll('[data-gallery]').forEach(gallery=>{
 gallery.querySelectorAll('[data-frame]').forEach(button=>button.addEventListener('click',()=>{
  const frame=frames[button.dataset.frame];gallery.querySelectorAll('[data-frame]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  const image=gallery.querySelector('[data-gallery-image]');image.src=`assets/${frame.image}.webp`;image.alt=frame.alt;
  gallery.querySelector('[data-gallery-title]').innerHTML=frame.title;gallery.querySelector('[data-gallery-copy]').textContent=frame.copy;
  gallery.dataset.selected=button.dataset.frame;
 }));
 });
 const menu=main.querySelector('.ref-menu'),mobile=main.querySelector('.ref-mobile-nav');
 menu?.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!expanded));mobile.hidden=expanded;});
 mobile?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{mobile.hidden=true;menu.setAttribute('aria-expanded','false')}));
 main.querySelectorAll('.ref-reveal').forEach(el=>observer.observe(el));
}
function updateReferenceScroll(){
 const hero=main.querySelector('.rivet-scroll-hero');
 if(hero){
  const distance=Math.max(1,hero.offsetHeight-innerHeight),p=Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/distance));
  hero.style.setProperty('--hero-progress',reduced.matches?0:p);
  const copy=hero.querySelector('.rivet-hero-copy');
  const expanded=!reduced.matches && p>.34;
  hero.classList.toggle('hero-expanded',expanded);
  if(copy) copy.inert=expanded;
 }
 const vision=main.querySelector('.rivet-vision');
 if(vision){const rect=vision.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height*.45)));vision.style.setProperty('--vision-progress',reduced.matches?1:p)}
}
