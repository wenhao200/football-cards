const REVEAL_TIMING = {
  common: 300,
  rare: 600,
  epic: 900,
  legendary: 1500
};

export function revealCard(cardElement, rarity) {
  return new Promise((resolve) => {
    const duration = REVEAL_TIMING[rarity] || 300;
    cardElement.classList.add('card-revealing');
    cardElement.style.animationDuration = `${duration}ms`;

    setTimeout(() => {
      cardElement.classList.remove('card-revealing');
      resolve();
    }, duration);
  });
}
