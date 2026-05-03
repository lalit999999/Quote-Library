import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "https://api.freeapi.app/api/v1/public/quotes";

function App() {
  const [quotes, setQuotes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedAuthor, setSelectedAuthor] = useState("all");
  const [spotlightQuote, setSpotlightQuote] = useState(null);

  const fetchQuotes = async (pageNumber) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}?page=${pageNumber}&limit=12`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not fetch quotes right now.");
      }

      const apiQuotes = result?.data?.data ?? [];
      setQuotes(apiQuotes);
      setTotalPages(result?.data?.totalPages ?? 1);
      setSpotlightQuote(apiQuotes[0] ?? null);
    } catch (fetchError) {
      setError(
        fetchError.message || "Something went wrong while fetching data.",
      );
      setQuotes([]);
      setSpotlightQuote(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes(page);
  }, [page]);

  const authors = useMemo(() => {
    const uniqueAuthors = [...new Set(quotes.map((quote) => quote.author))];
    return uniqueAuthors.sort((a, b) => a.localeCompare(b));
  }, [quotes]);

  const filteredQuotes = useMemo(() => {
    const text = searchText.toLowerCase().trim();

    return quotes.filter((quote) => {
      const matchesText =
        !text ||
        quote.content.toLowerCase().includes(text) ||
        quote.author.toLowerCase().includes(text);

      const matchesAuthor =
        selectedAuthor === "all" || quote.author === selectedAuthor;

      return matchesText && matchesAuthor;
    });
  }, [quotes, searchText, selectedAuthor]);

  const pickRandomQuote = () => {
    if (filteredQuotes.length === 0) {
      return;
    }

    const randomIndex = Math.floor(Math.random() * filteredQuotes.length);
    setSpotlightQuote(filteredQuotes[randomIndex]);
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <p className="eyebrow">Quotes API Showcase</p>
        <h1>Quote Library</h1>
        <p className="subtitle">
          Discover thoughtful lines, browse by author, and refresh your focus in
          seconds.
        </p>
      </header>

      <section className="control-panel" aria-label="Quote controls">
        <label className="field">
          <span>Search quote or author</span>
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Type a keyword..."
          />
        </label>

        <label className="field">
          <span>Filter by author</span>
          <select
            value={selectedAuthor}
            onChange={(event) => setSelectedAuthor(event.target.value)}
          >
            <option value="all">All authors</option>
            {authors.map((author) => (
              <option key={author} value={author}>
                {author}
              </option>
            ))}
          </select>
        </label>

        <div className="actions">
          <button type="button" onClick={() => fetchQuotes(page)}>
            Refresh page
          </button>
          <button type="button" onClick={pickRandomQuote}>
            Pick random quote
          </button>
        </div>
      </section>

      <p className="status" aria-live="polite">
        {loading
          ? "Fetching quotes..."
          : `Showing ${filteredQuotes.length} quote${filteredQuotes.length === 1 ? "" : "s"} from page ${page} of ${totalPages}.`}
      </p>

      {error && (
        <div className="error" role="alert">
          <strong>Couldn’t load quotes.</strong> {error}
        </div>
      )}

      {spotlightQuote && (
        <section className="spotlight" aria-label="Spotlight quote">
          <p className="spotlight-label">Spotlight</p>
          <blockquote>
            “{spotlightQuote.content}”<footer>— {spotlightQuote.author}</footer>
          </blockquote>
          {spotlightQuote.tags?.length > 0 && (
            <ul className="tag-list" aria-label="Quote tags">
              {spotlightQuote.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section className="quote-grid" aria-label="Quotes list">
        {!loading && filteredQuotes.length === 0 && !error ? (
          <p className="empty-state">
            No quotes matched your filter. Try another keyword or author.
          </p>
        ) : (
          filteredQuotes.map((quote) => (
            <article className="quote-card" key={quote.id}>
              <p className="quote-content">“{quote.content}”</p>
              <p className="quote-author">— {quote.author}</p>
              {quote.tags?.length > 0 && (
                <ul className="tag-list" aria-label="Quote tags">
                  {quote.tags.slice(0, 3).map((tag) => (
                    <li key={`${quote.id}-${tag}`}>{tag}</li>
                  ))}
                </ul>
              )}
            </article>
          ))
        )}
      </section>

      <nav className="pagination" aria-label="Pagination">
        <button
          type="button"
          onClick={() => setPage((current) => Math.max(current - 1, 1))}
          disabled={page === 1 || loading}
        >
          Previous
        </button>
        <span>
          Page <strong>{page}</strong> of <strong>{totalPages}</strong>
        </span>
        <button
          type="button"
          onClick={() =>
            setPage((current) => Math.min(current + 1, totalPages))
          }
          disabled={page === totalPages || loading}
        >
          Next
        </button>
      </nav>
    </main>
  );
}

export default App;
