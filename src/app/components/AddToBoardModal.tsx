import { Plus, X, Check } from "lucide-react";
import type { Movie, Board } from "../types";

interface AddToBoardModalProps {
  movie: Movie;
  boards: Board[];
  onClose: () => void;
  onAddToBoard: (boardId: string) => void;
  onCreateBoard: () => void;
}

export function AddToBoardModal({
  movie,
  boards,
  onClose,
  onAddToBoard,
  onCreateBoard,
}: AddToBoardModalProps) {
  const poster = movie.Poster !== "N/A" ? movie.Poster : null;
  const isInBoard = (board: Board) => board.movies.some((m) => m.imdbID === movie.imdbID);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        style={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(200,162,39,0.2)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 p-4"
          style={{ borderBottom: "1px solid rgba(200,162,39,0.1)" }}
        >
          {poster && (
            <img
              src={poster}
              alt={movie.Title}
              className="w-10 h-14 object-cover rounded-lg shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <p style={{ color: "#8a8573", fontSize: "11px" }}>Save to board</p>
            <p style={{ color: "#e4dfc8", fontSize: "14px" }} className="truncate">{movie.Title}</p>
            <p style={{ color: "#8a8573", fontSize: "11px" }}>{movie.Year}</p>
          </div>
          <button onClick={onClose} style={{ color: "#8a8573" }} className="hover:text-[#e4dfc8] shrink-0">
            <X size={18} />
          </button>
        </div>

        {/* Boards list */}
        <div className="max-h-64 overflow-y-auto">
          {boards.length === 0 ? (
            <p style={{ color: "#8a8573", fontSize: "13px" }} className="p-4 text-center">
              No boards yet. Create your first board!
            </p>
          ) : (
            boards.map((board) => {
              const added = isInBoard(board);
              const coverImg = board.movies[0]?.Poster !== "N/A" ? board.movies[0]?.Poster : null;
              return (
                <button
                  key={board.id}
                  onClick={() => !added && onAddToBoard(board.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 transition-colors text-left"
                  style={{
                    backgroundColor: "transparent",
                    cursor: added ? "default" : "pointer",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}
                  onMouseEnter={(e) => { if (!added) (e.currentTarget as HTMLElement).style.backgroundColor = "#252520"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                >
                  <div
                    className="w-10 h-10 rounded-lg overflow-hidden shrink-0 flex items-center justify-center"
                    style={{ backgroundColor: "#252520" }}
                  >
                    {coverImg ? (
                      <img src={coverImg} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span style={{ fontSize: "18px" }}>📌</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p style={{ color: "#e4dfc8", fontSize: "14px" }} className="truncate">
                      {board.name}
                    </p>
                    <p style={{ color: "#8a8573", fontSize: "11px" }}>
                      {board.movies.length} saved
                    </p>
                  </div>
                  {added ? (
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "#c8a227" }}
                    >
                      <Check size={12} style={{ color: "#111111" }} />
                    </div>
                  ) : (
                    <Plus size={16} style={{ color: "#c8a227" }} className="shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Create new board */}
        <div style={{ borderTop: "1px solid rgba(200,162,39,0.1)" }} className="p-3">
          <button
            onClick={onCreateBoard}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl transition-colors"
            style={{ backgroundColor: "rgba(200,162,39,0.1)", color: "#c8a227" }}
          >
            <Plus size={16} />
            <span style={{ fontSize: "14px" }}>Create new board</span>
          </button>
        </div>
      </div>
    </div>
  );
}
