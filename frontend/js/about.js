// Lightweight particle network for the about hero background
(function(){
  function init(){
    const canvas = document.getElementById('heroNet');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resize(){
      const rect = canvas.getBoundingClientRect();
      w = canvas.width = rect.width * devicePixelRatio;
      h = canvas.height = rect.height * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
    }

    function makeParticles(){
      particles = [];
      const count = Math.max(10, Math.floor((canvas.clientWidth*canvas.clientHeight)/40000));
      for(let i=0;i<count;i++){
        particles.push({
          x: Math.random()*canvas.clientWidth,
          y: Math.random()*canvas.clientHeight,
          vx: (Math.random()-0.5)*0.4,
          vy: (Math.random()-0.5)*0.4,
          r: 1.2 + Math.random()*1.6
        });
      }
    }

    function step(){
      ctx.clearRect(0,0,canvas.clientWidth, canvas.clientHeight);
      // draw lines
      for(let i=0;i<particles.length;i++){
        const p = particles[i];
        for(let j=i+1;j<particles.length;j++){
          const q = particles[j];
          const dx = p.x-q.x, dy = p.y-q.y;
          const d2 = dx*dx+dy*dy;
          if(d2 < 9000){
            const alpha = 0.12*(1 - d2/9000);
            ctx.strokeStyle = `rgba(110,231,183,${alpha})`;
            ctx.lineWidth = 1*(1 - d2/9000);
            ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
          }
        }
      }
      // draw particles
      for(const p of particles){
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > canvas.clientWidth) p.vx *= -1;
        if(p.y < 0 || p.y > canvas.clientHeight) p.vy *= -1;
        ctx.fillStyle = 'rgba(96,165,250,0.95)';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
      }
      requestAnimationFrame(step);
    }

    window.addEventListener('resize', ()=>{ resize(); makeParticles(); });
    resize(); makeParticles(); requestAnimationFrame(step);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
