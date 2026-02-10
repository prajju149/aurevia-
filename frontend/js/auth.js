document.addEventListener('DOMContentLoaded', () => {
  // --- modal helpers ---
  const openModal = (modal) => {
    if (!modal) return;
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
  };
  const closeModal = (modal) => {
    if (!modal) return;
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  };

  // open modal buttons
  document.querySelectorAll('[data-modal-target]').forEach(el => {
    el.addEventListener('click', (e) => {
      // when JS is active, open the modal and prevent navigation
      e.preventDefault();
      const target = el.getAttribute('data-modal-target');
      const modal = document.querySelector(target);
      openModal(modal);
      // focus first input
      setTimeout(()=> modal.querySelector('input')?.focus(), 60);
    });
  });

  // modal close handlers (buttons and backdrop)
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.classList.contains('modal-close')) closeModal(modal);
    });
  });

  // ESC to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal[aria-hidden="false"]').forEach(m => closeModal(m));
  });

  // --- password toggle ---
  document.querySelectorAll('.toggle-pass').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
      else { input.type = 'password'; btn.textContent = '👁️'; }
    });
  });

  // --- password strength meter for register (works if element ids exist) ---
  const pwd = document.getElementById('password') || document.getElementById('idx-password-r') || document.getElementById('idx-password');
  const meter = document.getElementById('pwdMeter');
  if (pwd && meter) {
    const updateMeter = (val) => {
      let score = 0;
      if (val.length >= 6) score += 1;
      if (/[A-Z]/.test(val)) score += 1;
      if (/[0-9]/.test(val)) score += 1;
      if (/[^A-Za-z0-9]/.test(val)) score += 1;
      const pct = (score / 4) * 100;
      meter.innerHTML = '';
      const bar = document.createElement('div');
      bar.style.height = '100%';
      bar.style.width = pct + '%';
      bar.style.borderRadius = '999px';
      bar.style.transition = 'width .35s ease';
      if (pct < 35) bar.style.background = '#ff6b6b';
      else if (pct < 70) bar.style.background = '#f6c244';
      else bar.style.background = '#3ad29f';
      meter.appendChild(bar);
    };
    pwd.addEventListener('input', (ev) => updateMeter(ev.target.value));
  }

  // --- helper to show feedback ---
  function feedback(el, msg, ok=true) {
    if (!el) return;
    el.textContent = msg;
    el.style.color = ok ? '#c8ffd6' : '#ffd2d2';
  }

  // base API URL (use localhost:5000 for file:// or local dev)
  const API_BASE = (location.protocol === 'file:')
    ? 'http://localhost:5000'
    : (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
      ? `${location.protocol}//${location.hostname}:5000`
      : '';

  // --- login submit ---
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async e => {
      e.preventDefault();
      const fb = document.getElementById('loginFeedback');
      fb.textContent = '';
      const email = loginForm.email.value.trim();
      const password = loginForm.password.value;
      if (!email || !password) { feedback(fb,'Enter email and password',false); return; }
      try {
        const btn = loginForm.querySelector('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Signing in...';
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({email,password})
        });
        let data;
        try { data = await res.json(); } catch(_) { data = { message: await res.text() }; }
        if (res.ok && data.token) {
          localStorage.setItem('token', data.token);
          feedback(fb,'Signed in — redirecting...',true);
          // if backend informs about profile completion, use it
          if (typeof data.profileCompleted !== 'undefined') {
            setTimeout(() => window.location.href = data.profileCompleted ? 'dashboard.html' : 'profile.html', 700);
          } else {
            // fallback: try fetching profile
            try {
              const pRes = await fetch(`${API_BASE}/api/auth/profile`, { headers: { 'Authorization': 'Bearer ' + data.token } });
              const pJson = await pRes.json();
              const has = pJson.user && pJson.user.profile && pJson.user.profile.completed;
              setTimeout(() => window.location.href = has ? 'dashboard.html' : 'profile.html', 700);
            } catch (e) {
              setTimeout(() => window.location.href = 'dashboard.html', 700);
            }
          }
        } else {
          const msg = data && (data.message || data.error) ? (data.message || data.error) : `Server responded ${res.status} ${res.statusText}`;
          feedback(fb,msg || 'Invalid credentials',false);
          console.warn('Login failed', res.status, data);
        }
      } catch (err) {
        console.error('Login error', err);
        feedback(document.getElementById('loginFeedback'), err.message || 'Network error', false);
      } finally {
        const btn = loginForm.querySelector('button[type="submit"]');
        if (btn) { btn.disabled = false; btn.textContent = 'Sign in'; }
      }
    });
  }

  // --- register submit ---
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async e => {
      e.preventDefault();
      const fb = document.getElementById('registerFeedback');
      fb.textContent = '';
      const name = registerForm.name.value.trim();
      const email = registerForm.email.value.trim();
      const password = registerForm.password.value;
      const confirm = registerForm.confirm.value;
      if (!name || !email || !password) { feedback(fb,'Please fill all fields',false); return; }
      if (password !== confirm) { feedback(fb,'Passwords do not match',false); return; }
      try {
        const btn = registerForm.querySelector('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Creating...';
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST', headers: {'Content-Type':'application/json'},
          body: JSON.stringify({name,email,password})
        });
        let data;
        try { data = await res.json(); } catch(_) { data = { message: await res.text() }; }
        if (res.ok) {
          feedback(fb,'Account created — redirecting to login',true);
          setTimeout(()=> window.location.href = 'login.html',900);
        } else {
          const msg = data && (data.message || data.error) ? (data.message || data.error) : `Server responded ${res.status} ${res.statusText}`;
          feedback(fb,msg || 'Could not register',false);
          console.warn('Register failed', res.status, data);
        }
      } catch (err) {
        console.error('Register error', err);
        const hint = err && err.message && err.message.includes('Failed to fetch') ? `Could not reach backend at ${API_BASE}. Is the backend running?` : err.message || 'Network error';
        feedback(fb, hint, false);
      } finally {
        const btn = registerForm.querySelector('button[type="submit"]');
        if (btn) { btn.disabled = false; btn.textContent = 'Create account'; }
      }
    });
  }

  // --- profile page handling ---
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    (async () => {
      const token = localStorage.getItem('token');
      if (!token) { window.location.href = 'login.html'; return; }
      try {
        const res = await fetch(`${API_BASE}/api/auth/profile`, { headers: { 'Authorization': 'Bearer ' + token } });
        if (res.ok) {
          const json = await res.json();
          const user = json.user || {};
          document.getElementById('fullName').value = user.name || '';
          document.getElementById('phone').value = (user.profile && user.profile.phone) || '';
          document.getElementById('org').value = (user.profile && user.profile.organization) || '';
          document.getElementById('loc').value = (user.profile && user.profile.location) || '';
          document.getElementById('bio').value = (user.profile && user.profile.bio) || '';
        } else if (res.status === 401) {
          window.location.href = 'login.html';
        }
      } catch (e) {
        console.warn('Could not fetch profile', e);
      }
    })();

    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fb = document.getElementById('profileFeedback');
      const token = localStorage.getItem('token');
      if (!token) { window.location.href = 'login.html'; return; }
      const payload = {
        name: document.getElementById('fullName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        organization: document.getElementById('org').value.trim(),
        location: document.getElementById('loc').value.trim(),
        bio: document.getElementById('bio').value.trim()
      };
      try {
        const btn = profileForm.querySelector('button[type="submit"]');
        btn.disabled = true; btn.textContent = 'Saving...';
        const res = await fetch(`${API_BASE}/api/auth/profile`, { method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (res.ok) {
          feedback(fb,'Profile saved — redirecting...', true);
          setTimeout(()=> window.location.href = 'dashboard.html', 800);
        } else {
          feedback(fb, data.error || 'Could not save profile', false);
        }
      } catch (err) {
        console.error('Profile save error', err);
        feedback(document.getElementById('profileFeedback'), err.message || 'Network error', false);
      } finally {
        const btn = profileForm.querySelector('button[type="submit"]');
        if (btn) { btn.disabled = false; btn.textContent = 'Save profile'; }
      }
    });
  }

  // --- bio canvas animation (cells / DNA) ---
  (function initBioCanvas(){
    const canvas = document.getElementById('bioCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = innerWidth;
    let h = canvas.height = innerHeight;
    const cells = [];
    const max = Math.floor((w*h)/60000);
    for(let i=0;i<Math.max(20, max);i++) cells.push({x:Math.random()*w,y:Math.random()*h,r:6+Math.random()*18,dx:(Math.random()-0.5)*0.6,dy:(Math.random()-0.5)*0.6,clr: `hsl(${160+Math.random()*80},60%,${40+Math.random()*20}%)`});

    function resize(){ w=canvas.width=innerWidth; h=canvas.height=innerHeight; }
    addEventListener('resize', resize);

    function drawDNA(){
      ctx.save(); ctx.globalAlpha = 0.08; ctx.lineWidth=2;
      ctx.translate(w-220, h*0.12);
      const amp = 18; const freq = 0.02; const len = h*0.6;
      ctx.strokeStyle = '#7c3aed';
      for(let side=0;side<2;side++){
        ctx.beginPath();
        for(let y=0;y<len;y+=4){
          const x = (side?1:-1)*(Math.sin(y*freq + performance.now()*0.001)*amp + 40);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // rungs
      ctx.strokeStyle = '#06b6d4';
      for(let y=0;y<len;y+=18){
        const x1 = Math.sin(y*freq + performance.now()*0.001)*amp + 40;
        const x2 = -Math.sin(y*freq + performance.now()*0.001)*amp - 40;
        ctx.beginPath(); ctx.moveTo(x1,y); ctx.lineTo(x2,y); ctx.stroke();
      }
      ctx.restore();
    }

    function frame(){
      ctx.clearRect(0,0,w,h);
      // faint radial ambient
      const g = ctx.createRadialGradient(w*0.2,h*0.2,50,w*0.5,h*0.5,Math.max(w,h));
      g.addColorStop(0,'rgba(6,182,212,0.03)'); g.addColorStop(1,'rgba(12,18,40,0.0)');
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);

      // draw cells
      for(const c of cells){
        c.x += c.dx; c.y += c.dy;
        if (c.x < -50) c.x = w+50; if (c.x > w+50) c.x = -50;
        if (c.y < -50) c.y = h+50; if (c.y > h+50) c.y = -50;
        ctx.beginPath();
        const grd = ctx.createRadialGradient(c.x - c.r*0.2, c.y - c.r*0.2, 1, c.x, c.y, c.r);
        grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(0.3, c.clr); grd.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle = grd;
        ctx.arc(c.x,c.y,c.r,0,Math.PI*2);
        ctx.fill();
      }

      // small connecting lines
      ctx.globalAlpha = 0.12; ctx.strokeStyle = 'rgba(124,58,237,0.45)'; ctx.lineWidth=1;
      for(let i=0;i<cells.length;i++){
        for(let j=i+1;j<i+5 && j<cells.length;j++){
          const a=cells[i], b=cells[j];
          const dx=a.x-b.x, dy=a.y-b.y; const d = Math.hypot(dx,dy);
          if (d<140){ ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); }
        }
      }

      drawDNA();
      requestAnimationFrame(frame);
    }
    frame();
  })();

});
