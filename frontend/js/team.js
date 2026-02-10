// team page interactions: tilt cards and reveal on scroll
(function(){
  function tiltCards(){
    const cards = document.querySelectorAll('.card-team[data-tilt]');
    cards.forEach(card=>{
      const rect = ()=> card.getBoundingClientRect();
      function onMove(e){
        const r = rect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const rx = (y - 0.5) * 8; // tilt range
        const ry = (x - 0.5) * -8;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
        card.style.transition = 'transform 0s';
      }
      function onLeave(){ card.style.transform = ''; card.style.transition = 'transform 300ms ease'; }
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    });
  }

  function revealOnScroll(){
    const items = document.querySelectorAll('.card-team, .team-hero .max, .advisors .adv-panel');
    if('IntersectionObserver' in window){
      const io = new IntersectionObserver((entries, obs)=>{
        entries.forEach(en=>{
          if(en.isIntersecting){ en.target.classList.add('revealed'); obs.unobserve(en.target); }
        });
      },{threshold:0.15});
      items.forEach(i=> io.observe(i));
    } else {
      items.forEach(i=> i.classList.add('revealed'));
    }
  }

  document.addEventListener('DOMContentLoaded', ()=>{ tiltCards(); revealOnScroll(); });
})();

// Image swapper for core-team cards
(function(){
  const INIT_SELECTOR = '.core-card';
  const INTERVAL = 2800;

  function makeSlides(card){
    // Only build slides if the card explicitly provides data-image or data-images
    const data = card.dataset.images || card.dataset.image;
    if(!data) return null;
    const imgs = String(data).split(',').map(s=>s.trim()).filter(Boolean);
    if(!imgs.length) return null;
    const wrap = document.createElement('div');
    wrap.className = 'image-wrap';
    wrap.style.position='relative';
    wrap.style.width='100%';
    wrap.style.height='100%';
    imgs.forEach((src,i)=>{
      const im = document.createElement('img');
      im.src = src;
      im.className = 'avatar-img slide';
      im.style.position='absolute';
      im.style.inset='0';
      im.style.width='100%';
      im.style.height='100%';
      im.style.objectFit='cover';
      im.style.transition='opacity .6s ease';
      im.style.opacity = i? '0' : '1';
      wrap.appendChild(im);
    });
    const box = card.querySelector('.avatar-box');
    if(box){ box.innerHTML=''; box.appendChild(wrap); }
    return wrap;
  }

  function startCard(card){
    const wrap = makeSlides(card);
    if(!wrap) return;
    let idx=0;
    const slides = Array.from(wrap.querySelectorAll('img'));
    let t = null;
    function step(){
      slides[idx].style.opacity='0';
      idx = (idx+1)%slides.length;
      slides[idx].style.opacity='1';
    }
    function play(){ if(!t) t = setInterval(step, INTERVAL); }
    function stop(){ if(t){ clearInterval(t); t=null; } }
    wrap.addEventListener('mouseenter', stop);
    wrap.addEventListener('mouseleave', play);
    play();
  }

  function init(){
    const cards = document.querySelectorAll(INIT_SELECTOR);
    cards.forEach(c=>{
      // lazy start when card visible
      const obs = new IntersectionObserver((entries, o)=>{
        entries.forEach(en=>{ if(en.isIntersecting){ startCard(c); o.disconnect(); } });
      }, {threshold:0.3});
      obs.observe(c);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
