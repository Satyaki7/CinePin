import { useState, useEffect, useCallback } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { toast } from "sonner";
import { auth } from "./firebase";
import * as firestore from "./firestore";
import { Navbar } from "./components/Navbar";
import { MovieGrid } from "./components/MovieGrid";
import { BoardsView } from "./components/BoardsView";
import { BoardDetail } from "./components/BoardDetail";
import { CreateBoardModal } from "./components/CreateBoardModal";
import { AddToBoardModal } from "./components/AddToBoardModal";
import { ShareModal } from "./components/ShareModal";
import { MovieDetailModal } from "./components/MovieDetailModal";
import { LoginPage } from "./LoginPage";
import { fetchCategory, searchMovies, CATEGORIES } from "./omdb";
import type { Movie, Board } from "./types";
import type { AuthUser } from "./components/login-components/LoginForm";

type View = "discover" | "boards" | "board-detail" | "shared-board";

function parseSharedBoard(): Board | null {
  const hash = window.location.hash;
  if (!hash.startsWith("#board=")) return null;
  try { return JSON.parse(decodeURIComponent(atob(hash.slice(7)))); }
  catch { return null; }
}

function CategoryPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        backgroundColor: active ? "#c8a227" : "rgba(200,162,39,0.08)",
        color: active ? "#111111" : "#8a8573",
        border: `1px solid ${active ? "#c8a227" : "rgba(200,162,39,0.18)"}`,
        borderRadius: "999px",
        fontSize: "13px",
        padding: "5px 14px",
        transition: "all 0.2s",
        whiteSpace: "nowrap",
      }}
      className="hover:opacity-90 shrink-0"
    >
      {label}
    </button>
  );
}

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          name: firebaseUser.displayName,
          email: firebaseUser.email,
          uid: firebaseUser.uid,
          photoURL: firebaseUser.photoURL,
        });
      } else {
        setUser(null);
      }
      setInitializing(false);
    });
    return () => unsubscribe();
  }, []);

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#c8a227] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <MainApp 
      user={user} 
      onLogout={async () => { 
        await signOut(auth);
        setUser(null); 
      }} 
    />
  );
}

function MainApp({ user, onLogout }: { user: AuthUser; onLogout: () => void }) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [category, setCategory] = useState("trending");
  const [view, setView] = useState<View>("discover");
  const [boards, setBoards] = useState<Board[]>([]);
  const [boardsLoading, setBoardsLoading] = useState(true);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [sharedBoard, setSharedBoard] = useState<Board | null>(null);
  const [pendingMovie, setPendingMovie] = useState<Movie | null>(null);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [showAddToBoard, setShowAddToBoard] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [shareTarget, setShareTarget] = useState<Board | null>(null);
  const [detailMovie, setDetailMovie] = useState<Movie | null>(null);

  // Fetch boards from Firestore
  useEffect(() => {
    async function fetchBoards() {
      if (!user?.uid) return;
      setBoardsLoading(true);
      try {
        console.log("Fetching boards for user:", user.uid);
        const results = await firestore.getUserBoards(user.uid);
        console.log("Fetched boards:", results.length);
        setBoards(results);
      } catch (e) {
        console.error("Failed to fetch boards:", e);
        toast.error("Failed to load your boards.");
      } finally {
        setBoardsLoading(false);
      }
    }
    fetchBoards();
  }, [user.uid]);

  // Handle shared board URL
  useEffect(() => {
    const shared = parseSharedBoard();
    if (shared) {
      setSharedBoard(shared);
      setView("shared-board");
      history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const loadMovies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const results = activeSearch
        ? await searchMovies(activeSearch)
        : await fetchCategory(category);
      setMovies(results);
    } catch (e: any) {
      setError(e.message || "Failed to load movies.");
    } finally {
      setLoading(false);
    }
  }, [activeSearch, category]);

  useEffect(() => { loadMovies(); }, [loadMovies]);

  function handleSearchSubmit() {
    const q = searchQuery.trim();
    setActiveSearch(q);
    if (q) setView("discover");
  }

  function handleSearchChange(q: string) {
    setSearchQuery(q);
    if (!q.trim()) setActiveSearch("");
  }

  function handleAddToBoard(movie: Movie) {
    setPendingMovie(movie);
    setShowAddToBoard(true);
  }

  async function handleSaveToBoard(boardId: string) {
    if (!pendingMovie) return;
    try {
      await firestore.addMovieToBoard(boardId, pendingMovie);
      setBoards((prev) => 
        prev.map((b) => 
          b.id === boardId 
            ? { ...b, movies: b.movies.some(m => m.imdbID === pendingMovie.imdbID) ? b.movies : [...b.movies, pendingMovie] } 
            : b
        )
      );
      toast.success("Added to board");
      setShowAddToBoard(false);
      setPendingMovie(null);
    } catch (e) {
      console.error("Failed to add movie to board:", e);
      toast.error("Failed to add movie. Check your permissions.");
    }
  }

  async function handleCreateBoard(name: string, description: string) {
    try {
      const initialMovies = pendingMovie ? [pendingMovie] : [];
      const newBoard = await firestore.createBoard(user.uid, name, description, initialMovies);
      
      setBoards((prev) => [newBoard, ...prev]);
      toast.success("Board created");
      setShowAddToBoard(false);
      setPendingMovie(null);
      setShowCreateBoard(false);
    } catch (e) {
      console.error("Failed to create board:", e);
      toast.error("Failed to create board. Check your permissions.");
    }
  }

  async function handleDeleteBoard(boardId: string) {
    if (!window.confirm("Are you sure you want to delete this board?")) return;
    try {
      await firestore.deleteBoard(boardId);
      setBoards((prev) => prev.filter((b) => b.id !== boardId));
      toast.success("Board deleted");
      if (selectedBoardId === boardId) {
        setSelectedBoardId(null);
        setView("boards");
      }
    } catch (e) {
      console.error("Failed to delete board:", e);
      toast.error("Failed to delete board. Check your permissions.");
    }
  }

  async function handleRemoveMovieFromBoard(imdbID: string) {
    if (!selectedBoardId) return;
    const board = boards.find(b => b.id === selectedBoardId);
    if (!board) return;
    const movie = board.movies.find(m => m.imdbID === imdbID);
    if (!movie) return;

    try {
      await firestore.removeMovieFromBoard(selectedBoardId, movie);
      setBoards((prev) => 
        prev.map((b) => 
          b.id === selectedBoardId 
            ? { ...b, movies: b.movies.filter((m) => m.imdbID !== imdbID) } 
            : b
        )
      );
      toast.success("Movie removed from board");
    } catch (e) {
      console.error("Failed to remove movie from board:", e);
      toast.error("Failed to remove movie. Check your permissions.");
    }
  }

  function handleViewChange(v: "discover" | "boards") {
    setView(v);
    setSearchQuery("");
    setActiveSearch("");
  }

  const selectedBoard = boards.find((b) => b.id === selectedBoardId) ?? null;

  return (
    <div style={{ backgroundColor: "#111111", minHeight: "100vh" }} className="flex flex-col">
      <Navbar
        view={view === "boards" || view === "board-detail" ? "boards" : "discover"}
        onViewChange={handleViewChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
        user={user}
        onLogout={onLogout}
      />

      <main className="flex-1 pt-14">
        {/* Shared board */}
        {view === "shared-board" && sharedBoard && (
          <BoardDetail
            board={sharedBoard}
            allBoards={boards}
            onBack={() => { setView("discover"); setSharedBoard(null); }}
            onShare={() => {}}
            onDelete={() => {}}
            onRemoveMovie={() => {}}
            onAddToBoard={handleAddToBoard}
            onMovieClick={setDetailMovie}
            isSharedView
          />
        )}

        {/* Board detail */}
        {view === "board-detail" && selectedBoard && (
          <BoardDetail
            board={selectedBoard}
            allBoards={boards}
            onBack={() => setView("boards")}
            onShare={() => { setShareTarget(selectedBoard); setShowShare(true); }}
            onDelete={() => handleDeleteBoard(selectedBoard.id)}
            onRemoveMovie={handleRemoveMovieFromBoard}
            onAddToBoard={handleAddToBoard}
            onMovieClick={setDetailMovie}
          />
        )}

        {/* Boards overview */}
        {view === "boards" && (
          <BoardsView
            boards={boards}
            onCreateBoard={() => { setPendingMovie(null); setShowCreateBoard(true); }}
            onSelectBoard={(b) => { setSelectedBoardId(b.id); setView("board-detail"); }}
            onDeleteBoard={handleDeleteBoard}
            onShareBoard={(b) => { setShareTarget(b); setShowShare(true); }}
            loading={boardsLoading}
          />
        )}

        {/* Discover */}
        {view === "discover" && (
          <div className="max-w-[1600px] mx-auto px-4 pb-12">
            {/* Category pills */}
            {!activeSearch && (
              <div className="flex items-center gap-2 py-4 overflow-x-auto">
                {CATEGORIES.map((c) => (
                  <CategoryPill
                    key={c.key}
                    label={c.label}
                    active={category === c.key}
                    onClick={() => setCategory(c.key)}
                  />
                ))}
              </div>
            )}

            {/* Search results header */}
            {activeSearch && (
              <div className="py-4">
                <p style={{ color: "#8a8573", fontSize: "14px" }}>
                  Results for{" "}
                  <span style={{ color: "#e4dfc8" }}>"{activeSearch}"</span>
                  {!loading && movies.length > 0 && (
                    <span> — {movies.length} found</span>
                  )}
                </p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="mt-2 mb-4 p-3 rounded-xl"
                style={{ backgroundColor: "rgba(180,50,50,0.1)", border: "1px solid rgba(180,50,50,0.25)" }}
              >
                <span style={{ color: "#c04040", fontSize: "13px" }}>⚠ {error}</span>
              </div>
            )}

            <MovieGrid
              movies={movies}
              boards={boards}
              onAddToBoard={handleAddToBoard}
              onMovieClick={setDetailMovie}
              loading={loading}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreateBoard && (
        <CreateBoardModal
          onClose={() => {
            setShowCreateBoard(false);
            if (pendingMovie) setShowAddToBoard(true);
            else setPendingMovie(null);
          }}
          onCreate={handleCreateBoard}
          pendingMovie={pendingMovie}
        />
      )}

      {showAddToBoard && pendingMovie && (
        <AddToBoardModal
          movie={pendingMovie}
          boards={boards}
          onClose={() => { setShowAddToBoard(false); setPendingMovie(null); }}
          onAddToBoard={handleSaveToBoard}
          onCreateBoard={() => { setShowAddToBoard(false); setShowCreateBoard(true); }}
        />
      )}

      {showShare && shareTarget && (
        <ShareModal
          board={shareTarget}
          onClose={() => { setShowShare(false); setShareTarget(null); }}
        />
      )}

      {detailMovie && (
        <MovieDetailModal
          movie={detailMovie}
          boards={boards}
          onClose={() => setDetailMovie(null)}
          onAddToBoard={(movie) => { setDetailMovie(null); handleAddToBoard(movie); }}
        />
      )}
    </div>
  );
}
