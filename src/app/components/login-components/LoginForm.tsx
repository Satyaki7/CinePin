import { useState } from "react";
import { Eye, EyeOff, Film, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { auth, googleProvider } from "../../firebase";

export interface AuthUser {
  name: string | null;
  email: string | null;
  uid: string;
  photoURL?: string | null;
}

interface LoginFormProps {
  onSuccess: (user: AuthUser) => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function reset() {
    setError("");
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      if (tab === "signup") {
        if (!name.trim()) { throw new Error("Please enter your name."); }
        if (password.length < 6) { throw new Error("Password must be at least 6 characters."); }
        if (password !== confirmPassword) { throw new Error("Passwords do not match."); }
        
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(userCredential.user, { displayName: name.trim() });
        
        onSuccess({
          name: userCredential.user.displayName,
          email: userCredential.user.email,
          uid: userCredential.user.uid,
          photoURL: userCredential.user.photoURL,
        });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        onSuccess({
          name: userCredential.user.displayName,
          email: userCredential.user.email,
          uid: userCredential.user.uid,
          photoURL: userCredential.user.photoURL,
        });
      }
    } catch (err: any) {
      let message = err.message;
      if (err.code === "auth/email-already-in-use") message = "An account with this email already exists.";
      if (err.code === "auth/invalid-credential") message = "Invalid email or password.";
      if (err.code === "auth/weak-password") message = "Password is too weak.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    backgroundColor: "#1e1e1e",
    border: "1px solid rgba(200,162,39,0.18)",
    color: "#e4dfc8",
    outline: "none",
    borderRadius: "12px",
    fontSize: "14px",
    width: "100%",
    padding: "11px 40px 11px 40px",
  };

  return (
    <div className="flex flex-col h-full justify-center px-8 py-10 max-w-sm w-full mx-auto">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-8">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: "#c8a227" }}
        >
          <Film size={18} style={{ color: "#111111" }} />
        </div>
        <span style={{ color: "#c8a227", fontSize: "20px", letterSpacing: "-0.02em" }}>
          CinePin
        </span>
      </div>

      {/* Heading */}
      <div className="mb-6">
        <h1 style={{ color: "#e4dfc8", lineHeight: 1.2 }}>
          {tab === "signin" ? "Welcome back" : "Join CinePin"}
        </h1>
        <p style={{ color: "#8a8573", fontSize: "14px" }} className="mt-1">
          {tab === "signin"
            ? "Sign in to your boards and saved movies."
            : "Create an account to start saving movies."}
        </p>
      </div>

      {/* Tabs */}
      <div
        className="flex rounded-xl p-1 mb-6"
        style={{ backgroundColor: "#1a1a1a", border: "1px solid rgba(200,162,39,0.12)" }}
      >
        {(["signin", "signup"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); reset(); }}
            className="flex-1 py-2 rounded-lg transition-all"
            style={{
              backgroundColor: tab === t ? "#c8a227" : "transparent",
              color: tab === t ? "#111111" : "#8a8573",
              fontSize: "14px",
            }}
          >
            {t === "signin" ? "Sign In" : "Sign Up"}
          </button>
        ))}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        {tab === "signup" && (
          <div className="relative">
            <User
              size={15}
              style={{ color: "#8a8573", position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
              className="placeholder:text-[#8a8573]"
              autoComplete="name"
            />
          </div>
        )}

        <div className="relative">
          <Mail
            size={15}
            style={{ color: "#8a8573", position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)" }}
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            className="placeholder:text-[#8a8573]"
            autoComplete="email"
          />
        </div>

        <div className="relative">
          <Lock
            size={15}
            style={{ color: "#8a8573", position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)" }}
          />
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            className="placeholder:text-[#8a8573]"
            autoComplete={tab === "signin" ? "current-password" : "new-password"}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{ position: "absolute", right: "13px", top: "50%", transform: "translateY(-50%)", color: "#8a8573" }}
            className="hover:text-[#e4dfc8] transition-colors"
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        {tab === "signup" && (
          <div className="relative">
            <Lock
              size={15}
              style={{ color: "#8a8573", position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={inputStyle}
              className="placeholder:text-[#8a8573]"
              autoComplete="new-password"
            />
          </div>
        )}

        {tab === "signin" && (
          <div className="flex justify-end">
            <button
              type="button"
              style={{ color: "#c8a227", fontSize: "12px" }}
              className="hover:opacity-80 transition-opacity"
            >
              Forgot password?
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="px-3 py-2 rounded-xl"
            style={{ backgroundColor: "rgba(180,50,50,0.12)", border: "1px solid rgba(180,50,50,0.25)" }}
          >
            <p style={{ color: "#e05050", fontSize: "13px" }}>{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 py-3 rounded-xl transition-opacity hover:opacity-90 disabled:opacity-60 mt-1"
          style={{ backgroundColor: "#c8a227", color: "#111111" }}
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              {tab === "signin" ? "Sign In" : "Create Account"}
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px" style={{ backgroundColor: "rgba(200,162,39,0.12)" }} />
        <span style={{ color: "#8a8573", fontSize: "12px" }}>or continue with</span>
        <div className="flex-1 h-px" style={{ backgroundColor: "rgba(200,162,39,0.12)" }} />
      </div>

      {/* Google login */}
      <GoogleButton onSuccess={onSuccess} />

      <p style={{ color: "#8a8573", fontSize: "12px", textAlign: "center" }} className="mt-6">
        {tab === "signin" ? "Don't have an account? " : "Already have an account? "}
        <button
          onClick={() => { setTab(tab === "signin" ? "signup" : "signin"); reset(); }}
          style={{ color: "#c8a227" }}
          className="hover:opacity-80 transition-opacity"
        >
          {tab === "signin" ? "Sign up" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

// ── Google Button ────────────────────────────────────────────────────────────

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  );
}

function GoogleButton({ onSuccess }: { onSuccess: (user: AuthUser) => void }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onSuccess({
        name: result.user.displayName,
        email: result.user.email,
        uid: result.user.uid,
        photoURL: result.user.photoURL,
      });
    } catch (err: any) {
      console.error("Google login error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 py-3 rounded-xl transition-all disabled:opacity-70"
      style={{
        backgroundColor: "#ffffff",
        border: "1px solid #dadce0",
        color: "#3c4043",
        fontSize: "14px",
        fontFamily: "'Inter', system-ui, sans-serif",
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 6px rgba(0,0,0,0.2)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" style={{ color: "#3c4043" }} />
      ) : (
        <GoogleIcon />
      )}
      <span style={{ fontWeight: 500 }}>
        {loading ? "Signing in…" : "Continue with Google"}
      </span>
    </button>
  );
}
