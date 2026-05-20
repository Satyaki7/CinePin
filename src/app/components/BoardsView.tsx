import { Plus, Share2, Trash2, Film } from "lucide-react";
import type { Board } from "../types";

interface BoardsViewProps {
  boards: Board[];
  onCreateBoard: () => void;
  onSelectBoard: (board: Board) => void;
  onDeleteBoard: (boardId: string) => void;
  onShareBoard: (board: Board) => void;
  loading?: boolean;
}

export function BoardsView({
  boards,
  onCreateBoard,
  onSelectBoard,
  onDeleteBoard,
  onShareBoard,
  loading,
}: BoardsViewProps) {
  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-12 flex justify-center">
        <div className="w-8 h-8 border-2 border-[#c8a227] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ color: "#e4dfc8" }}>My Boards</h1>
          <p style={{ color: "#8a8573", fontSize: "13px" }}>
            {boards.length} board{boards.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={onCreateBoard}
          style={{ backgroundColor: "#c8a227", color: "#111111", borderRadius: "12px" }}
          className="flex items-center gap-2 px-4 py-2 hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          New Board
        </button>
      </div>

      {boards.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 rounded-2xl gap-4"
          style={{ backgroundColor: "#161616", border: "1px dashed rgba(200,162,39,0.2)" }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: "rgba(200,162,39,0.1)" }}
          >
            <span style={{ fontSize: "32px" }}>📌</span>
          </div>
          <div className="text-center">
            <p style={{ color: "#e4dfc8" }}>No boards yet</p>
            <p style={{ color: "#8a8573", fontSize: "13px" }} className="mt-1">
              Create your first board to start saving movies
            </p>
          </div>
          <button
            onClick={onCreateBoard}
            style={{ backgroundColor: "#c8a227", color: "#111111", borderRadius: "12px" }}
            className="flex items-center gap-2 px-5 py-2 hover:opacity-90 transition-opacity"
          >
            <Plus size={16} />
            Create Board
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {boards.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              onSelect={() => onSelectBoard(board)}
              onDelete={() => onDeleteBoard(board.id)}
              onShare={() => onShareBoard(board)}
            />
          ))}

          <button
            onClick={onCreateBoard}
            className="rounded-2xl flex flex-col items-center justify-center gap-2 p-6 transition-all"
            style={{
              backgroundColor: "#161616",
              border: "1px dashed rgba(200,162,39,0.2)",
              aspectRatio: "1",
              color: "#8a8573",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(200,162,39,0.5)";
              (e.currentTarget as HTMLElement).style.color = "#c8a227";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = "rgba(200,162,39,0.2)";
              (e.currentTarget as HTMLElement).style.color = "#8a8573";
            }}
          >
            <Plus size={24} />
            <span style={{ fontSize: "13px" }}>New Board</span>
          </button>
        </div>
      )}
    </div>
  );
}

function BoardCard({
  board,
  onSelect,
  onDelete,
  onShare,
}: {
  board: Board;
  onSelect: () => void;
  onDelete: () => void;
  onShare: () => void;
}) {
  const posters = board.movies
    .slice(0, 4)
    .map((m) => (m.Poster !== "N/A" ? m.Poster : null))
    .filter(Boolean) as string[];

  return (
    <div
      className="group rounded-2xl overflow-hidden cursor-pointer"
      style={{
        backgroundColor: "#1a1a1a",
        border: "1px solid rgba(200,162,39,0.12)",
        transition: "border-color 0.2s",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(200,162,39,0.35)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "rgba(200,162,39,0.12)"; }}
      onClick={onSelect}
    >
      {/* Cover mosaic */}
      <div className="aspect-square relative overflow-hidden" style={{ backgroundColor: "#252520" }}>
        {posters.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <Film size={32} style={{ color: "#3a3a30" }} />
          </div>
        ) : posters.length === 1 ? (
          <img src={posters[0]} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid grid-cols-2 gap-0.5">
            {posters.slice(0, 4).map((url, i) => (
              <img key={i} src={url} alt="" className="w-full h-full object-cover" />
            ))}
          </div>
        )}

        {/* Actions overlay */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity"
          style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onShare}
            title="Share board"
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(200,162,39,0.9)", color: "#111111" }}
          >
            <Share2 size={14} />
          </button>
          <button
            onClick={onDelete}
            title="Delete board"
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(180,50,50,0.85)", color: "#fff" }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p style={{ color: "#e4dfc8", fontSize: "14px" }} className="truncate">{board.name}</p>
        {board.description && (
          <p style={{ color: "#8a8573", fontSize: "11px" }} className="truncate mt-0.5">
            {board.description}
          </p>
        )}
        <p style={{ color: "#c8a227", fontSize: "11px" }} className="mt-1">
          {board.movies.length} saved
        </p>
      </div>
    </div>
  );
}
