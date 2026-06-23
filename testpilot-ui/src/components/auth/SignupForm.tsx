"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Lock, Sparkles } from "lucide-react";
import { signup, googleLogin } from "@/lib/auth";

export function SignupForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);

      await signup(name, email, password);

      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);

      await googleLogin();

      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="glass-strong rounded-3xl p-8 shadow-elegant border border-white/10">
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-primary flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-center">Create Account</h1>

        <p className="text-center text-muted-foreground mt-2 mb-6">Start using TestPilot AI</p>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full h-12 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition disabled:opacity-50"
        >
          Continue with Google
        </button>

        <div className="my-6 text-center text-sm text-muted-foreground">OR</div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <User className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />

            <input
              type="text"
              placeholder="Full Name"
              className="w-full h-12 pl-11 rounded-xl bg-secondary border border-border"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />

            <input
              type="email"
              placeholder="Email"
              className="w-full h-12 pl-11 rounded-xl bg-secondary border border-border"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />

            <input
              type="password"
              placeholder="Password"
              className="w-full h-12 pl-11 rounded-xl bg-secondary border border-border"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-gradient-primary text-white font-semibold disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/login" className="text-primary font-medium">
            Already have an account?
          </Link>
        </div>
      </div>
    </div>
  );
}
