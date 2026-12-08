export const QUALITY = {
  WRONG: 0,
  HARD: 1,
  GOOD: 2,
  EASY: 3,
};

export const createInitialCardState = (card, index) => ({
  id: `${card.front}-${index}`,
  front: card.front,
  back: card.back,
  grades: [],
});

export const reviewCard = (card, quality) => {
  return {
    ...card,
    grades: [...card.grades, quality].slice(-3),
  };
};

const getWeight = (card) => {
  const lastGrade = card.grades.at(-1) ?? QUALITY.WRONG;
  return 4 - lastGrade;
};

export const pickNextCard = (cards, seenIds, previousId) => {
  if (!cards.length) return null;

  const unseen = cards.filter(
    (c) => !seenIds.includes(c.id)
  );

  if (unseen.length) {
    return unseen[Math.floor(Math.random() * unseen.length)];
  }

  const candidates = cards.length > 1
    ? cards.filter((c) => c.id !== previousId)
    : cards;

  const totalWeight = candidates.reduce(
    (sum, c) => sum + getWeight(c), 0
  );

  let random = Math.random() * totalWeight;

  for (const card of candidates) {
    random -= getWeight(card);

    if (random < 0) return card;
  }

  return candidates[candidates.length - 1];
};

export const computeMastery = (cards) => {
  if (!cards.length) return 0;

  const total = cards.reduce((sum, card) => {
    const grades = card.grades || [];

    if (!grades.length) return sum;

    return sum + grades.reduce((a, b) => a + b, 0)
      / grades.length;
  }, 0);

  return Math.round(
    total / (cards.length * QUALITY.EASY) * 100
  );
};