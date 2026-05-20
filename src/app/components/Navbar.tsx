import { useState } from "react";
import { Search, Film, LayoutGrid, X, LogOut, ChevronDown } from "lucide-react";

interface NavbarProps {
  view: string;
  onViewChange: (v: "discover" | "boards") => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSearchSubmit: () => void;
  user?: { name: string | null; email: string | null };
  onLogout?: () => void;
}

export function Navbar({
  view,
  onViewChange,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  user,
  onLogout,
}: NavbarProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") onSearchSubmit();
  }

  return (
    <header
      style={{ backgroundColor: "#111111", borderBottom: "1px solid rgba(200,162,39,0.18)" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <button
          onClick={() => onViewChange("discover")}
          className="flex items-center gap-2 shrink-0"
        >
          <div
            style={{ backgroundColor: "#c8a227" }}
            className="w-8 h-8 rounded-lg flex items-center justify-center"
          >
            <Film size={16} style={{ color: "#111111" }} />
          </div>
          <span
            style={{ color: "#c8a227", letterSpacing: "-0.02em" }}
            className="hidden sm:block"
          >
            CinePin
          </span>
        </button>

        {/* Nav links */}
        <nav className="flex items-center gap-1">
          <button
            onClick={() => onViewChange("discover")}
            style={{
              color: view === "discover" ? "#c8a227" : "#8a8573",
              backgroundColor: view === "discover" ? "rgba(200,162,39,0.1)" : "transparent",
            }}
            className="px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors hover:text-[#c8a227]"
          >
            <LayoutGrid size={15} />
            <span className="hidden sm:inline">Discover</span>
          </button>
          <button
            onClick={() => onViewChange("boards")}
            style={{
              color: view === "boards" ? "#c8a227" : "#8a8573",
              backgroundColor: view === "boards" ? "rgba(200,162,39,0.1)" : "transparent",
            }}
            className="px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors hover:text-[#c8a227]"
          >
            <span style={{ fontSize: "15px" }}>📌</span>
            <span className="hidden sm:inline">My Boards</span>
          </button>
        </nav>

        {/* Search — push to right on mobile */}

        <div className="flex-1 flex items-center max-w-lg">
          <div
            style={{ backgroundColor: "#1e1e1e", border: "1px solid rgba(200,162,39,0.2)" }}
            className="flex items-center gap-2 rounded-xl px-3 py-2 w-full"
          >
            <Search size={15} style={{ color: "#8a8573" }} className="shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search movies, TV shows..."
              style={{ backgroundColor: "transparent", color: "#e4dfc8", outline: "none" }}
              className="flex-1 placeholder:text-[#8a8573] w-full"
            />
            {searchQuery && (
              <button
                onClick={() => { onSearchChange(""); onSearchSubmit(); }}
                style={{ color: "#8a8573" }}
                className="hover:text-[#e4dfc8]"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* User menu */}
        {user && (
          <div className="relative shrink-0">
            <button
              onClick={() => setShowUserMenu((v) => !v)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-colors hover:bg-[rgba(200,162,39,0.08)]"
              style={{ border: "1px solid rgba(200,162,39,0.15)" }}
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: "#c8a227" }}
              >
                <span style={{ color: "#111111", fontSize: "11px" }}>
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <span style={{ color: "#e4dfc8", fontSize: "13px" }} className="hidden sm:inline max-w-[100px] truncate">
                {user.name}
              </span>
              <ChevronDown size={13} style={{ color: "#8a8573" }} />
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div
                  className="absolute right-0 top-full mt-2 rounded-xl overflow-hidden z-50 min-w-[180px]"
                  style={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(200,162,39,0.2)", boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}
                >
                  <div className="px-4 py-3" style={{ borderBottom: "1px solid rgba(200,162,39,0.1)" }}>
                    <p style={{ color: "#e4dfc8", fontSize: "13px" }}>{user.name}</p>
                    <p style={{ color: "#8a8573", fontSize: "11px" }} className="truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setShowUserMenu(false); onLogout?.(); }}
                    className="w-full flex items-center gap-2 px-4 py-3 transition-colors hover:bg-[rgba(200,162,39,0.06)] text-left"
                    style={{ color: "#c04040" }}
                  >
                    <LogOut size={14} />
                    <span style={{ fontSize: "13px" }}>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
