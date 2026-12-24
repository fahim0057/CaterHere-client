"use client";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const { name, email, password, image, phone } = Object.fromEntries(new FormData(e.target));

    if (isRegister && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
      return toast.error("Password needs 8+ characters with a letter and a number");
    }

    setLoading(true);
    const { error } = isRegister
      ? await authClient.signUp.email({ name, email, password, phone, image: image || undefined })
      : await authClient.signIn.email({ email, password });
    setLoading(false);

    if (error) return toast.error(error.message || "Something went wrong");
    toast.success(isRegister ? "Account created" : "Welcome back");
    window.location.href = "/";
  }

  async function handleGoogle() {
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    if (error) toast.error(error.message || "Google login failed");
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md bg-base-200 shadow">
        <form onSubmit={handleSubmit} className="card-body gap-3">
          <h1 className="card-title text-2xl">{isRegister ? "Create your account" : "Log in to CaterHere"}</h1>
          {isRegister && <input name="name" required placeholder="Full name" className="input w-full" />}
          <input name="email" type="email" required placeholder="Email" className="input w-full" />
          <input name="password" type="password" required placeholder="Password" className="input w-full" />
          {isRegister && (
            <>
              <input name="phone" type="tel" required placeholder="Phone number" className="input w-full" />
              <input name="image" type="url" placeholder="Profile image URL (optional)" className="input w-full" />
            </>
          )}
          <button disabled={loading} className="btn btn-primary">
            {loading ? <span className="loading loading-spinner" /> : isRegister ? "Register" : "Log in"}
          </button>
          <button type="button" onClick={handleGoogle} className="btn btn-outline">
            Continue with Google
          </button>
          <Link href={isRegister ? "/login" : "/register"} className="link text-center">
            {isRegister ? "Already have an account? Log in" : "New here? Register"}
          </Link>
        </form>
      </div>
    </main>
  );
}