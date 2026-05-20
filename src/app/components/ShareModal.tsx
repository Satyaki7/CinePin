import { useState } from "react";
import { X, Copy, Check, Link } from "lucide-react";
import type { Board } from "../types";

interface ShareModalProps {
  board: Board;
  onClose: () => void;
}

export function ShareModal({ board, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  function generateShareUrl() {
    const encoded = btoa(encodeURIComponent(JSON.stringify(board)));
    return `${window.location.origin}${window.location.pathname}#board=${encoded}`;
  }

  async function copyLink() {
    const url = generateShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const shareUrl = generateShareUrl();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-5"
        style={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(200,162,39,0.2)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Link size={16} style={{ color: "#c8a227" }} />
            <h2 style={{ color: "#e4dfc8" }}>Share "{board.name}"</h2>
          </div>
          <button onClick={onClose} style={{ color: "#8a8573" }} className="hover:text-[#e4dfc8]">
            <X size={18} />
          </button>
        </div>

        <p style={{ color: "#8a8573", fontSize: "13px" }} className="mb-4">
          Anyone with this link can view your board of {board.movies.length} saved titles.
        </p>

        {/* URL preview */}
        <div
          className="flex items-center gap-2 p-3 rounded-xl mb-4 overflow-hidden"
          style={{ backgroundColor: "#252520", border: "1px solid rgba(200,162,39,0.15)" }}
        >
          <p
            style={{ color: "#8a8573", fontSize: "11px" }}
            className="flex-1 truncate"
          >
            {shareUrl}
          </p>
        </div>

        <button
          onClick={copyLink}
          style={{
            backgroundColor: copied ? "#2a4a2a" : "#c8a227",
            color: copied ? "#7adf7a" : "#111111",
            borderRadius: "12px",
            transition: "all 0.2s",
          }}
          className="w-full py-2.5 flex items-center justify-center gap-2"
        >
          {copied ? (
            <>
              <Check size={16} />
              Link Copied!
            </>
          ) : (
            <>
              <Copy size={16} />
              Copy Link
            </>
          )}
        </button>

        <p style={{ color: "#8a8573", fontSize: "11px", textAlign: "center" }} className="mt-3">
          The full board data is encoded in the link — no server needed.
        </p>
      </div>
    </div>
  );
}
