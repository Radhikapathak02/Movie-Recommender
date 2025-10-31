"use client";

import React, { useEffect, useState } from "react";

interface Recommendation {
  title: string;
  score?: number;
}

export default function HomePage() {
  const [query, setQuery] = useState<string>("");
  const [submittedMovie, setSubmittedMovie] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please enter a movie name.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecommendations([]);
    setSubmittedMovie(trimmed);
  };

  useEffect(() => {
    if (!submittedMovie) return;

    const controller = new AbortController();

    const fetchRecommendations = async () => {
      try {
        const url = `http://127.0.0.1:8000/recommend?movie=${encodeURIComponent(
          submittedMovie
        )}`;
        const res = await fetch(url, { signal: controller.signal });

        if (!res.ok) {
          if (res.status === 404 || res.status === 422) {
            setRecommendations([]);
            setError("Movie not found. Please try another title.");
            return;
          }
          throw new Error("Failed to fetch recommendations");
        }

        const data = await res.json();
        const items: Recommendation[] = Array.isArray(data.recommended)
          ? data.recommended.map((title: string) => ({ title }))
          : [];

        if (!items.length) {
          setRecommendations([]);
          setError("No recommendations found for this movie.");
          return;
        }

        setRecommendations(items.slice(0, 5));
        setError(null);
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        setError("something went wrong. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecommendations();
    return () => controller.abort();
  }, [submittedMovie]);

  return (
    <main className="min-h-screen bg-purple-50 flex items-start justify-center py-12">
      <div className="w-full max-w-4xl px-4 sm:px-6 md:px-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-2">
            Movie Recommender
          </h1>
          <p className="text-base text-gray-600 max-w-md mx-auto">
            Find your next favorite film
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mb-10">
          <label htmlFor="movie" className="sr-only">
            Movie name
          </label>

          <div className="bg-white rounded-2xl shadow-lg p-5 max-w-2xl mx-auto">
            <input
              id="movie"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a movie..."
              className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-5 py-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-purple-400 focus:bg-white focus:outline-none transition mb-3"
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-purple-400 px-5 py-3 text-base font-semibold text-white shadow-md hover:bg-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200 disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {isLoading ? "Finding Movies..." : "Get Recommendations"}
            </button>

            {error && (
              <div className="mt-3 text-sm text-red-600 text-center font-medium">{error}</div>
            )}
          </div>
        </form>

        <section>
          {recommendations.length > 0 && (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-3 space-y-3">
              {recommendations.map((rec, idx) => (
                <article
                  key={`${rec.title}-${idx}`}
                  className="break-inside-avoid bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition-shadow duration-200 border-2 border-transparent hover:border-purple-200"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900 leading-tight">
                      {rec.title}
                    </h3>
                    {typeof rec.score === "number" && (
                      <span className="inline-flex items-center rounded-full bg-purple-400 px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap">
                        {Math.round(rec.score * 100)}%
                      </span>
                    )}
                  </div>
                  <div className="inline-block bg-gray-100 rounded-full px-3 py-1.5">
                    <p className="text-xs font-medium text-gray-600">
                      Similar to {submittedMovie || query || "your movie"}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!isLoading && recommendations.length === 0 && !error && (
            <div className="text-center py-10">
              <div className="inline-block bg-white rounded-2xl px-6 py-4 shadow-md">
                <p className="text-gray-500 text-sm font-medium">
                  Your recommendations will appear here
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}