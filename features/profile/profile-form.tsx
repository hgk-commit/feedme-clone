"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { updateDisplayName, type UpdateProfileState } from "./actions";
import type { Profile } from "./server";

const initialState: UpdateProfileState = { status: "idle" };

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("ko-KR");
}

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" value={profile.email ?? ""} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display_name">표시 이름</Label>
        <Input
          id="display_name"
          name="display_name"
          defaultValue={profile.display_name ?? ""}
          maxLength={50}
        />
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <dt>가입한 시각</dt>
        <dd data-testid="created-at">{formatTime(profile.created_at)}</dd>
        <dt>마지막 수정</dt>
        <dd data-testid="updated-at">{formatTime(profile.updated_at)}</dd>
      </dl>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      {state.status === "saved" && !isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          저장했습니다.
        </p>
      )}
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "저장 중..." : "저장"}
      </Button>
    </form>
  );
}
