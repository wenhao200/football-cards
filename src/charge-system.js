const CHARGE_DURATION = 1500; // ms

let abortController = null;

export function initChargeSystem(packElement, appElement, chargeFill, onChargeComplete) {
  // Remove any previously attached global listeners so repeated calls don't stack.
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();
  const { signal } = abortController;

  let charging = false;
  let chargeStartTime = 0;
  let animationFrame = null;
  let completed = false;
  let enabled = true;

  function resetChargeBar() {
    if (chargeFill) {
      chargeFill.style.width = '0%';
      chargeFill.style.background = '#fff';
    }
  }

  function updateCharge(timestamp) {
    if (!charging) return;
    const elapsed = timestamp - chargeStartTime;
    const progress = Math.min(elapsed / CHARGE_DURATION, 1);
    chargeFill.style.width = `${progress * 100}%`;
    chargeFill.style.background = getChargeColor(progress);

    if (progress >= 1) {
      charging = false;
      packElement.classList.remove('pack-shake');
      appElement.classList.remove('screen-shake');
      resetChargeBar();
      if (!completed) {
        completed = true;
        onChargeComplete();
      }
      return;
    }

    animationFrame = requestAnimationFrame(updateCharge);
  }

  function startCharge() {
    if (!enabled || charging) return;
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
    resetChargeBar();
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

  return {
    startCharge,
    releaseCharge,
    resetChargeBar,
    setEnabled(value) { enabled = value; }
  };
}

function getChargeColor(progress) {
  if (progress < 0.33) return '#ffffff';
  if (progress < 0.66) return '#ffff00';
  if (progress < 0.9) return '#ff0000';
  return 'linear-gradient(90deg, #ff0000, #ff00ff, #0000ff, #00ff00, #ffff00, #ff0000)';
}
