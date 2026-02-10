// Inject shared header/footer into pages that don't include them, and load AOS
(function(){
  if (document.documentElement.classList.contains('site-shell-injected')) return;

  // inject AOS CSS/JS once
  (function injectAOS(){
    if (document.querySelector('link[data-aos]')) return;
    const l = document.createElement('link');
    l.setAttribute('rel','stylesheet');
    l.setAttribute('href','https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.css');
    l.setAttribute('data-aos','true');
    document.head.appendChild(l);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/aos/2.3.4/aos.js';
    s.async = true;
    s.onload = function(){ try{ if(window.AOS) window.AOS.init({duration:700,delay:80,easing:'ease-out-cubic',once:true}); }catch(e){console.warn('AOS init failed',e);} };
    document.head.appendChild(s);
  })();

  const haveNavbar = !!document.querySelector('.navbar');
  const haveFooter = !!document.querySelector('.site-footer');

  // (Auth UI disabled for demo — navbar will show only demo-safe links)

  const headerHTML = `
  <header class="navbar">
    <div class="logo"><img src="assets/logo.svg" alt="BioSkillX logo" style="height:44px;vertical-align:middle"></div>
    <nav class="nav-desktop">
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
      <a href="contact.html">Contact</a>
    </nav>
    <div class="nav-mobile" aria-hidden="true">
      <div class="nav-panel">
        <button class="nav-close" aria-label="Close menu">✕</button>
        <a href="index.html">Home</a>
        <a href="about.html">About</a>
        <a href="contact.html">Contact</a>
      </div>
    </div>
  </header>`;

  const footerHTML = `
  <footer class="site-footer">
    <div class="footer-top">
      <div class="footer-col brand" data-aos="fade-up" data-aos-delay="80">
        <div class="footer-logo"><img src="assets/logo.svg" alt="BioSkillX logo"/></div>
        <address>
          <strong>BioSkillX</strong><br/>
          Indian Institute of Technology (example)<br/>
          Kandi, Sangareddy, Telangana – 502284<br/>
          Email: <a href="mailto:office@bioskillx.example">office@bioskillx.example</a>
        </address>
      </div>
      <div class="footer-col links" data-aos="fade-up" data-aos-delay="160">
        <h4>Quick Links</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="how-it-works.html">How It Works</a></li>
          <li><a href="team.html">Our Team</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="privacy-policy.html">Privacy Policy</a></li>
        </ul>
      </div>
      <div class="footer-col connect" data-aos="fade-up" data-aos-delay="240">
        <h4>Connect With Us</h4>
        <div class="muted">Follow us for updates on technologies, innovations, and collaborations.</div>
        <div class="socials" style="margin-top:12px">
          <a class="social" href="https://www.linkedin.com" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4.98 3.5C4.98 4.6 4.12 5.5 2.98 5.5 1.85 5.5 1 4.6 1 3.5 1 2.4 1.85 1.5 2.98 1.5 4.12 1.5 4.98 2.4 4.98 3.5zM.5 8.5H5.5V23H.5zM8.5 8.5h4.7v1.96h.07c.66-1.25 2.28-2.57 4.7-2.57 5.03 0 5.96 3.32 5.96 7.64V23H18.5v-6.08c0-1.45-.03-3.32-2.02-3.32-2.03 0-2.34 1.59-2.34 3.21V23H8.5z"/></svg></a>
          <a class="social" href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2.2c3.2 0 3.584.012 4.85.07 1.17.055 1.98.24 2.44.4.6.22 1.03.48 1.48.93.45.45.71.88.93 1.48.16.46.34 1.27.4 2.44.06 1.27.07 1.65.07 4.85s-.012 3.584-.07 4.85c-.055 1.17-.24 1.98-.4 2.44-.22.6-.48 1.03-.93 1.48-.45.45-.88.71-1.48.93-.46.16-1.27.34-2.44.4-1.27.06-1.65.07-4.85.07s-3.584-.012-4.85-.07c-1.17-.055-1.98-.24-2.44-.4-.6-.22-1.03-.48-1.48-.93-.45-.45-.71-.88-.93-1.48-.16-.46-.34-1.27-.4-2.44C2.212 15.584 2.2 15.2 2.2 12s.012-3.584.07-4.85c.055-1.17.24-1.98.4-2.44.22-.6.48-1.03.93-1.48.45-.45.88-.71 1.48-.93.46-.16 1.27-.34 2.44-.4C8.416 2.212 8.8 2.2 12 2.2zM12 7.2A4.8 4.8 0 1 1 7.2 12 4.8 4.8 0 0 1 12 7.2zm0 2.1a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4z"/></svg></a>
        </div>
      </div>
    </div>
    <div class="footer-bottom"><p>© 2026 BioSkillX. All rights reserved.</p></div>
  </footer>`;

  // inject header if missing
  if (!haveNavbar) {
    document.body.insertAdjacentHTML('afterbegin', headerHTML);
  }
  // ensure mobile toggle works even if other scripts ran earlier
  (function attachToggleFallback(){
    // small timeout to allow injected elements to exist
    setTimeout(()=>{
      const btn = document.querySelector('.nav-toggle');
      const panel = document.querySelector('.nav-mobile');
      if(!btn || !panel) return;
      const handler = ()=>{
        if(!window.matchMedia('(max-width:820px)').matches) return; // only toggle on small screens
        const open = panel.classList.toggle('open');
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      // avoid attaching twice
      if(!btn.dataset.hasToggle){ btn.addEventListener('click', handler); btn.dataset.hasToggle = '1'; }
    }, 60);
  })();
  // inject footer if missing
  if (!haveFooter) {
    document.body.insertAdjacentHTML('beforeend', footerHTML);
  }

  // mark as injected
  document.documentElement.classList.add('site-shell-injected');

  // Auth UI is disabled for the demo navbar (only Home/About/Contact appear)

  // small helper: when AOS is ready, refresh to animate injected items
  function refreshAOS(){ if(window.AOS && typeof window.AOS.refresh === 'function') window.AOS.refresh(); }
  window.addEventListener('load', ()=>{ setTimeout(refreshAOS, 400); });

  // basic mobile nav behavior
  document.addEventListener('click', (e)=>{
    const toggle = e.target.closest && e.target.closest('.nav-toggle');
    const closeBtn = e.target.closest && e.target.closest('.nav-close');
    if (toggle){
      // respect desktop: only open mobile panel on small viewports
      if(!window.matchMedia('(max-width:820px)').matches) return;
      const panel = document.querySelector('.nav-mobile');
      if (panel) {
        const open = panel.classList.toggle('open');
        panel.setAttribute('aria-hidden', open ? 'false' : 'true');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
    }
    if (closeBtn){
      const panel = document.querySelector('.nav-mobile');
      if(panel){ panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); document.querySelector('.nav-toggle')?.setAttribute('aria-expanded','false'); }
    }
  });

  // back to top button behavior (works if footer injected)
  (function(){
    const btn = document.getElementById('backToTop');
    if(!btn) return;
    function onScroll(){ btn.style.display = window.scrollY > 360 ? 'flex' : 'none'; }
    window.addEventListener('scroll', onScroll);
    onScroll();
    btn.addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));
  })();

  // header animation and scroll/shrink behavior
  (function initHeaderBehavior(){
    const header = document.querySelector('.navbar');
    if(!header) return;
    // entrance animation
    header.style.transform = 'translateY(-12px)';
    header.style.opacity = '0';
    header.style.transition = 'transform .45s cubic-bezier(.2,.9,.2,1), opacity .45s ease';
    setTimeout(()=>{ header.style.transform='translateY(0)'; header.style.opacity='1'; }, 120);

    // scroll shrink logic
    let ticking=false;
    function onScrollHeader(){
      if(ticking) return; ticking=true; requestAnimationFrame(()=>{
        if(window.scrollY > 60) header.classList.add('scrolled'); else header.classList.remove('scrolled');
        ticking=false;
      });
    }
    window.addEventListener('scroll', onScrollHeader);

    // active link handling
    const links = Array.from(document.querySelectorAll('.nav-desktop a'));
    function setActive(){
      const path = location.pathname.split('/').pop() || 'index.html';
      links.forEach(a=>{
        const href = a.getAttribute('href');
        if(!href) return;
        if(href === '#' + location.hash.replace('#','') ) a.classList.add('active');
        else if(href.endsWith(path)) a.classList.toggle('active', href === path || (href === 'index.html' && path === 'index.html'));
      });
    }
    setActive();
    window.addEventListener('hashchange', setActive);
    // click handlers to close mobile nav and set active
    links.forEach(a=> a.addEventListener('click', ()=>{ document.querySelector('.nav-mobile')?.classList.remove('open'); document.querySelector('.nav-toggle')?.setAttribute('aria-expanded','false'); setActive(); }));
  })();

})();

/* Auth modals removed for demo safety (use dedicated login.html) */
