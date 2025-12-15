import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// simple debounce
function useDebounce(value, delay = 500) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function BookSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  const [category, setCategory] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [results, setResults] = useState([]);
  const [aggregations, setAggregations] = useState({
    by_author: [],
    by_year: [],
    categories: []
  });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [size] = useState(10);
  const [total, setTotal] = useState(0);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    fetchResults();
    // eslint-disable-next-line
  }, [debouncedQuery, category, authorFilter, page]);

  useEffect(() => {
    if (debouncedQuery && debouncedQuery.length >= 1) {
      fetchSuggestions(debouncedQuery);
    } else {
      setSuggestions([]);
    }
  }, [debouncedQuery]);

  async function fetchResults() {
    setLoading(true);
    try {
      const { data } = await axios.post('http://localhost:4000/api/search', {
        query: debouncedQuery,
        category: category || undefined,
        author: authorFilter || undefined,
        page,
        size,
      });
      setResults(data.results || []);
      setTotal(data.total || 0);
      setAggregations({
        by_author: data.aggregations.by_author || [],
        by_year: data.aggregations.by_year || [],
        categories: data.aggregations.by_category || []
      });
    } catch (err) {
      console.error(err);
      alert('Error fetching results');
    } finally {
      setLoading(false);
    }
  }

  async function fetchSuggestions(q) {
    try {
      const { data } = await axios.get(
        'http://localhost:4000/api/search/autocomplete',
        { params: { q } }
      );
      setSuggestions(data.suggestions || []);
      setShowSuggestions(true);
    } catch (err) {
      console.error(err);
    }
  }

  function onSelectSuggestion(s) {
    setQuery(s);
    setShowSuggestions(false);
    inputRef.current.focus();
  }

  function onAuthorFacetClick(name) {
    setAuthorFilter(name);
    setPage(1);
  }

  function onYearFacetClick(year) {
    setQuery(String(year));
    setPage(1);
  }

  const totalPages = Math.ceil(total / size);

  return (
    <div className="search-container">
      <div className="search-controls">
        <input
          ref={inputRef}
          value={query}
          placeholder="Search by title or author"
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul className="suggestions">
            {suggestions.map((s, i) => (
              <li key={i} onClick={() => onSelectSuggestion(s)}>
                {s}
              </li>
            ))}
          </ul>
        )}
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {aggregations.categories.map((c) => (
            <option key={c.key} value={c.key}>
              {c.key}
            </option>
          ))}
        </select>
        {authorFilter && (
          <div className="filter-pill">
            Author: {authorFilter}{' '}
            <button onClick={() => setAuthorFilter('')}>x</button>
          </div>
        )}
      </div>

      <div className="results-and-facets">
        <aside className="facets">
          <div>
            <h4>Authors</h4>
            <ul>
              {aggregations.by_author.map((b) => (
                <li key={b.key}>
                  <button onClick={() => onAuthorFacetClick(b.key)}>
                    {b.key} ({b.doc_count})
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Years</h4>
            <ul>
              {aggregations.by_year.map((b) => (
                <li key={b.key}>
                  <button onClick={() => onYearFacetClick(b.key)}>
                    {b.key} ({b.doc_count})
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="results">
          {loading ? (
            <div>Loading…</div>
          ) : (
            <>
              <div className="results-info">Found {total} results</div>
              <ul>
                {results.map((r) => (
                  <li key={r.id} className="result-item">
                    <h3
                      dangerouslySetInnerHTML={{
                        __html: r.highlight?.title?.[0] || r.title,
                      }}
                    />
                    <p
                      dangerouslySetInnerHTML={{
                        __html: r.highlight?.author?.[0] || `by ${r.author}`,
                      }}
                    />
                    <p className="meta">
                      {r.category} • {r.published_year}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="pagination">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </button>
                <span>
                  Page {page} / {totalPages || 1}
                </span>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
