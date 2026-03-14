import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SettingsForm } from "@/components/settings/settings-form";

const defaultPreferences = {
  email_notifications: true,
  sms_notifications: false,
  mfa_enabled: false,
  session_timeouts: true,
};

export default async function SettingsPage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Settings"
          description="Manage notifications and security preferences."
        />
        <SettingsForm initialPreferences={defaultPreferences} />
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    redirect("/login");
  }

  const preferences = {
    ...defaultPreferences,
    ...(data.user.user_metadata?.preferences ?? {}),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage notifications and security preferences."
      />
      <SettingsForm initialPreferences={preferences} />
    </div>
  );
}
