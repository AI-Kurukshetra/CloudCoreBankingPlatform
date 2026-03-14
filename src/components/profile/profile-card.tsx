"use client";

import { ChangeEvent, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserCircle2, UploadCloud, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const avatarPathFor = (userId: string) => `${userId}/profile.png`;

type ProfileCardProps = {
  user: {
    id: string;
    name: string;
    email: string;
    created_at: string;
    avatar_url?: string | null;
  };
};

export function ProfileCard({ user }: ProfileCardProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user.avatar_url ?? null
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const initials = useMemo(() => {
    return user.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }, [user.name]);

  const handleSave = () => {
    if (!isSupabaseConfigured) {
      toast.success("Profile updated (demo)");
      setIsEditing(false);
      return;
    }

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({
        data: { name },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Profile updated");
      setIsEditing(false);
      router.refresh();
    });
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      router.push("/login");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    if (!isSupabaseConfigured) {
      toast.success("Profile photo updated (demo)");
      return;
    }

    setIsUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const filePath = avatarPathFor(user.id);

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true, contentType: file.type });

      if (uploadError) {
        toast.error(uploadError.message);
        return;
      }

      const { data: publicUrl } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const url = publicUrl.publicUrl;

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: url },
      });

      if (updateError) {
        toast.error(updateError.message);
        return;
      }

      setAvatarUrl(url);
      toast.success("Profile photo updated");
      router.refresh();
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleRemove = async () => {
    if (!isSupabaseConfigured) {
      setAvatarUrl(null);
      toast.success("Profile photo removed (demo)");
      return;
    }

    setIsRemoving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const filePath = avatarPathFor(user.id);

      const { error: removeError } = await supabase.storage
        .from("avatars")
        .remove([filePath]);

      if (removeError) {
        toast.error(removeError.message);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: null },
      });

      if (updateError) {
        toast.error(updateError.message);
        return;
      }

      setAvatarUrl(null);
      toast.success("Profile photo removed");
      router.refresh();
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <Card className="w-full max-w-xl">
      <CardHeader className="flex flex-row items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-slate-500">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-lg font-semibold text-slate-500">
              {initials || <UserCircle2 className="h-8 w-8" />}
            </span>
          )}
        </div>
        <div>
          <CardTitle>Profile</CardTitle>
          <p className="text-sm text-slate-500">Manage your profile details</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Label className="text-sm text-slate-500">Profile picture</Label>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" disabled={isUploading}>
              <label className="cursor-pointer">
                <UploadCloud className="mr-2 h-4 w-4" />
                {isUploading ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={handleUpload}
                />
              </label>
            </Button>
            <Button
              variant="outline"
              onClick={handleRemove}
              disabled={isRemoving || !avatarUrl}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {isRemoving ? "Removing..." : "Remove Photo"}
            </Button>
          </div>
        </div>

        <div className="grid gap-2">
          <Label>Name</Label>
          {isEditing ? (
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          ) : (
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label>Email</Label>
          <p className="text-sm text-slate-600">{user.email}</p>
        </div>
        <div className="grid gap-2">
          <Label>User ID</Label>
          <p className="text-sm text-slate-600">{user.id}</p>
        </div>
        <div className="grid gap-2">
          <Label>Joined</Label>
          <p className="text-sm text-slate-600">{user.created_at}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <>
              <Button onClick={handleSave} disabled={isPending}>
                {isPending ? "Saving..." : "Save"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setName(user.name);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
          )}
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
