import React from 'react';

const Flashcard = ({ card, isFlipped, index, total, children, revealed }) => {
  return (
    <div className={`flashcard ${isFlipped ? 'is-flipped' : ''}`}>

      {/* FRONT */}
      <div
        className="flashcard__face flashcard__face--front"
        aria-hidden={isFlipped}
      >
        <span className="flashcard__corner flashcard__corner--tl">
          Question
        </span>

        <span className="flashcard__corner flashcard__corner--tr">
          {index + 1} / {total}
        </span>

        <div key={index} className="flashcard__content">
          {card.front}
        </div>

        {!isFlipped && children}

        <span className="flashcard__corner flashcard__corner--br">
          press enter to submit
        </span>
      </div>

      {/* BACK */}
      <div
        className="flashcard__face flashcard__face--back"
        aria-hidden={!isFlipped}
      >
        <span className="flashcard__corner flashcard__corner--tl">
          Answer
        </span>

        <span className="flashcard__corner flashcard__corner--tr">
          {(revealed?.index ?? index) + 1} / {total}
        </span>

        <div className="flashcard__content">
          {revealed?.back ?? card.back}
        </div>

        <div className="flashcard__user-answer">
          Your answer: {revealed?.answer || "(No answer)"}
        </div>

        <span className="flashcard__corner flashcard__corner--br">
          grade yourself ↓
        </span>
      </div>

    </div>
  );
};

export default Flashcard;