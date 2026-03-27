import { useState, type FormEvent } from "react";
import { Lock, Shield, User, Mail, KeyRound, LogIn } from "lucide-react";
import { motion } from "motion/react";

type AuthMode = "login" | "signup";

interface AuthPanelProps {
  isLoading: boolean;
  error: string | null;
  onLogin: (payload: { email: string; password: string }) => Promise<void>;
  onSignup: (payload: { username: string; email: string; password: string }) => Promise<void>;
}

export default function AuthPanel({ isLoading, error, onLogin, onSignup }: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (mode === "login") {
      await onLogin({ email: email.trim(), password });
      return;
    }

    await onSignup({ username: username.trim(), email: email.trim(), password });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md bg-black/70 border border-[#00ff9f]/30 rounded-lg p-6 backdrop-blur-md"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="bg-[#00ff9f]/10 border border-[#00ff9f]/30 p-2 rounded">
          <Shield className="text-[#00ff9f]" size={20} />
        </div>
        <div>
          <h2 className="text-xl font-mono font-bold uppercase tracking-tight text-white">
            {mode === "login" ? "Agent Login" : "Agent Signup"}
          </h2>
          <p className="text-[11px] font-mono text-[#00ff9f]/60 uppercase tracking-widest">
            Secure Access Portal
          </p>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "signup" && (
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/60" size={16} />
            <input
              type="text"
              className="w-full bg-black border border-[#00ff9f]/30 p-3 pl-10 font-mono text-sm text-[#00ff9f] placeholder:text-[#00ff9f]/25 focus:outline-none focus:border-[#00ff9f]"
              placeholder="USERNAME"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              minLength={3}
              required
            />
          </div>
        )}

        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/60" size={16} />
          <input
            type="email"
            className="w-full bg-black border border-[#00ff9f]/30 p-3 pl-10 font-mono text-sm text-[#00ff9f] placeholder:text-[#00ff9f]/25 focus:outline-none focus:border-[#00ff9f]"
            placeholder="EMAIL"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="relative">
          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-[#00ff9f]/60" size={16} />
          <input
            type="password"
            className="w-full bg-black border border-[#00ff9f]/30 p-3 pl-10 font-mono text-sm text-[#00ff9f] placeholder:text-[#00ff9f]/25 focus:outline-none focus:border-[#00ff9f]"
            placeholder="PASSWORD"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
        </div>

        {error && (
          <p className="text-xs font-mono text-red-400 border border-red-500/30 bg-red-500/10 p-3 rounded">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-[#00ff9f]/10 border border-[#00ff9f] text-[#00ff9f] py-3 font-mono text-sm font-bold uppercase tracking-wider hover:bg-[#00ff9f] hover:text-black transition-all disabled:opacity-60"
        >
          {isLoading ? <Lock size={16} /> : <LogIn size={16} />}
          {isLoading ? "Processing..." : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => setMode((prev) => (prev === "login" ? "signup" : "login"))}
        className="mt-4 text-xs font-mono text-[#00ff9f]/70 hover:text-[#00ff9f]"
      >
        {mode === "login"
          ? "No account? Switch to signup"
          : "Already have an account? Switch to login"}
      </button>
    </motion.div>
  );
}
