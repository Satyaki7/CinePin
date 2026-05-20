import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Plus, Tv, Film, Loader2 } from "lucide-react";
import { getDetails } from "../omdb";
import type { Movie, Board } from "../types";

interface MovieCardProps {
  movie: Movie;
  boards: Board[];
  onAddToBoard: (movie: Movie) => void;
  onMovieClick?: (movie: Movie) => void;
  isLandscape?: boolean;
}

export function MovieCard({ movie, boards, onAddToBoard, onMovieClick }: MovieCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [details, setDetails] = useState<Movie | null>(
    movie.Plot ? movie : null // already has details if saved from board
  );
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    if (!hovered || details || loadingDetails) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      setLoadingDetails(true);
      try {
        const d = await getDetails(movie.imdbID);
        if (!cancelled && d.Response !== "False") setDetails(d);
      } finally {
        if (!cancelled) setLoadingDetails(false);
      }
    }, 180);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [hovered, details, loadingDetails, movie.imdbID]);

  const isTV = movie.Type === "series";
  const poster = movie.Poster !== "N/A" ? movie.Poster : null;
  const rating = details?.imdbRating && details.imdbRating !== "N/A" ? details.imdbRating : null;
  const filledStars = rating ? Math.round(parseFloat(rating) / 2) : 0;
  const genres = details?.Genre
    ? details.Genre.split(",").map((g) => g.trim()).slice(0, 2)
    : [];

  if (!poster || imgError) {
    return (
      <div
        style={{ backgroundColor: "#1c1c1c", border: "1px solid rgba(200,162,39,0.1)" }}
        className="rounded-xl aspect-[2/3] flex flex-col items-center justify-center gap-2 p-2"
      >
        {isTV ? <Tv size={24} style={{ color: "#3a3a30" }} /> : <Film size={24} style={{ color: "#3a3a30" }} />}
        <span style={{ color: "#3a3a30", fontSize: "11px", textAlign: "center", lineHeight: 1.3 }}>
          {movie.Title}
        </span>
      </div>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-xl cursor-pointer select-none"
      style={{ backgroundColor: "#1c1c1c" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onMovieClick?.(details ?? movie)}
    >
      <div className="aspect-[2/3] relative overflow-hidden">
        <img
          src={poster}
          alt={movie.Title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
          style={{
            transform: hovered ? "scale(1.04)" : "scale(1)",
            transition: "transform 0.5s ease",
          }}
          loading="lazy"
        />

        {/* Static bottom gradient + title */}
        <div
          className="absolute bottom-0 left-0 right-0 h-2/5 pointer-events-none"
          style={{
            background: "linear-gradient(to top, rgba(10,10,10,0.9) 0%, transparent 100%)",
          }}
        />
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <p
            style={{ color: "#e4dfc8", fontSize: "13px", lineHeight: 1.3 }}
            className="line-clamp-2"
          >
            {movie.Title}
          </p>
          <p style={{ color: "#8a8573", fontSize: "11px" }}>{movie.Year}</p>
        </div>

        {/* Hover overlay bg */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to top, rgba(10,10,10,0.97) 0%, rgba(10,10,10,0.78) 55%, rgba(10,10,10,0.35) 100%)",
              }}
            />
          )}
        </AnimatePresence>

        {/* Hover content */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ y: 22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 10, opacity: 0 }}
              transition={{ duration: 0.26, ease: "easeOut" }}
              className="absolute inset-0 flex flex-col justify-end p-3"
            >
              {/* Type + year */}
              <div className="flex items-center gap-1.5 mb-1.5">
                <span
                  style={{
                    backgroundColor: "rgba(200,162,39,0.18)",
                    color: "#c8a227",
                    border: "1px solid rgba(200,162,39,0.3)",
                    fontSize: "10px",
                    padding: "1px 6px",
                    borderRadius: "999px",
                  }}
                  className="flex items-center gap-1"
                >
                  {isTV ? <Tv size={9} /> : <Film size={9} />}
                  {isTV ? "Series" : "Movie"}
                </span>
                <span style={{ color: "#8a8573", fontSize: "11px" }}>{movie.Year}</span>
              </div>

              {/* Title */}
              <p
                style={{ color: "#e4dfc8", fontSize: "14px", lineHeight: 1.35 }}
                className="line-clamp-2 mb-1.5"
              >
                {movie.Title}
              </p>

              {/* Rating or loading */}
              {loadingDetails ? (
                <div className="flex items-center gap-1.5 mb-2">
                  <Loader2 size={11} style={{ color: "#8a8573" }} className="animate-spin" />
                  <span style={{ color: "#8a8573", fontSize: "11px" }}>Loading...</span>
                </div>
              ) : rating ? (
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={10}
                        style={{
                          color: i < filledStars ? "#c8a227" : "#3a3a30",
                          fill: i < filledStars ? "#c8a227" : "transparent",
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ color: "#c8a227", fontSize: "11px" }}>{rating}/10</span>
                </div>
              ) : null}

              {/* Genres */}
              {genres.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {genres.map((g) => (
                    <span
                      key={g}
                      style={{
                        backgroundColor: "rgba(255,255,255,0.06)",
                        color: "#8a8573",
                        fontSize: "10px",
                        padding: "1px 6px",
                        borderRadius: "4px",
                      }}
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              {/* Plot */}
              {details?.Plot && details.Plot !== "N/A" && (
                <p
                  style={{ color: "#9e9880", fontSize: "11px", lineHeight: 1.5 }}
                  className="line-clamp-3 mb-3"
                >
                  {details.Plot}
                </p>
              )}

              {/* Save button */}
              <button
                onClick={(e) => { e.stopPropagation(); onAddToBoard(details ?? movie); }}
                style={{ backgroundColor: "#c8a227", color: "#111111", fontSize: "12px" }}
                className="w-full py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 active:scale-95"
                onMouseEnter={(e) => e.stopPropagation()}
              >
                <Plus size={13} />
                Save to Board
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
