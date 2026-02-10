(function(){
  const canvas = document.getElementById('bioCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let DPR = window.devicePixelRatio || 1;
  let w=0,h=0;

  function resize(){
    DPR = window.devicePixelRatio || 1;
    w = canvas.clientWidth || canvas.offsetWidth || canvas.width;
    h = canvas.clientHeight || canvas.offsetHeight || canvas.height;
    canvas.width = Math.max(300, Math.floor((canvas.clientWidth||600) * DPR));
    canvas.height = Math.max(200, Math.floor((canvas.clientHeight||300) * DPR));
    canvas.style.width = (canvas.width/DPR)+'px';
    canvas.style.height = (canvas.height/DPR)+'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }

  const colors = ['#34d399','#06b6d4','#60a5fa','#7c3aed'];

  const particles = [];
  const COUNT = 48;

  function init(){
    resize();
    particles.length = 0;
    for(let i=0;i<COUNT;i++){
      particles.push({
        x: Math.random()* (canvas.width/DPR),
        y: Math.random()* (canvas.height/DPR),
        vx: (Math.random()-0.5) * 0.6,
        vy: (Math.random()-0.5) * 0.6,
        r: 1 + Math.random()*3.5,
        c: colors[i % colors.length],
        alpha: 0.15 + Math.random()*0.5
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,canvas.width/DPR, canvas.height/DPR);
    // faint backdrop radial
    const g = ctx.createRadialGradient((canvas.width/DPR)*0.85, (canvas.height/DPR)*0.15, 10, (canvas.width/DPR)*0.85, (canvas.height/DPR)*0.15, Math.max(canvas.width/DPR, canvas.height/DPR));
    g.addColorStop(0, 'rgba(99,255,215,0.06)');
    g.addColorStop(1, 'rgba(99,255,215,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,canvas.width/DPR, canvas.height/DPR);

    for(const p of particles){
      p.x += p.vx;
      p.y += p.vy;
      if(p.x < -10) p.x = (canvas.width/DPR)+10;
      if(p.x > (canvas.width/DPR)+10) p.x = -10;
      if(p.y < -10) p.y = (canvas.height/DPR)+10;
      if(p.y > (canvas.height/DPR)+10) p.y = -10;

      // draw glow
      const rg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r*8);
      rg.addColorStop(0, hexToRgba(p.c, p.alpha));
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r*8, 0, Math.PI*2);
      ctx.fill();

      // core
      ctx.fillStyle = p.c;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(step);
  }

  function hexToRgba(hex, alpha){
    hex = hex.replace('#','');
    if(hex.length===3) hex = hex.split('').map(s=>s+s).join('');
    const r = parseInt(hex.substr(0,2),16);
    const g = parseInt(hex.substr(2,2),16);
    const b = parseInt(hex.substr(4,2),16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  window.addEventListener('resize', () => {
    resize();
  });

  init();
  requestAnimationFrame(step);
})();
