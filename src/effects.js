export function createExplosion(appElement, color, intensity = 1) {
  const canvas = document.createElement('canvas');
  canvas.className = 'effects-canvas';
  canvas.width = appElement.clientWidth;
  canvas.height = appElement.clientHeight;
  appElement.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const particles = [];
  const sparks = [];
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  // Main particles
  const particleCount = Math.floor(60 * intensity);
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (Math.random() * 0.5 + 0.5) * 12 * intensity;
    particles.push({
      x: centerX,
      y: centerY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: Math.random() * 5 + 2,
      color: varyColor(color, 40),
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.3
    });
  }

  // Spark particles for higher rarities
  if (intensity >= 2) {
    const sparkCount = Math.floor(30 * intensity);
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 0.5 + 0.5) * 16 * intensity;
      sparks.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        length: Math.random() * 12 + 4,
        color: intensity >= 3 ? '#ffffff' : color
      });
    }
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
        p.vy += 0.15; // gravity
        p.vx *= 0.98; // drag
        p.vy *= 0.98;
        p.life -= 0.015;
        p.rotation += p.rotationSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }

      for (const s of sparks) {
        if (s.life <= 0) continue;
        alive = true;
        const prevX = s.x;
        const prevY = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.2;
        s.life -= 0.025;

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = s.life;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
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

export function createFireworks(appElement, colors, count = 5) {
  const canvas = document.createElement('canvas');
  canvas.className = 'effects-canvas';
  canvas.width = appElement.clientWidth;
  canvas.height = appElement.clientHeight;
  appElement.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const fireworks = [];

  for (let i = 0; i < count; i++) {
    const targetX = Math.random() * canvas.width;
    const targetY = Math.random() * canvas.height * 0.6 + canvas.height * 0.1;
    const startX = Math.random() * canvas.width;
    const startY = canvas.height + 20;
    const color = colors[Math.floor(Math.random() * colors.length)];

    fireworks.push({
      x: startX,
      y: startY,
      targetX,
      targetY,
      vx: (targetX - startX) / 60,
      vy: (targetY - startY) / 60,
      color,
      exploded: false,
      particles: [],
      life: 1
    });
  }

  return new Promise((resolve) => {
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      for (const fw of fireworks) {
        if (fw.life <= 0) continue;
        alive = true;

        if (!fw.exploded) {
          fw.x += fw.vx;
          fw.y += fw.vy;

          ctx.fillStyle = fw.color;
          ctx.globalAlpha = 1;
          ctx.fillRect(fw.x - 2, fw.y - 2, 4, 4);

          // Trail
          ctx.fillStyle = fw.color;
          ctx.globalAlpha = 0.3;
          ctx.fillRect(fw.x - 1, fw.y + 4, 2, 10);

          if (Math.abs(fw.y - fw.targetY) < 10 || fw.vy >= 0) {
            fw.exploded = true;
            const particleCount = 30 + Math.floor(Math.random() * 20);
            for (let i = 0; i < particleCount; i++) {
              const angle = Math.random() * Math.PI * 2;
              const speed = Math.random() * 5 + 2;
              fw.particles.push({
                x: fw.x,
                y: fw.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                size: Math.random() * 3 + 1,
                color: varyColor(fw.color, 30)
              });
            }
          }
        } else {
          fw.life -= 0.015;
          for (const p of fw.particles) {
            if (p.life <= 0) continue;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.vx *= 0.99;
            p.life -= 0.02;

            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life * fw.life;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          }
        }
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

export function createFallingFlowers(appElement, duration = 3000) {
  const canvas = document.createElement('canvas');
  canvas.className = 'effects-canvas';
  canvas.width = appElement.clientWidth;
  canvas.height = appElement.clientHeight;
  appElement.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const flowers = [];
  const colors = ['#ff69b4', '#ffd700', '#ff1493', '#ffb6c1', '#ff8c00', '#da70d6'];
  const startTime = performance.now();

  function spawnFlower() {
    const size = Math.random() * 8 + 4;
    flowers.push({
      x: Math.random() * canvas.width,
      y: -20,
      vx: Math.random() * 2 - 1,
      vy: Math.random() * 2 + 1,
      size,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      sway: Math.random() * 0.02 + 0.01,
      swayOffset: Math.random() * Math.PI * 2
    });
  }

  return new Promise((resolve) => {
    function animate(now) {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Spawn new flowers during the duration
      if (elapsed < duration) {
        for (let i = 0; i < 3; i++) spawnFlower();
      }

      for (let i = flowers.length - 1; i >= 0; i--) {
        const f = flowers[i];
        f.x += f.vx + Math.sin(elapsed * f.sway + f.swayOffset) * 0.5;
        f.y += f.vy;
        f.rotation += f.rotationSpeed;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rotation);
        ctx.fillStyle = f.color;
        ctx.globalAlpha = 0.9;
        drawFlower(ctx, f.size);
        ctx.restore();

        if (f.y > canvas.height + 20) {
          flowers.splice(i, 1);
        }
      }

      if (elapsed < duration || flowers.length > 0) {
        requestAnimationFrame(animate);
      } else {
        canvas.remove();
        resolve();
      }
    }
    requestAnimationFrame(animate);
  });
}

function drawFlower(ctx, size) {
  const petalCount = 5;
  const petalSize = size / 2;
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * petalSize * 0.6,
      Math.sin(angle) * petalSize * 0.6,
      petalSize * 0.4,
      petalSize * 0.7,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.arc(0, 0, petalSize * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

export function flashScreen(appElement, color) {
  const flash = document.createElement('div');
  flash.className = 'screen-flash';
  flash.style.backgroundColor = color;
  appElement.appendChild(flash);

  flash.animate(
    [{ opacity: '0.7' }, { opacity: '0' }],
    { duration: 250, easing: 'ease-out' }
  ).onfinish = () => flash.remove();
}

export function createSpotlight(appElement) {
  const spotlight = document.createElement('div');
  spotlight.className = 'spotlight';
  spotlight.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at 50% 50%, transparent 10%, rgba(0,0,0,0.7) 60%);
    pointer-events: none;
    z-index: 80;
    opacity: 0;
  `;
  appElement.appendChild(spotlight);

  spotlight.animate(
    [{ opacity: '0' }, { opacity: '1' }],
    { duration: 400, easing: 'ease-out', fill: 'forwards' }
  );

  return spotlight;
}

export function removeSpotlight(spotlight) {
  if (!spotlight) return;
  spotlight.animate(
    [{ opacity: '1' }, { opacity: '0' }],
    { duration: 400, easing: 'ease-in', fill: 'forwards' }
  ).onfinish = () => spotlight.remove();
}

function varyColor(color, amount) {
  const hex = color.replace('#', '');
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);

  const newR = clamp(r + (Math.random() - 0.5) * amount * 2, 0, 255);
  const newG = clamp(g + (Math.random() - 0.5) * amount * 2, 0, 255);
  const newB = clamp(b + (Math.random() - 0.5) * amount * 2, 0, 255);

  return `rgb(${Math.round(newR)}, ${Math.round(newG)}, ${Math.round(newB)})`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
