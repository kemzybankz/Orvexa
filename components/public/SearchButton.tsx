"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ArrowRight } from "lucide-react";

export default function SearchButton() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function closeSearch() {
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const searchTerm = query.trim();

    if (!searchTerm) return;

    setOpen(false);
    setQuery("");

    router.push(
      `/search?q=${encodeURIComponent(searchTerm)}`
    );
  }

  useEffect(() => {
    if (!open) return;

    inputRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="public-search-button"
        aria-label="Search articles"
        aria-expanded={open}
        title="Search articles"
        onClick={() => setOpen(true)}
      >
        <Search size={20} strokeWidth={1.8} />
      </button>

      {open && (
        <div
          className="search-overlay"
          onClick={closeSearch}
        >
          <section
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-heading"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;

              const elements =
                event.currentTarget.querySelectorAll<HTMLElement>(
                  "button:not(:disabled), input, a[href]"
                );

              const first = elements[0];
              const last = elements[elements.length - 1];

              if (
                event.shiftKey &&
                document.activeElement === first
              ) {
                event.preventDefault();
                last?.focus();
              } else if (
                !event.shiftKey &&
                document.activeElement === last
              ) {
                event.preventDefault();
                first?.focus();
              }
            }}
          >
            <div className="search-dialog-header">
              <div>
                <span className="eyebrow">
                  DISCOVER MORE
                </span>

                <h2 id="search-heading">
                  Search stories<span>.</span>
                </h2>
              </div>

              <button
                type="button"
                className="search-close-button"
                aria-label="Close search"
                onClick={closeSearch}
              >
                <X size={22} />
              </button>
            </div>

            <p className="search-description">
              Explore articles, ideas and topics that
              interest you.
            </p>

            <form
              onSubmit={handleSearch}
              className="public-search-form"
            >
              <Search size={21} />

              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(event) =>
                  setQuery(event.target.value)
                }
                placeholder="What are you looking for?"
                aria-label="Search keywords"
                maxLength={100}
                autoComplete="off"
                required
              />

              <button
                type="submit"
                aria-label="Submit search"
                disabled={!query.trim()}
              >
                <ArrowRight size={21} />
              </button>
            </form>

            <div className="search-suggestions">
              <span>POPULAR TOPICS</span>

              <div className="search-suggestion-list">
                {[
                  "Technology",
                  "Artificial Intelligence",
                  "Digital Safety",
                  "Business",
                  "Innovation",
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setQuery(topic);
                      inputRef.current?.focus();
                    }}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="search-dialog-footer">
              <span>Knowledge starts with curiosity.</span>

              <span>
                Press <kbd>ESC</kbd> to close
              </span>
            </div>
          </section>
        </div>
      )}
    </>
  );
}