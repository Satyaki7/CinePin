import { useState } from "react";
import { ArrowLeft, Share2, Trash2, Pin } from "lucide-react";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import { MovieCard } from "./MovieCard";
import type { Board, Movie } from "../types";

interface BoardDetailProps {
  board: Board;
  allBoards: Board[];
  onBack: () => void;
  onShare: () => void;
  onDelete: () => void;
  onRemoveMovie: (imdbID: string) => void;
  onAddToBoard: (movie: Movie) => void;
  onMovieClick?: (movie: Movie) => void;
  isSharedView?: boolean;
}

export function BoardDetail({
  board,
  allBoards,
  onBack,
  onShare,
  onDelete,
  onRemoveMovie,
  onAddToBoard,
  onMovieClick,
  isSharedView,
}: BoardDetailProps) {
  return (
    <div className="max-w-[1600px] mx-auto px-4 py-6">
      <div className="flex items-start gap-4 mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 mt-1.5 hover:opacity-70 transition-opacity"
          style={{ color: "#8a8573" }}
        >
          <ArrowLeft size={16} />
          <span style={{ fontSize: "13px" }}>{isSharedView ? "Close" : "My Boards"}</span>
        </button>

        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <Pin size={18} style={{ color: "#c8a227" }} />
            <h1 style={{ color: "#e4dfc8" }}>{board.name}</h1>
            {isSharedView && (
              <span
                style={{
                  backgroundColor: "rgba(200,162,39,0.15)",
                  color: "#c8a227",
                  fontSize: "11px",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  border: "1px solid rgba(200,162,39,0.25)",
                }}
              >
                Shared view
              </span>
            )}
          </div>
          {board.description && (
            <p style={{ color: "#8a8573", fontSize: "13px" }} className="mt-0.5">
              {board.description}
            </p>
          )}
          <p style={{ color: "#8a8573", fontSize: "12px" }} className="mt-1">
            {board.movies.length} title{board.movies.length !== 1 ? "s" : ""}
          </p>
        </div>

        {!isSharedView && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:opacity-80 transition-opacity"
              style={{
                backgroundColor: "rgba(200,162,39,0.12)",
                color: "#c8a227",
                border: "1px solid rgba(200,162,39,0.25)",
              }}
            >
              <Share2 size={14} />
              <span style={{ fontSize: "13px" }}>Share</span>
            </button>
            <button
              onClick={onDelete}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:opacity-80 transition-opacity"
              style={{
                backgroundColor: "rgba(180,50,50,0.1)",
                color: "#c04040",
                border: "1px solid rgba(180,50,50,0.25)",
              }}
            >
              <Trash2 size={14} />
              <span style={{ fontSize: "13px" }}>Delete</span>
            </button>
          </div>
        )}
      </div>

      {board.movies.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-2xl gap-3"
          style={{ backgroundColor: "#161616", border: "1px dashed rgba(200,162,39,0.15)" }}
        >
          <span style={{ fontSize: "40px" }}>🎬</span>
          <p style={{ color: "#8a8573" }}>No movies saved yet.</p>
          <p style={{ color: "#8a8573", fontSize: "13px" }}>
            Go to Discover and hover over a movie to save it here.
          </p>
        </div>
      ) : (
        <>
          {!isSharedView && (
            <p style={{ color: "#8a8573", fontSize: "12px" }} className="mb-3">
              Hover a card and click × to remove from this board.
            </p>
          )}
          <ResponsiveMasonry columnsCountBreakPoints={{ 360: 2, 640: 3, 900: 4, 1200: 5 }}>
            <Masonry gutter="10px">
              {board.movies.map((movie) => (
                <PinnedCard
                  key={movie.imdbID}
                  movie={movie}
                  allBoards={allBoards}
                  onRemove={() => onRemoveMovie(movie.imdbID)}
                  onAddToBoard={onAddToBoard}
                  onMovieClick={onMovieClick}
                  isSharedView={isSharedView}
                />
              ))}
            </Masonry>
          </ResponsiveMasonry>
        </>
      )}
    </div>
  );
}

function PinnedCard({
  movie,
  allBoards,
  onRemove,
  onAddToBoard,
  onMovieClick,
  isSharedView,
}: {
  movie: Movie;
  allBoards: Board[];
  onRemove: () => void;
  onAddToBoard: (movie: Movie) => void;
  onMovieClick?: (movie: Movie) => void;
  isSharedView?: boolean;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <MovieCard
        movie={movie}
        boards={allBoards}
        onAddToBoard={onAddToBoard}
        onMovieClick={onMovieClick}
      />

      {/* Remove button — only visible on hover, only in non-shared view */}
      {!isSharedView && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          title="Remove from board"
          className="absolute top-2 right-2 z-30 w-6 h-6 rounded-full flex items-center justify-center transition-all"
          style={{
            backgroundColor: "rgba(180,50,50,0.92)",
            color: "#fff",
            opacity: hovered ? 1 : 0,
            transform: hovered ? "scale(1)" : "scale(0.7)",
            pointerEvents: hovered ? "auto" : "none",
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
