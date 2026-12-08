import React, { useState, useEffect, useCallback } from "react";
import Flashcard from "./Flashcard";
import {
  QUALITY,
  createInitialCardState,
  reviewCard,
  pickNextCard,
  computeMastery,
} from "../utils/spacedRepetition";

const StudySession = ({
  deck,
  savedCardStates,
  onUpdateStates,
  onExit,
}) => {
  const [cards, setCards] = useState(() => {
    if (
      savedCardStates &&
      savedCardStates.length === deck.cards.length &&
      savedCardStates.every(
        (c, i) =>
          Array.isArray(c.grades) &&
          c.front === deck.cards[i].front &&
          c.back === deck.cards[i].back
      )
    ) {
      return savedCardStates;
    }

    return deck.cards.map((c, i) =>
      createInitialCardState(c, i)
    );
  });

  const [currentId, setCurrentId] = useState(
    () => pickNextCard(cards, [], null)?.id
  );

  const [seenIds, setSeenIds] = useState([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [answer, setAnswer] = useState("");
  const [isFlipped, setIsFlipped] = useState(false);
  const [revealed, setRevealed] = useState(null);

  const total = cards.length * 3;
  const currentCard = cards.find((c) => c.id === currentId);
  const isComplete = reviewCount >= total || !currentCard;
  const mastery = computeMastery(cards);

  // Update grade and select the next card
  const handleGrade = useCallback(
    (quality) => {
      if (!currentCard || reviewCount >= total) return;

      const updated = reviewCard(currentCard, quality);

      const newCards = cards.map((c) =>
        c.id === currentCard.id ? updated : c
      );

      setCards(newCards);
      onUpdateStates(newCards);

      const newSeenIds = seenIds.includes(currentCard.id)
        ? seenIds
        : [...seenIds, currentCard.id];

      setSeenIds(newSeenIds);
      setReviewCount(reviewCount + 1);
      setAnswer("");
      setIsFlipped(false);

      if (reviewCount + 1 < total) {
        const nextCard = pickNextCard(
          newCards,
          newSeenIds,
          currentCard.id
        );

        setCurrentId(nextCard?.id);
      }
    },
    [currentCard, cards, seenIds, reviewCount, total, onUpdateStates]
  );

  // Check the submitted answer
  const handleSubmitAnswer = (e) => {
    e.preventDefault();

    if (!currentCard || isFlipped || isComplete) return;

    const input = answer.trim().toLowerCase();
    const correct = currentCard.back.trim().toLowerCase();

    if (input !== "" && input === correct) {
      handleGrade(QUALITY.EASY);
    } else {
      setRevealed({
        back: currentCard.back,
        answer,
        index: reviewCount,
      });
      setIsFlipped(true);
    }
  };

  // Keyboard shortcuts for grading
  useEffect(() => {
    const handler = (e) => {
      if (!isFlipped || isComplete) return;
      if (!["1", "2", "3"].includes(e.key)) return;

      e.preventDefault();

      if (e.repeat) return;

      if (e.key === "1") handleGrade(QUALITY.WRONG);
      else if (e.key === "2") handleGrade(QUALITY.HARD);
      else if (e.key === "3") handleGrade(QUALITY.GOOD);
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleGrade, isFlipped, isComplete]);

  // Start another session
  const startSession = (nextCards) => {
    setCards(nextCards);
    setCurrentId(pickNextCard(nextCards, [], null)?.id);
    setSeenIds([]);
    setReviewCount(0);
    setAnswer("");
    setIsFlipped(false);
    setRevealed(null);
  };

  const handleContinue = () => {
    startSession(cards);
  };

  const handleRestart = () => {
    const fresh = deck.cards.map((c, i) =>
      createInitialCardState(c, i)
    );

    startSession(fresh);
    onUpdateStates(fresh);
  };

  // SUMMARY VIEW
  if (isComplete) {
    return (
      <div className="study theme-white">
        <div className="study__top">
          <button className="back-btn" onClick={onExit}>
            ← back to library
          </button>
        </div>

        <div className="summary">
          <h2 className="summary__title">Well done.</h2>

          <p className="summary__sub">
            {deck.name}
          </p>

          <div className="summary__stats">
            <div className="summary__stat">
              <div className="summary__stat-num">
                {seenIds.length}
              </div>
              <div className="summary__stat-label">
                Cards studied
              </div>
            </div>

            <div className="summary__stat">
              <div className="summary__stat-num">
                {reviewCount}
              </div>
              <div className="summary__stat-label">
                Total reviews
              </div>
            </div>

            <div className="summary__stat">
              <div className="summary__stat-num summary__stat-num--good">
                {mastery}%
              </div>
              <div className="summary__stat-label">
                Mastery
              </div>
            </div>
          </div>

          <div className="summary__actions">
            <button className="btn btn--primary" onClick={handleContinue}>
              Study again
            </button>

            <button className="btn" onClick={handleRestart}>
              Reset progress
            </button>

            <button className="btn" onClick={onExit}>
              Back to library
            </button>
          </div>
        </div>
      </div>
    );
  }

  // STUDY VIEW
  const progressPercent = (reviewCount / total) * 100;

  return (
    <div className="study theme-white">
      <div className="study__top">
        <button className="back-btn" onClick={onExit}>
          ← back to library
        </button>

        <div className="study__info">
          <div className="study__stat">
            <span className="study__stat-num">
              {reviewCount}
            </span>
            <span>/ {total}</span>
          </div>

          <div className="study__stat">
            <span className="study__stat-num">
              {mastery}%
            </span>
            <span>mastery</span>
          </div>
        </div>
      </div>

      <div className="progress-bar">
        <div
          className="progress-bar__fill"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="card-stage">
        <Flashcard
          card={currentCard}
          isFlipped={isFlipped}
          index={reviewCount}
          total={total}
          revealed={revealed}
        >
          <form
            key={reviewCount}
            id="answer-form"
            className="flashcard__answer-form"
            onSubmit={handleSubmitAnswer}
          >
            <input
              className="field__input"
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="type answer here"
              aria-label="Your answer"
              autoComplete="off"
              autoFocus
            />
          </form>
        </Flashcard>

        <div style={{
          width: "100%",
          maxWidth: 560
        }}>

          <div className="grade-controls">
            {!isFlipped ? (
              <button
                type="submit"
                form="answer-form"
                className="grade-btn grade-btn--check"
              >
                <span className="grade-btn__label">Check answer</span>
                <span className="grade-btn__hint">Enter</span>
              </button>
            ) : (
                <>
                  <button
                    className="grade-btn grade-btn--wrong"
                    onClick={() => handleGrade(QUALITY.WRONG)}
                  >
                    <span className="grade-btn__label">Wrong</span>
                    <span className="grade-btn__hint">1</span>
                  </button>

                  <button
                    className="grade-btn grade-btn--hard"
                    onClick={() => handleGrade(QUALITY.HARD)}
                  >
                    <span className="grade-btn__label">Hard</span>
                    <span className="grade-btn__hint">2</span>
                  </button>

                  <button
                    className="grade-btn grade-btn--good"
                    onClick={() => handleGrade(QUALITY.GOOD)}
                  >
                    <span className="grade-btn__label">Good</span>
                    <span className="grade-btn__hint">3</span>
                  </button>
                </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudySession;