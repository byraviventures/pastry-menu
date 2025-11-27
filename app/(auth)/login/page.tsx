"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { signIn, useSession } from "next-auth/react";  // ⬅️ add useSession

// --- Your Firebase config (keep your values) ---
const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    "AIzaSyAblvdRrLQws0bnXZIp1Jyv0e6A_7evBPA",
  authDomain: "pastry-menu-37666.firebaseapp.com",
  projectId: "pastry-menu-37666",
  storageBucket: "pastry-menu-37666.firebasestorage.app",
  messagingSenderId: "1055852640516",
  appId: "1:1055852640516:web:463b8467c3992348c07851",
  measurementId: "G-R68K20KW1K",
};

if (!getApps().length) initializeApp(firebaseConfig);
const auth = getAuth();

export default function LoginPage() {
  const router = useRouter();

  // ✅ 1. Get NextAuth session
  const { data: session, status } = useSession();

  // ✅ 2. If logged in already, redirect away from /login
  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/"); // or "/foh" if you prefer
    }
  }, [status, router]);

  // ✅ 3. While session is loading, show a small loader instead of the form
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-gray-600">Checking your session…</p>
      </div>
    );
  }

  // ✅ 4. If session is authenticated, don’t render the login UI (we're redirecting)
  if (status === "authenticated") {
    return null;
  }

  // --- your existing state + logic ---
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(
    () => email.trim().length > 3 && pwd.length >= 6,
    [email, pwd]
  );

  const handleSubmit = async () => {
    setError("");
    if (!canSubmit) return;

    setLoading(true);
    try {
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email.trim(), pwd);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), pwd);
      }

      const cleanedEmail = email.trim();

      document.cookie = `userAuth=1; path=/; max-age=${60 * 60 * 24 * 7}`;
      document.cookie = `userEmail=${encodeURIComponent(
        cleanedEmail
      )}; path=/; max-age=${60 * 60 * 24 * 7}`;

      localStorage.setItem("userEmail", cleanedEmail);

      router.replace("/");
    } catch (e: any) {
      setError(e?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    signIn("google", {
      callbackUrl: "/", // change to "/foh" if you want
    });
  };

  const handleApple = () => {
    signIn("apple", {
      callbackUrl: "/", // change to "/foh" if you want
    });
  };

  const resetPassword = async () => {
    setError("");
    if (!email) return setError("Enter your email first");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setError("Password reset link sent to your email.");
    } catch (e: any) {
      setError(e?.message || "Could not send reset email");
    }
  };

  // --- UI (unchanged) ---
  return (
    <div className="relative min-h-screen">
      {/* Background image + blur + Brulée tint */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/bg"
          onError={(e) => {
            (e.currentTarget.parentElement as HTMLElement).style.background =
              "#f3e7e9";
            e.currentTarget.style.display = "none";
          }}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      {/* Centered card */}
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/40 bg-[#F5F2F0] shadow-xl p-8">
          {/* Brand header */}
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/Logo.png"
              alt="Logo"
              className="h-16 w-16 rounded-xl object-cover border border-black/10"
            />
            <div>
              <div className="text-lg font-semibold text-[#121146]">
                Brulée – Patisserie &amp; Boulangerie
              </div>
              <div className="text-xs text-gray-600">
                Order direct &amp; save fees
              </div>
            </div>
          </div>

          <h1 className="text-xl font-semibold mb-1 text-[#121146]">
            {mode === "signin" ? "Welcome back" : "Create an account"}
          </h1>
          <p className="text-sm text-gray-600 mb-5">
            {mode === "signin"
              ? "Sign in with your email and password."
              : "Sign up to start ordering."}
          </p>

          {/* Email / password block */}
          <div className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-[#121146] rounded-xl border border-[#121146] bg-white/70"
            />
            <input
              type="password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="w-full px-3 py-2 text-[#121146] rounded-xl border border-[#121146] bg-white/70"
            />

            {error && <div className="text-[#121146] text-sm">{error}</div>}

            <button
              onClick={handleSubmit}
              disabled={!canSubmit || loading}
              className="w-full py-2 rounded-xl bg-[#121146] text-[#D9D9DE] hover:opacity-95 disabled:opacity-60"
            >
              {loading
                ? mode === "signin"
                  ? "Signing in…"
                  : "Creating account…"
                : mode === "signin"
                ? "Sign in"
                : "Sign up"}
            </button>

            <div className="flex items-center justify-between text-sm">
              <button
                onClick={() =>
                  setMode(mode === "signin" ? "signup" : "signin")
                }
                className="underline text-[#121146]"
              >
                {mode === "signin"
                  ? "Create account"
                  : "Have an account? Sign in"}
              </button>
              <button
                onClick={resetPassword}
                className="underline text-[#121146]"
              >
                Forgot password?
              </button>
            </div>
          </div>

          {/* Divider */}
          <div className="mt-6 mb-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#F5F2F0] px-2 text-gray-500">
                  or continue with
                </span>
              </div>
            </div>
          </div>

          {/* Social login buttons */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-100 text-sm text-gray-800"
            >
              <img src="/icons/google.svg" alt="" className="w-4 h-4" />
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={handleApple}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-black bg-black text-sm text-white hover:bg-[#111]"
            >
              <img src="/icons/apple.svg" alt="" className="w-4 h-4 invert" />
              <span>Continue with Apple</span>
            </button>
          </div>

          <div className="mt-6 text-[11px] text-gray-600 text-center">
            By continuing, you agree to our Terms &amp; Privacy Policy.
          </div>
        </div>
      </div>
    </div>
  );
}
