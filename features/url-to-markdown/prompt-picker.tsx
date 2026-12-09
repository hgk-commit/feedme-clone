"use client";

import type { RefObject } from "react";

import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** `preset` is the prompt text itself, "" for none, or "custom". */
export type PromptChoice = { preset: string; custom?: string };

// Base UI toggles cannot carry an empty-string value.
const NONE = "none";

const PRESETS = [
  { value: "", label: "없음" },
  { value: "요약해줘", label: "요약해줘" },
  { value: "한국어로 번역해줘", label: "한국어로 번역해줘" },
  { value: "쉽게 설명해줘", label: "쉽게 설명해줘" },
  { value: "custom", label: "직접 입력" },
];

export function PromptPicker({
  value,
  onChange,
  customRef,
}: {
  value: PromptChoice;
  onChange: (next: PromptChoice) => void;
  customRef: RefObject<HTMLInputElement | null>;
}) {
  const isCustom = value.preset === "custom";

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="min-w-14 text-[13px] text-muted-foreground">
          프롬프트
        </span>
        <ToggleGroup
          aria-label="프롬프트"
          variant="outline"
          size="sm"
          spacing={1.5}
          className="flex-wrap"
          value={[value.preset || NONE]}
          onValueChange={(next: string[]) => {
            // A single-choice group: ignore attempts to deselect the active item.
            if (next[0] === undefined) return;
            const preset = next[0] === NONE ? "" : next[0];
            onChange({ preset });
            if (preset === "custom") {
              requestAnimationFrame(() => customRef.current?.focus());
            }
          }}
        >
          {PRESETS.map((p) => (
            <ToggleGroupItem
              key={p.value || NONE}
              value={p.value || NONE}
              className="rounded-full bg-background px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {p.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {isCustom && (
        <div className="flex items-center gap-2">
          <span className="hidden min-w-14 sm:block" />
          <Input
            ref={customRef}
            value={value.custom ?? ""}
            onChange={(e) => onChange({ preset: "custom", custom: e.target.value })}
            placeholder="예: 핵심 주장 세 가지를 표로 정리해줘"
            aria-label="직접 입력한 프롬프트"
            className="flex-1 bg-background"
          />
        </div>
      )}
    </>
  );
}
