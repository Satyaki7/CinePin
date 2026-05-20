import { useState } from "react";
import { X } from "lucide-react";
import type { Movie } from "../types";

interface CreateBoardModalProps {
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
  pendingMovie?: Movie | null;
}

export function CreateBoardModal({ onClose, onCreate, pendingMovie }: CreateBoardModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), description.trim());
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6"
        style={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(200,162,39,0.2)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 style={{ color: "#e4dfc8" }}>Create a new board</h2>
          <button onClick={onClose} style={{ color: "#8a8573" }} className="hover:text-[#e4dfc8]">
            <X size={18} />
          </button>
        </div>

        {pendingMovie && (
          <p style={{ color: "#8a8573", fontSize: "13px" }} className="mb-4">
            After creating, "{pendingMovie.title || pendingMovie.name}" will be added to this board.
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label style={{ color: "#8a8573", fontSize: "12px" }} className="block mb-1">
              Board Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sci-Fi Favorites"
              autoFocus
              style={{
                backgroundColor: "#252520",
                border: "1px solid rgba(200,162,39,0.2)",
                color: "#e4dfc8",
                outline: "none",
                borderRadius: "10px",
                fontSize: "14px",
              }}
              className="w-full px-3 py-2 placeholder:text-[#8a8573] focus:border-[#c8a227]"
            />
          </div>
          <div>
            <label style={{ color: "#8a8573", fontSize: "12px" }} className="block mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this board about?"
              rows={2}
              style={{
                backgroundColor: "#252520",
                border: "1px solid rgba(200,162,39,0.2)",
                color: "#e4dfc8",
                outline: "none",
                borderRadius: "10px",
                fontSize: "14px",
                resize: "none",
              }}
              className="w-full px-3 py-2 placeholder:text-[#8a8573]"
            />
          </div>
          <div className="flex gap-2 mt-1">
            <button
              type="button"
              onClick={onClose}
              style={{
                backgroundColor: "transparent",
                border: "1px solid rgba(200,162,39,0.2)",
                color: "#8a8573",
                borderRadius: "10px",
              }}
              className="flex-1 py-2 hover:text-[#e4dfc8] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              style={{
                backgroundColor: name.trim() ? "#c8a227" : "#3a3a30",
                color: name.trim() ? "#111111" : "#8a8573",
                borderRadius: "10px",
              }}
              className="flex-1 py-2 transition-colors"
            >
              Create Board
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
