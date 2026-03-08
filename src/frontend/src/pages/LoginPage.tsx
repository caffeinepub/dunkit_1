import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
import { hashPassword } from "../crypto";
import { getUsers, setSession } from "../storage";

interface Props {
  onLogin: (userId: string) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const hash = await hashPassword(password);
      const users = getUsers();
      const user = users.find(
        (u) =>
          u.username.toLowerCase() === username.toLowerCase() &&
          u.passwordHash === hash,
      );

      if (!user) {
        setError("Invalid username or password");
        toast.error("Invalid credentials");
        return;
      }

      setSession(user.id);
      toast.success(`Welcome back, ${user.username}!`);
      onLogin(user.id);
    } catch {
      setError("An error occurred. Please try again.");
      toast.error("Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-cyan-100 p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-primary/8 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary shadow-xl shadow-primary/30 mb-4">
            <MessageCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="font-display text-4xl font-black text-primary tracking-tight">
            DunkiT
          </h1>
          <p className="text-muted-foreground text-sm mt-1 font-body">
            Private. Encrypted. Just the two of you.
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-primary/10 p-8 border border-border">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="font-display font-semibold text-foreground/80 text-xs uppercase tracking-wide"
              >
                Username
              </Label>
              <Input
                id="username"
                data-ocid="login.username.input"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                required
                className="h-12 rounded-xl border-border/60 focus:ring-primary focus:border-primary bg-background/50 font-body"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="font-display font-semibold text-foreground/80 text-xs uppercase tracking-wide"
              >
                Password
              </Label>
              <Input
                id="password"
                data-ocid="login.password.input"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                className="h-12 rounded-xl border-border/60 focus:ring-primary focus:border-primary bg-background/50 font-body"
              />
            </div>

            {error && (
              <div
                data-ocid="login.error_state"
                className="flex items-center gap-2 text-destructive text-sm bg-destructive/5 px-3 py-2 rounded-lg border border-destructive/20"
              >
                <Lock className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              data-ocid="login.submit_button"
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-display font-bold text-base shadow-lg shadow-primary/20 transition-all duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-border/50 text-center">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Lock className="w-3 h-3" />
              <span>
                End-to-end encrypted • Messages auto-delete after 7 days
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
