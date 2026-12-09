import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getOwnProfile, ProfileForm } from "@/features/profile";
import { getCurrentClaims } from "@/lib/supabase/server";

export default async function SettingsPage() {
  // proxy.ts redirects signed-out visitors too; this is the authoritative server check.
  const claims = await getCurrentClaims();
  if (!claims) redirect("/auth/login?next=/settings");

  const profile = await getOwnProfile(claims.sub);

  return (
    <main className="mx-auto w-full max-w-190 px-4 pt-5 pb-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-medium">설정</CardTitle>
          <CardDescription>내 프로필을 확인하고 표시 이름을 바꿀 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          {profile ? (
            <ProfileForm profile={profile} />
          ) : (
            <p className="text-sm text-muted-foreground">프로필을 찾지 못했습니다.</p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
