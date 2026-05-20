import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const API_KEY = "37b8891";

// Curated popular IMDb IDs for visually rich posters
const POPULAR_IDS = [
  "tt0111161", "tt0068646", "tt0468569", "tt0108052", "tt0110912",
  "tt0109830", "tt1375666", "tt0133093", "tt0816692", "tt0245429",
  "tt0120737", "tt0167260", "tt0080684", "tt0073486", "tt0099685",
  "tt0114369", "tt0172495", "tt0088763", "tt0102926", "tt0050083",
  "tt0848228", "tt2395427", "tt4154796", "tt1745960", "tt3501632",
];

interface Poster {
  imdbID: string;
  title: string;
  url: string;
}

const posterCache: Poster[] = [];

async function fetchPosters(): Promise<Poster[]> {
  if (posterCache.length >= 15) return posterCache;
  const results = await Promise.allSettled(
    POPULAR_IDS.map((id) =>
      fetch(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`)
        .then((r) => r.json())
        .then((d) =>
          d.Poster && d.Poster !== "N/A"
            ? { imdbID: id, title: d.Title, url: d.Poster }
            : null
        )
    )
  );
  const posters = results
    .filter((r) => r.status === "fulfilled" && r.value !== null)
    .map((r) => (r as PromiseFulfilledResult<Poster>).value);
  posterCache.push(...posters);
  return posters;
}

// Arrange 5 posters into a 2-column mosaic layout
// Col A: posters 0, 2, 4   Col B: posters 1, 3
function PosterMosaic({ posters }: { posters: Poster[] }) {
  const colA = [posters[0], posters[2], posters[4]].filter(Boolean);
  const colB = [posters[1], posters[3]].filter(Boolean);

  return (
    <div className="flex gap-3 h-full w-full px-6 py-8">
      {/* Column A — 3 posters */}
      <div className="flex flex-col gap-3 flex-1">
        {colA.map((p, i) => (
          <div
            key={p.imdbID}
            className="flex-1 min-h-0 rounded-xl overflow-hidden relative"
            style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}
          >
            <img src={p.url} alt={p.title} className="w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)",
              }}
            />
            <p
              className="absolute bottom-2 left-2 right-2 truncate"
              style={{ color: "rgba(255,255,255,0.7)", fontSize: "10px" }}
            >
              {p.title}
            </p>
          </div>
        ))}
      </div>

      {/* Column B — 2 posters, offset top by ~60px for stagger */}
      <div className="flex flex-col gap-3 flex-1 mt-12">
        {colB.map((p) => (
          <div
            key={p.imdbID}
            className="flex-1 min-h-0 rounded-xl overflow-hidden relative"
            style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}
          >
            <img src={p.url} alt={p.title} className="w-full h-full object-cover" />
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)",
              }}
            />
            <p
              className="absolute bottom-2 left-2 right-2 truncate"
              style={{ color: "rgba(255,255,255,0.7)", fontSize: "10px" }}
            >
              {p.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PosterCarousel() {
  const [posters, setPosters] = useState<Poster[]>([]);
  const [setIndex, setSetIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    fetchPosters().then((p) => {
      setPosters(p);
      setLoading(false);
    });
  }, []);

  // Auto-rotate every 4.5 seconds
  useEffect(() => {
    if (posters.length < 5) return;
    intervalRef.current = setInterval(() => {
      setSetIndex((prev) => {
        const totalSets = Math.floor(posters.length / 5);
        return (prev + 1) % totalSets;
      });
    }, 4500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [posters]);

  const totalSets = Math.floor(posters.length / 5);
  const currentPosters = posters.slice(setIndex * 5, setIndex * 5 + 5);

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col">
      {/* Dark cinematic background */}
      <div className="absolute inset-0" style={{ backgroundColor: "#0a0a0a" }} />

      {/* Poster mosaic with cross-fade */}
      <div className="relative flex-1 min-h-0">
        <AnimatePresence mode="wait">
          {!loading && currentPosters.length === 5 && (
            <motion.div
              key={setIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9 }}
              className="absolute inset-0"
            >
              <PosterMosaic posters={currentPosters} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeleton */}
        {loading && (
          <div className="flex gap-3 h-full px-6 py-8">
            <div className="flex flex-col gap-3 flex-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex-1 rounded-xl animate-pulse" style={{ backgroundColor: "#1c1c1c" }} />
              ))}
            </div>
            <div className="flex flex-col gap-3 flex-1 mt-12">
              {[1, 2].map((i) => (
                <div key={i} className="flex-1 rounded-xl animate-pulse" style={{ backgroundColor: "#1c1c1c" }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Gradient overlays — top and bottom fade for depth */}
      <div
        className="absolute top-0 left-0 right-0 h-32 pointer-events-none z-10"
        style={{ background: "linear-gradient(to bottom, #0a0a0a 0%, transparent 100%)" }}
      />
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none z-10"
        style={{ background: "linear-gradient(to top, #0a0a0a 0%, transparent 100%)" }}
      />

      {/* Branding overlay */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-8 pb-8">
        <p style={{ color: "rgba(200,162,39,0.9)", fontSize: "13px", letterSpacing: "0.08em" }}>
          CINEPIN
        </p>
        <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", lineHeight: 1.5 }} className="mt-1">
          Discover, save and share your<br />favourite movies &amp; series.
        </p>

        {/* Dot indicators */}
        {totalSets > 1 && (
          <div className="flex gap-1.5 mt-4">
            {Array.from({ length: totalSets }).map((_, i) => (
              <button
                key={i}
                onClick={() => setSetIndex(i)}
                className="rounded-full transition-all"
                style={{
                  width: i === setIndex ? "20px" : "6px",
                  height: "6px",
                  backgroundColor: i === setIndex ? "#c8a227" : "rgba(255,255,255,0.25)",
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
