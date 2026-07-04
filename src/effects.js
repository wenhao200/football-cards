export function createExplosion(appElement, color, intensity = 1) {
  const canvas = document.createElement('canvas');
  canvas.className = 'effects-canvas';
  canvas.width = appElement.clientWidth;
  canvas.height = appElement.clientHeight;
  appElement.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const particles = [];
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  for (let i = 0; i < 50 * intensity; i++) {
    particles.push({
      x: centerX,
      y: centerY,
      vx: (Math.random() - 0.5) * 10 * intensity,
      vy: (Math.random() - 0.5) * 10 * intensity,
      life: 1,
      size: Math.random() * 4 + 2
    });
  }

  return new Promise((resolve) => {
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        ctx.fillStyle = color;
        ctx.globalAlpha = p.life;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      if (alive) {
        requestAnimationFrame(animate);
      } else {
        canvas.remove();
        resolve();
      }
    }
    animate();
  });
}

export function flashScreen(appElement, color) {
  const flash = document.createElement('div');
  flash.className = 'screen-flash';
  flash.style.backgroundColor = color;
  appElement.appendChild(flash);
  setTimeout(() => flash.remove(), 150);
}
