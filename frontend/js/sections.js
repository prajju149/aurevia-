// sections.js — reveal sections on scroll and add small interactive behaviours
(function(){
  function reveal(){
    const obs = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{
        if(e.isIntersecting){ e.target.classList.add('in-view'); obs.unobserve(e.target); }
      });
    },{threshold:0.12});
    document.querySelectorAll('.section').forEach(s=>obs.observe(s));
  }

  function wireDetails(){
    document.querySelectorAll('.detail-btn').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        // If this is a link that goes to contact.html, allow navigation (make button "active")
        const isLink = btn.tagName === 'A' && btn.getAttribute('href');
        if(isLink){
          const href = btn.getAttribute('href');
          if(href.includes('contact.html')) return; // let browser navigate
        }

        e.preventDefault();
        const card = btn.closest('.service-card');
        if(!card) return;
        // simple expand toggle
        if(card.classList.contains('expanded')){
          card.classList.remove('expanded');
          btn.innerText = btn.dataset.orig || 'Learn more';
        } else {
          card.classList.add('expanded');
          btn.dataset.orig = btn.innerText;
          btn.innerText = 'Close';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    reveal();
    wireDetails();
  });
})();
