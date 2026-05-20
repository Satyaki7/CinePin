import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import { MovieCard } from "./MovieCard";
import type { Movie, Board } from "../types";

interface MovieGridProps {
  movies: Movie[];
  boards: Board[];
  onAddToBoard: (movie: Movie) => void;
  onMovieClick?: (movie: Movie) => void;
  loading?: boolean;
}

export function MovieGrid({ movies, boards, onAddToBoard, onMovieClick, loading }: MovieGridProps) {
  if (loading) {
    return (
      <ResponsiveMasonry columnsCountBreakPoints={{ 360: 2, 640: 3, 900: 4, 1200: 5 }}>
        <Masonry gutter="10px">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl animate-pulse"
              style={{ backgroundColor: "#1c1c1c", aspectRatio: "2/3" }}
            />
          ))}
        </Masonry>
      </ResponsiveMasonry>
    );
  }

  if (!movies.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <span style={{ fontSize: "48px" }}>🎬</span>
        <p style={{ color: "#8a8573" }}>No results found. Try a different search.</p>
      </div>
    );
  }

  return (
    <ResponsiveMasonry columnsCountBreakPoints={{ 360: 2, 640: 3, 900: 4, 1200: 5 }}>
      <Masonry gutter="10px">
        {movies.map((movie) => (
          <MovieCard
            key={movie.imdbID}
            movie={movie}
            boards={boards}
            onAddToBoard={onAddToBoard}
            onMovieClick={onMovieClick}
          />
        ))}
      </Masonry>
    </ResponsiveMasonry>
  );
}
