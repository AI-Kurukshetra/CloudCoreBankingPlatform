import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { ProfileCard } from "@/components/profile/profile-card";

export default async function ProfilePage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <ProfileCard
          user={{
            id: "demo-user",
            name: "Ava Nguyen",
            email: "demo@cloudcore.demo",
            created_at: "2026-03-14",
            avatar_url: null,
          }}
        />
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    redirect("/login");
  }

  const name =
    data.user.user_metadata?.name ||
    data.user.user_metadata?.full_name ||
    data.user.email?.split("@")[0] ||
    "User";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="View and update your account details."
      />
      <div className="flex justify-center">
        <ProfileCard
          user={{
            id: data.user.id,
            name,
            email: data.user.email ?? "",
            created_at: new Date(data.user.created_at).toLocaleDateString(),
            avatar_url: (data.user.user_metadata?.avatar_url as string | null) ?? null,
          }}
        />
      </div>
    </div>
  );
}
