"use client";

import { useRef, useState } from "react";
import {
  CircleAlertIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  type ExtractResult,
  type ExtractedDocument,
  type LlmService,
  llmTarget,
  toFileName,
  toLlmText,
  toMarkdown,
} from "./document";
import { DocumentHeader } from "./document-header";
import { MarkdownView } from "./markdown-view";
import { PromptPicker, type PromptChoice } from "./prompt-picker";

const EXAMPLES = [
  { url: "https://react.dev/learn", label: "react.dev/learn" },
  {
    url: "https://paulgraham.com/greatwork.html",
    label: "paulgraham.com/greatwork",
  },
];

type View =
  | { kind: "idle" }
  | { kind: "loading" }
  | ExtractResult;

export function Converter() {
  const [url, setUrl] = useState("");
  const [view, setView] = useState<View>({ kind: "idle" });
  const [prompt, setPrompt] = useState<PromptChoice>({ preset: "" });
  const inputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<AbortController | null>(null);

  async function convert(value: string) {
    const target = value.trim();
    if (!target) {
      inputRef.current?.focus();
      return;
    }
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setView({ kind: "loading" });
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: target }),
        signal: controller.signal,
      });
      setView((await res.json()) as ExtractResult);
    } catch (error) {
      if (controller.signal.aborted) return;
      setView({
        kind: "fetch-failed",
        status: error instanceof Error ? error.message : "네트워크 오류",
      });
    }
  }

  function reset() {
    requestRef.current?.abort();
    setUrl("");
    setView({ kind: "idle" });
    setPrompt({ preset: "" });
    inputRef.current?.focus();
  }

  return (
    <div className="grid gap-5">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          convert(url);
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Input
            ref={inputRef}
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            aria-label="페이지 URL"
            className="h-10 pr-10"
          />
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="absolute top-1 right-1 text-muted-foreground"
              aria-label="지우기"
              title="지우기"
              onClick={reset}
            >
              <XIcon />
            </Button>
          )}
        </div>
        <Button type="submit" size="lg" className="h-10">
          변환하기
        </Button>
      </form>

      {view.kind === "idle" && (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia>
              <FileTextIcon className="size-7 text-muted-foreground" />
            </EmptyMedia>
            <EmptyDescription>
              블로그 글, 문서, 뉴스 기사 주소를 붙여넣어 보세요.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center gap-1.5">
            {EXAMPLES.map((ex) => (
              <Button
                key={ex.url}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setUrl(ex.url);
                  convert(ex.url);
                }}
              >
                {ex.label}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      )}

      {view.kind === "loading" && <LoadingCard />}

      {view.kind === "fetch-failed" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>페이지를 가져오지 못했습니다</AlertTitle>
          <AlertDescription>
            주소가 맞는지, 로그인 없이 열리는 공개 페이지인지 확인해 주세요.
            (응답: {view.status})
          </AlertDescription>
        </Alert>
      )}

      {view.kind === "empty" && (
        <Alert>
          <CircleAlertIcon />
          <AlertTitle>이 페이지에서 본문을 찾지 못했습니다</AlertTitle>
          <AlertDescription>
            스크립트로만 그려지는 페이지이거나 글이 아닌 페이지일 수 있습니다.
            다른 주소로 다시 시도해 주세요.
          </AlertDescription>
        </Alert>
      )}

      {view.kind === "ok" && (
        <ResultCard doc={view.doc} prompt={prompt} onPromptChange={setPrompt} />
      )}
    </div>
  );
}

function LoadingCard() {
  return (
    <Card className="gap-0 py-0" aria-busy="true" aria-label="변환 중">
      <div className="grid gap-2 border-b p-5">
        <Skeleton className="h-3.5 w-30" />
        <Skeleton className="h-6 w-[70%]" />
        <Skeleton className="h-3.5 w-[40%]" />
      </div>
      <div className="grid gap-2.5 p-5">
        <Skeleton className="h-3.5" />
        <Skeleton className="h-3.5 w-[94%]" />
        <Skeleton className="h-3.5 w-[88%]" />
        <Skeleton className="h-3.5 w-[60%]" />
      </div>
    </Card>
  );
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    toast("클립보드에 복사하지 못했습니다", {
      description: "브라우저가 클립보드 쓰기를 막았습니다. .md 다운로드를 이용해 주세요.",
    });
    return false;
  }
}

function ResultCard({
  doc,
  prompt,
  onPromptChange,
}: {
  doc: ExtractedDocument;
  prompt: PromptChoice;
  onPromptChange: (next: PromptChoice) => void;
}) {
  const customRef = useRef<HTMLInputElement>(null);
  const markdown = toMarkdown(doc);
  const isCustom = prompt.preset === "custom";
  const promptText = isCustom ? (prompt.custom ?? "").trim() : prompt.preset;

  async function copy() {
    if (!(await writeClipboard(markdown))) return;
    toast("Markdown을 복사했습니다", {
      description: "제목과 출처가 맨 위에 포함됩니다.",
    });
  }

  function download() {
    const name = toFileName(doc.title);
    const href = URL.createObjectURL(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    // Revoking in the same tick can cancel the download in Chromium.
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    toast(`${name} 파일을 저장했습니다`);
  }

  async function openLlm(service: LlmService) {
    if (isCustom && !promptText) {
      customRef.current?.focus();
      toast("프롬프트를 입력하거나 다른 항목을 선택해 주세요");
      return;
    }
    const text = toLlmText(promptText, markdown);
    const target = llmTarget(service, text);
    if (target.mode === "prefill") {
      window.open(target.url, "_blank", "noopener");
      toast(`${service}를 새 탭에서 열었습니다`, {
        description: "프롬프트와 본문이 입력창에 채워져 있습니다.",
      });
      return;
    }
    // Write while this tab still has focus, then open the empty conversation.
    if (!(await writeClipboard(text))) return;
    window.open(target.url, "_blank", "noopener");
    toast("본문이 길어서 클립보드에 복사했습니다", {
      description: `새 탭에서 열린 ${service} 대화창에 붙여넣기(Ctrl+V)만 하세요.`,
    });
  }

  return (
    <Card className="gap-0 py-0">
      <DocumentHeader doc={doc} />

      <div className="grid gap-3 border-b bg-muted/50 px-5 py-3.5">
        <PromptPicker
          value={prompt}
          onChange={onPromptChange}
          customRef={customRef}
        />
        <p className="text-xs text-muted-foreground">
          {promptText ? (
            <>
              프롬프트{" "}
              <code className="rounded bg-muted px-1.5 py-px font-mono text-foreground">
                {promptText}
              </code>{" "}
              다음에 본문을 이어 붙여 보냅니다.
            </>
          ) : (
            "프롬프트 없이 본문만 보냅니다."
          )}
        </p>
        <div className="flex flex-wrap justify-between gap-2">
          <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
            <Button onClick={() => openLlm("ChatGPT")}>ChatGPT로 열기</Button>
            <Button onClick={() => openLlm("Claude")}>Claude로 열기</Button>
          </div>
          <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
            <Button variant="outline" onClick={copy}>
              <CopyIcon data-icon="inline-start" />
              복사하기
            </Button>
            <Button variant="outline" onClick={download}>
              <DownloadIcon data-icon="inline-start" />
              .md 다운로드
            </Button>
          </div>
        </div>
      </div>

      <MarkdownView markdown={doc.content} />
    </Card>
  );
}
