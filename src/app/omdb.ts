import type { Movie } from "./types";

const API_KEY = (import.meta as any).env.VITE_OMDB_API_KEY;
const BASE = "https://www.omdbapi.com/";

// In-memory + sessionStorage cache
const memCache = new Map<string, any>();

function cacheGet(key: string) {
  if (memCache.has(key)) return memCache.get(key);
  const raw = sessionStorage.getItem(`omdb:${key}`);
  if (raw) {
    const val = JSON.parse(raw);
    memCache.set(key, val);
    return val;
  }
  return null;
}

function cacheSet(key: string, val: any) {
  memCache.set(key, val);
  try { sessionStorage.setItem(`omdb:${key}`, JSON.stringify(val)); } catch {}
}

async function fetchOMDB(params: Record<string, string>): Promise<any> {
  const url = new URL(BASE);
  url.searchParams.set("apikey", API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const cacheKey = url.search;
  const cached = cacheGet(cacheKey);
  if (cached) return cached;

  const res = await fetch(url.toString());
  const data = await res.json();
  if (data.Response === "True") cacheSet(cacheKey, data);
  return data;
}

export async function getDetails(imdbID: string): Promise<Movie> {
  const data = await fetchOMDB({ i: imdbID, plot: "short" });
  return data as Movie;
}

async function searchQuery(
  query: string,
  type?: "movie" | "series"
): Promise<Movie[]> {
  const params: Record<string, string> = { s: query };
  if (type) params.type = type;
  const data = await fetchOMDB(params);
  if (data.Response !== "True") return [];
  return (data.Search as Movie[]).filter((m) => m.Poster !== "N/A");
}

// Curated search terms per category — mixes movies and series
const CATEGORY_QUERIES: Record<string, Array<{ q: string; type?: "movie" | "series" }>> = {
  trending: [
    { q: "oppenheimer" }, { q: "dune" }, { q: "barbie" }, { q: "avengers" },
    { q: "spider-man" }, { q: "batman" }, { q: "joker" }, { q: "inception" },
    { q: "stranger things", type: "series" }, { q: "wednesday", type: "series" },
  ],
  popular: [
    { q: "star wars" }, { q: "lord of the rings" }, { q: "matrix" },
    { q: "interstellar" }, { q: "gladiator" }, { q: "avatar" }, { q: "titanic" },
    { q: "godfather" }, { q: "breaking bad", type: "series" }, { q: "game of thrones", type: "series" },
  ],
  action: [
    { q: "john wick" }, { q: "mission impossible" }, { q: "die hard" },
    { q: "mad max" }, { q: "top gun" }, { q: "fast furious" },
    { q: "jack reacher", type: "series" }, { q: "24", type: "series" },
  ],
  drama: [
    { q: "shawshank" }, { q: "schindler" }, { q: "forrest gump" }, { q: "green mile" },
    { q: "succession", type: "series" }, { q: "wire", type: "series" },
    { q: "sopranos", type: "series" }, { q: "crown", type: "series" },
  ],
  scifi: [
    { q: "blade runner" }, { q: "alien" }, { q: "terminator" }, { q: "arrival" },
    { q: "ex machina" }, { q: "2001 space" }, { q: "black mirror", type: "series" },
    { q: "dark", type: "series" }, { q: "westworld", type: "series" },
  ],
  comedy: [
    { q: "grand budapest" }, { q: "superbad" }, { q: "bridesmaids" },
    { q: "friends", type: "series" }, { q: "office", type: "series" },
    { q: "seinfeld", type: "series" }, { q: "brooklyn nine", type: "series" },
  ],
  horror: [
    { q: "shining" }, { q: "exorcist" }, { q: "hereditary" }, { q: "midsommar" },
    { q: "halloween" }, { q: "conjuring" }, { q: "haunting of hill house", type: "series" },
  ],
};

export async function fetchCategory(category: string): Promise<Movie[]> {
  const queries = CATEGORY_QUERIES[category] ?? CATEGORY_QUERIES.trending;
  const batchSize = 5;
  const selected = queries.slice(0, batchSize);

  const results = await Promise.allSettled(
    selected.map(({ q, type }) => searchQuery(q, type))
  );

  const seen = new Set<string>();
  const movies: Movie[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") {
      for (const m of r.value) {
        if (!seen.has(m.imdbID)) {
          seen.add(m.imdbID);
          movies.push(m);
        }
      }
    }
  }
  return movies;
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const [movies, series] = await Promise.allSettled([
    searchQuery(query, "movie"),
    searchQuery(query, "series"),
  ]);
  const seen = new Set<string>();
  const combined: Movie[] = [];
  const addAll = (list: Movie[]) => {
    for (const m of list) {
      if (!seen.has(m.imdbID)) { seen.add(m.imdbID); combined.push(m); }
    }
  };
  if (movies.status === "fulfilled") addAll(movies.value);
  if (series.status === "fulfilled") addAll(series.value);
  return combined;
}

export const CATEGORIES = [
  { key: "trending", label: "🔥 Trending" },
  { key: "popular",  label: "⭐ Popular" },
  { key: "action",   label: "💥 Action" },
  { key: "drama",    label: "🎭 Drama" },
  { key: "scifi",    label: "🚀 Sci-Fi" },
  { key: "comedy",   label: "😂 Comedy" },
  { key: "horror",   label: "👻 Horror" },
] as const;
