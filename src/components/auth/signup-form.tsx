"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getBaseUrl } from "@/lib/utils/url";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SignupForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignup = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    if (!isSupabaseConfigured) {
      router.push("/dashboard");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  const handleGoogle = async () => {
    if (!isSupabaseConfigured) {
      router.push("/dashboard");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${getBaseUrl()}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Account</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form className="space-y-4" onSubmit={handleSignup}>
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </Button>
        </form>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="h-px w-full bg-slate-200" />
          OR
          <span className="h-px w-full bg-slate-200" />
        </div>
        <Button variant="outline" className="w-full gap-2" onClick={handleGoogle}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
  <path
    d="M23.49 12.27c0-.86-.08-1.72-.23-2.55H12v4.83h6.45a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.1 3.56-5.19 3.56-8.91Z"
    fill="#4285F4"
  />
  <path
    d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.01c-1.08.73-2.47 1.16-4.07 1.16-3.12 0-5.77-2.11-6.71-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
    fill="#34A853"
  />
  <path
    d="M5.29 14.3A7.23 7.23 0 0 1 4.9 12c0-.79.14-1.56.39-2.3V6.59H1.29A12 12 0 0 0 0 12c0 1.95.47 3.78 1.29 5.41l4-3.11Z"
    fill="#FBBC05"
  />
  <path
    d="M12 4.75c1.76 0 3.35.6 4.6 1.79l3.45-3.45C17.96 1.14 15.24 0 12 0 7.31 0 3.27 2.69 1.29 6.59l4 3.11C6.23 6.86 8.88 4.75 12 4.75Z"
    fill="#EA4335"
  />
</svg>
          Sign up with Google
        </Button>
        <p className="text-center text-xs text-slate-500">
          Already have an account?{" "}
          <a className="font-medium text-slate-900" href="/login">
            Login
          </a>
        </p>
      </CardContent>
    </Card>
  );
}
