import React, { useState, useMemo } from "react";
import { computeMastery } from "../utils/spacedRepetition";

const DeckLibrary = ({
  decks,
  onSelectDeck,
  onCreateDeck,
  onDeleteDeck,
  onEditDeck,
  cardStates,
  onAddDeck,
}) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState("");

  const handleJsonExport = (decks, filename = "decks.json") => {
    const editDecks = decks.map((d) => d.cards).flat();

    const deck = editDecks.map((d) => ({
      question: {
        text: d.front,
      },
      correctAnswer: d.back,
    }));

    const json = JSON.stringify(deck);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);

        const cards = parsed.map((q) => ({
          front: q.question.text,
          back: q.correctAnswer,
        }));

        onAddDeck({
          id: `custom-${Date.now()}`,
          name: file.name.replace(/\.json$/i, ""),
          description: `${cards.length} imported cards`,
          category: "Custom",
          icon: "📇",
          color: "#7a5c3f",
          cards,
          isCustom: true,
        });
      } catch (err) {
        console.error(err);
        setError("올바른 JSON 파일이 아니에요.");
      }
    };

    reader.onerror = () => setError("파일을 읽는 중 오류가 발생했어요.");
    reader.readAsText(file);

    e.target.value = "";
  };

  const categories = useMemo(() => {
    const cats = new Set(decks.map((d) => d.category || "Uncategorized"));
    return ["All", ...Array.from(cats)];
  }, [decks]);

  const filteredDecks = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return decks.filter(
      (d) =>
        (activeCategory === "All" ||
          (d.category || "Uncategorized") === activeCategory) &&
        d.name.toLowerCase().includes(q),
    );
  }, [decks, activeCategory, keyword]);

  return (
    <div className="theme-white">
      <div className="library-header">
        <div>
          <h2 className="library-header__title">
            Choose a subject, <em>flip some cards,</em> and commit it to memory.
          </h2>
          <p className="library-header__sub">
            An index of decks, ready to study
          </p>
        </div>
        <div className="library-header__tools">
          <a className="link" href="/json.json" download="예시.json">
            예시 JSON 받기
          </a>
          <label className="btn btn--ghost" htmlFor="json-upload">
            JSON 파일 업로드
          </label>
          <input
            id="json-upload"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            hidden
          />
          <button
            className="btn btn--ghost"
            onClick={() => handleJsonExport(decks, "decks.json")}
          >
            JSON 파일 다운로드
          </button>
        </div>
      </div>
      {error && <p className="library-error">{error}</p>}

      <div className="library-actions">
        <div
          className="category-filter"
          role="tablist"
          aria-label="Filter by category"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
              role="tab"
              aria-selected={activeCategory === cat}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="search">
          <svg
            className="search__icon"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            className="field__input"
            placeholder="Search decks by name"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            aria-label="Search decks"
          />
        </div>
      </div>

      <div className="deck-grid">
        {/* Custom "create" card always first */}
        <button
          className="deck-card deck-card--create"
          onClick={onCreateDeck}
          aria-label="Create a custom deck"
        >
          <div>
            <span className="deck-card--create-plus">+</span>
            Create a custom deck
          </div>
        </button>

        {filteredDecks.map((deck) => {
          const states = cardStates[deck.id] || [];
          const mastery = computeMastery(
            states.length ? states : deck.cards.map(() => ({ repetitions: 0 })),
          );

          return (
            <button
              key={deck.id}
              className="deck-card"
              onClick={() => onSelectDeck(deck)}
              aria-label={`Study ${deck.name}`}
            >
              {deck.isCustom && (
                <span
                  className="deck-card__edit"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditDeck(deck);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      e.preventDefault();
                      onEditDeck(deck);
                    }
                  }}
                  aria-label={`Edit ${deck.name}`}
                >
                  ✎
                </span>
              )}

              {deck.isCustom && (
                <span
                  className="deck-card__delete"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (
                      confirm(`Delete "${deck.name}"? This can't be undone.`)
                    ) {
                      onDeleteDeck(deck.id);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      e.preventDefault();
                      if (
                        confirm(`Delete "${deck.name}"? This can't be undone.`)
                      ) {
                        onDeleteDeck(deck.id);
                      }
                    }
                  }}
                  aria-label={`Delete ${deck.name}`}
                >
                  ×
                </span>
              )}
              <div className="deck-card__head">
                <span className="deck-card__icon" aria-hidden="true">
                  {deck.icon || "📇"}
                </span>
                <span className="deck-card__category">
                  {deck.category || "Custom"}
                </span>
              </div>
              <div className="deck-card__title">{deck.name}</div>
              <div className="deck-card__desc">{deck.description}</div>
              <div className="deck-card__footer">
                <span>{deck.cards.length} cards</span>
                <span className="deck-card__mastery">
                  <span className="mastery-bar">
                    <span
                      className="mastery-bar__fill"
                      style={{ width: `${mastery}%` }}
                    />
                  </span>
                  {mastery}%
                </span>
              </div>
            </button>
          );
        })}
        {filteredDecks.length === 0 && (
          <p className="deck-grid__empty">
            No decks match "{keyword}".
          </p>
        )}
      </div>
    </div>
  );
};
export default DeckLibrary;
