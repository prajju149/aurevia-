(function(){
  // reveal sections on scroll using IntersectionObserver
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        en.target.classList.add('reveal');
        // optional: unobserve after reveal
        obs.unobserve(en.target);
      }
    });
  },{ threshold: 0.12 });

  document.addEventListener('DOMContentLoaded', ()=>{
    document.querySelectorAll('.section, .hero').forEach(el=>{
      obs.observe(el);
    });
  });
})();
