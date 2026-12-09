import { createClient } from "@/lib/supabase/server";

export type Profile = {
  email: string | null;
  display_name: string | null;
  created_at: string;
  updated_at: string;
};

/** The signed-in user's own profile. RLS limits the query to the owner's row. */
export async function getOwnProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("email, display_name, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
