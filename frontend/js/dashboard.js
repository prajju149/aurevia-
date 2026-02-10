document.addEventListener('DOMContentLoaded', () => {
  // require authentication to view dashboard
  const token = localStorage.getItem('token');
  if (!token) {
    // redirect to login page if not authenticated
    window.location.href = 'login.html';
    return;
  }

  // handle lab buttons
  document.querySelectorAll('.lab-card button').forEach(btn => {
    btn.addEventListener('click', () => {
      alert('Virtual Lab Demo coming soon 🚧');
    });
  });

  // fetch and render profile information
  (async function fetchProfile(){
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const API_BASE = (location.protocol === 'file:')
        ? 'http://localhost:5000'
        : (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
          ? `${location.protocol}//${location.hostname}:5000`
          : '';
      const res = await fetch(API_BASE + '/api/auth/profile', { headers: { 'Authorization': 'Bearer ' + token } });
      if (res.status === 401) { localStorage.removeItem('token'); window.location.href = 'login.html'; return; }
      if (!res.ok) return;
      const json = await res.json();
      const user = json.user || {};
      const nameEl = document.getElementById('userName');
      const emailEl = document.getElementById('userEmail');
      const statusEl = document.querySelector('.status');
      if (nameEl) nameEl.textContent = user.name || 'Student';
      if (emailEl) emailEl.textContent = user.email || '';
      // update skill level if provided by profile
      const lvl = (user.profile && (user.profile.skillLevel || user.profile.level)) || null;
      if (lvl && statusEl) statusEl.textContent = `Skill Level: ${lvl}`;
    } catch (e) {
      console.warn('Could not fetch profile for dashboard', e);
    }
  })();

  // animate progress bars to their inline width values
  document.querySelectorAll('.bar div').forEach(bar => {
    // read inline style width (e.g., '60%') or computed as fallback
    const target = bar.getAttribute('style')?.match(/width:\s*([^;]+)/i);
    const pct = target ? target[1].trim() : getComputedStyle(bar).width;
    // reset to 0 then animate after a tick
    bar.style.width = '0%';
    setTimeout(() => {
      // if pct contains '%' leave it, otherwise compute percent from px is hard; assume pct like '60%'
      bar.style.width = pct;
      bar.classList.add('reveal');
    }, 80);
  });

  // reveal lab cards and sections when scrolled into view
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('reveal');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.lab-card, .progress, .topbar').forEach(el => {
    el.classList.add('fade-up');
    io.observe(el);
  });

  // profile link ensures session exists and opens profile
  const profileLink = document.getElementById('profileLink');
  if (profileLink) {
    profileLink.addEventListener('click', (e) => {
      // allow navigation to profile.html (auth checked above)
    });
  }
});

// Expose API_BASE and show indicator (works when dashboard is opened directly)
(function showApiIndicator(){
  const API_BASE = (location.protocol === 'file:')
    ? 'http://localhost:5000'
    : (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
      ? `${location.protocol}//${location.hostname}:5000`
      : '';

  const el = document.getElementById('apiIndicator');
  if (!el) return;
  if (!API_BASE) { el.textContent = 'API: (remote)'; el.classList.add('ok'); return; }
  el.textContent = `API: ${API_BASE}`;
  // quick probe to see if backend is reachable
  fetch(API_BASE + '/api/auth', { method: 'GET' }).then(r=>{
    if (r.ok || r.status===404) el.classList.add('ok'); else el.classList.add('warn');
  }).catch(()=> el.classList.add('warn'));
})();
