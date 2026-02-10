/* Bio-themed visuals: canvas particles + small UI niceties */
(function(){
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupCanvas(){
    const canvas = document.getElementById('bioCanvas');
    if(!canvas || prefersReduced) return null;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = canvas.clientWidth * devicePixelRatio;
    let h = canvas.height = canvas.clientHeight * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    const particles = [];
    const colors = ['#6EE7B7','#60A5FA','#A78BFA','#FDE68A'];

    for(let i=0;i<40;i++){
      particles.push({
        x: Math.random()*canvas.clientWidth,
        y: Math.random()*canvas.clientHeight,
        r: 2+Math.random()*6,
        vx: (Math.random()-0.5)*0.4,
        vy: (Math.random()-0.5)*0.4,
        c: colors[Math.floor(Math.random()*colors.length)],
        life: 60+Math.random()*240
      });
    }

    function resize(){
      w = canvas.width = canvas.clientWidth * devicePixelRatio;
      h = canvas.height = canvas.clientHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
    }
    window.addEventListener('resize', resize);

    function draw(){
      ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.2;
        if(p.x < -10) p.x = canvas.clientWidth+10;
        if(p.x > canvas.clientWidth+10) p.x = -10;
        if(p.y < -10) p.y = canvas.clientHeight+10;
        if(p.y > canvas.clientHeight+10) p.y = -10;

        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*4);
        g.addColorStop(0, p.c);
        g.addColorStop(1, 'rgba(96,165,250,0)');
        ctx.beginPath();
        ctx.fillStyle = g;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    draw();
    return resize;
  }

  function spawnMolecules(){
    if(prefersReduced) return;
    const cont = document.body;
    const count = 6;
    for(let i=0;i<count;i++){
      const el = document.createElement('div');
      el.className = 'molecule';
      el.style.left = `${Math.random()*98}%`;
      el.style.top = `${Math.random()*98}%`;
      el.style.width = `${6+Math.random()*12}px`;
      el.style.height = el.style.width;
      el.style.opacity = 0.6 + Math.random()*0.5;
      el.style.animation = `floaty ${8+Math.random()*14}s linear ${Math.random()*-8}s infinite`;
      cont.appendChild(el);
    }
    const style = document.createElement('style');
    style.textContent = `@keyframes floaty{0%{transform:translateY(0) translateX(0) scale(1)}50%{transform:translateY(-20px) translateX(6px) scale(1.05)}100%{transform:translateY(0) translateX(0) scale(1)}}`;
    document.head.appendChild(style);
  }

  function dnaMotion(){
    const strands = document.querySelectorAll('.dna .strand');
    if(!strands.length) return;
    let t=0;
    function tick(){
      t += 0.02;
      strands.forEach((p,i)=>{
        const offset = Math.sin(t + i) * 2;
        p.style.transform = `translateY(${offset}px)`;
      });
      requestAnimationFrame(tick);
    }
    if(!prefersReduced) tick();
  }

  function contactForm(){
    const form = document.getElementById('contactForm');
    if(!form) return;
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const btn = form.querySelector('button[type=submit]');
      if(btn) btn.textContent = 'Sending...';
      // simulate async send
      setTimeout(()=>{
        form.reset();
        if(btn) btn.textContent = 'Sent ✓';
        setTimeout(()=>{ if(btn) btn.textContent = 'Submit'; }, 2200);
      }, 700);
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    setupCanvas();
    spawnMolecules();
    dnaMotion();
    contactForm();
    mobileNav();
    footerAndBackToTop();
    mapLazyLoad();
    initSmoothScroll();
    revealOnScroll();
  });

  /* Smooth scroll for in-page anchors */
  function initSmoothScroll(){
    document.querySelectorAll('a[href^="#"]').forEach(a=>{
      a.addEventListener('click', (e)=>{
        const href = a.getAttribute('href');
        if(!href || href === '#' || href.startsWith('http')) return;
        const target = document.querySelector(href);
        if(!target) return;
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth',block:'start'});
        // close mobile nav if open
        const panel = document.querySelector('.nav-mobile');
        if(panel && panel.classList.contains('open')){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); document.querySelector('.nav-toggle')?.setAttribute('aria-expanded','false'); }
      });
    });
  }

  /* Reveal elements when they enter viewport */
  function revealOnScroll(){
    if(!('IntersectionObserver' in window)){
      document.querySelectorAll('.about-section').forEach(s=>s.classList.add('reveal'));
      return;
    }
    const obs = new IntersectionObserver((entries, o)=>{
      entries.forEach(en=>{
        if(en.isIntersecting){ en.target.classList.add('reveal'); o.unobserve(en.target); }
      });
    },{threshold:0.12});
    document.querySelectorAll('.about-section, .team-hero, .adv-panel').forEach(el=> obs.observe(el));
  }

  function mobileNav(){
    const btn = document.querySelector('.nav-toggle');
    const panel = document.querySelector('.nav-mobile');
    const close = document.querySelector('.nav-close');
    if(!btn || !panel) return;
    btn.addEventListener('click', ()=>{
      const open = panel.classList.toggle('open');
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if(close) close.addEventListener('click', ()=>{ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); btn.setAttribute('aria-expanded','false'); });
    // close when clicking outside
    panel.addEventListener('click', (e)=>{ if(e.target === panel){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); btn.setAttribute('aria-expanded','false'); } });
  }

  /* Lazy-load map iframe when user clicks load or when in view */
  function mapLazyLoad(){
    const wrap = document.getElementById('mapWrap');
    const btn = document.getElementById('loadMap');
    if(!wrap || !btn) return;
    function insertIframe(){
      if(wrap.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.123456789!2d78.529!3d17.45!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDI3JzQxLjAiTiA3OMKwMzEnNTUuMCJF!5e0!3m2!1sen!2sin!4v0000000000000';
      iframe.loading = 'lazy';
      iframe.title = 'BioSkillX location map';
      wrap.innerHTML = '';
      wrap.appendChild(iframe);
      wrap.setAttribute('aria-hidden','false');
    }
    btn.addEventListener('click', insertIframe);
    // Intersection observer: auto-load when near viewport
    if('IntersectionObserver' in window){
      const obs = new IntersectionObserver(entries=>{
        entries.forEach(e=>{ if(e.isIntersecting){ insertIframe(); obs.disconnect(); } });
      },{rootMargin:'200px'});
      obs.observe(wrap);
    }
  }

  /* Footer reveal + Back-to-top */
  function footerAndBackToTop(){
    const btn = document.getElementById('backToTop');
    if(!btn) return;
    // show when scrolled down
    function onScroll(){
      const show = window.scrollY > 360;
      btn.style.display = show ? 'flex' : 'none';
    }
    window.addEventListener('scroll', onScroll);
    onScroll();
    btn.addEventListener('click', ()=>{ window.scrollTo({top:0,behavior:'smooth'}); });

    // simple reveal animation for footer columns
    const footer = document.querySelector('.site-footer');
    if(!footer) return;
    const cols = footer.querySelectorAll('.footer-col');
    function reveal(){
      const rect = footer.getBoundingClientRect();
      if(rect.top < window.innerHeight - 80){
        cols.forEach((c,i)=>{ c.style.opacity=1; c.style.transform='translateY(0)'; c.style.transition=`transform .6s ease ${i*120}ms, opacity .6s ease ${i*120}ms`; });
        window.removeEventListener('scroll', reveal);
      }
    }
    cols.forEach(c=>{ c.style.opacity=0; c.style.transform='translateY(12px)'; });
    window.addEventListener('scroll', reveal);
    reveal();
  }

})();
