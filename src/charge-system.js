const CHARGE_DURATION = 1500; // ms

let abortController = null;
let chargeFill = null;

export function initChargeSystem(packElement, appElement, onChargeComplete) {
  // Remove any previously attached global listeners so repeated calls don't stack.
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();
  const { signal } = abortController;

  // Create a single charge bar on first call.
  if (!chargeFill) {
    const chargeBar = document.createElement('div');
    chargeBar.className = 'charge-bar';
    chargeBar.innerHTML = '<div class="charge-fill"></div>';
    appElement.appendChild(chargeBar);
    chargeFill = chargeBar.querySelector('.charge-fill');
  }

  let charging = false;
  let chargeStartTime = 0;
  let animationFrame = null;

  function updateCharge(timestamp) {
    if (!charging) return;
    const elapsed = timestamp - chargeStartTime;
    const progress = Math.min(elapsed / CHARGE_DURATION, 1);
    chargeFill.style.width = `${progress * 100}%`;
    chargeFill.style.background = getChargeColor(progress);

    if (progress >= 1) {
      onChargeComplete();
      charging = false;
      packElement.classList.remove('pack-shake');
      appElement.classList.remove('screen-shake');
      return;
    }

    animationFrame = requestAnimationFrame(updateCharge);
  }

  function startCharge() {
    if (charging) return;
    charging = true;
    chargeStartTime = performance.now();
    packElement.classList.add('pack-shake');
    appElement.classList.add('screen-shake');
    animationFrame = requestAnimationFrame(updateCharge);
  }

  function releaseCharge() {
    if (!charging) return;
    charging = false;
    cancelAnimationFrame(animationFrame);
    packElement.classList.remove('pack-shake');
    appElement.classList.remove('screen-shake');
    chargeFill.style.width = '0%';
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.repeat) {
      e.preventDefault();
      startCharge();
    }
  }, { signal });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      releaseCharge();
    }
  }, { signal });

  return { startCharge, releaseCharge };
}

function getChargeColor(progress) {
  if (progress < 0.33) return '#ffffff';
  if (progress < 0.66) return '#ffff00';
  if (progress < 0.9) return '#ff0000';
  return 'linear-gradient(90deg, #ff0000, #ff00ff, #0000ff, #00ff00, #ffff00, #ff0000)';
}
