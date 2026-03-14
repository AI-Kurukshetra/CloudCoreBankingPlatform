"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type SettingsPreferences = {
  email_notifications: boolean;
  sms_notifications: boolean;
  mfa_enabled: boolean;
  session_timeouts: boolean;
};

type SettingsFormProps = {
  initialPreferences: SettingsPreferences;
};

export function SettingsForm({ initialPreferences }: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [preferences, setPreferences] = useState<SettingsPreferences>(
    initialPreferences
  );

  const handleSave = () => {
    if (!isSupabaseConfigured) {
      toast.success("Settings saved (demo)");
      return;
    }

    startTransition(async () => {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({
        data: {
          preferences,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Settings saved");
      router.refresh();
    });
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="email">Email alerts</Label>
            <Switch
              id="email"
              checked={preferences.email_notifications}
              onCheckedChange={(value) =>
                setPreferences((prev) => ({
                  ...prev,
                  email_notifications: value,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="sms">SMS alerts</Label>
            <Switch
              id="sms"
              checked={preferences.sms_notifications}
              onCheckedChange={(value) =>
                setPreferences((prev) => ({
                  ...prev,
                  sms_notifications: value,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="mfa">Multi-factor authentication</Label>
            <Switch
              id="mfa"
              checked={preferences.mfa_enabled}
              onCheckedChange={(value) =>
                setPreferences((prev) => ({
                  ...prev,
                  mfa_enabled: value,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="sessions">Session timeouts</Label>
            <Switch
              id="sessions"
              checked={preferences.session_timeouts}
              onCheckedChange={(value) =>
                setPreferences((prev) => ({
                  ...prev,
                  session_timeouts: value,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>
      <div className="md:col-span-2 flex justify-end">
        <Button onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
