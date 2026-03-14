import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SignupForm } from "@/components/auth/signup-form";

export default async function SignupPage() {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getSession();

    if (data.session) {
      redirect("/dashboard");
    }
  }

  return <SignupForm />;
}
