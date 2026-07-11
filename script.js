
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', e=>{
    const id=a.getAttribute('href');
    if(id.length>1 && document.querySelector(id)){
      e.preventDefault();
      document.querySelector(id).scrollIntoView({behavior:'smooth'});
      document.getElementById('drawer').classList.remove('open');
      document.getElementById('burger').classList.remove('open');
    }
  });
});

/* ============================================================
   LOADER
   ============================================================ */
window.addEventListener('load', ()=>{
  const fill = document.querySelector('.loader-fill');
  gsap.to(fill, {width:'100%', duration:1.1, ease:'power2.inOut'});
  gsap.to('#loader', {
    opacity:0, duration:.7, delay:1.05, ease:'power2.out',
    onComplete:()=>{ document.getElementById('loader').style.display='none'; playHeroIntro(); }
  });
});
setTimeout(()=>{ if(document.getElementById('loader').style.display!=='none'){ gsap.to(document.querySelector('.loader-fill'),{width:'100%',duration:.6}); gsap.to('#loader',{opacity:0,duration:.6,delay:.6,onComplete:()=>{document.getElementById('loader').style.display='none'; playHeroIntro();}}); } }, 2600);

/* ============================================================
   CURSOR
   ============================================================ */
const cDot = document.querySelector('.cursor-dot');
const cRing = document.querySelector('.cursor-ring');
let mx=innerWidth/2,my=innerHeight/2, rx=mx, ry=my;
window.addEventListener('mousemove', e=>{ mx=e.clientX; my=e.clientY; cDot.style.left=mx+'px'; cDot.style.top=my+'px'; });
(function loop(){ rx+= (mx-rx)*0.18; ry+= (my-ry)*0.18; cRing.style.left=rx+'px'; cRing.style.top=ry+'px'; requestAnimationFrame(loop); })();
document.querySelectorAll('a,button,.s-card,.proj-card,.price-card,.faq-q').forEach(el=>{
  el.addEventListener('mouseenter', ()=>cRing.classList.add('active'));
  el.addEventListener('mouseleave', ()=>cRing.classList.remove('active'));
});

/* ============================================================
   NAV
   ============================================================ */
const navEl = document.getElementById('nav');
window.addEventListener('scroll', ()=>{ navEl.classList.toggle('scrolled', window.scrollY>40); });
const burger = document.getElementById('burger');
const drawer = document.getElementById('drawer');
burger.addEventListener('click', ()=>{ burger.classList.toggle('open'); drawer.classList.toggle('open'); });
window.addEventListener('resize', ()=>{
  if(window.innerWidth > 900){ burger.classList.remove('open'); drawer.classList.remove('open'); }
});

/* ============================================================
   HERO THREE.JS ORBIT CORE
   ============================================================ */
function initHeroCanvas(){
  const canvas = document.getElementById('hero-canvas');
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth/canvas.clientHeight, 0.1, 100);
  camera.position.set(0,0,9);

  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));

  const coreGeo = new THREE.IcosahedronGeometry(2.1, 1);
  const coreMat = new THREE.MeshBasicMaterial({color:0x8b5cf6, wireframe:true, transparent:true, opacity:0.55});
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  const coreGeo2 = new THREE.IcosahedronGeometry(2.1, 0);
  const coreMat2 = new THREE.MeshBasicMaterial({color:0x22d3ee, wireframe:true, transparent:true, opacity:0.25});
  const core2 = new THREE.Mesh(coreGeo2, coreMat2);
  scene.add(core2);

  const nodeColors = [0x8b5cf6, 0x3b82f6, 0x22d3ee, 0xa78bfa, 0x6d28d9, 0x60a5fa];
  const nodes = [];
  const nodeCount = 6;
  for(let i=0;i<nodeCount;i++){
    const geo = new THREE.OctahedronGeometry(0.16,0);
    const mat = new THREE.MeshBasicMaterial({color:nodeColors[i%nodeColors.length]});
    const mesh = new THREE.Mesh(geo, mat);
    const radius = 3.3 + (i%2)*0.6;
    const angleOffset = (i/nodeCount)*Math.PI*2;
    const tilt = (i%3-1)*0.5;
    nodes.push({mesh, radius, angleOffset, tilt, speed:0.15+i*0.02});
    scene.add(mesh);
  }

  const particleGeo = new THREE.BufferGeometry();
  const pCount = 120;
  const positions = new Float32Array(pCount*3);
  for(let i=0;i<pCount;i++){
    positions[i*3] = (Math.random()-0.5)*14;
    positions[i*3+1] = (Math.random()-0.5)*14;
    positions[i*3+2] = (Math.random()-0.5)*8-2;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const particleMat = new THREE.PointsMaterial({color:0x8b5cf6, size:0.035, transparent:true, opacity:0.5});
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let t=0;
  let mouseX=0, mouseY=0;
  document.querySelector('.hero-visual').addEventListener('mousemove', e=>{
    const r = e.currentTarget.getBoundingClientRect();
    mouseX = ((e.clientX-r.left)/r.width - 0.5);
    mouseY = ((e.clientY-r.top)/r.height - 0.5);
  });

  function animate(){
    requestAnimationFrame(animate);
    t += 0.008;
    core.rotation.y += 0.0025; core.rotation.x += 0.001;
    core2.rotation.y -= 0.0018; core2.rotation.x += 0.0012;
    nodes.forEach(n=>{
      const a = t*n.speed + n.angleOffset;
      n.mesh.position.set(Math.cos(a)*n.radius, Math.sin(a*0.8)*n.tilt*2, Math.sin(a)*n.radius);
    });
    particles.rotation.y += 0.0004;
    camera.position.x += (mouseX*1.6 - camera.position.x)*0.03;
    camera.position.y += (-mouseY*1.2 - camera.position.y)*0.03;
    camera.lookAt(0,0,0);
    renderer.render(scene, camera);
  }
  animate();
}
try{ initHeroCanvas(); }catch(e){ console.warn('3D hero unavailable', e); }

function playHeroIntro(){
  gsap.from('.hero .eyebrow', {opacity:0, y:16, duration:.7, ease:'power3.out'});
  gsap.from('.hero h1', {opacity:0, y:26, duration:.9, delay:.1, ease:'power3.out'});
  gsap.from('.hero .lead', {opacity:0, y:20, duration:.8, delay:.25, ease:'power3.out'});
  gsap.from('.hero-ctas', {opacity:0, y:20, duration:.8, delay:.38, ease:'power3.out'});
  gsap.from('.hero-meta > div', {opacity:0, y:16, duration:.7, delay:.5, stagger:.08, ease:'power3.out'});
  gsap.from('.hero-visual', {opacity:0, scale:.9, duration:1.1, delay:.2, ease:'power3.out'});
  gsap.from('.float-card', {opacity:0, y:20, duration:.8, delay:.7, stagger:.12, ease:'power3.out'});
  gsap.to('.fc1', {y:'-=10', duration:2.6, yoyo:true, repeat:-1, ease:'sine.inOut', delay:1.5});
  gsap.to('.fc2', {y:'-=12', duration:3, yoyo:true, repeat:-1, ease:'sine.inOut', delay:1.7});
  gsap.to('.fc3', {y:'-=8', duration:2.3, yoyo:true, repeat:-1, ease:'sine.inOut', delay:1.9});
}

/* ============================================================
   SCROLL REVEALS
   ============================================================ */
gsap.registerPlugin(ScrollTrigger);
function initReveals(){
  document.querySelectorAll('.reveal').forEach(el=>{
    gsap.to(el, {
      opacity:1, y:0, duration:.9, ease:'power3.out',
      scrollTrigger:{ trigger:el, start:'top 88%' }
    });
  });
}

/* ============================================================
   COUNTERS
   ============================================================ */
function initCounters(){
  document.querySelectorAll('[data-count]').forEach(el=>{
    const target = +el.dataset.count;
    ScrollTrigger.create({
      trigger: el, start:'top 90%', once:true,
      onEnter:()=>{
        gsap.to(el, {innerText:target, duration:1.6, ease:'power2.out', snap:'innerText',
          onUpdate:()=>{ el.innerText = Math.floor(el.innerText) + (target>=100?'+':(target===98?'%':'+')); }
        });
      }
    });
  });
}

/* ============================================================
   ICON HELPERS (inline SVG, stroke style)
   ============================================================ */
function icon(path, color){
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}
const IC = {
  web: p=>icon('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6.5" cy="6.5" r=".6" fill="'+p+'" stroke="none"/>', p),
  dev: p=>icon('<path d="M8 9l-4 4 4 4M16 9l4 4-4 4M13 5l-3 16"/>', p),
  landing: p=>icon('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', p),
  cart: p=>icon('<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2.4 12.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 8H6"/>', p),
  folio: p=>icon('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>', p),
  biz: p=>icon('<path d="M3 21h18M6 21V9l6-5 6 5v12M10 21v-6h4v6"/>', p),
  dash: p=>icon('<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="11" width="8" height="10" rx="1"/><rect x="3" y="14" width="8" height="7" rx="1"/>', p),
  uiux: p=>icon('<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 3v9l6 3"/>', p),
  logo: p=>icon('<path d="M12 3l8 5v8l-8 5-8-5V8z"/><circle cx="12" cy="12" r="2.6"/>', p),
  brand: p=>icon('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>', p),
  card: p=>icon('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M2 10h20M6 15h4"/>', p),
  flyer: p=>icon('<path d="M6 3h9l3 3v15H6z"/><path d="M15 3v3h3M9 12h6M9 16h6"/>', p),
  brochure: p=>icon('<path d="M3 5l9 3 9-3v14l-9-3-9 3z"/><path d="M12 8v11"/>', p),
  menu: p=>icon('<path d="M4 3h16v18H4z"/><path d="M8 8h8M8 12h8M8 16h5"/>', p),
  cv: p=>icon('<path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5"/><path d="M9 13h6M9 17h6M9 9h3"/>', p),
  ats: p=>icon('<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>', p),
  ppt: p=>icon('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>', p),
  social: p=>icon('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1"/>', p),
  banner: p=>icon('<rect x="2" y="7" width="20" height="10" rx="1"/><path d="M2 12h20"/>', p),
  thumb: p=>icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>', p),
  maint: p=>icon('<path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-3 3-2-2z"/>', p),
  redesign: p=>icon('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>', p),
  bug: p=>icon('<path d="M9 9h6M9 9a3 3 0 0 1 6 0M8 13h8M8 17h8"/><rect x="7" y="9" width="10" height="10" rx="4"/>', p),
  speed: p=>icon('<circle cx="12" cy="13" r="8"/><path d="M12 13l3-4M8 6l1 2M16 6l-1 2"/>', p),
  domain: p=>icon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>', p),
};

/* ============================================================
   SERVICES DATA
   ============================================================ */
const services = [
  {t:'Website Design', d:'Custom, conversion-first layouts built around your brand.', i:IC.web, c:'#8b5cf6'},
  {t:'Website Development', d:'Fast, scalable builds on modern frameworks.', i:IC.dev, c:'#3b82f6'},
  {t:'Landing Pages', d:'High-converting single pages for launches and campaigns.', i:IC.landing, c:'#22d3ee'},
  {t:'E-commerce Websites', d:'Full storefronts with checkout, catalog, and payments.', i:IC.cart, c:'#8b5cf6'},
  {t:'Portfolio Websites', d:'Showcase-ready sites for creatives and freelancers.', i:IC.folio, c:'#3b82f6'},
  {t:'Business Websites', d:'Professional presence for local and growing brands.', i:IC.biz, c:'#22d3ee'},
  {t:'Dashboard Design', d:'Clean, data-dense interfaces for internal tools.', i:IC.dash, c:'#8b5cf6'},
  {t:'UI / UX Design', d:'Wireframes to polished, tested interface systems.', i:IC.uiux, c:'#3b82f6'},
  {t:'Logo Design', d:'Distinct marks that hold up at any size.', i:IC.logo, c:'#22d3ee'},
  {t:'Brand Identity', d:'Full visual systems — color, type, voice, guidelines.', i:IC.brand, c:'#8b5cf6'},
  {t:'Business Cards', d:'Print-ready cards that make the first impression count.', i:IC.card, c:'#3b82f6'},
  {t:'Flyers', d:'Eye-catching promotional flyers for print or digital.', i:IC.flyer, c:'#22d3ee'},
  {t:'Brochures', d:'Multi-fold brochures that communicate clearly.', i:IC.brochure, c:'#8b5cf6'},
  {t:'Restaurant Menu Design', d:'Appetizing, easy-to-navigate menu layouts.', i:IC.menu, c:'#3b82f6'},
  {t:'CV / Resume Design', d:'Modern resumes that read well in six seconds.', i:IC.cv, c:'#22d3ee'},
  {t:'ATS Professional CV', d:'Formatted to pass applicant tracking systems.', i:IC.ats, c:'#8b5cf6'},
  {t:'Presentation Design', d:'PowerPoint decks built to pitch, not just inform.', i:IC.ppt, c:'#3b82f6'},
  {t:'Social Media Posts', d:'On-brand post templates for consistent feeds.', i:IC.social, c:'#22d3ee'},
  {t:'Banner Design', d:'Web and ad banners sized for every placement.', i:IC.banner, c:'#8b5cf6'},
  {t:'Thumbnail Design', d:'Click-worthy thumbnails for video and content.', i:IC.thumb, c:'#3b82f6'},
  {t:'Website Maintenance', d:'Ongoing updates, backups, and monitoring.', i:IC.maint, c:'#22d3ee'},
  {t:'Website Redesign', d:'Modern overhauls of dated or underperforming sites.', i:IC.redesign, c:'#8b5cf6'},
  {t:'Bug Fixing', d:'Fast diagnosis and resolution of website issues.', i:IC.bug, c:'#3b82f6'},
  {t:'Speed Optimization', d:'Faster load times, better Core Web Vitals.', i:IC.speed, c:'#22d3ee'},
  {t:'Domain & Hosting Setup', d:'End-to-end setup so you just point and go live.', i:IC.domain, c:'#8b5cf6'},
];
const servicesGrid = document.getElementById('services-grid');
services.forEach((s,idx)=>{
  const card = document.createElement('div');
  card.className='s-card reveal';
  card.innerHTML = `<span class="s-num">${String(idx+1).padStart(2,'0')}</span>
    <div class="s-card-inner">
      <div class="s-icon">${s.i(s.c)}</div>
      <h4>${s.t}</h4>
      <p>${s.d}</p>
    </div>`;
  servicesGrid.appendChild(card);
});

/* ============================================================
   MARQUEE (trusted brands - generic wordmarks, no real logos)
   ============================================================ */
const brandWords = ['NORTHPEAK','VELVETLINE','ORBITAL','FERNWOOD','LUMENIQ','ARCHIVE CO.','KESTREL','MERIDIAN','HAVENLY','GRIDWORKS'];
const marqueeEl = document.getElementById('marquee');
const marqueeHTML = brandWords.map(b=>`<span><b>${b}</b></span>`).join('');
marqueeEl.innerHTML = marqueeHTML + marqueeHTML;

/* ============================================================
   FEATURED PROJECTS (custom SVG preview thumbnails)
   ============================================================ */
function browserFrame(inner, bg){
  return `<svg viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="220" fill="${bg}"/>
    ${inner}
  </svg>`;
}
const projects = [
  {tag:'RESTAURANT', name:'Braise & Table', desc:'Full restaurant site with online menu and reservations.',
    svg: browserFrame(`
      <rect x="0" y="0" width="400" height="40" fill="#151022"/>
      <circle cx="18" cy="20" r="4" fill="#7c5cf7"/>
      <rect x="34" y="16" width="60" height="8" rx="2" fill="#3a3450"/>
      <rect x="300" y="14" width="80" height="12" rx="6" fill="#7c3aed"/>
      <rect x="30" y="70" width="180" height="14" rx="3" fill="#e4e2f5" opacity="0.9"/>
      <rect x="30" y="94" width="140" height="8" rx="2" fill="#635f7d"/>
      <rect x="30" y="130" width="100" height="30" rx="16" fill="#3b82f6"/>
      <rect x="230" y="60" width="150" height="120" rx="10" fill="#241a3d"/>
      <circle cx="305" cy="120" r="35" fill="#4c2f8f" opacity="0.6"/>
    `,'#0d0d16')},
  {tag:'E-COMMERCE', name:'Kindred Goods', desc:'Product-first storefront with cart and checkout flow.',
    svg: browserFrame(`
      <rect x="0" y="0" width="400" height="40" fill="#151022"/>
      <rect x="20" y="16" width="70" height="8" rx="2" fill="#3a3450"/>
      <circle cx="370" cy="20" r="9" fill="#22d3ee" opacity="0.8"/>
      <rect x="20" y="56" width="110" height="90" rx="8" fill="#241a3d"/>
      <rect x="140" y="56" width="110" height="90" rx="8" fill="#1c1730"/>
      <rect x="260" y="56" width="110" height="90" rx="8" fill="#241a3d"/>
      <rect x="20" y="156" width="60" height="8" rx="2" fill="#e4e2f5" opacity="0.7"/>
      <rect x="140" y="156" width="60" height="8" rx="2" fill="#e4e2f5" opacity="0.7"/>
      <rect x="260" y="156" width="60" height="8" rx="2" fill="#e4e2f5" opacity="0.7"/>
    `,'#0d0d16')},
  {tag:'PORTFOLIO', name:'Nova Chen — Photographer', desc:'Minimal personal portfolio with fullbleed galleries.',
    svg: browserFrame(`
      <rect width="400" height="220" fill="#0d0d16"/>
      <rect x="0" y="0" width="400" height="220" fill="url(#pg)"/>
      <defs><linearGradient id="pg" x1="0" y1="0" x2="400" y2="220"><stop offset="0" stop-color="#241a3d"/><stop offset="1" stop-color="#12283f"/></linearGradient></defs>
      <text x="30" y="110" font-family="Space Grotesk" font-size="26" fill="#e4e2f5">NOVA CHEN</text>
      <text x="30" y="134" font-family="monospace" font-size="11" fill="#8b5cf6" letter-spacing="2">VISUAL ARTIST</text>
      <rect x="300" y="150" width="70" height="45" rx="4" fill="#3b82f6" opacity="0.5"/>
    `,'#0d0d16')},
  {tag:'LANDING PAGE', name:'Fluxbase Launch', desc:'Single-page product launch with animated hero.',
    svg: browserFrame(`
      <rect width="400" height="220" fill="#0d0d16"/>
      <circle cx="200" cy="90" r="70" fill="#7c3aed" opacity="0.25"/>
      <rect x="150" y="60" width="100" height="14" rx="3" fill="#e4e2f5"/>
      <rect x="170" y="82" width="60" height="8" rx="2" fill="#9b98b5"/>
      <rect x="155" y="106" width="90" height="26" rx="13" fill="#3b82f6"/>
      <rect x="60" y="160" width="280" height="1" fill="#3a3450"/>
    `,'#0d0d16')},
  {tag:'PROFESSIONAL CV', name:'Executive Resume Set', desc:'ATS-friendly two-column resume template.',
    svg: browserFrame(`
      <rect width="400" height="220" fill="#12121e"/>
      <rect x="20" y="20" width="120" height="180" fill="#1c1730"/>
      <circle cx="80" cy="70" r="26" fill="#3a3450"/>
      <rect x="40" y="106" width="80" height="6" rx="2" fill="#8b5cf6"/>
      <rect x="40" y="120" width="80" height="6" rx="2" fill="#635f7d"/>
      <rect x="160" y="30" width="180" height="14" rx="3" fill="#e4e2f5"/>
      <rect x="160" y="54" width="140" height="7" rx="2" fill="#635f7d"/>
      <rect x="160" y="80" width="180" height="1" fill="#3a3450"/>
      <rect x="160" y="96" width="120" height="7" rx="2" fill="#9b98b5"/>
      <rect x="160" y="112" width="180" height="6" rx="2" fill="#4a4560"/>
      <rect x="160" y="126" width="150" height="6" rx="2" fill="#4a4560"/>
    `,'#0d0d16')},
  {tag:'COMPANY DECK', name:'Meridian Capital Deck', desc:'Investor presentation with data-forward slides.',
    svg: browserFrame(`
      <rect width="400" height="220" fill="#12121e"/>
      <rect x="30" y="30" width="340" height="160" rx="6" fill="#1c1730"/>
      <rect x="50" y="50" width="120" height="10" rx="2" fill="#e4e2f5"/>
      <rect x="50" y="70" width="90" height="6" rx="2" fill="#635f7d"/>
      <rect x="50" y="110" width="40" height="60" fill="#3b82f6" opacity="0.7"/>
      <rect x="100" y="130" width="40" height="40" fill="#22d3ee" opacity="0.7"/>
      <rect x="150" y="95" width="40" height="75" fill="#8b5cf6" opacity="0.7"/>
      <rect x="230" y="110" width="120" height="60" rx="4" fill="#241a3d"/>
    `,'#0d0d16')},
];
const projGrid = document.getElementById('proj-grid');
projects.forEach(p=>{
  const el = document.createElement('div');
  el.className='proj-card reveal';
  el.innerHTML = `<div class="proj-thumb">${p.svg}</div>
    <div class="proj-body"><div class="proj-tag">${p.tag}</div><h4>${p.name}</h4><p>${p.desc}</p></div>`;
  projGrid.appendChild(el);
});

/* ============================================================
   DEVICE MOCKUPS (desktop / tablet / mobile)
   ============================================================ */
function screenSVG(w,h,dense){
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="border-radius:6px;">
    <rect width="${w}" height="${h}" fill="#141020"/>
    <rect width="${w}" height="${h*0.14}" fill="#1c1730"/>
    <circle cx="${w*0.06}" cy="${h*0.07}" r="${w*0.012}" fill="#7c5cf7"/>
    <rect x="${w*0.7}" y="${h*0.045}" width="${w*0.22}" height="${h*0.05}" rx="${h*0.025}" fill="#3b82f6"/>
    <rect x="${w*0.08}" y="${h*0.22}" width="${w*0.5}" height="${h*0.09}" rx="4" fill="#e4e2f5" opacity="0.9"/>
    <rect x="${w*0.08}" y="${h*0.34}" width="${w*0.32}" height="${h*0.05}" rx="4" fill="#635f7d"/>
    <rect x="${w*0.08}" y="${h*0.45}" width="${w*0.24}" height="${h*0.07}" rx="${h*0.035}" fill="#7c3aed"/>
    ${dense? `<rect x="${w*0.08}" y="${h*0.6}" width="${w*0.26}" height="${h*0.2}" rx="6" fill="#241a3d"/>
    <rect x="${w*0.38}" y="${h*0.6}" width="${w*0.26}" height="${h*0.2}" rx="6" fill="#1c1730"/>
    <rect x="${w*0.68}" y="${h*0.6}" width="${w*0.24}" height="${h*0.2}" rx="6" fill="#241a3d"/>` :
    `<rect x="${w*0.08}" y="${h*0.62}" width="${w*0.84}" height="${h*0.28}" rx="6" fill="#1c1730"/>`}
  </svg>`;
}
const deviceHTML = `
  <div class="device d-tablet reveal"><div class="frame">${screenSVG(140,190,false)}</div></div>
  <div class="device d-desktop reveal">
    <div class="frame"><div class="bar"><i></i><i></i><i></i></div>${screenSVG(540,320,true)}</div>
    <div class="stand"></div><div class="base"></div>
  </div>
  <div class="device d-mobile reveal"><div class="frame">${screenSVG(80,170,false)}</div></div>
`;
document.getElementById('device-showcase').innerHTML = deviceHTML;

/* ============================================================
   LOGO GALLERY (generated sample marks)
   ============================================================ */
function logoMark(shape, c1, c2, letter){
  const grad = `grad-${Math.random().toString(36).slice(2,8)}`;
  let shapeSvg = '';
  if(shape==='tri') shapeSvg = `<path d="M28 8 L48 40 H8 Z" fill="url(#${grad})"/>`;
  if(shape==='hex') shapeSvg = `<path d="M28 6 L46 17 V39 L28 50 L10 39 V17 Z" fill="none" stroke="url(#${grad})" stroke-width="3"/>`;
  if(shape==='circle') shapeSvg = `<circle cx="28" cy="26" r="18" fill="none" stroke="url(#${grad})" stroke-width="3"/><circle cx="28" cy="26" r="6" fill="url(#${grad})"/>`;
  if(shape==='square') shapeSvg = `<rect x="10" y="8" width="36" height="36" rx="8" fill="url(#${grad})" opacity="0.9"/>`;
  if(shape==='diamond') shapeSvg = `<path d="M28 4 L50 26 L28 48 L6 26 Z" fill="none" stroke="url(#${grad})" stroke-width="3"/>`;
  if(shape==='arc') shapeSvg = `<path d="M8 40a20 20 0 0 1 40 0" fill="none" stroke="url(#${grad})" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="40" r="4" fill="url(#${grad})"/>`;
  return `<svg width="56" height="56" viewBox="0 0 56 56">
    <defs><linearGradient id="${grad}" x1="0" y1="0" x2="56" y2="56"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
    ${shapeSvg}
  </svg>
  <span style="font-family:'Space Grotesk'; font-size:13.5px; color:#9b98b5; margin-left:12px;">${letter}</span>`;
}
const logoSet = [
  {shape:'tri', c1:'#8b5cf6', c2:'#22d3ee', letter:'Apex Labs'},
  {shape:'hex', c1:'#3b82f6', c2:'#8b5cf6', letter:'Fernwood'},
  {shape:'circle', c1:'#22d3ee', c2:'#6d28d9', letter:'Orbital'},
  {shape:'square', c1:'#6d28d9', c2:'#3b82f6', letter:'Kestrel Co.'},
  {shape:'diamond', c1:'#8b5cf6', c2:'#3b82f6', letter:'Lumeniq'},
  {shape:'arc', c1:'#22d3ee', c2:'#8b5cf6', letter:'Havenly'},
  {shape:'tri', c1:'#3b82f6', c2:'#6d28d9', letter:'Gridworks'},
  {shape:'hex', c1:'#22d3ee', c2:'#3b82f6', letter:'Meridian'},
];
const logoTrack = document.getElementById('logo-track');
const logoHTML = logoSet.map(l=>`<div class="logo-tile" style="display:flex;align-items:center;">${logoMark(l.shape,l.c1,l.c2,l.letter)}</div>`).join('');
logoTrack.innerHTML = logoHTML + logoHTML;

/* ============================================================
   CV / PRESENTATION MOCKUP GALLERY
   ============================================================ */
function cvSVG(){
  return `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="280" fill="#12121e"/>
    <rect x="0" y="0" width="140" height="280" fill="#1c1730"/>
    <circle cx="70" cy="60" r="30" fill="#3a3450"/>
    <rect x="35" y="104" width="70" height="9" rx="2" fill="#e4e2f5"/>
    <rect x="45" y="120" width="50" height="6" rx="2" fill="#8b5cf6"/>
    <rect x="30" y="150" width="80" height="1" fill="#3a3450"/>
    <rect x="30" y="164" width="60" height="6" rx="2" fill="#9b98b5"/>
    <rect x="30" y="178" width="80" height="5" rx="2" fill="#4a4560"/>
    <rect x="30" y="188" width="70" height="5" rx="2" fill="#4a4560"/>
    <rect x="30" y="210" width="60" height="6" rx="2" fill="#9b98b5"/>
    <rect x="30" y="224" width="80" height="5" rx="2" fill="#4a4560"/>
    <rect x="160" y="26" width="200" height="14" rx="3" fill="#e4e2f5"/>
    <rect x="160" y="48" width="150" height="7" rx="2" fill="#635f7d"/>
    <rect x="160" y="72" width="60" height="7" rx="2" fill="#8b5cf6"/>
    <rect x="160" y="88" width="200" height="1" fill="#3a3450"/>
    <rect x="160" y="102" width="200" height="6" rx="2" fill="#4a4560"/>
    <rect x="160" y="114" width="180" height="6" rx="2" fill="#4a4560"/>
    <rect x="160" y="126" width="190" height="6" rx="2" fill="#4a4560"/>
    <rect x="160" y="148" width="60" height="7" rx="2" fill="#8b5cf6"/>
    <rect x="160" y="164" width="200" height="1" fill="#3a3450"/>
    <rect x="160" y="178" width="200" height="6" rx="2" fill="#4a4560"/>
    <rect x="160" y="190" width="170" height="6" rx="2" fill="#4a4560"/>
  </svg>`;
}
function pptSVG(){
  return `<svg viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="280" fill="#0d0d16"/>
    <rect x="24" y="24" width="352" height="198" rx="8" fill="#1c1730"/>
    <rect x="50" y="50" width="140" height="12" rx="3" fill="#e4e2f5"/>
    <rect x="50" y="72" width="100" height="7" rx="2" fill="#8b5cf6"/>
    <rect x="50" y="110" width="46" height="70" fill="#3b82f6" opacity="0.75"/>
    <rect x="106" y="130" width="46" height="50" fill="#22d3ee" opacity="0.75"/>
    <rect x="162" y="95" width="46" height="85" fill="#8b5cf6" opacity="0.75"/>
    <rect x="240" y="105" width="110" height="75" rx="6" fill="#241a3d"/>
    <circle cx="295" cy="142" r="22" fill="#6d28d9" opacity="0.6"/>
    <rect x="24" y="236" width="60" height="14" rx="4" fill="#12121e" stroke="#3a3450"/>
    <rect x="96" y="236" width="60" height="14" rx="4" fill="#12121e" stroke="#3a3450"/>
    <rect x="168" y="236" width="60" height="14" rx="4" fill="#7c3aed"/>
  </svg>`;
}
const galleryCols = document.getElementById('gallery-cols');
galleryCols.innerHTML = `
  <div class="mock-card reveal">${cvSVG()}<div class="mock-label"><b>ATS Professional CV</b><span>Two-column · print-ready</span></div></div>
  <div class="mock-card reveal">${pptSVG()}<div class="mock-label"><b>Investor Pitch Deck</b><span>16:9 · presentation</span></div></div>
`;

/* ============================================================
   TESTIMONIALS
   ============================================================ */
function avatarSVG(bg, initials){
  return `<svg class="test-avatar" viewBox="0 0 42 42"><circle cx="21" cy="21" r="21" fill="${bg}"/><text x="21" y="26" font-family="Space Grotesk" font-size="15" fill="#fff" text-anchor="middle">${initials}</text></svg>`;
}
const testimonials = [
  {n:'Priya Malhotra', r:'Founder, Kindred Goods', c:'#6d28d9', ini:'PM', q:'The store Aneesa built converted better in week one than our old site did all quarter. Every detail was considered.'},
  {n:'James Ferro', r:'CEO, Fernwood Studio', c:'#3b82f6', ini:'JF', q:'Brand identity, website, and pitch deck — one team, one vision, delivered faster than three separate freelancers ever could.'},
  {n:'Lena Ortiz', r:'Product Lead, Orbital', c:'#22d3ee', ini:'LO', q:'Our dashboard redesign cut support tickets by a third. The UI finally matches how powerful the product actually is.'},
  {n:'Marcus Webb', r:'Chef & Owner, Braise & Table', c:'#8b5cf6', ini:'MW', q:'Reservations doubled after launch. Customers keep telling us the site looks like it belongs to a much bigger restaurant.'},
  {n:'Sara Ahmed', r:'MBA Candidate', c:'#6d28d9', ini:'SA', q:'The ATS resume template got me past the screening bots at three separate companies. Clean, sharp, no wasted space.'},
  {n:'Daniel Cho', r:'Partner, Meridian Capital', c:'#3b82f6', ini:'DC', q:'The pitch deck redesign was the single highest-leverage design spend we made this year — investors noticed immediately.'},
];
const testGrid = document.getElementById('test-grid');
testimonials.forEach(t=>{
  const el = document.createElement('div');
  el.className='test-card reveal';
  el.innerHTML = `<div class="test-stars">★★★★★</div><p>"${t.q}"</p>
    <div class="test-person">${avatarSVG(t.c,t.ini)}<div><div class="test-name">${t.n}</div><div class="test-role">${t.r}</div></div></div>`;
  testGrid.appendChild(el);
});

/* ============================================================
   TECH STACK
   ============================================================ */
const stack = ['React','Next.js','Vite','TypeScript','Tailwind CSS','Framer Motion','Three.js','Node.js','Figma'];
document.getElementById('tech-row').innerHTML = stack.map(s=>`<div class="tech-pill"><span style="width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#22d3ee);display:inline-block;"></span>${s}</div>`).join('');

/* ============================================================
   PRICING
   ============================================================ */
const checkIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round"><path d="M4 12l5 5L20 6"/></svg>`;
const plans = [
  {name:'Basic', price:249, desc:'A polished single-page site to get you live fast.', feats:['1–3 page responsive website','Custom UI (no templates)','Mobile optimized','Basic on-page SEO','WhatsApp integration','5-day delivery'], cta:'Get Started', featured:false},
  {name:'Standard', price:599, desc:'A full multi-page site with brand + content.', feats:['Up to 8 pages','Logo & mini brand kit','CMS-ready content sections','Contact form + analytics','Speed optimization','2 rounds of revisions','10-day delivery'], cta:'Start Project', featured:true},
  {name:'Premium', price:1299, desc:'Full-scale build with dashboard or e-commerce.', feats:['Unlimited pages / e-commerce','Custom admin dashboard','Full brand identity system','Presentation + resume design','Priority support 30 days','Performance & SEO audit','3-week delivery'], cta:'Book a Call', featured:false},
];
const priceGrid = document.getElementById('price-grid');
plans.forEach(p=>{
  const el = document.createElement('div');
  el.className = 'price-card reveal' + (p.featured? ' featured':'');
  el.innerHTML = `${p.featured?'<div class="price-badge">MOST POPULAR</div>':''}
    <div class="price-name">${p.name}</div>
    <div class="price-amt">$${p.price}<span>/project</span></div>
    <div class="price-desc">${p.desc}</div>
    <ul class="price-list">${p.feats.map(f=>`<li>${checkIcon}${f}</li>`).join('')}</ul>
    <a href="#contact" class="btn ${p.featured?'btn-primary':'btn-ghost'}">${p.cta}</a>`;
  priceGrid.appendChild(el);
});

/* ============================================================
   FAQ
   ============================================================ */
const faqs = [
  {q:'How long does a typical project take?', a:'Most single-page sites launch within 5–7 days. Multi-page and e-commerce builds typically run 2–3 weeks depending on scope and how quickly content is provided.'},
  {q:'Do you offer revisions?', a:'Yes — Standard and Premium packages include dedicated revision rounds, and additional rounds can always be added if needed.'},
  {q:'Can you redesign my existing website?', a:'Absolutely. We can rebuild your current site with a modern design while preserving your content, SEO rankings, and domain setup.'},
  {q:'What do you need from me to get started?', a:'A short brief on your goals, any existing brand assets (logo, colors), and content such as text and images. If you don\'t have these yet, we can help create them.'},
  {q:'Do you provide hosting and domain setup?', a:'Yes, domain and hosting setup is available as an add-on, and is included by default in the Premium package.'},
  {q:'How do I get started?', a:'Message us on WhatsApp or fill out the contact form below with your project details — we typically reply within one business day.'},
];
const faqList = document.getElementById('faq-list');
faqs.forEach((f,i)=>{
  const item = document.createElement('div');
  item.className='faq-item reveal';
  item.innerHTML = `<button class="faq-q"><span>${f.q}</span><span class="plus"></span></button>
    <div class="faq-a"><p>${f.a}</p></div>`;
  faqList.appendChild(item);
  const btn = item.querySelector('.faq-q');
  const ans = item.querySelector('.faq-a');
  btn.addEventListener('click', ()=>{
    const isOpen = item.classList.contains('open');
    faqList.querySelectorAll('.faq-item').forEach(o=>{ o.classList.remove('open'); o.querySelector('.faq-a').style.maxHeight=null; });
    if(!isOpen){ item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight+'px'; }
  });
});

/* ============================================================
   CONTACT FORM (client-side demo submit)
   ============================================================ */
document.getElementById('contact-form').addEventListener('submit', function(e){
  e.preventDefault();
  const btn = this.querySelector('button[type="submit"]');
  const original = btn.textContent;
  btn.textContent = 'Message Sent ✓';
  btn.style.opacity = '0.75';
  this.reset();
  setTimeout(()=>{ btn.textContent = original; btn.style.opacity=''; }, 2600);
});

/* init after data population */
initReveals();
initCounters();
