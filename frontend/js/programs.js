// Interactive enhancements for Programs page
(function(){
  function init(){
    // reveal sections on scroll
    const labs = Array.from(document.querySelectorAll('.section.lab'));
    if('IntersectionObserver' in window){
      const obs = new IntersectionObserver((entries)=>{
        entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('reveal'); obs.unobserve(en.target); } });
      },{threshold:0.12});
      labs.forEach(l=>obs.observe(l));
    } else { labs.forEach(l=>l.classList.add('reveal')); }

    // make module lists collapsible on small screens
    const moduleLists = document.querySelectorAll('.module-list');
    moduleLists.forEach(ul=>{
      const wrapper = document.createElement('div'); wrapper.className = 'modules-wrapper';
      const btn = document.createElement('button'); btn.className='modules-toggle'; btn.type='button'; btn.textContent='Show modules';
      btn.addEventListener('click', ()=>{
        const open = wrapper.classList.toggle('open');
        btn.textContent = open ? 'Hide modules' : 'Show modules';
      });
      ul.parentNode.insertBefore(wrapper, ul); wrapper.appendChild(btn); wrapper.appendChild(ul);
    });

    // preview toggles for first two labs
    document.querySelectorAll('.learn-more').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const id = btn.dataset.target; const el = document.getElementById(id);
        if(!el) return;
        const isOpen = el.classList.toggle('open');
        if(isOpen){ el.hidden = false; setTimeout(()=> el.classList.add('open'), 10); btn.setAttribute('aria-expanded','true'); btn.textContent='Hide preview'; }
        else { el.classList.remove('open'); btn.setAttribute('aria-expanded','false'); btn.textContent='Preview'; setTimeout(()=> el.hidden = true, 300); }
      });
    });

    // subtle animated gradient offset for the gradient frames
    const labsWithGradient = document.querySelectorAll('.section.lab');
    let t = 0;
    function animate(){
      t += 0.002;
      const x = Math.sin(t)*40;
      labsWithGradient.forEach((el,i)=> el.style.backgroundPosition = `${x + i*10}px 0`);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
