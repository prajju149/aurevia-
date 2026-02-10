/* Contact page behaviors: validation, submit, map lazy-load, UI niceties */
(function(){
  const API_BASE = (location.protocol === 'file:')
    ? 'http://localhost:5000'
    : (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
      ? `${location.protocol}//${location.hostname}:5000`
      : '';

  function $(s){return document.querySelector(s)}

  document.addEventListener('DOMContentLoaded', ()=>{
    const form = $('#contactForm');
    const feedback = $('#contactFeedback');
    const clear = $('#clearContact');
    const loadMapBtn = $('#loadMap');
    const mapWrap = $('#mapWrap');

    if(form){
      // helper: show/clear per-field errors
      function setFieldError(inputEl, msg){
        const container = inputEl.closest('.field') || inputEl.parentElement;
        if(!container) return;
        container.classList.add('invalid');
        inputEl.setAttribute('aria-invalid','true');
        let err = container.querySelector('.field-error');
        if(!err){ err = document.createElement('div'); err.className = 'field-error'; err.setAttribute('role','alert'); container.appendChild(err); }
        err.textContent = msg;
      }
      function clearFieldError(inputEl){
        const container = inputEl.closest('.field') || inputEl.parentElement;
        if(!container) return;
        container.classList.remove('invalid');
        inputEl.removeAttribute('aria-invalid');
        const err = container.querySelector('.field-error'); if(err) err.textContent = '';
      }

      function validateFields(){
        let ok = true;
        const name = form.name.value.trim();
        const email = form.email.value.trim();
        const phone = form.phone.value.trim();
        const message = form.message.value.trim();
        // simple email regex
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        // phone: allow digits, spaces, +, -, parentheses
        const phoneRe = /^[0-9\s+\-()]{6,20}$/;

        // clear previous
        [form.name, form.email, form.phone, form.message].forEach(i=>{ if(i) clearFieldError(i); });

        if(!name){ setFieldError(form.name, 'Please enter a contact name.'); ok = false; }
        if(!email){ setFieldError(form.email, 'Please enter an email address.'); ok = false; }
        else if(!emailRe.test(email)){ setFieldError(form.email, 'Please enter a valid email address.'); ok = false; }
        if(phone){ if(!phoneRe.test(phone)){ setFieldError(form.phone, 'Enter a valid phone number (digits, +, -).'); ok = false; } }
        if(message && message.length < 6){ setFieldError(form.message, 'Message is too short. Please provide more details.'); ok = false; }
        return ok;
      }

      form.addEventListener('submit', async (e)=>{
        // If this form is configured to use Formspree, submit there and do not attempt backend.
        const useFormspree = form.dataset.formspree === 'true' || (form.action && form.action.includes('formspree.io'));
        e.preventDefault();
        feedback.textContent = '';

        if(!validateFields()){
          feedback.textContent = 'Please correct the highlighted fields.'; feedback.style.color = '#ffd2d2';
          return;
        }

        const btn = form.querySelector('button[type="submit"]');
        if(btn){ btn.disabled = true; btn.textContent = 'Sending...'; }

        if(useFormspree){
          try{
            const fd = new FormData(form);
            const res = await fetch(form.action, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } });
            if(res.ok){ feedback.textContent = 'Message sent — we will contact you soon.'; feedback.style.color = '#c8ffd6'; form.reset(); }
            else { feedback.textContent = 'Could not send message (server).'; feedback.style.color = '#ffd2d2'; console.warn('Formspree send failed', res.status); }
          }catch(err){ console.error(err); feedback.textContent = 'Could not send message (network).'; feedback.style.color = '#ffd2d2'; }
          finally{ if(btn){ btn.disabled = false; btn.textContent = 'Send Message'; } }
          return;
        }

        // regular backend flow
        try{
          const name = form.name.value.trim();
          const email = form.email.value.trim();
          const phone = form.phone.value.trim();
          const message = form.message.value.trim();
          if(API_BASE){
            const res = await fetch(API_BASE + '/api/contact', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name,email,phone,message}) });
            if(res.ok){ feedback.textContent = 'Message sent — we will contact you soon.'; feedback.style.color = '#c8ffd6'; form.reset(); }
            else { const txt = await res.text(); feedback.textContent = `Server error: ${res.status}`; feedback.style.color = '#ffd2d2'; console.warn('Contact send failed', txt); }
          } else {
            location.href = `mailto:office@bioskillx.example?subject=${encodeURIComponent('Pilot request from '+name)}&body=${encodeURIComponent(message+'\n\nPhone: '+phone)}`;
          }
        }catch(err){ console.error(err); feedback.textContent = 'Could not send message (network).'; feedback.style.color = '#ffd2d2'; }
        finally{ if(btn){ btn.disabled = false; btn.textContent = 'Send Message'; } }
      });
    }

    if(clear){ clear.addEventListener('click', ()=>{ form.reset(); feedback.textContent=''; }); }

    function insertMap(){
      if(mapWrap.querySelector('iframe')) return;
      const iframe = document.createElement('iframe');
      // default location set to IIT Hyderabad approx coords
      iframe.src = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.123456789!2d78.529!3d17.45!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTfCsDI3JzQxLjAiTiA3OMKwMzEnNTUuMCJF!5e0!3m2!1sen!2sin!4v0000000000000';
      iframe.loading = 'lazy'; iframe.title = 'BioSkillX location map';
      mapWrap.innerHTML = ''; mapWrap.appendChild(iframe);
    }

    if(loadMapBtn){ loadMapBtn.addEventListener('click', insertMap); }
    if('IntersectionObserver' in window && mapWrap){
      const mo = new IntersectionObserver((entries, o)=>{ entries.forEach(en=>{ if(en.isIntersecting){ insertMap(); o.disconnect(); } }); },{rootMargin:'200px'});
      mo.observe(mapWrap);
    }

    // small reveal for contact card
    const obs = ('IntersectionObserver' in window) ? new IntersectionObserver((entries, o)=>{ entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('reveal'); o.unobserve(en.target); } }); },{threshold:0.12}) : null;
    document.querySelectorAll('.contact-card').forEach(el=>{ if(obs) obs.observe(el); else el.classList.add('reveal'); });
  });
})();
