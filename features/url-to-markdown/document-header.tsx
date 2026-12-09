import { type ExtractedDocument, formatPublished } from "./document";

export function DocumentHeader({ doc }: { doc: ExtractedDocument }) {
  const published = formatPublished(doc.published);
  const meta = [
    doc.author && (
      <b key="author" className="font-medium text-foreground">
        {doc.author}
      </b>
    ),
    published && <span key="date">{published}</span>,
    doc.wordCount > 0 && (
      <span key="words">단어 {doc.wordCount.toLocaleString("ko-KR")}개</span>
    ),
  ].filter(Boolean);

  return (
    <header className="grid gap-2 border-b px-5 pt-5 pb-4">
      <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <span
          aria-hidden
          className="grid size-4 place-items-center rounded border bg-muted text-[9px] font-bold uppercase"
        >
          {doc.site.charAt(0)}
        </span>
        <span>{doc.site}</span>
      </div>
      <h2 className="text-[22px] leading-snug font-semibold tracking-tight">
        {doc.title}
      </h2>
      {meta.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
          {meta}
        </div>
      )}
    </header>
  );
}
