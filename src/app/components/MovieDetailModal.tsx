import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Star, Film, Tv, Clock, Globe, Award, Users, Video, Plus, ExternalLink, Play } from "lucide-react";
import { getDetails } from "../omdb";
import type { Movie, Board } from "../types";

interface MovieDetailModalProps {
  movie: Movie;
  boards: Board[];
  onClose: () => void;
  onAddToBoard: (movie: Movie) => void;
}

export function MovieDetailModal({ movie, boards, onClose, onAddToBoard }: MovieDetailModalProps) {
  const [details, setDetails] = useState<Movie | null>(movie.Plot ? movie : null);
  const [loading, setLoading] = useState(!movie.Plot);

  useEffect(() => {
    if (movie.Plot) { setDetails(movie); return; }
    setLoading(true);
    getDetails(movie.imdbID).then((d) => {
      if (d.Response !== "False") setDetails(d);
    }).finally(() => setLoading(false));
  }, [movie.imdbID, movie.Plot]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const d = details ?? movie;
  const poster = d.Poster !== "N/A" ? d.Poster : null;
  const isTV = d.Type === "series";
  const rating = d.imdbRating && d.imdbRating !== "N/A" ? d.imdbRating : null;
  const filledStars = rating ? Math.round(parseFloat(rating) / 2) : 0;
  const genres = d.Genre ? d.Genre.split(",").map((g) => g.trim()) : [];
  const isSaved = boards.some((b) => b.movies.some((m) => m.imdbID === movie.imdbID));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(0,0,0,0.82)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl flex flex-col"
          style={{ backgroundColor: "#181818", border: "1px solid rgba(200,162,39,0.2)" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button — outside scroll area so it's always reachable */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-50 w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ backgroundColor: "rgba(0,0,0,0.65)", color: "#e4dfc8" }}
          >
            <X size={16} />
          </button>

          {/* Scrollable body */}
          <div className="overflow-y-auto">
            {/* Hero section */}
            <div className="relative">
              {/* Backdrop blur bg from poster */}
              {poster && (
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `url(${poster})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center top",
                    filter: "blur(28px) brightness(0.25)",
                    transform: "scale(1.1)",
                  }}
                />
              )}
              <div
                className="absolute inset-0"
                style={{ background: "linear-gradient(to bottom, rgba(24,24,24,0.4) 0%, rgba(24,24,24,1) 100%)" }}
              />

              {/* Content row */}
              <div className="relative z-10 flex gap-5 p-5 pb-0">
                {/* Poster */}
                <div className="shrink-0">
                  {poster ? (
                    <img
                      src={poster}
                      alt={d.Title}
                      className="rounded-xl object-cover shadow-2xl"
                      style={{ width: "140px", height: "210px" }}
                    />
                  ) : (
                    <div
                      className="rounded-xl flex items-center justify-center"
                      style={{ width: "140px", height: "210px", backgroundColor: "#252520" }}
                    >
                      {isTV ? <Tv size={36} style={{ color: "#3a3a30" }} /> : <Film size={36} style={{ color: "#3a3a30" }} />}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 pt-2">
                  {/* Type + Year */}
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      style={{
                        backgroundColor: "rgba(200,162,39,0.18)",
                        color: "#c8a227",
                        border: "1px solid rgba(200,162,39,0.3)",
                        fontSize: "11px",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                      className="flex items-center gap-1"
                    >
                      {isTV ? <Tv size={10} /> : <Film size={10} />}
                      {isTV ? "Series" : "Movie"}
                    </span>
                    <span style={{ color: "#8a8573", fontSize: "13px" }}>{d.Year}</span>
                    {d.Rated && d.Rated !== "N/A" && (
                      <span
                        style={{
                          backgroundColor: "#252520",
                          color: "#8a8573",
                          fontSize: "11px",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                      >
                        {d.Rated}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 style={{ color: "#e4dfc8", lineHeight: 1.25 }} className="mb-3">
                    {d.Title}
                  </h2>

                  {/* Stars + Rating */}
                  {rating && (
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            style={{
                              color: i < filledStars ? "#c8a227" : "#3a3a30",
                              fill: i < filledStars ? "#c8a227" : "transparent",
                            }}
                          />
                        ))}
                      </div>
                      <span style={{ color: "#c8a227" }}>{rating}</span>
                      <span style={{ color: "#8a8573", fontSize: "13px" }}>/10 IMDb</span>
                    </div>
                  )}

                  {/* Metadata row */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mb-3">
                    {d.Runtime && d.Runtime !== "N/A" && (
                      <div className="flex items-center gap-1.5">
                        <Clock size={13} style={{ color: "#8a8573" }} />
                        <span style={{ color: "#9e9880", fontSize: "13px" }}>{d.Runtime}</span>
                      </div>
                    )}
                    {d.Language && d.Language !== "N/A" && (
                      <div className="flex items-center gap-1.5">
                        <Globe size={13} style={{ color: "#8a8573" }} />
                        <span style={{ color: "#9e9880", fontSize: "13px" }}>{d.Language.split(",")[0]}</span>
                      </div>
                    )}
                  </div>

                  {/* Genre tags */}
                  {genres.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {genres.map((g) => (
                        <span
                          key={g}
                          style={{
                            backgroundColor: "rgba(200,162,39,0.1)",
                            color: "#c8a227",
                            border: "1px solid rgba(200,162,39,0.2)",
                            fontSize: "11px",
                            padding: "2px 8px",
                            borderRadius: "6px",
                          }}
                        >
                          {g}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Gradient spacer */}
              <div className="relative z-10 h-5" />
            </div>

            {/* Details body */}
            <div className="px-5 pb-5 flex flex-col gap-4">
              {/* Loading skeleton */}
              {loading && (
                <div className="flex flex-col gap-3 animate-pulse">
                  <div className="h-4 rounded" style={{ backgroundColor: "#252520", width: "90%" }} />
                  <div className="h-4 rounded" style={{ backgroundColor: "#252520", width: "75%" }} />
                  <div className="h-4 rounded" style={{ backgroundColor: "#252520", width: "55%" }} />
                </div>
              )}

              {/* Plot */}
              {d.Plot && d.Plot !== "N/A" && (
                <div>
                  <p style={{ color: "#8a8573", fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase" }} className="mb-1.5">
                    Synopsis
                  </p>
                  <p style={{ color: "#c8c4b0", fontSize: "14px", lineHeight: 1.65 }}>{d.Plot}</p>
                </div>
              )}

              {/* Cast & Crew */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {d.Director && d.Director !== "N/A" && (
                  <DetailRow icon={<Video size={13} />} label="Director" value={d.Director} />
                )}
                {d.Actors && d.Actors !== "N/A" && (
                  <DetailRow icon={<Users size={13} />} label="Cast" value={d.Actors} />
                )}
                {d.Country && d.Country !== "N/A" && (
                  <DetailRow icon={<Globe size={13} />} label="Country" value={d.Country} />
                )}
                {d.Awards && d.Awards !== "N/A" && (
                  <DetailRow icon={<Award size={13} />} label="Awards" value={d.Awards} />
                )}
              </div>

              {/* Ratings from all sources */}
              {d.Ratings && d.Ratings.length > 0 && (
                <div>
                  <p style={{ color: "#8a8573", fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase" }} className="mb-2">
                    Ratings
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {d.Ratings.map((r: { Source: string; Value: string }) => (
                      <div
                        key={r.Source}
                        className="px-3 py-1.5 rounded-lg"
                        style={{ backgroundColor: "#252520", border: "1px solid rgba(200,162,39,0.1)" }}
                      >
                        <p style={{ color: "#8a8573", fontSize: "10px" }}>{r.Source}</p>
                        <p style={{ color: "#c8a227", fontSize: "13px" }}>{r.Value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  onClick={() => { onAddToBoard(d); onClose(); }}
                  style={{ backgroundColor: "#c8a227", color: "#111111", borderRadius: "12px" }}
                  className="flex-1 py-3 flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <Plus size={16} />
                  {isSaved ? "Save to Another Board" : "Save to Board"}
                </button>
                
                <div className="flex gap-2 shrink-0">
                  <a
                    href={`https://www.google.com/search?q=where+to+watch+${encodeURIComponent(d.Title)}+${d.Year}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: "rgba(200,162,39,0.1)",
                      color: "#c8a227",
                      border: "1px solid rgba(200,162,39,0.2)",
                    }}
                  >
                    <Play size={15} fill="currentColor" />
                    <span style={{ fontSize: "14px" }}>Watch Now</span>
                  </a>

                  <a
                    href={`https://www.imdb.com/title/${movie.imdbID}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.05)",
                      color: "#8a8573",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <ExternalLink size={15} />
                    <span style={{ fontSize: "14px" }}>IMDb</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-0.5">
        <span style={{ color: "#8a8573" }}>{icon}</span>
        <p style={{ color: "#8a8573", fontSize: "11px", letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</p>
      </div>
      <p style={{ color: "#c8c4b0", fontSize: "13px", lineHeight: 1.5 }}>{value}</p>
    </div>
  );
}
