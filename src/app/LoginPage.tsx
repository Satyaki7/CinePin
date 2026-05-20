import { LoginForm } from "./components/login-components/LoginForm";
import { PosterCarousel } from "./components/login-components/PosterCarousel";
import type { AuthUser } from "./components/login-components/LoginForm";

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "#111111" }}
    >
      {/* Left panel — login form */}
      <div
        className="flex flex-col w-full md:w-[420px] lg:w-[460px] shrink-0 overflow-y-auto"
        style={{ backgroundColor: "#111111", borderRight: "1px solid rgba(200,162,39,0.12)" }}
      >
        <LoginForm onSuccess={onLogin} />
      </div>

      {/* Right panel — movie poster carousel (hidden on small screens) */}
      <div className="hidden md:flex flex-1 relative">
        <PosterCarousel />
      </div>
    </div>
  );
}
