const REVEAL_TIMING = {
  common: 400,
  rare: 700,
  epic: 1100,
  legendary: 1800
};

export function revealCard(cardElement, rarity) {
  return new Promise((resolve) => {
    const duration = REVEAL_TIMING[rarity] || 400;
    cardElement.classList.add('card-revealing');
    cardElement.style.animationDuration = `${duration}ms`;

    // Add a subtle glow pulse for epic/legendary
    if (rarity === 'epic' || rarity === 'legendary') {
      cardElement.style.boxShadow = `0 0 ${rarity === 'legendary' ? 60 : 30}px ${getRarityGlow(rarity)}`;
    }

    setTimeout(() => {
      cardElement.classList.remove('card-revealing');
      resolve();
    }, duration);
  });
}

function getRarityGlow(rarity) {
  const colors = {
    common: '#808080',
    rare: '#4169e1',
    epic: '#9932cc',
    legendary: '#ffd700'
  };
  return colors[rarity] || colors.common;
}
