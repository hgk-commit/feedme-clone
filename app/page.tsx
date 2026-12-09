import { Converter } from "@/features/url-to-markdown";

export default function Home() {
  return (
    <main className="mx-auto grid w-full max-w-190 gap-5 px-4 pt-5 pb-12">

      <div>
        <h1 className="mb-1.5 text-2xl font-semibold tracking-tight sm:text-[26px]">
          웹 페이지를 LLM에 바로 넘기세요
        </h1>
        <p className="text-sm text-muted-foreground">
          URL을 붙여넣으면 본문만 Markdown으로 뽑아 ChatGPT나 Claude로 보내
          드립니다.
        </p>
      </div>

      <Converter />
    </main>
  );
}
