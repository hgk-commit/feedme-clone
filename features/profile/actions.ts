"use server";

import { refresh } from "next/cache";

import { createClient, getCurrentClaims } from "@/lib/supabase/server";

export type UpdateProfileState = { status: "idle" | "saved" | "error"; message?: string };

export async function updateDisplayName(
  _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const claims = await getCurrentClaims();
  if (!claims) return { status: "error", message: "로그인이 필요합니다." };

  const raw = formData.get("display_name");
  const displayName = typeof raw === "string" ? raw.trim() : "";

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName || null })
    .eq("id", claims.sub);
  if (error) return { status: "error", message: error.message };

  refresh();
  return { status: "saved" };
}
