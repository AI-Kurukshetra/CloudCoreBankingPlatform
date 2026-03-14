"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Bell, ChevronDown, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SidebarContent } from "@/components/layout/sidebar";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type UserProfile = {
  name?: string;
  email?: string;
  avatar_url?: string | null;
};

export function TopNav() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;

    const applyUser = (incomingUser: {
      email?: string | null;
      user_metadata?: Record<string, unknown> | null;
    } | null) => {
      if (!mounted) return;
      if (!incomingUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const email = incomingUser.email ?? "";
      const emailPrefix = email.split("@")[0];
      const metadata = incomingUser.user_metadata ?? {};
      const nameFromMetadata =
        (metadata as { name?: string; full_name?: string }).name ??
        (metadata as { name?: string; full_name?: string }).full_name;
      const avatar =
        (metadata as { avatar_url?: string | null }).avatar_url ?? null;

      setUser({
        name: nameFromMetadata || emailPrefix || "User",
        email,
        avatar_url: avatar,
      });
      setLoading(false);
    };

    const loadUser = async () => {
      if (!isSupabaseConfigured) {
        if (mounted) {
          setUser({
            name: "Ava Nguyen",
            email: "demo@cloudcore.demo",
            avatar_url: null,
          });
          setLoading(false);
        }
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.getUser();
      if (!mounted) return;

      if (error || !data?.user) {
        setUser(null);
        setLoading(false);
        return;
      }

      applyUser(data.user);
    };

    loadUser();

    if (isSupabaseConfigured) {
      const supabase = createSupabaseBrowserClient();
      const { data: subscription } = supabase.auth.onAuthStateChange(
        (event, session) => {
          if (event === "SIGNED_OUT") {
            applyUser(null);
            return;
          }
          applyUser(session?.user ?? null);
        }
      );

      return () => {
        mounted = false;
        subscription?.subscription?.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const displayName = useMemo(() => {
    if (loading) return "Loading...";
    return user?.name ?? "User";
  }, [loading, user]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      if (!isSupabaseConfigured) {
        router.push("/login");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/login");
    } finally {
      setIsLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" className="lg:hidden" />}
          >
            <Menu className="h-5 w-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Core Banking Platform
          </p>
          <p className="text-base font-semibold text-slate-900">Operations Hub</p>
        </div>
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <Input
          placeholder="Search customers, accounts, transactions"
          className="w-80"
        />
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
        </Button>
        <Badge variant="secondary" className="hidden md:inline-flex">
          Live Demo
        </Badge>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-sm transition hover:bg-slate-50"
            onClick={() => setOpen((prev) => !prev)}
          >
            <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user?.name ?? "User"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserCircle2 className="h-4 w-4 text-slate-500" />
              )}
            </span>
            {displayName}
            <ChevronDown className="h-4 w-4" />
          </button>
          {open ? (
            <div className="absolute right-0 mt-2 w-56 rounded-md border border-slate-200 bg-white shadow-lg">
              <div className="px-3 py-2">
                <p className="text-sm font-medium text-slate-900">{displayName}</p>
                {user?.email ? (
                  <p className="text-xs text-slate-500">{user.email}</p>
                ) : null}
              </div>
              <div className="h-px bg-slate-100" />
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setOpen(false);
                  router.push("/profile");
                }}
              >
                Profile
              </button>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setOpen(false);
                  router.push("/settings");
                }}
              >
                Settings
              </button>
              <div className="h-px bg-slate-100" />
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setOpen(false);
                  setLogoutOpen(true);
                }}
              >
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Logout</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            You are about to sign out of your account. Do you want to continue?
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setLogoutOpen(false)}
              disabled={isLoggingOut}
            >
              Cancel
            </Button>
            <Button onClick={handleLogout} disabled={isLoggingOut}>
              {isLoggingOut ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
